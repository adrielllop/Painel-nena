// Estes testes usam dados fictícios, sem conexão com o Firebase ou o Mercado Pago.
import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { reserve, validateCheckout, newProductId } from './dados.js'
import { reconcile, createPayload } from './pix.js'

function sample() {
  const id = newProductId()
  const state = {
    products: { [id]: { id, name: 'Pote', price: 3499, stock: 1, visible: true, version: 1 } },
    orders: {},
    settings: {},
  }
  const buyer = validateCheckout({
    name: 'Teste',
    email: 'teste@example.com',
    attempt: randomUUID(),
    accepted: true,
    revision: 0,
    lines: [{ id, qty: 1, price: 3499 }],
  })
  const order = reserve(state, buyer, 'anonimo')
  const mp = {
    ...createPayload(order),
    id: 'ORD12345678901234567890',
    status: 'processed',
    status_detail: 'accredited',
  }
  Object.assign(mp.transactions.payments[0], {
    status: 'processed',
    status_detail: 'accredited',
    id: 'PAY12345',
  })
  return { state, buyer, p: state.products[id], order, mp }
}
test('o Pix cobra só os produtos com duas casas decimais', () => {
  const { mp, order } = sample()
  assert.equal(mp.total_amount, '34.99')
  assert.equal(mp.external_reference, order.id)
  assert.equal(mp.transactions.payments[0].payment_method.id, 'pix')
  assert.equal(mp.transactions.payments[0].expiration_time, 'PT30M')
})
test('repetir uma compra reutiliza o pedido e impede segunda reserva da última unidade', () => {
  const { order, state, buyer, p } = sample()
  assert.equal(reserve(state, buyer, 'anonimo').id, order.id)
  assert.throws(() => reserve(state, { ...buyer, attempt: randomUUID() }, 'anonimo'), /Estoque/)
  assert.equal(p.stock, 0)
})
test('rejeita unidades negativas, item repetido, alteração de preço e ausência de consentimento', () => {
  const { state, buyer } = sample(),
    line = buyer.lines[0]
  const input = { ...buyer, accepted: true }
  assert.throws(() => validateCheckout({ ...input, lines: [{ ...line, qty: -1 }] }))
  assert.throws(() => validateCheckout({ ...input, lines: [line, line] }))
  assert.throws(() => validateCheckout({ ...input, accepted: false }))
  assert.throws(
    () => reserve(state, { ...buyer, attempt: randomUUID(), lines: [{ ...line, price: 1 }] }, 'anonimo'),
    /preço/,
  )
})
test('uma confirmação precisa coincidir com pedido, método, valor e crédito', () => {
  const { state, order, mp } = sample()
  for (const change of [
    { external_reference: 'outro' },
    { country_code: 'ARG' },
    { currency_id: 'USD' },
    { total_amount: '1.00' },
    { total_paid_amount: '1.00' },
  ]) {
    assert.throws(() => reconcile(state, order, { ...mp, ...change }))
  }
  const p = mp.transactions.payments[0]
  p.payment_method.id = 'visa'
  assert.throws(() => reconcile(state, order, mp))
  p.payment_method.id = 'pix'
  p.status = 'processing'
  reconcile(state, order, mp)
  assert.equal(order.status, 'pending')
  p.status = 'processed'
  reconcile(state, order, mp)
  assert.equal(order.status, 'paid')
})
test('confirmação duplicada e aviso antigo não dão baixa dupla nem desfazem um pagamento', () => {
  const { order, state, p, mp } = sample()
  reconcile(state, order, mp)
  reconcile(state, order, mp)
  reconcile(state, order, { ...mp, status: 'action_required' })
  assert.equal(order.status, 'paid')
  assert.equal(p.stock, 0)
  reconcile(state, order, { ...mp, status: 'refunded' })
  assert.equal(order.status, 'refunded')
  assert.equal(p.stock, 0)
})
test('Pix expirado libera a unidade uma única vez e pagamento tardio fica em revisão', () => {
  const { state, order, p, mp } = sample()
  const expired = { ...mp, status: 'canceled', status_detail: 'expired' }
  reconcile(state, order, expired)
  reconcile(state, order, expired)
  assert.equal(p.stock, 1)
  assert.equal(order.status, 'expired')
  reconcile(state, order, mp)
  assert.equal(order.status, 'review')
})
import { storage } from './arquivo.js'
test('conteúdo cifrado, verificação e espaços separados por credencial', () => {
  const token = randomUUID(),
    a = storage(token),
    b = storage(randomUUID()),
    original = { id: 'EXEMPLO', email: 'cliente@example.com' }
  const record = a.pack(original, 1)
  assert.notEqual(a.url, b.url)
  assert.ok(!a.url.includes(token))
  assert.ok(!JSON.stringify(record).includes(original.email))
  assert.deepEqual(a.unpack(record), original)
  assert.throws(() => a.unpack({ ...record, v: 3 }))
  assert.throws(() => b.unpack(record))
  assert.throws(() => a.unpack({ ...record, body: record.body.slice(4) }))
  assert.throws(() => storage(''))
})
