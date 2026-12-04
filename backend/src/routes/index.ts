import { Router } from 'express'

const apiRouter = Router()

apiRouter.get('/', (_req, res) => {
  res.json({
    success: true,
    data: {
      service: 'Copa 5 Torneos API',
      version: '0.1.0',
    },
  })
})

export default apiRouter
