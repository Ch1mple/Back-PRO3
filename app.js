import express, { json } from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createBackpackRouter } from './routes/backpack.js'
import { corsMiddleware } from './middlewares/cors.js'
import { absolutizeAssets } from './assets.js'
//import 'dotenv/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Convierte las rutas de imágenes locales (/backpack/posters/..., /backpack/avatars/...) en URLs absolutas
const assetUrls = (req, res, next) => {
  const baseUrl = process.env.PUBLIC_URL ?? `${req.protocol}://${req.get('host')}`
  const send = res.json.bind(res)
  res.json = (body) => send(absolutizeAssets(body, baseUrl))
  next()
}

// Middleware para loguear peticiones
const requestLogger = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} - IP: ${ip}`)
  next()
}

// Middleware para loguear conexiones rechazadas (usado para debug)
const rejectionLogger = (err, req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress
  console.error(`[${new Date().toISOString()}] ❌ Conexión rechazada - IP: ${ip} - Error: ${err.message}`)
  res.status(err.status || 500).json({ message: err.message, error: err.message })
}

export const createApp = ({ backpackModel }) => {
  const app = express()
  app.set('trust proxy', true)
  // Solo la subida de imágenes admite cuerpos grandes (CORS antes, para que el error 413 llegue al front)
  app.use('/backpack/images', corsMiddleware(), json({ limit: '2mb' }))
  app.use(json())
  app.use(requestLogger)
  app.use(corsMiddleware())
  app.disable('x-powered-by')

  // Imágenes estáticas: pósters de eventos y avatares de organizadores
  const staticOptions = { maxAge: '7d' }
  app.use('/backpack/posters', express.static(path.join(__dirname, 'public', 'posters'), staticOptions))
  app.use('/backpack/avatars', express.static(path.join(__dirname, 'public', 'avatars'), staticOptions))

  app.use(assetUrls)
  app.use('/backpack', createBackpackRouter({ backpackModel }))

  app.use(rejectionLogger)

  const PORT = process.env.PORT ?? 1234

  app.listen(PORT, () => {
    console.log(`server listening on port http://localhost:${PORT}`)
  })
}
