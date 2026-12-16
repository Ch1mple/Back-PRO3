import { defaultPoster, listPosters, listAvatars, resolveLocalAsset } from '../assets.js'
import { randomUUID } from 'node:crypto'
import { sessionOf, endSessions, generateCode, normalizeCode, startSession } from '../auth.js'
import { IMAGE_RULES, jpegSize } from '../uploads.js'
import { municipalityFromLocation, resolveMunicipality } from '../catalog.js'
import { parseEventQuery, listMunicipalities, QueryError, requireDateRange, buildDailyDensity, buildMunicipalityDensity, normalizeEndDate } from '../eventQuery.js'
//import { validateBackpack, validatePartialBackpack } from '../schemas/backpacks.js'

// Controlador para manejar las rutas de nuestra bbdd

const badRequest = (message) => Object.assign(new Error(message), { status: 400 })

// Cartel de un evento: una imagen de la galería (se guarda su ruta relativa) o una URL http(s) externa
const checkPoster = (value) => {
  if (typeof value !== 'string' || !value.trim()) return null
  const local = resolveLocalAsset(value)
  if (local) {
    if (!local.exists || !/^\/backpack\/(posters\/|uploads\/posters-)/.test(local.path)) throw badRequest('El cartel elegido no existe en la galería.')
    return local.path
  }
  if (/^https?:\/\/\S+$/i.test(value.trim())) return value.trim()
  throw badRequest('El cartel debe ser una imagen de la galería o una URL http(s).')
}

export class BackpackController {
  constructor ({ backpackModel }) {
    this.backpackModel = backpackModel
  }

  getSeachUserByUsername = async (req, res) => {
    const { username } = req.params;
    const searchResults = await this.backpackModel.getSeachUserByUsername(username);
    res.json(searchResults);
  }

  getSearchEventByTitle = async (req, res) => {
    const { title } = req.params;
    const searchResults = await this.backpackModel.getEventdByTitle(title);
    res.json(searchResults);
  }

  // GET /events: sin parámetros devuelve todos los eventos; con parámetros aplica los filtros
  // (from, to, lat, lng, radius, municipality, category, free, maxPrice, q, sort, limit, offset)
  // Los eventos de organizadores suspendidos no se muestran
  visibleEvents = async (events) => {
    const hidden = new Set(await this.backpackModel.getSuspendedUids())
    return hidden.size ? events.filter((event) => !hidden.has(event.user_uid)) : events
  }

  getEvents = async (req, res) => {
    try {
      if (Object.keys(req.query).length === 0) {
        return res.json(await this.visibleEvents(await this.backpackModel.getEvents()))
      }
      const filters = parseEventQuery(req.query)
      const { items, total } = await this.backpackModel.searchEvents(filters)
      const visible = await this.visibleEvents(items)
      res.set('X-Total-Count', String(total - (items.length - visible.length)))
      res.set('Access-Control-Expose-Headers', 'X-Total-Count')
      res.json(visible)
    } catch (error) {
      res.status(error.status ?? 500).json({ message: error.message })
    }
  }

  // GET /events/density: nº de eventos de cada día del rango (from y to obligatorios) con los mismos filtros que /events
  getEventDensity = async (req, res) => {
    try {
      const filters = parseEventQuery(req.query)
      requireDateRange(filters)
      const rows = await this.backpackModel.getEventDensity(filters)
      res.json(buildDailyDensity(rows, filters.from, filters.to))
    } catch (error) {
      res.status(error.status ?? 500).json({ message: error.message })
    }
  }

  // GET /events/density/municipalities: nº de eventos de cada municipio (order=asc|desc, por defecto asc: menos competencia primero)
  getMunicipalityDensity = async (req, res) => {
    try {
      const filters = parseEventQuery(req.query)
      const order = String(req.query.order ?? 'asc')
      if (!['asc', 'desc'].includes(order)) throw new QueryError('order debe ser asc o desc.')
      const rows = await this.backpackModel.getMunicipalityDensity(filters)
      res.json(buildMunicipalityDensity(rows, order))
    } catch (error) {
      res.status(error.status ?? 500).json({ message: error.message })
    }
  }

  getMunicipalities = async (req, res) => {
    res.json(listMunicipalities())
  }

  postEvent = async (req, res) => {
  const event = req.body; 
  if (!event) {
    return res.status(400).json({ message: 'Event is required.' });
  }
  // Si no se envía imagen, se asigna un póster automático según la categoría
  try {
    event.poster = checkPoster(event.poster) ?? defaultPoster(event.category)
  } catch (error) {
    return res.status(error.status ?? 500).json({ message: error.message })
  }
  try { normalizeEndDate(event) } catch (error) { return res.status(400).json({ message: error.message }) }
  // El municipio se deduce de la ubicación (o de las coordenadas) si no se envía
  const municipality = resolveMunicipality(event.municipality) ?? municipalityFromLocation(event)
  if (municipality) event.municipality = municipality
  else delete event.municipality
  try {
    const newEvent = await this.backpackModel.postEvent({ event });
    res.status(201).json(newEvent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

updateEvent = async (req, res) => {
  const { user_uid, ...event } = req.body ?? {}
  if (typeof user_uid !== 'string' || !user_uid.trim()) {
    return res.status(400).json({ message: 'user_uid es obligatorio.' })
  }

  if (!event.title || !event.description || !event.date || !event.location) {
    return res.status(400).json({ message: 'Título, descripción, fecha y ubicación son obligatorios.' })
  }

  try { normalizeEndDate(event) } catch (error) { return res.status(400).json({ message: error.message }) }
  const municipality = resolveMunicipality(event.municipality) ?? municipalityFromLocation(event)
  if (municipality) event.municipality = municipality
  else delete event.municipality
  try {
    event.poster = checkPoster(event.poster) ?? defaultPoster(event.category)
  } catch (error) {
    return res.status(error.status ?? 500).json({ message: error.message })
  }

  try {
    const updatedEvent = await this.backpackModel.updateEvent({
      id: req.params.id,
      user_uid: user_uid.trim(),
      event
    })
    if (!updatedEvent) return res.status(404).json({ message: 'Event not found.' })
    res.json(updatedEvent)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

deleteEvent = async (req, res) => {
  const { user_uid } = req.body ?? {}
  if (typeof user_uid !== 'string' || !user_uid.trim()) {
    return res.status(400).json({ message: 'user_uid es obligatorio.' })
  }

  try {
    const deleted = await this.backpackModel.deleteEvent({
      id: req.params.id,
      user_uid: user_uid.trim()
    })
    if (!deleted) return res.status(404).json({ message: 'Event not found.' })
    res.json({ message: 'Event deleted.' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

  getSolicitudes = async (req, res) => {
    try {
      const solicitudes = await this.backpackModel.getSolicitudes()
      res.json(solicitudes)
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  }

  postSolicitud = async (req, res) => {
    const { nombre, descripcion, contacto } = req.body ?? {}
    if (![nombre, descripcion, contacto].every(value => typeof value === 'string' && value.trim())) {
      return res.status(400).json({
        message: 'nombre, descripcion y contacto son obligatorios y deben ser texto.'
      })
    }

    try {
      const solicitud = await this.backpackModel.postSolicitud({
        solicitud: {
          nombre: nombre.trim(),
          descripcion: descripcion.trim(),
          contacto: contacto.trim()
        }
      })
      res.status(201).json(solicitud)
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  }

  updateSolicitudEstado = async (req, res) => {
    const { id } = req.params
    const { estado } = req.body ?? {}
    const estadosPermitidos = ['pendiente', 'aceptada', 'cancelada']

    if (!estadosPermitidos.includes(estado)) {
      return res.status(400).json({
        message: `estado debe ser uno de estos valores: ${estadosPermitidos.join(', ')}.`
      })
    }

    try {
      const solicitud = await this.backpackModel.updateSolicitudEstado({ id, estado })
      if (!solicitud) return res.status(404).json({ message: 'Solicitud not found' })
      res.json(solicitud)
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  }
  
  // GET /images/posters y /images/avatars: galerías entre las que elige el organizador
  getPosterGallery = (req, res) => res.json(listPosters())
  getAvatarGallery = (req, res) => res.json(listAvatars())

  // PATCH /users/:user_uid: el organizador edita su nombre, descripción y avatar (de la galería)
  updateUser = async (req, res) => {
    const { user_uid } = req.params
    const { username, description, img_url } = req.body ?? {}
    const fields = {}

    try {
      const current = await this.backpackModel.getUserByUserUid({ user_uid })
      if (!current) return res.status(404).json({ message: 'User not found' })

      if (username !== undefined) {
        if (typeof username !== 'string' || !username.trim()) throw badRequest('El nombre es obligatorio.')
        if (username.trim().length > 50) throw badRequest('El nombre no puede superar los 50 caracteres.')
        fields.username = username.trim()
      }

      if (description !== undefined) {
        if (typeof description !== 'string') throw badRequest('La descripción debe ser texto.')
        if (description.trim().length > 500) throw badRequest('La descripción no puede superar los 500 caracteres.')
        fields.description = description.trim()
      }

      if (img_url !== undefined) {
        const local = resolveLocalAsset(img_url)
        if (local) {
          if (!local.exists || !/^\/backpack\/(avatars\/|uploads\/avatars-)/.test(local.path)) throw badRequest('El avatar elegido no existe en la galería.')
          fields.img_url = local.path
        } else if (img_url !== current.img_url) {
          // Solo se admite una imagen externa si ya era la del usuario (p. ej. los avatares antiguos)
          throw badRequest('El avatar debe ser una imagen de la galería o una subida por ti.')
        }
      }

      if (Object.keys(fields).length === 0) throw badRequest('No hay cambios que guardar.')
      res.json(await this.backpackModel.updateUser({ user_uid, fields }))
    } catch (error) {
      res.status(error.status ?? 500).json({ message: error.message })
    }
  }

  // POST /images/:kind  { user_uid, data (JPEG en base64) }
  uploadImage = async (req, res) => {
    const { kind } = req.params
    const rules = IMAGE_RULES[kind]
    if (!rules) return res.status(404).json({ message: 'Tipo de imagen no válido.' })
    const { user_uid, data } = req.body ?? {}
    if (typeof user_uid !== 'string' || !await this.backpackModel.getUserByUserUid({ user_uid })) {
      return res.status(403).json({ message: 'Usuario no autorizado.' })
    }
    if (typeof data !== 'string' || !data) return res.status(400).json({ message: 'Falta la imagen.' })
    const buffer = Buffer.from(data, 'base64')
    if (buffer.length > rules.maxBytes) return res.status(413).json({ message: 'La imagen es demasiado grande.' })
    const size = jpegSize(buffer)
    if (!size) return res.status(400).json({ message: 'El archivo no es una imagen JPEG válida.' })
    if (size.width < rules.minWidth || size.height < rules.minHeight || size.width > rules.maxWidth || size.height > rules.maxHeight) {
      return res.status(400).json({ message: 'Las dimensiones de la imagen no son válidas.' })
    }
    const id = `${kind}-${randomUUID()}`
    await this.backpackModel.saveImage({ id, data: buffer })
    res.status(201).json({ url: `/backpack/uploads/${id}.jpg` })
  }

  getUpload = async (req, res) => {
    const data = await this.backpackModel.getImage({ id: req.params.file.replace(/\.jpg$/, '') })
    if (!data) return res.status(404).json({ message: 'Imagen no encontrada.' })
    res.set({ 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' }).send(data)
  }

  // POST /auth/login  { code }
  login = async (req, res) => {
    const user = await this.backpackModel.findUserByCode(normalizeCode(req.body?.code).match(/.{1,4}/g)?.join('-'))
    if (!user) return res.status(401).json({ message: 'Código de acceso incorrecto.' })
    if (user.type === 'suspendida') return res.status(403).json({ message: 'Esta cuenta está suspendida. Contacta con el administrador.' })
    res.json({ token: startSession(user), user })
  }

  // GET /auth/me: comprueba que la sesión sigue activa
  me = async (req, res) => {
    const user = await this.backpackModel.getUserByUserUid({ user_uid: req.user.sub })
    if (!user) return res.status(401).json({ message: 'La cuenta ya no existe.' })
    res.json({ user })
  }

  // --- Panel de administración: organizadores ---
  getOrganizers = async (req, res) => res.json(await this.backpackModel.getOrganizers())

  // PATCH /admin/organizers/:user_uid  { suspended: true | false }
  setOrganizerSuspended = async (req, res) => {
    const { user_uid } = req.params
    if (typeof req.body?.suspended !== 'boolean') return res.status(400).json({ message: 'suspended debe ser true o false.' })
    const user = await this.backpackModel.setAdminFields({ user_uid, fields: { type: req.body.suspended ? 'suspendida' : 'normal' } })
    if (!user) return res.status(404).json({ message: 'Organizador no encontrado.' })
    if (req.body.suspended) endSessions(user_uid)
    res.json(user)
  }

  // POST /admin/organizers/:user_uid/code: genera un código nuevo (el anterior deja de valer)
  regenerateOrganizerCode = async (req, res) => {
    const { user_uid } = req.params
    const code = generateCode()
    const user = await this.backpackModel.setAdminFields({ user_uid, fields: { password: code } })
    if (!user) return res.status(404).json({ message: 'Organizador no encontrado.' })
    endSessions(user_uid)
    res.json({ ...user, access_code: code })
  }

  // POST /events/:id/view: suma una visita (no cuenta al autor ni al administrador; máx. 1 por IP y evento cada 10 min)
  viewEvent = async (req, res) => {
    const { id } = req.params
    const event = await this.backpackModel.getEventsById({ id })
    if (!event) return res.status(404).json({ message: 'Evento no encontrado.' })
    const session = sessionOf(req)
    const key = `${req.ip}|${id}`
    if (session?.role === 'admin' || session?.sub === event.user_uid || Date.now() - (this.recentViews.get(key) ?? 0) < 10 * 60 * 1000) {
      return res.status(204).end()
    }
    this.recentViews.set(key, Date.now())
    if (this.recentViews.size > 5000) this.recentViews.clear()
    await this.backpackModel.addEventView({ id })
    res.status(204).end()
  }
  recentViews = new Map()

  // GET /events/featured?limit=6: destacados automáticos = próximos eventos con más visitas en 30 días.
  // Si faltan, se completan con los marcados como destacados a mano y con los más cercanos en fecha.
  getFeaturedEvents = async (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 6, 1), 12)
    const today = new Date().toISOString().slice(0, 10)
    const hidden = new Set(await this.backpackModel.getSuspendedUids())
    const upcoming = (await this.backpackModel.getEvents()).filter((e) => (e.endDate ?? e.date) >= today && !hidden.has(e.user_uid))
    const views = await this.backpackModel.getEventViews({ days: 30 })
    const byViews = upcoming.filter((e) => (views[e.id] ?? 0) > 0).sort((a, b) => views[b.id] - views[a.id] || a.date.localeCompare(b.date))
    const rest = upcoming.filter((e) => !byViews.includes(e)).sort((a, b) => (b.label === 'hot') - (a.label === 'hot') || a.date.localeCompare(b.date))
    res.json([...byViews, ...rest].slice(0, limit).map((e) => ({ ...e, views: views[e.id] ?? 0 })))
  }

  // GET /stats/events: visitas de los eventos del organizador con sesión iniciada
  getMyEventStats = async (req, res) => {
    const mine = await this.backpackModel.getEventsByUserUid({ user_uid: req.user.sub })
    const [total, d30, d7] = await Promise.all([null, 30, 7].map((days) => this.backpackModel.getEventViews({ days })))
    const events = (mine ?? []).map((e) => ({ id: e.id, title: e.title, date: e.date, endDate: e.endDate ?? null, views_total: total[e.id] ?? 0, views_30d: d30[e.id] ?? 0, views_7d: d7[e.id] ?? 0 }))
      .sort((a, b) => b.views_30d - a.views_30d || b.views_total - a.views_total)
    res.json({ totals: { views_total: events.reduce((n, e) => n + e.views_total, 0), views_30d: events.reduce((n, e) => n + e.views_30d, 0), views_7d: events.reduce((n, e) => n + e.views_7d, 0) }, events })
  }

  getAllUsers = async (req, res) => {
    const users = await this.backpackModel.getAllUsers()
    res.json(users)
  } 

  postUser = async (req, res) => {
    const { nombre } = req.body ?? {}
    if (typeof nombre !== 'string' || !nombre.trim()) {
      return res.status(400).json({
        message: 'nombre es obligatorio y debe ser texto.'
      })
    }

    try {
      const access = generateCode()
      const user = await this.backpackModel.postUser({
        user: { username: nombre.trim(), password: access }
      })
      res.status(201).json({ ...user, access_code: access })
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  }



  getById = async (req, res) => {
    const { id } = req.params
    const backpack = await this.backpackModel.getById({ id })
    if (backpack) return res.json(backpack)
    res.status(404).json({ message: 'Backpack not found' })
  }



  getUserByUserUid = async (req, res) => {
    const { user_uid } = req.params
    const user = await this.backpackModel.getUserByUserUid({ user_uid })
    if (user) return res.json(user)
    res.status(404).json({ message: 'User not found' })
  }

  getEventsByUserUid = async (req, res) => {
    const { user_uid } = req.params
    const event = await this.backpackModel.getEventsByUserUid({ user_uid })
    if (event) return res.json(event)
    res.status(404).json({ message: 'Events not found' })
  }

  getEventsById = async (req, res) => {
    const { id } = req.params
    const event = await this.backpackModel.getEventsById({ id })
    if (event) return res.json(event)
    res.status(404).json({ message: 'Event not found' })
  }

  getUserLinksByUserUid = async (req, res) => {
    const { user_uid } = req.params
    const user_link = await this.backpackModel.getUserLinksByUserUid({ user_uid })
    if (user_link) return res.json(user_link)
    res.status(404).json({ message: 'UserLinks not found' })
  }

  getUserLinksById = async (req, res) => {
    const { id } = req.params
    const user_link = await this.backpackModel.getUserLinksById({ id })
    if (user_link) return res.json(user_link)
    res.status(404).json({ message: 'UserLinks not found' })
  }

  getUserByUserUid = async (req, res) => {
    const { user_uid } = req.params
    const user = await this.backpackModel.getUserByUserUid({ user_uid })
    if (user) return res.json(user)
    res.status(404).json({ message: 'User not found' })
  }

  getUserEventsByUserUid = async (req, res) => {
    const { user_uid } = req.params
    const user_event = await this.backpackModel.getUserEventsByUserUid({ user_uid })
    if (user_event) return res.json(user_event)
    res.status(404).json({ message: 'UserEvents not found' })
  }
  
  getUserEventsById = async (req, res) => {
    const { id } = req.params
    const user_event = await this.backpackModel.getUserEventsById({ id })
    if (user_event) return res.json(user_event)
    res.status(404).json({ message: 'UserEvents not found' })
  }


/*
  create = async (req, res) => {
    //const result = validateBackpack(req.body)

    if (!result.success) {
    // 422 Unprocessable Entity
      return res.status(400).json({ error: JSON.parse(result.error.message) })
    }

    const newBackpack = await this.backpackModel.create({ input: result.data })

    res.status(201).json(newBackpack)
  }

  delete = async (req, res) => {
    const { id } = req.params

    const result = await this.backpackModel.delete({ id })

    if (result === false) {
      return res.status(404).json({ message: 'Backpack not found' })
    }

    return res.json({ message: 'Backpack deleted' })
  }

  update = async (req, res) => {
    //const result = validatePartialBackpack(req.body)

    if (!result.success) {
      return res.status(400).json({ error: JSON.parse(result.error.message) })
    }

    const { id } = req.params

    const updatedBackpack = await this.backpackModel.update({ id, input: result.data })

    return res.json(updatedBackpack)
  }
*/
}
