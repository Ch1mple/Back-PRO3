import { randomBytes, randomUUID } from 'node:crypto'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

// Autenticación sencilla: cada usuario tiene un código de acceso (campo "password" de users.json / tabla users).
// Al entrar con el código se crea una sesión. Se guarda también en sessions.json (que no se importa, así que
// no reinicia `node --watch`) para que sobreviva a los reinicios del servidor, p. ej. al guardar users.json.
const FILE = fileURLToPath(new URL('./sessions.json', import.meta.url))
const sessions = new Map(Object.entries((() => { try { return JSON.parse(fs.readFileSync(FILE, 'utf-8')) } catch { return {} } })()))
const save = () => { try { fs.writeFileSync(FILE, JSON.stringify(Object.fromEntries(sessions))) } catch {} }

export const generateCode = () => {
  const hex = randomBytes(6).toString('hex').toUpperCase() // 12 caracteres
  return hex.match(/.{4}/g).join('-')
}
export const normalizeCode = (code) => String(code ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')

export const startSession = (user) => {
  const token = randomUUID()
  sessions.set(token, { sub: user.user_uid, role: user.type === 'admin' ? 'admin' : 'user' })
  save()
  return token
}

export const requireAuth = (...roles) => (req, res, next) => {
  const user = sessions.get(req.headers.authorization?.replace(/^Bearer /, ''))
  if (!user) return res.status(401).json({ message: 'Sesión no válida. Vuelve a iniciar sesión.' })
  if (roles.length && !roles.includes(user.role)) return res.status(403).json({ message: 'No tienes permiso para hacer esto.' })
  req.user = user
  next()
}

// Cierra todas las sesiones de un usuario (al suspender la cuenta o cambiar su código)
export const endSessions = (uid) => {
  for (const [token, session] of sessions) if (session.sub === uid) sessions.delete(token)
  save()
}

// Sesión de la petición si trae un token válido (sin exigirlo)
export const sessionOf = (req) => sessions.get(req.headers.authorization?.replace(/^Bearer /, '')) ?? null
