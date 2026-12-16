import { randomUUID } from 'node:crypto'
import { readJSON } from '../../utils.js'
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { searchInMemory, countByDate, countByMunicipality } from '../../eventQuery.js'

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const IMAGE_ID_PATTERN = /^(?:avatars|posters)-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i



// Visitas: { idEvento: { 'AAAA-MM-DD': n } }. Se lee con fs (no con require) para que node --watch no reinicie en cada visita.
const VIEWS_FILE = path.join(__dirname, '../../event_views.json')
const views = (() => { try { return JSON.parse(fs.readFileSync(VIEWS_FILE, 'utf-8')) } catch { return {} } })()
let saveTimer = null
const saveViews = () => {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => fs.writeFile(VIEWS_FILE, JSON.stringify(views), () => {}), 2000)
}

const users = readJSON('./users.json')
// Los códigos de acceso están en el campo password de users.json y no se envían nunca al front
const publicUser = (user) => { if (!user) return null; const { password, ...rest } = user; return rest }
const events = readJSON('./events.json')
const user_links = readJSON('./user_links.json')
const users_events = readJSON('./user_events.json')
const solicitudes = readJSON('./solicitudes.json')

export class BackpackModel {

  static async getSeachUserByUsername(search) {
  console.log('Searching user:', search);
    if (!search) return [];
    
    const lowerSearch = search.toLowerCase();
    return users.filter(users =>
      users.username.toLowerCase().includes(lowerSearch)
    );
  }

  static async getEventdByTitle(search) {
  console.log('Searching event:', search);
    if (!search) return [];
    
    const lowerSearch = search.toLowerCase();
    return events.filter(events =>
      events.title.toLowerCase().includes(lowerSearch)
    );
  }

  static async getEvents () {
    return events
  }

  // Búsqueda con filtros (fechas, ubicación, radio, municipio, categoría, precio...)
  static async searchEvents (filters) {
    return searchInMemory(events, filters)
  }

  // Número de eventos por día / por municipio con los mismos filtros que la búsqueda
  static async getEventDensity (filters) {
    return countByDate(searchInMemory(events, { ...filters, limit: null, offset: 0 }).items)
  }

  static async getMunicipalityDensity (filters) {
    return countByMunicipality(searchInMemory(events, { ...filters, limit: null, offset: 0 }).items)
  }

  static async getSolicitudes () {
    return solicitudes
  }

  static async postSolicitud ({ solicitud }) {
    if (!solicitud) throw new Error('Solicitud is required')

    const numericIds = solicitudes
      .map(({ id }) => Number(id))
      .filter(Number.isInteger)
    const newSolicitud = {
      id: numericIds.length ? Math.max(...numericIds) + 1 : 1,
      ...solicitud,
      fecha_solicitud: new Date().toISOString(),
      estado: 'pendiente'
    }

    solicitudes.push(newSolicitud)
    const solicitudesPath = path.join(__dirname, '../../solicitudes.json')
    fs.writeFileSync(solicitudesPath, JSON.stringify(solicitudes, null, 2), 'utf-8')

    return newSolicitud
  }

  static async updateSolicitudEstado ({ id, estado }) {
    const solicitud = solicitudes.find(solicitud => String(solicitud.id) === id)
    if (!solicitud) return null

    solicitud.estado = estado
    const solicitudesPath = path.join(__dirname, '../../solicitudes.json')
    fs.writeFileSync(solicitudesPath, JSON.stringify(solicitudes, null, 2), 'utf-8')

    return solicitud
  }

  static async getEventsById ({ id }) {
    const event = events.find(event => event.id === id)
    return event || null
  }

  static async postEvent ({ event }) {
    if (!event) {
      throw new Error('Event is required');
    }
    const eventWithId = {
      id: randomUUID(),
      ...event
    }

    events.push(eventWithId);

    const eventsPath = path.join(__dirname, '../../events.json');
    fs.writeFileSync(eventsPath, JSON.stringify(events, null, 2), 'utf-8');

    return eventWithId;
  }

  static async updateEvent ({ id, user_uid, event }) {
    const existing = events.find(
      (item) => String(item.id) === String(id) && item.user_uid === user_uid
    )
    if (!existing) return null

    Object.assign(existing, event)
    if (!existing.endDate) delete existing.endDate // evento de un solo día
    const eventsPath = path.join(__dirname, '../../events.json')
    fs.writeFileSync(eventsPath, JSON.stringify(events, null, 2), 'utf-8')
    return existing
  }

  static async deleteEvent ({ id, user_uid }) {
    const index = events.findIndex(
      (item) => String(item.id) === String(id) && item.user_uid === user_uid
    )
    if (index === -1) return false

    events.splice(index, 1)
    const remainingUserEvents = users_events.filter(
      (item) => String(item.event_id) !== String(id)
    )
    if (remainingUserEvents.length !== users_events.length) {
      users_events.splice(0, users_events.length, ...remainingUserEvents)
      const userEventsPath = path.join(__dirname, '../../user_events.json')
      fs.writeFileSync(userEventsPath, JSON.stringify(users_events, null, 2), 'utf-8')
    }
    const eventsPath = path.join(__dirname, '../../events.json')
    fs.writeFileSync(eventsPath, JSON.stringify(events, null, 2), 'utf-8')
    return true
  }

  static async getAllUsers () {
    return users.filter(user => !['admin', 'suspendida'].includes(user.type)).map(publicUser)
  }

  static async postUser ({ user }) {
    if (!user) throw new Error('User is required')

    const numericIds = users
      .map(({ user_id }) => Number(user_id))
      .filter(Number.isInteger)
    const newUser = {
      user_id: numericIds.length ? Math.max(...numericIds) + 1 : 1,
      user_uid: randomUUID(),
      ...user,
      type: 'normal',
      created_at: new Date().toISOString()
    }

    users.push(newUser)
    const usersPath = path.join(__dirname, '../../users.json')
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf-8')

    return publicUser(newUser)
  }

  // --- Administración de organizadores (borrado lógico: type = 'suspendida') ---
  static async getOrganizers () {
    return users
      .filter(user => user.type !== 'admin')
      .map(({ password, ...user }) => ({ ...user, access_code: password }))
      .sort((a, b) => a.username.localeCompare(b.username))
  }

  static async setAdminFields ({ user_uid, fields }) {
    const user = users.find(user => user.user_uid === user_uid && user.type !== 'admin')
    if (!user) return null
    for (const column of ['type', 'password']) if (column in fields) user[column] = fields[column]
    fs.writeFileSync(path.join(__dirname, '../../users.json'), JSON.stringify(users, null, 2), 'utf-8')
    return publicUser(user)
  }

  static async getSuspendedUids () {
    return users.filter(user => user.type === 'suspendida').map(user => user.user_uid)
  }

  static async findUserByCode (code) {
    return publicUser(users.find(user => user.password === code))
  }

  static async getUserByUserUid ({ user_uid }) {
    const user = users.find(user => user.user_uid === user_uid)
    return publicUser(user)
  }

  static async saveImage ({ id, data }) {
    if (!IMAGE_ID_PATTERN.test(id)) throw new Error('Invalid image ID')
    const uploadsPath = path.join(__dirname, '../../public/uploads')
    fs.mkdirSync(uploadsPath, { recursive: true })
    fs.writeFileSync(path.join(uploadsPath, `${id}.jpg`), data)
  }

  static async getImage ({ id }) {
    if (!IMAGE_ID_PATTERN.test(id)) return null
    const imagePath = path.join(__dirname, '../../public/uploads', `${id}.jpg`)
    if (!fs.existsSync(imagePath)) return null
    return fs.readFileSync(imagePath)
  }

  static async updateUser ({ user_uid, fields }) {
    const user = users.find(user => user.user_uid === user_uid)
    if (!user) return null
    Object.assign(user, fields)
    const usersPath = path.join(__dirname, '../../users.json')
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf-8')
    return user
  }

  static async getEventsByUserUid ({ user_uid }) {
    const event = events.filter(event => event.user_uid === user_uid)
    return event || null
  }

    static async getUserByUserUid ({ user_uid }) {
    const user = users.find(user => user.user_uid === user_uid)
    return user || null
  }

  static async getUserLinksByUserUid ({ user_uid }) {
    const user_link = user_links.filter(user_link => user_link.user_uid === user_uid)
    return user_link || null
  }

  static async getUserLinksById ({ id }) {
    const user_link = user_links.find(user_link => user_link.id === id)
    return user_link || null
  }

  static async getUserEventsByUserUid ({ user_uid }) {
    const user_event = users_events.filter(user_event => user_event.user_uid === user_uid)
    return user_event || null
  }
  
  static async getUserEventsById ({ id }) {
    const user_event = users_events.filter(user_event => user_event.event_id === id)
    return user_event || null
  }

  // --- Visitas ---
  static async addEventView ({ id }) {
    const today = new Date().toISOString().slice(0, 10)
    views[id] ??= {}
    views[id][today] = (views[id][today] ?? 0) + 1
    saveViews()
  }

  static async getEventViews ({ days = null } = {}) {
    const since = days === null ? '' : new Date(Date.now() - days * 86400000).toISOString().slice(0, 10)
    return Object.fromEntries(Object.entries(views).map(([id, byDay]) => [
      id,
      Object.entries(byDay).filter(([day]) => day >= since).reduce((sum, [, n]) => sum + n, 0)
    ]))
  }
}
