import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { timingSafeEqual } from 'node:crypto'
import router from './routes/nft.routes.js'
export function createApp({
  token = process.env.VAULT_ADMIN_TOKEN,
  limit = 120,
} = {}) {
  const app = express()
  app.disable('x-powered-by')
  app.set('query parser', 'simple')
  if (process.env.TRUSTED_PROXY_CIDRS)
    app.set(
      'trust proxy',
      process.env.TRUSTED_PROXY_CIDRS.split(',').map((s) => s.trim()),
    )
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
  const throttle = (max) =>
    rateLimit({
      windowMs: 60000,
      limit: max,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { message: 'Too many requests' },
    })
  app.use(throttle(limit))
  const origin =
    process.env.PUBLIC_ORIGIN ||
    process.env.CLIENT_URL ||
    'https://pixelvault-three.vercel.app'
  app.use(cors({ origin, methods: ['GET', 'HEAD'], credentials: false }))
  const writes = throttle(12)
  app.use((req, res, next) => {
    if (['GET', 'HEAD'].includes(req.method)) return next()
    if (!['POST', 'PUT', 'DELETE'].includes(req.method))
      return res.sendStatus(405)
    res.set('Cache-Control', 'no-store')
    return writes(req, res, () => {
      if (!token || token.length < 32 || req.headers.origin)
        return res.sendStatus(403)
      const expected = Buffer.from('Bearer ' + token),
        actual = Buffer.from(req.get('Authorization') || '')
      if (
        actual.length !== expected.length ||
        !timingSafeEqual(actual, expected)
      )
        return res.sendStatus(401)
      if (req.method !== 'DELETE' && !req.is('application/json'))
        return res.sendStatus(415)
      next()
    })
  })
  app.use(
    '/api/nfts',
    express.json({ limit: '12kb', inflate: false, strict: true }),
    router,
  )
  app.use((req, res) => res.sendStatus(404))
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err)
    const code = [400, 413, 415].includes(err.status) ? err.status : 500
    res
      .status(code)
      .json({
        message: code === 500 ? 'Service unavailable' : 'Invalid request',
      })
  })
  return app
}
