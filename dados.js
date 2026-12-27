import { storage } from './arquivo.js'
import { randomUUID, createHmac, createHash } from 'node:crypto'
export const mpToken = () => process.env.MP_ACCESS_TOKEN?.trim()
export const testMode = /^TEST-/i.test(mpToken() || '')
export const paymentReady = () => !!mpToken()
export class Falha extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
export function check(ok, msg = 'Dados inválidos.', code = 400) {
  if (!ok) throw new Falha(code, msg)
}
export const clean = (v, n = 120, required = false) => {
  const s = typeof v === 'string' ? v.trim() : ''
  check(
    s.length <= n && (!required || s.length > 0) && !/[\u0000-\u0008\u000B-\u001F]/.test(s),
    'Confira os campos e o limite de caracteres.',
  )
  return s
}
export function mail(v) {
  const email = clean(v, 180, true).toLowerCase()
  check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Informe um e-mail válido.')
  return email
}
export const hash = (v) => createHash('sha256').update(v).digest('hex')
export const mac = (k, v) => createHmac('sha256', k).update(v).digest('hex')
// O Firebase recebe apenas o conteúdo cifrado. Uma falha de integridade interrompe a gravação.
async function db(method = 'GET', data, tag, version) {
  check(paymentReady(), 'Configure MP_ACCESS_TOKEN na Vercel e refaça o deploy.', 503)
  const vault = storage(mpToken())
  const headers = { 'Content-Type': 'application/json' }
  if (method === 'GET') headers['X-Firebase-ETag'] = 'true'
  // Em um banco vazio, null_etag significa que ainda não há versão para comparar.
  // O primeiro PUT deve ser simples; as próximas gravações continuam condicionais.
  if (method === 'PUT' && tag && tag !== 'null_etag') headers['if-match'] = tag
  // O Firebase não aceita parâmetros de consulta junto com if-match.
  // O PUT já não precisa devolver o corpo da resposta, então não use print=silent.
  const r = await fetch(vault.url, {
    method,
    headers,
    body: method === 'PUT' ? JSON.stringify(vault.pack(data, version)) : undefined,
    signal: AbortSignal.timeout(8500),
    cache: 'no-store',
  })
  if (r.status === 412) {
    await r.body?.cancel()
    return false
  }
  check(
    r.status !== 401 && r.status !== 403,
    'O Firebase bloqueou o acesso. Confira as regras para nena_v2 no guia.',
    503,
  )
  if (!r.ok) {
    const detail = method === 'PUT' ? (await r.text().catch(() => '')).trim() : ''
    console.error('Firebase rejeitou a operação', r.status, detail.slice(0, 500))
    throw new Falha(503, `Firebase recusou a gravação (HTTP ${r.status}). Confira as regras de nena_v2 e MP_ACCESS_TOKEN.`)
  }
  if (method === 'PUT') return true
  const blob = await r.json()
  try {
    return { data: vault.unpack(blob), tag: r.headers.get('etag'), version: blob?.v || 0 }
  } catch {
    throw new Falha(
      503,
      'Os registros não passaram na verificação de integridade. A gravação foi interrompida. Confira o backup.',
    )
  }
}
export async function read(path = '') {
  const { data } = await db()
  return path
    .split('/')
    .filter(Boolean)
    .reduce((obj, key) => obj?.[key], data)
}

// A leitura e a escrita condicional cobrem estoque, reservas e histórico num único nó.
// A função de alteração deve ser síncrona e não deve fazer cobranças ou chamadas externas.
export async function change(edit) {
  for (let n = 0; n < 8; n++) {
    const { data, tag, version } = await db()
    check(tag, 'O Firebase não retornou uma versão dos dados.', 503)
    const state = data || {}
    state.products ??= {}
    state.orders ??= {}
    state.settings ??= {}
    const result = edit(state)
    if (result === undefined) return
    if (await db('PUT', state, tag, version + 1)) return result
    await new Promise((r) => setTimeout(r, 30 + Math.random() * (n + 1) * 45))
  }
  throw new Falha(409, 'Houve outra atualização ao mesmo tempo. Tente de novo.')
}
export const orderId = (id) => typeof id === 'string' && /^TN-[A-F0-9]{20}$/.test(id)
export const productId = (id) => typeof id === 'string' && /^p[a-f0-9]{20}$/.test(id)
export const newProductId = () => 'p' + randomUUID().replaceAll('-', '').slice(0, 20)
export const settings = (s) => ({
  seller: s?.seller || '',
  doc: s?.doc || '',
  address: s?.address || '',
  email: s?.email || '',
  delivery: s?.delivery || '',
  paused: !!s?.paused,
  revision: s?.revision || 0,
})
export const active = (o) => ['creating', 'pending'].includes(o.status)
export function reserve(state, input, visitor, now = Date.now()) {
  const { name, email, attempt, lines } = input
  const id = 'TN-' + hash(attempt).slice(0, 20).toUpperCase()
  const previous = state.orders[id]
  const fingerprint = hash(JSON.stringify([email, name, lines]))
  if (previous) {
    check(
      previous.fingerprint === fingerprint,
      'Esse pedido já foi iniciado com outros dados. Consulte seus pedidos.',
      409,
    )
    return previous
  }
  check(!state.settings.paused, 'Os pedidos estão pausados. Fale com a Nena.', 409)
  check(
    (state.settings.revision || 0) === input.revision,
    'As condições da loja mudaram. Atualize a página para conferir.',
    409,
  )
  const recent = Object.values(state.orders).filter((o) => now - o.created < 35 * 60000 && active(o))
  check(
    recent.filter((o) => o.email === email).length < 3 &&
      recent.filter((o) => o.visitor === visitor).length < 12,
    'Há muitos Pix em aberto. Consulte seu pedido ou espere o vencimento.',
    429,
  )
  const items = lines.map(({ id, qty, price }) => {
    const p = state.products[id]
    check(p && !p.removed && p.visible, 'Um produto saiu da loja. Atualize sua sacola.', 409)
    check(price === p.price, 'Um preço mudou. Confira a sacola antes de continuar.', 409)
    check(p.stock >= qty, 'Estoque insuficiente para ' + p.name + '. Atualize sua sacola.', 409)
    return { id, qty, name: p.name, price: p.price }
  })
  const total = items.reduce((a, i) => a + i.price * i.qty, 0)
  check(total >= 100 && total <= 99999999, 'O total precisa ficar entre R$ 1,00 e R$ 999.999,99.')
  items.forEach((i) => {
    const p = state.products[i.id]
    p.stock -= i.qty
    p.version++
  })
  const o = {
    id,
    total,
    items,
    email,
    name,
    visitor,
    fingerprint,
    key: randomUUID(),
    created: now,
    expires: now + 30 * 60000,
    status: 'creating',
    delivery: state.settings.delivery || '',
    terms: 'Rio Verde/GO • Frete por conta do cliente, separado do Pix • v1',
    consentAt: now,
  }
  state.orders[id] = o
  return o
}
export function validateCheckout(v) {
  check(v && v.accepted === true, 'Confira as condições de entrega e as políticas da loja.')
  const name = clean(v.name, 90, true)
  check(name.length >= 2, 'Informe seu nome.')
  const email = mail(v.email)
  check(
    typeof v.attempt === 'string' &&
      /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(v.attempt),
  )
  check(Array.isArray(v.lines) && v.lines.length > 0 && v.lines.length <= 40, 'Confira os itens da sacola.')
  const seen = new Set()
  const lines = v.lines.map((item) => {
    check(
      productId(item?.id) &&
        !seen.has(item.id) &&
        Number.isSafeInteger(item.qty) &&
        item.qty > 0 &&
        item.qty <= 99 &&
        Number.isSafeInteger(item.price),
      'Produto ou quantidade inválida.',
    )
    seen.add(item.id)
    return { id: item.id, qty: item.qty, price: item.price }
  })
  return { name, email, lines, attempt: v.attempt, revision: v.revision }
}
export function release(s, o, status) {
  if (!active(o)) return
  for (const i of o.items) {
    const p = s.products[i.id]
    if (p) {
      p.stock += i.qty
      p.version++
    }
  }
  delete o.pix
  delete o.visitor
  o.status = status
  o.released = true
}
