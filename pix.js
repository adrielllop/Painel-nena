import { randomUUID } from 'node:crypto'
import { read, change, mpToken, check, Falha, active, release } from './dados.js'
const mpId = (id) => typeof id === 'string' && /^ORD[A-Z0-9]{8,64}$/i.test(id)
const cents = (value) => (/^\d+(\.\d{1,2})?$/.test(String(value)) ? Math.round(Number(value) * 100) : NaN)
const negative = ['failed', 'expired', 'canceled', 'cancelled', 'rejected']
const chargeback = ['charged_back', 'chargeback', 'charged_back_in_process', 'in_mediation']
async function mp(path, method = 'GET', key, body) {
  check(mpToken(), 'O Pix ainda não foi configurado.', 503)
  const headers = {
    Authorization: 'Bearer ' + mpToken(),
    'Content-Type': 'application/json',
    Accept: 'application/json',
  }
  if (key) headers['X-Idempotency-Key'] = key
  const r = await fetch('https://api.mercadopago.com/v1/orders' + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8500),
  })
  const data = await r.json().catch(() => null)
  if (!r.ok || !data) {
    console.warn(
      'Mercado Pago',
      r.status,
      String(data?.errors?.[0]?.code || data?.error || '').slice(0, 80),
    )
    const e = new Falha(
      502,
      'O Mercado Pago não concluiu a operação. Aguarde e tente de novo com os mesmos dados.',
    )
    e.mpStatus = r.status
    throw e
  }
  return data
}
export function createPayload(o) {
  const amount = (o.total / 100).toFixed(2)
  return {
    type: 'online',
    total_amount: amount,
    external_reference: o.id,
    processing_mode: 'automatic',
    transactions: {
      payments: [
        { amount, payment_method: { id: 'pix', type: 'bank_transfer' }, expiration_time: 'PT30M' },
      ],
    },
    payer: { email: o.email },
  }
}
function validIdentity(o, m) {
  return (
    mpId(m?.id) &&
    m.external_reference === o.id &&
    (!o.mpId || o.mpId === m.id) &&
    (!m.type || m.type === 'online') &&
    (!m.country_code || m.country_code === 'BRA') &&
    (!m.currency_id || m.currency_id === 'BRL') &&
    cents(m.total_amount) === o.total
  )
}
export function reconcile(s, o, m, now = Date.now()) {
  check(
    validIdentity(o, m),
    'A identificação ou o valor da cobrança diverge do pedido. Verifique no Mercado Pago.',
    409,
  )
  const payments = m.transactions?.payments || []
  const p = payments[0] || {},
    pm = p.payment_method || {}
  const ss = [m.status, p.status, m.status_detail, p.status_detail]
  const refunded = ss.includes('refunded'),
    partial = ss.includes('partially_refunded')
  const disputed = ss.some((x) => chargeback.includes(x))
  const bad = negative.includes(m.status)
  if (!bad && !disputed && !refunded) {
    check(
      payments.length === 1 &&
        pm.id === 'pix' &&
        (!pm.type || pm.type === 'bank_transfer') &&
        cents(p.amount) === o.total,
      'O valor ou o método de pagamento não corresponde ao pedido.',
      409,
    )
  }
  check(
    !o.paymentId || !p.id || o.paymentId === p.id,
    'O identificador do pagamento diverge do pedido.',
    409,
  )
  const last = Date.parse(m.last_updated_date || m.date_last_updated)
  if (last && o.mpUpdated && last < o.mpUpdated) return o
  if (last) o.mpUpdated = last
  o.mpId = m.id
  if (p.id) o.paymentId = p.id
  if (p.reference_id) o.reference = String(p.reference_id)
  if (refunded || partial || disputed) {
    if (!['refunded', 'disputed'].includes(o.status))
      o.status = refunded ? 'refunded' : disputed ? 'disputed' : 'partial'
    delete o.pix
    delete o.visitor
  } else if (
    m.status === 'processed' &&
    m.status_detail === 'accredited' &&
    p.status === 'processed' &&
    p.status_detail === 'accredited'
  ) {
    for (const amount of [m.total_paid_amount, p.paid_amount]) {
      if (amount != null)
        check(cents(amount) === o.total, 'O valor recebido difere do total do pedido.', 409)
    }
    if (active(o) || o.released) {
      o.status = o.released ? 'review' : 'paid'
      o.paidAt = o.paidAt || last || now
      delete o.pix
      delete o.visitor
    }
  } else if (bad) {
    release(
      s,
      o,
      ss.includes('expired') || (Date.parse(p.date_of_expiration) || o.expires) <= now
        ? 'expired'
        : 'cancelled',
    )
  } else if (active(o)) {
    o.status = 'pending'
    const deadline = Date.parse(p.date_of_expiration)
    if (deadline) o.expires = deadline
    if (pm.qr_code && m.status === 'action_required') o.pix = String(pm.qr_code)
    if (m.status !== 'action_required') delete o.pix
  }
  return o
}
async function applyMP(id, data) {
  return change((s) => {
    const o = s.orders[id]
    check(o, 'Pedido não encontrado.', 404)
    return reconcile(s, o, data)
  })
}
export async function createPix(order) {
  if (order.mpId || !active(order)) return order
  let result
  try {
    result = await mp('', 'POST', order.key, createPayload(order))
  } catch (e) {
    // Resposta definitiva de recusa. Se houve timeout, reutilizar a mesma chave na próxima consulta.
    if ([400, 401, 403, 422].includes(e.mpStatus)) {
      await change((s) => {
        const o = s.orders[order.id]
        if (!o?.mpId && o?.status === 'creating') {
          release(s, o, 'cancelled')
          return true
        }
      })
      throw new Falha(422, 'Não foi possível gerar o Pix. Confira o e-mail ou fale com a Nena.')
    }
    throw e
  }
  return applyMP(order.id, result)
}
export async function sync(order, force = false) {
  if (!order.mpId) {
    if (active(order) && Date.now() < order.expires) return createPix(order)
    if (active(order))
      return change((s) => {
        const o = s.orders[order.id]
        if (!o.mpId && active(o)) release(s, o, 'expired')
        return o
      })
    return order
  }
  check(mpId(order.mpId), 'Identificação de cobrança inválida.')
  const path = '/' + order.mpId
  let data = await mp(path)
  if (
    active(order) &&
    validIdentity(order, data) &&
    data.status === 'action_required' &&
    (Date.parse(data.transactions?.payments?.[0]?.date_of_expiration) || order.expires) <= Date.now()
  ) {
    try {
      await mp(path + '/cancel', 'POST', randomUUID())
    } catch (e) {
      if (!e.mpStatus) throw e
    }
    data = await mp(path)
  }
  const copy = structuredClone(order)
  reconcile({ products: {} }, copy, data)
  // Evita regravar o banco em cada consulta de pagamento ainda pendente.
  if (!force && JSON.stringify(copy) === JSON.stringify(order)) return order
  return applyMP(order.id, data)
}
// Sem webhook obrigatório. O checkout consulta seu próprio pedido. O painel também
// reconcilia pendências, inclusive quando o comprador já fechou a aba.
const lastScan = new Map()
let lastCatalog = 0
export async function refreshOrders(admin = false) {
  let data = (await read()) || {}
  const now = Date.now()
  if (!admin && now - lastCatalog < 30000) return data
  if (!admin) lastCatalog = now
  if (lastScan.size > 2500) lastScan.clear()
  const due = Object.values(data.orders || {})
    .filter((o) => {
      if (!active(o) || (!o.mpId && o.expires > now)) return false
      if (!admin && o.expires > now) return false
      return now - (lastScan.get(o.id) || 0) > (admin ? 7000 : 28000)
    })
    .sort((a, b) => (lastScan.get(a.id) || 0) - (lastScan.get(b.id) || 0) || a.expires - b.expires)
    .slice(0, 8)
  if (!due.length) return data
  for (const o of due) lastScan.set(o.id, now)
  const results = await Promise.allSettled(due.map((o) => sync(o)))
  if (results.some((r) => r.status === 'rejected') && admin) {
    return { ...(await read()), syncWarning: true }
  }
  return (await read()) || {}
}
