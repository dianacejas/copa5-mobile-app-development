import rateLimit from 'express-rate-limit'
import { env } from '../config/env.js'

const MINUTE = 60 * 1000

export const authLimiter = rateLimit({
  windowMs: MINUTE,
  limit: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiados intentos. Esperá un minuto antes de volver a probar.',
    error: {
      message: 'Demasiados intentos. Esperá un minuto antes de volver a probar.',
    },
  },
})

export const publicRegistrationLimiter = rateLimit({
  windowMs: 15 * MINUTE,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiadas solicitudes de inscripción desde esta conexión. Probá más tarde.',
    error: {
      message: 'Demasiadas solicitudes de inscripción desde esta conexión. Probá más tarde.',
    },
  },
})
