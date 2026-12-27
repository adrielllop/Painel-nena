import express from 'express'
import { Falha, check } from './dados.js'
import { readFileSync } from 'node:fs'
// Somente estes arquivos podem ser baixados. Leituras explícitas para o empacotador da Vercel.
const files = {
  'index.html': () => readFileSync(new URL('./index.html', import.meta.url)),
  'estilo.css': () => readFileSync(new URL('./estilo.css', import.meta.url)),
  'tela.js': () => readFileSync(new URL('./tela.js', import.meta.url)),
  'base.js': () => readFileSync(new URL('./base.js', import.meta.url)),
  'base.css': () => readFileSync(new URL('./base.css', import.meta.url)),
  'nena.webp': () => readFileSync(new URL('./nena.webp', import.meta.url)),
  'amostras.webp': () => readFileSync(new URL('./amostras.webp', import.meta.url)),
  'nunito.woff2': () => readFileSync(new URL('./nunito.woff2', import.meta.url)),
  'lobster.woff2': () => readFileSync(new URL('./lobster.woff2', import.meta.url)),
  'dm.woff2': () => readFileSync(new URL('./dm.woff2', import.meta.url)),
  'LICENCAS.txt': () => readFileSync(new URL('./LICENCAS.txt', import.meta.url)),
}
export function base(app, admin = false) {
  app.disable('x-powered-by')
  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'X-Frame-Options': 'DENY',
      'Content-Security-Policy':
        "default-src 'self'; img-src 'self' data: https:; font-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; script-src 'self'; base-uri 'none'; object-src 'none'; form-action 'self'; frame-ancestors 'none'",
      'Cache-Control': 'private, no-store',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    })
    if (admin) res.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
    next()
  })
  for (const [name, get] of Object.entries(files)) {
    app.get(name === 'index.html' ? ['/', '/index.html'] : '/' + name, (req, res) => {
      if (name.endsWith('.webp') || name.endsWith('.woff2'))
        res.set('Cache-Control', 'public, max-age=86400')
      res.type(name.split('.').pop()).send(get())
    })
  }
  app.use(express.json({ limit: '24kb' }))
  app.use('/api', (req, res, next) => {
    if (req.method !== 'GET') {
      check(req.is('application/json') && req.get('x-nena') === '1', 'Origem inválida.', 403)
      if (req.get('origin'))
        check(
          req.get('origin') === (process.env.VERCEL ? 'https' : 'http') + '://' + req.get('host'),
          'Origem inválida.',
          403,
        )
    }
    next()
  })
}
const quotas = new Map()
export function ip(req) {
  const value = process.env.VERCEL
    ? req.get('x-vercel-forwarded-for') || req.get('x-forwarded-for')
    : req.socket.remoteAddress
  return (value || 'local').split(',')[0].trim()
}
export const limit = (type, max) => (req, res, next) => {
  const key = type + ip(req),
    now = Date.now()
  if (quotas.size > 8000) quotas.clear()
  let v = quotas.get(key)
  if (!v || v.until <= now) {
    v = { n: 0, until: now + 60000 }
    quotas.set(key, v)
  }
  check(++v.n <= max, 'Aguarde um minuto antes de tentar de novo.', 429)
  next()
}
export function finish(app) {
  app.use((req, res) => res.status(404).json({ error: 'Página não encontrada.' }))
  app.use((e, req, res, next) => {
    if (res.headersSent) return next(e)
    if (e instanceof Falha) return res.status(e.status).json({ error: e.message })
    if (e.type === 'entity.parse.failed' || e.type === 'entity.too.large')
      return res.status(400).json({ error: 'Dados inválidos.' })
    console.error('Erro interno', e.name, e.code || '', req.path.split('/')[1])
    res.status(503).json({ error: 'Serviço temporariamente indisponível. Tente de novo em instantes.' })
  })
}
