const pages = { inicio: 'Visão geral', produtos: 'Produtos', vendas: 'Vendas', loja: 'Minha loja' }
const ID = (id) => data.products.find((p) => p.id === id)
const order = (id) => data.orders.find((o) => o.id === id)
const sum = (orders) => orders.reduce((v, o) => v + o.total, 0)
const paid = (o) => o.status === 'paid'
const waiting = (o) => ['pending', 'creating'].includes(o.status)
const needsReturn = (o) => o.returnAsked && !o.returnDone
const problems = (o) => needsReturn(o) || ['review', 'disputed', 'partial'].includes(o.status)
let data,
  loadSuccess = false,
  page = Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : 'inicio',
  isLoading = false
const demoData = () => {
  const orders = Array.from({ length: 16 }, (_, i) => {
    const p = demoProducts[i % 4],
      qty = i % 3 === 1 ? 2 : 1,
      created = Date.now() - i * 10 * 3600000
    const status = i === 1 ? 'pending' : i === 3 ? 'cancelled' : 'paid'
    return {
      id: 'TN-EXEMPLO' + (1318 - i),
      status,
      items: [{ name: p.name, qty, price: p.price, id: p.id }],
      created,
      total: qty * p.price,
      paidAt: status === 'paid' ? created : 0,
      deliveredAt: i > 5 && status === 'paid' ? created + 3000 : 0,
      mpId: 'DEMO' + i,
    }
  })
  return { products: structuredClone(demoProducts), orders, settings: { revision: 0 }, mp: true }
}
function gate(message, again = false) {
  $('#gate').hidden = false
  $('#admin').hidden = true
  $('#gateText').innerHTML =
    `<p>${esc(message)}</p>${again ? '<button class="btn" data-refresh>Tentar novamente</button>' : ''}`
}
async function start() {
  await loadData()
}
function displayId(o) {
  return o.shortId || o.id
}
function summary(o) {
  return o.items.map((i) => i.qty + ' × ' + i.name).join(', ')
}
const exact = /^TN-[A-F0-9]{20}$/
let lastSearch = '',
  matched = ''
async function matchQuery(text) {
  const input = text.trim().toUpperCase()
  if (demo || !exact.test(input) || lastSearch === input) return
  const key = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('pedido-nena-v2:' + input))
  if (page !== 'vendas' || !$('.toolbar') || toolbar().query.trim().toUpperCase() !== input) return
  matched = Array.from(new Uint8Array(key), (x) => x.toString(16).padStart(2, '0')).join('')
  lastSearch = input
  filter()
}
async function loadData(silent = false) {
  if (isLoading) return
  isLoading = true
  loadSuccess = false
  try {
    const incoming = demo ? data || demoData() : await api('resumo')
    if (silent && (dlg.open || page === 'loja' || document.activeElement?.matches('input,select,textarea')))
      return
    data = incoming
    loadSuccess = true
    $('#gate').hidden = true
    $('#admin').hidden = false
    if (data.testMode) $('#mode').textContent = 'Ambiente de teste • Estoque e vendas separados da produção'
    showPage(false)
  } catch (e) {
    if (e.status === 401 || !data) {
      data = null
      if (dlg.open) dlg.close()
      gate(e.message, e.status !== 401)
    } else if (!silent) toast(e.message)
  } finally {
    isLoading = false
  }
}
function showPage(reset = true) {
  if (!data) return
  const old = {}
  if (!reset) $$('#view .toolbar [name]').forEach((el) => (old[el.name] = el.value))
  $$('#admin nav button').forEach((b) => b.classList.toggle('sel', b.dataset.page === page))
  $('#heading').textContent = pages[page]
  $('#new').hidden = page === 'loja' || page === 'vendas'
  const count = data.orders.filter(problems).length
  $('#open-count').textContent = count
  $('#open-count').hidden = !count
  const notice = $('#notice'),
    notes = []
  if (data.syncWarning)
    notes.push(
      'Não foi possível consultar todos os Pix. Antes da entrega, abra o pedido e confira o pagamento.',
    )
  if (!demo && page === 'inicio')
    notes.push('Painel sem senha. Quem tiver acesso ao endereço pode alterar os produtos e o estoque.')
  if (!data.mp) notes.push('Configure MP_ACCESS_TOKEN para conferir os pagamentos.')
  if (data.settings.paused) notes.push('Novos pedidos pausados na loja.')
  if (
    !demo &&
    page === 'inicio' &&
    ['address', 'email', 'seller', 'doc', 'delivery'].some((k) => !data.settings[k])
  )
    notes.push(
      'Antes de divulgar a loja, complete a identificação, o endereço e os prazos em “Minha loja”.',
    )
  if (count)
    notes.push(`<button class="text-btn" data-attention>${count} pedido(s) precisam de atenção →</button>`)
  notice.className = 'warn'
  notice.innerHTML = notes.join(' ')
  notice.hidden = !notes.length
  $('#view').innerHTML = {
    inicio: dashboard,
    produtos: productsPage,
    vendas: salesPage,
    loja: settingsPage,
  }[page]()
  if (page === 'produtos' || page === 'vendas') {
    $$('#view .toolbar [name]').forEach((el) => {
      if (old[el.name]) el.value = old[el.name]
    })
    filter()
  }
  if (page === 'loja') $('#config').onsubmit = saveConfig
  if (reset) window.scrollTo(0, 0)
}
function go(next) {
  if (!Object.hasOwn(pages, next)) return
  if (dlg.open) dlg.close()
  page = next
  if (!demo) history.replaceState(null, '', location.pathname + '#' + page)
  showPage()
}
function metric(title, amount, note, image, main = false) {
  return `<div class="panel metric ${main ? 'feature' : ''}"><span>${icon(image, 20)} ${esc(title)}</span><b>${esc(amount)}</b><small>${esc(note)}</small>${main ? stars : ''}</div>`
}
function chart(sales) {
  const points = Array.from({ length: 7 }, (_, i) => {
    const n = Date.now() - (6 - i) * 86400000,
      label = day(n)
    return {
      day: label,
      date: label.slice(8) + '/' + label.slice(5, 7),
      v: sum(sales.filter((o) => day(o.paidAt) === label)),
    }
  })
  const max = Math.max(1, ...points.map((p) => p.v))
  return `<div class="panel"><div class="head line"><h2>Vendas por dia <small>(R$)</small></h2><span class="tag">Últimos 7 dias</span></div>
    <div class="bars">${points.map((v) => `<button class="day" data-day="${v.day}" title="${v.date} • ${money(v.v)}" aria-label="${v.date} — ${money(v.v)}"><b>${v.v ? Intl.NumberFormat('pt-BR', { minimumFractionDigits: v.v > 99999 ? 0 : 2, maximumFractionDigits: 2, notation: v.v > 99999 ? 'compact' : 'standard' }).format(v.v / 100) : '–'}</b><div class="bar"><span style="height:${v.v ? Math.max(4, (v.v * 100) / max) : 0}%"></span></div><small>${v.date}</small></button>`).join('')}</div></div>`
}
function dashboard() {
  const sales = data.orders.filter(paid)
  const pending = data.orders.filter(waiting)
  const low = [...data.products]
    .filter((p) => p.visible)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 3)
  return `<div class="metrics">
  ${metric('Total vendido', money(sum(sales)), 'Pagamentos confirmados • Bruto', 'wallet', true)}
  ${metric('Vendas pagas', sales.length, sales.filter((o) => !o.deliveredAt).length + ' para entregar', 'shopping-bag')}
  ${metric('Pix em aberto', pending.length, money(sum(pending)) + ' pendentes', 'clock-3')}</div>
  <div class="overview">${chart(sales)}
    <div class="panel"><div class="head line"><h2>Menor estoque</h2><button data-page="produtos" class="text-btn">Ver todos ${icon('arrow-right', 15)}</button></div>
    ${low.map((p) => `<button data-edit="${p.id}" class="stock-line">${photo(p, 'thumb')}<span>${esc(p.name)}</span><span class="status ${p.stock < 4 ? 'pending' : 'ok'}">${p.stock} un.</span></button>`).join('') || '<div class="empty"><p>Nenhum produto visível.</p><button class="text-btn" data-add>Cadastrar produto</button></div>'}
    </div></div>
  <section class="panel"><div class="head line"><h2>Pedidos recentes</h2><button data-page="vendas" class="text-btn">Ver vendas ${icon('arrow-right', 16)}</button></div>${orderTable(data.orders.slice(0, 6))}</section>`
}
function table(head, rows, mobile) {
  return `<div class="scroller"><table><thead><tr>${head.map((t) => '<th>' + esc(t) + '</th>').join('')}</tr></thead><tbody>${rows}</tbody></table></div><div class="mobile-list">${mobile}</div>`
}
function empty(title, note) {
  return `<div class="empty">${icon('package-open', 36)}<h3>${title}</h3><p>${note}</p></div>`
}
function orderTable(list) {
  if (!list.length) return empty('Nenhum pedido encontrado', 'Os pedidos da loja aparecerão aqui.')
  return table(
    ['ID da compra', 'Itens', 'Valor', 'Pagamento', 'Entrega', ''],
    list
      .map(
        (o) =>
          `<tr data-order="${o.id}"><td class="order-ref"><button data-order="${o.id}">${displayId(o)}</button><small>${dateText(o.created)}</small></td><td>${esc(summary(o))}${needsReturn(o) ? '<small class="rose">Devolução solicitada</small>' : ''}</td><td><strong>${money(o.total)}</strong></td><td>${badge(o)}</td><td>${o.deliveredAt ? 'Entregue' : paid(o) ? 'A combinar' : '—'}</td><td>${icon('chevron-right', 17)}</td></tr>`,
      )
      .join(''),
    list
      .map(
        (o) =>
          `<button data-order="${o.id}" class="list-entry"><div><strong>${esc(summary(o))}</strong><span class="order-id">${displayId(o)}</span><small>${dateText(o.created)} ${needsReturn(o) ? '• Devolução' : o.deliveredAt ? '• Entregue' : ''}</small></div><div class="amount"><strong>${money(o.total)}</strong>${badge(o)}</div>${icon('chevron-right', 15)}</button>`,
      )
      .join(''),
  )
}
const search = (hint) =>
  `<label class="search">${icon('search', 19)}<input name="query" type="search" aria-label="Pesquisar" placeholder="${hint}"></label>`
function productsPage() {
  return `<form class="toolbar">${search('Buscar produto ou categoria')}<label class="field">Estoque<select name="availability"><option value="">Todos os produtos</option><option value="visible">Na loja</option><option value="low">Até 3 unidades</option><option value="out">Esgotados</option><option value="hidden">Ocultos</option></select></label></form>
    <div id="result"></div>`
}
function salesPage() {
  return `<form class="toolbar">${search('Cole o ID ou busque o produto')}
    <label class="field">Situação<select name="filter"><option value="">Todas</option><option value="paid">Pagos</option><option value="waiting">Pix em aberto</option><option value="delivery">A entregar</option><option value="delivered">Entregues</option><option value="cancelled">Cancelados</option><option value="expired">Expirados</option><option value="return">Devoluções</option><option value="refund">Reembolsos</option><option value="attention">Atenção</option></select></label>
    <label class="field date">De<input name="from" type="date"></label><label class="field date">Até<input name="until" type="date"></label>
    <button type="button" data-csv class="btn white">${icon('download', 17)} CSV</button>
    </form>
    <p class="muted" style="margin-bottom:14px">O ID fica abreviado por privacidade. Cole o ID completo da mensagem do cliente para confirmar a compra. Confira o Pix antes da entrega.</p>
    <div id="result"></div><p class="muted" style="margin-top:13px">Para vendas pagas, os filtros usam a data de confirmação. Para os demais pedidos, usam a data de criação. Horário de Brasília. Os totais são brutos e incluem apenas pedidos com situação “Pago”. Reembolsos parciais ficam separados para conferência.</p>`
}
function productTable(list) {
  const info = (p) =>
    `<strong>${esc(p.name)}</strong><small>${esc(p.category)} ${p.featured ? '• Destaque' : ''}</small>`
  const status = (p) =>
    `<span class="status ${p.visible ? (p.stock ? 'ok' : 'alert') : ''}">${p.visible ? (p.stock ? 'Na loja' : 'Esgotado') : 'Oculto'}</span>`
  if (!list.length) return empty('Nenhum produto encontrado', 'Adicione um produto ou altere a busca.')
  return table(
    ['Produto', 'Preço', 'Disponíveis', 'Situação', 'Ações'],
    list
      .map(
        (
          p,
        ) => `<tr data-edit="${p.id}"><td><div class="namecell">${photo(p, 'thumb')}<div>${info(p)}</div></div></td>
   <td><strong>${money(p.price)}</strong></td><td>${p.stock} un.</td><td>${status(p)}</td>
   <td><div class="row"><button class="round" title="Editar" aria-label="Editar" data-edit="${p.id}">${icon('pen-line', 17)}</button><button class="round rose" title="Remover" aria-label="Remover" data-delete="${p.id}">${icon('trash-2', 17)}</button></div></td></tr>`,
      )
      .join(''),
    list
      .map(
        (p) =>
          `<button data-edit="${p.id}" class="list-entry">${photo(p, 'thumb')}<div>${info(p)}<small>${p.stock} disponíveis</small></div><div class="amount"><strong>${money(p.price)}</strong>${status(p)}</div>${icon('pen-line', 16)}</button>`,
      )
      .join(''),
  )
}
function filteredOrders(f) {
  const modes = {
    paid,
    waiting,
    delivery: (o) => paid(o) && !o.deliveredAt,
    delivered: (o) => !!o.deliveredAt,
    cancelled: (o) => o.status === 'cancelled',
    expired: (o) => o.status === 'expired',
    return: (o) => !!o.returnAsked,
    refund: (o) => ['refunded', 'partial'].includes(o.status),
    attention: problems,
  }
  return data.orders.filter((o) => {
    const date = day(paid(o) ? o.paidAt : o.created)
    const text = [displayId(o), ...o.items.map((i) => i.name)].join(' ')
    const query = f.query.trim().toUpperCase()
    const match =
      !demo && exact.test(query)
        ? lastSearch === query && matched === o.id
        : slug(text).includes(slug(query))
    return (
      (!f.from || date >= f.from) &&
      (!f.until || date <= f.until) &&
      (!f.filter || modes[f.filter](o)) &&
      match
    )
  })
}
const toolbar = () => Object.fromEntries(new FormData($('.toolbar')))
function filter() {
  const f = toolbar(),
    reset = `<button class="text-btn" data-clear>Limpar filtros</button>`
  if (page === 'vendas') {
    matchQuery(f.query)
    const list = filteredOrders(f),
      sales = list.filter(paid)
    $('#result').innerHTML =
      `<div class="line list-info"><strong>${!demo && list.length && exact.test(f.query.trim().toUpperCase()) ? 'ID conferido • ' : ''}${list.length} pedido(s) • ${sales.length} pago(s) • ${money(sum(sales))}</strong>${reset}</div><div class="panel">${orderTable(list)}</div>`
  } else {
    const list = data.products.filter(
      (p) =>
        slug(p.name + ' ' + p.category).includes(slug(f.query.trim())) &&
        (!f.availability ||
          { visible: p.visible, hidden: !p.visible, low: p.stock <= 3, out: !p.stock }[f.availability]),
    )
    $('#result').innerHTML =
      `<div class="line list-info"><strong>${list.length} produto(s) • ${list.reduce((n, p) => n + p.stock, 0)} unidades disponíveis</strong>${reset}</div><div class="panel">${productTable(list)}</div><p class="muted" style="margin-top:13px">O estoque disponível já desconta as reservas de Pix em aberto. A loja repõe a quantidade quando o cancelamento é confirmado.</p>`
  }
}
function exportCSV() {
  const list = filteredOrders(toolbar())
  const cols = [
    'ID abreviado',
    'Criado',
    'Pago em',
    'Situação',
    'Valor do pedido (R$)',
    'Produtos',
    'Entregue',
    'Pedido de devolução',
  ]
  const quote = (v) => {
    let s = String(v ?? '')
    if (/^[\s]*[=+\-@]/.test(s)) s = "'" + s
    return '"' + s.replaceAll('"', '""') + '"'
  }
  const text = [
    cols,
    ...list.map((o) => [
      displayId(o),
      dateText(o.created),
      o.paidAt ? dateText(o.paidAt) : '',
      labels[o.status],
      (o.total / 100).toFixed(2).replace('.', ','),
      o.items.map((i) => i.qty + 'x ' + i.name).join(' | '),
      o.deliveredAt ? dateText(o.deliveredAt) : '',
      o.returnAsked ? dateText(o.returnAsked) : '',
    ]),
  ]
    .map((row) => row.map(quote).join(';'))
    .join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' }))
  a.download = 'pedidos-' + day(Date.now()) + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
function edit(p) {
  const cats = [
    ...new Set(
      data.products.map((i) => i.category).concat(['Potes', 'Garrafas', 'Organização', 'Jarras', 'Outros']),
    ),
  ]
  const image = p?.image || ''
  modal(
    p ? 'Editar produto' : 'Novo produto',
    `<form id="productForm" class="col">
   <div class="image-line"><div class="preview">${p ? photo(p) : icon('image-plus', 31)}</div>
   <label class="field">Link da imagem<input name="image" type="url" required maxlength="1800" placeholder="https://…" value="${esc(image)}" ${p?.sample != null ? 'disabled' : ''}></label></div>
   <label class="field">Nome do produto<input required name="name" maxlength="100" placeholder="Ex. Tigela com tampa 1 L" value="${esc(p?.name)}"></label>
   <div class="pair">
    <label class="field">Valor (R$)<input required name="price" inputmode="decimal" placeholder="0,00" value="${p ? (p.price / 100).toFixed(2).replace('.', ',') : ''}"></label>
    <label class="field">Em estoque<input type="number" name="stock" inputmode="numeric" min="0" max="1000000" step="1" required placeholder="0" value="${p?.stock ?? ''}"></label>
   </div>
   <label class="field">Categoria<input name="category" maxlength="36" value="${esc(p?.category)}" list="cats" placeholder="Digite ou selecione"><datalist id="cats">${cats.map((c) => `<option value="${esc(c)}"></option>`).join('')}</datalist></label>
   <label class="field">Descrição<textarea name="description" rows="3" maxlength="700" placeholder="Cor, medidas, capacidade, cuidados e o que vem no kit.">${esc(p?.description)}</textarea></label>
   <div class="checklist"><label class="checkbox"><input name="visible" type="checkbox" ${p?.visible === false ? '' : 'checked'}> Mostrar na loja</label><label class="checkbox"><input name="featured" type="checkbox" ${p?.featured ? 'checked' : ''}> Destacar produto</label></div>
   <p id="form-error"></p>
   <button class="btn" type="submit">${icon('save', 18)} ${p ? 'Salvar alterações' : 'Cadastrar produto'}</button>
   ${p ? `<button class="text-btn" type="button" data-delete="${p.id}">${icon('trash-2', 16)} Remover produto</button>` : ''}
  </form>`,
    'drawer',
  )
  const form = $('#productForm')
  form.elements.image.oninput = (e) => {
    const value = e.target.value.trim()
    $('.preview').innerHTML = /^https:\/\/./i.test(value)
      ? photo({ image: value, name: 'Prévia' })
      : icon('image-plus', 30)
  }
  form.onsubmit = async (e) => {
    e.preventDefault()
    const f = new FormData(form),
      button = form.querySelector('[type=submit]')
    const raw = f
      .get('price')
      .trim()
      .replace(/^R\$\s*/, '')
      .replace(/\.(?=\d{3}(?:[.,]|$))/g, '')
    if (!/^\d{1,6}([.,]\d{1,2})?$/.test(raw) || Number(raw.replace(',', '.')) < 1)
      return errorLine(new Error('Digite um preço válido a partir de R$ 1,00.'))
    const value = {
      ...Object.fromEntries(f),
      price: Math.round(Number(raw.replace(',', '.')) * 100),
      stock: Number(f.get('stock')),
      visible: f.has('visible'),
      featured: f.has('featured'),
      id: p?.id,
      version: p?.version,
    }
    btnBusy(button, true)
    try {
      if (demo) {
        if (p) Object.assign(p, value)
        else data.products.unshift({ ...value, id: 'demo' + Date.now() })
      } else await api('produto', value)
      dlg.close()
      await loadData()
      toast('Produto salvo.')
    } catch (err) {
      errorLine(err)
    } finally {
      btnBusy(button, false)
    }
  }
}
async function remove(id) {
  const p = ID(id)
  if (!p || !confirm('Remover “' + p.name + '” da loja? O histórico dos pedidos será preservado.')) return
  if (demo) data.products = data.products.filter((i) => i.id !== id)
  else await api('remover', { id, version: p.version })
  if (dlg.open) dlg.close()
  await loadData()
  toast('Produto removido.')
}
function settingsPage() {
  const s = data.settings
  return `<div class="two"><form id="config" class="panel pad col"><h2>Dados públicos</h2><p class="note">Essas informações aparecem na loja. Informe a identificação da pessoa ou empresa vendedora, o endereço comercial e os canais de atendimento antes de começar a vender.</p>
    <label class="field">Nome completo ou razão social<input name="seller" required maxlength="140" value="${esc(s.seller)}"></label>
    <div class="pair"><label class="field">CPF ou CNPJ do fornecedor<input name="doc" required maxlength="24" value="${esc(s.doc)}"></label>
    <label class="field">E-mail comercial<input name="email" type="email" required maxlength="180" value="${esc(s.email)}"></label></div>
    <label class="field">Endereço comercial completo<input name="address" required maxlength="250" value="${esc(s.address)}" placeholder="Rua, nº, bairro, cidade, UF e CEP"></label>
    <label class="field">Prazos, horários e instruções de entrega<textarea rows="4" name="delivery" maxlength="450" required placeholder="Descreva o prazo de preparo e como o cliente pode combinar o transporte.">${esc(s.delivery)}</textarea></label>
    <label class="checkbox"><input name="paused" type="checkbox" ${s.paused ? 'checked' : ''}> Pausar novos pedidos e manter a vitrine visível</label>
    <p id="form-error"></p><button class="btn">Salvar informações</button>
   </form>
   <div class="panel pad col"><h2>Atendimento</h2><p>${icon('map-pin', 18)} Rio Verde, GO</p><p>${icon('zap', 18)} (64) 98175-0469</p><p class="info">O Pix inclui apenas os produtos. O cliente contrata e paga o transporte separadamente.</p>
   <hr><h3>Pagamento</h3><p class="note">O Mercado Pago confirma cada Pix. Abra uma venda para consultar o pagamento de novo antes de entregar. Um comprovante enviado por mensagem pode ser insuficiente.</p>
   <h3>Devoluções</h3><p class="note">Atenda solicitações pelo WhatsApp com o ID enviado pelo cliente. Faça eventuais estornos na conta do Mercado Pago e depois confira a venda aqui.</p></div></div>`
}
async function saveConfig(e) {
  e.preventDefault()
  const form = e.currentTarget,
    f = new FormData(form),
    btn = form.querySelector('button')
  const s = { ...Object.fromEntries(f), paused: f.has('paused'), revision: data.settings.revision }
  if (!confirm('Salvar estes dados para exibição pública na loja?')) return
  btnBusy(btn, true)
  try {
    if (demo) data.settings = s
    else await api('configurar', s)
    await loadData()
    toast('Informações salvas.')
  } catch (err) {
    errorLine(err)
  } finally {
    btnBusy(btn, false)
  }
}
function showOrder(o, verified = false) {
  if (!o) return
  const canVerify = o.hasCharge || (demo && !!o.mpId)
  modal(
    'Detalhes da venda',
    `<div class="col">
    <div class="line">${badge(o)}<small>${dateText(o.created)}</small></div>
    <div><span class="tiny muted">ID da compra</span><br><strong class="rose">${displayId(o)}</strong></div>
    ${verified ? `<div class="info">${demo ? 'Esta venda é apenas uma demonstração.' : 'Consulta ao Mercado Pago concluída em ' + dateText(Date.now()) + '.'}</div>` : ''}
    ${needsReturn(o) ? `<div class="warn"><strong>Devolução solicitada em ${dateText(o.returnAsked)}</strong>Fale com o cliente e registre a resposta. Trate o reembolso no Mercado Pago.</div>` : ''}
    ${o.status === 'review' ? '<p class="warn">Pagamento após liberação do estoque. Confira a disponibilidade e o pagamento antes de atender.</p>' : ''}
    <dl class="kv">
     <dt>Confirmado em</dt><dd>${o.paidAt ? dateText(o.paidAt) : '—'}</dd><dt>Entregue em</dt><dd>${o.deliveredAt ? dateText(o.deliveredAt) : '—'}</dd>
     ${o.returnDone ? `<dt>Solicitação tratada</dt><dd>${dateText(o.returnDone)}</dd>` : ''}</dl>
    <hr>
    ${o.items.map((i) => `<div class="line"><span>${i.qty} × ${esc(i.name)}</span><b>${money(i.price * i.qty)}</b></div>`).join('')}
    <div class="line"><strong>Total do pedido</strong><h2 class="rose">${money(o.total)}</h2></div>
    <p class="note">Produtos sem frete • Rio Verde, GO. ${esc(o.delivery)}</p>
    <p id="form-error"></p>
    ${canVerify ? `<button class="btn" data-verify="${o.id}">${icon('shield-check', 19)} Verificar no Mercado Pago</button>` : ''}
    ${paid(o) && !needsReturn(o) ? `<button class="btn white" data-action="${o.deliveredAt ? 'undo' : 'delivered'}" data-id="${o.id}">${o.deliveredAt ? 'Desfazer entrega' : 'Marcar como entregue'}</button>` : ''}
    ${needsReturn(o) ? `<button class="btn white" data-action="returnDone" data-id="${o.id}">Concluir atendimento da devolução</button>` : ''}
  </div>`,
    'drawer',
  )
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button,[data-order],[data-edit]')
  if (!b) return
  const d = b.dataset
  try {
    if ('refresh' in d) {
      btnBusy(b, true)
      await loadData()
      btnBusy(b, false)
    }
    if (d.page) go(d.page)
    if ('add' in d) edit()
    if (d.edit) edit(ID(d.edit))
    if (d.delete) await remove(d.delete)
    if (d.order) showOrder(order(d.order))
    if ('clear' in d) {
      $('.toolbar').reset()
      filter()
    }
    if ('csv' in d) exportCSV()
    if ('attention' in d) {
      go('vendas')
      $('.toolbar').elements.filter.value = 'attention'
      filter()
    }
    if (d.day) {
      go('vendas')
      const f = $('.toolbar').elements
      f.from.value = f.until.value = d.day
      f.filter.value = 'paid'
      filter()
    }
    if (d.verify) {
      btnBusy(b, true)
      if (!demo) await api('verificar', { id: d.verify })
      await loadData()
      if (data && loadSuccess) showOrder(order(d.verify), true)
      else if (data) errorLine(new Error('Atualize a lista para conferir a situação mais recente.'))
    }
    if (d.action) {
      if (d.action === 'returnDone' && !confirm('Encerrar o atendimento? Isso não efetua estorno.')) return
      btnBusy(b, true)
      if (demo) {
        const o = order(d.id)
        if (d.action === 'delivered') o.deliveredAt = Date.now()
        else delete o.deliveredAt
      } else await api('atendimento', { action: d.action, id: d.id })
      await loadData()
      if (data && loadSuccess) showOrder(order(d.id))
    }
  } catch (err) {
    errorLine(err)
  } finally {
    if (b.classList.contains('busy')) btnBusy(b, false)
  }
})
document.addEventListener('input', (e) => {
  if (e.target.closest('.toolbar')) filter()
})
document.addEventListener('submit', (e) => {
  if (e.target.classList.contains('toolbar')) e.preventDefault()
})
start()
if (!demo)
  setInterval(() => {
    if (
      data &&
      !document.hidden &&
      !dlg.open &&
      page !== 'loja' &&
      !document.activeElement?.matches('input,select,textarea')
    )
      loadData(true)
  }, 20000)
