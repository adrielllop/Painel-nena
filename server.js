import express from 'express'
import { base, finish, limit } from './web.js'
import {
  read,
  change,
  check,
  clean,
  mail,
  settings,
  hash,
  newProductId,
  productId,
  mpToken,
  testMode,
} from './dados.js'
import { sync, refreshOrders } from './pix.js'
const app = express()
base(app, true)
// A lista pública não contém o ID completo, e-mail, nome, chave Pix ou IDs financeiros.
// Colar o ID inteiro em Vendas permite conferir a referência sem exibi-la a terceiros.
const alias = (id) => hash('pedido-nena-v2:' + id)
function matchOrder(data, ref) {
  check(typeof ref === 'string' && /^[0-9a-f]{64}$/.test(ref), 'Referência inválida.')
  const found = Object.values(data?.orders || {}).find((o) => alias(o.id) === ref)
  check(found, 'Pedido não encontrado.', 404)
  return found
}
function publicSale(o) {
  const { items, status, total, created, paidAt, returnAsked, returnDone, deliveredAt, delivery } = o
  return {
    id: alias(o.id),
    shortId: 'TN-••••' + o.id.slice(-4),
    hasCharge: !!o.mpId,
    items,
    status,
    total,
    created,
    paidAt,
    returnAsked,
    returnDone,
    deliveredAt,
    delivery,
  }
}
app.get('/api/resumo', limit('resumo', 60), async (req, res) => {
  const data = await refreshOrders(true)
  const products = Object.values(data.products || {})
    .filter((p) => !p.removed)
    .sort((a, b) => b.created - a.created)
  const orders = Object.values(data.orders || {})
    .sort((a, b) => b.created - a.created)
    .map(publicSale)
  res.json({
    products,
    orders,
    settings: settings(data.settings),
    mp: !!mpToken(),
    testMode,
    syncWarning: !!data.syncWarning,
  })
})
app.use('/api', limit('gestao', 40))

function product(v) {
  const name = clean(v.name, 100, true),
    category = clean(v.category, 36) || 'Outros',
    description = clean(v.description, 700)
  const image = clean(v.image, 1800, true)
  let url
  try {
    url = new URL(image)
  } catch {}
  check(url?.protocol === 'https:' && !url.username && !url.password, 'Informe um link de imagem HTTPS.')
  check(
    Number.isSafeInteger(v.price) && v.price >= 100 && v.price <= 99999999,
    'Informe um preço de R$ 1,00 a R$ 999.999,99.',
  )
  check(Number.isSafeInteger(v.stock) && v.stock >= 0 && v.stock <= 1000000, 'Estoque inválido.')
  return {
    name,
    category,
    description,
    image,
    price: v.price,
    stock: v.stock,
    visible: !!v.visible,
    featured: !!v.featured,
  }
}
function current(s, v) {
  const p = productId(v.id) && s.products[v.id]
  check(p && !p.removed, 'Produto não encontrado.', 404)
  check(
    v.version === p.version,
    'O estoque ou produto mudou enquanto você editava. Atualize o painel e confira a quantidade.',
    409,
  )
  return p
}
app.post('/api/produto', async (req, res) => {
  const v = req.body,
    data = product(v)
  const result = await change((s) => {
    const p = v.id ? current(s, v) : { id: newProductId(), created: Date.now(), version: 0 }
    const record = { ...p, ...data, version: p.version + 1 }
    s.products[p.id] = record
    return record
  })
  res.json(result)
})
app.post('/api/remover', async (req, res) => {
  await change((s) => {
    const p = current(s, req.body)
    p.removed = Date.now()
    p.visible = false
    p.version++
    return true
  })
  res.json({ ok: true })
})
app.post('/api/configurar', async (req, res) => {
  const v = req.body
  const updated = await change((s) => {
    check((s.settings.revision || 0) === v.revision, 'Os dados mudaram. Recarregue o painel.', 409)
    const doc = clean(v.doc, 24)
    check(!doc || [11, 14].includes(doc.replace(/\D/g, '').length), 'Confira o CPF ou CNPJ.')
    s.settings = {
      seller: clean(v.seller, 140),
      doc,
      address: clean(v.address, 250),
      email: v.email ? mail(v.email) : '',
      delivery: clean(v.delivery, 450),
      paused: !!v.paused,
      revision: v.revision + 1,
    }
    return s.settings
  })
  res.json(updated)
})
app.post('/api/verificar', async (req, res) => {
  const o = matchOrder(await read(), req.body.id)
  check(o.mpId, 'A cobrança não foi emitida.', 409)
  const verified = await sync(o, true)
  res.json({ status: verified.status, checked: Date.now() })
})
app.post('/api/atendimento', async (req, res) => {
  const { id, action } = req.body
  if (action === 'delivered') {
    const current = matchOrder(await read(), id)
    check(current.mpId && current.status === 'paid', 'O Pix ainda não foi confirmado.', 409)
    const fresh = await sync(current, true)
    check(fresh.status === 'paid', 'O Mercado Pago não confirmou o recebimento.', 409)
  }
  await change((s) => {
    const o = matchOrder(s, id)
    if (action === 'returnDone') {
      check(o.returnAsked, 'Não há solicitação para este pedido.', 409)
      o.returnDone = Date.now()
    } else {
      check(
        o.status === 'paid' && (!o.returnAsked || o.returnDone),
        'Verifique o Pix e as solicitações antes de entregar.',
        409,
      )
      if (action === 'delivered') o.deliveredAt = Date.now()
      else if (action === 'undo') delete o.deliveredAt
      else check(false)
    }
    return true
  })
  res.json({ ok: true })
})
finish(app)
export default app
