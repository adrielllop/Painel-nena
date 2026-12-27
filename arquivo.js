// Este módulo só roda no servidor. Cada token usa uma área independente no Realtime Database.
// O token é enviado unicamente à API do Mercado Pago.
import { hkdfSync, createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
const DB = 'https://tupware-da-nena-default-rtdb.firebaseio.com'
export function storage(token) {
  if (typeof token !== 'string' || !token.trim()) throw new Error('Configure MP_ACCESS_TOKEN.')
  const keyFor = (purpose) =>
    Buffer.from(
      hkdfSync('sha256', Buffer.from(token.trim()), Buffer.from(DB + '/nena_v2'), Buffer.from(purpose), 32),
    )
  const id = keyFor('firebase-slot-v2').toString('hex')
  const key = keyFor('state-aead-v2')
  const url = DB + '/nena_v2/' + id + '.json'
  function pack(state, version) {
    const iv = randomBytes(12)
    const cipher = createCipheriv('aes-256-gcm', key, iv)
    cipher.setAAD(Buffer.from('nena:' + id + ':' + version))
    const bytes = Buffer.concat([cipher.update(JSON.stringify(state), 'utf8'), cipher.final()])
    return {
      v: version,
      iv: iv.toString('base64'),
      tag: cipher.getAuthTag().toString('base64'),
      body: bytes.toString('base64'),
    }
  }
  function unpack(blob) {
    if (blob === null) return null
    if (!Number.isSafeInteger(blob.v) || blob.v < 1) throw new Error('Versão inválida')
    const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(blob.iv, 'base64'), {
      authTagLength: 16,
    })
    decipher.setAAD(Buffer.from('nena:' + id + ':' + blob.v))
    decipher.setAuthTag(Buffer.from(blob.tag, 'base64'))
    const raw = Buffer.concat([decipher.update(Buffer.from(blob.body, 'base64')), decipher.final()])
    return JSON.parse(raw.toString('utf8'))
  }
  return { url, pack, unpack }
}
