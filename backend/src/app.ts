import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import apiRouter from './routes/index.js'
import { env } from './config/env.js'
import { errorHandler, notFoundHandler } from './middleware/error.js'
import { sanitizeInput } from './middleware/sanitize.js'
import { AppError } from './utils/AppError.js'

export const app = express()

if (env.TRUST_PROXY !== undefined && env.TRUST_PROXY.length > 0) {
  const hops = Number(env.TRUST_PROXY)
  app.set('trust proxy', Number.isNaN(hops) ? env.TRUST_PROXY : hops)
}

app.disable('x-powered-by')
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))

const CAPACITOR_ORIGINS = ['capacitor://localhost', 'http://localhost', 'https://localhost']

const configuredOrigins = (env.CORS_ORIGINS ?? env.WEB_BASE_URL)
  .split(',')
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0)

const allowedOrigins = new Set([...configuredOrigins, env.WEB_BASE_URL, ...CAPACITOR_ORIGINS])

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true)
        return
      }
      callback(new AppError(403, 'Origen no permitido por CORS'))
    },
    credentials: true,
  })
)

app.use(express.json({ limit: '2mb' }))
app.use(sanitizeInput)

app.get('/api/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok' } })
})

app.use('/api', apiRouter)

app.use(notFoundHandler)
app.use(errorHandler)
