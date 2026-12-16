import 'dotenv/config'
import mysql from 'mysql2/promise'
import { randomUUID } from 'crypto'
import { expandDays } from '../../eventQuery.js'

const parsePort = (value) => {
  const port = Number(value)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('DB_PORT must be an integer between 1 and 65535')
  }
  return port
}

const databaseUrl = process.env.DATABASE_URL
let connectionConfig

if (databaseUrl) {
  const url = new URL(databaseUrl)
  if (url.protocol !== 'mysql:' || !url.hostname || !url.username || !url.password || !url.pathname.slice(1)) {
    throw new Error('DATABASE_URL must be a complete mysql:// connection URL')
  }

  connectionConfig = {
    host: url.hostname,
    port: parsePort(url.port || 4000),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1))
  }
} else {
  const user = process.env.DB_USER || process.env.DB_USERNAME
  const missingVariables = []
  if (!process.env.DB_HOST) missingVariables.push('DB_HOST')
  if (!user) missingVariables.push('DB_USER or DB_USERNAME')
  if (!process.env.DB_PASSWORD) missingVariables.push('DB_PASSWORD')
  if (missingVariables.length) {
    throw new Error(`Missing database environment variables: ${missingVariables.join(', ')}`)
  }

  connectionConfig = {
    host: process.env.DB_HOST,
    port: parsePort(process.env.DB_PORT || 4000),
    user,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || process.env.DB_DATABASE || 'backpack'
  }
}

export const connection = await mysql.createConnection({
  ...connectionConfig,
  // DB_SSL=false permite usar una BBDD local sin TLS (solo para desarrollo)
  ssl: process.env.DB_SSL === 'false' ? undefined : {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true
  }
})

export class BackpackModel {
  // mysql2 devuelve las columnas DATE como Date a medianoche en hora local; toISOString() las pasaría a UTC
  // y en husos con horario de verano (p. ej. Canarias) la fecha podría salir un día antes.
  static dateToString(date) {
    const pad = (n) => String(n).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  }

  static eventFromRow(row) {
    if (!row) return null
    const event = {
      id: row.id,
      title: row.title,
      description: row.description,
      date: row.event_date instanceof Date
        ? BackpackModel.dateToString(row.event_date)
        : row.event_date,
      ...(row.event_end_date ? { endDate: row.event_end_date instanceof Date ? BackpackModel.dateToString(row.event_end_date) : String(row.event_end_date).slice(0, 10) } : {}),
      location: row.location,
      municipality: row.municipality,
      poster: row.poster,
      category: row.category,
      user_uid: row.user_uid,
      ...(row.label ? { label: row.label } : {}),
      price: row.price === null ? null : Number(row.price),
      ...(row.latitude !== null ? { latitude: Number(row.latitude) } : {}),
      ...(row.longitude !== null ? { longitude: Number(row.longitude) } : {}),
      ...(row.distance_km != null ? { distance_km: Math.round(Number(row.distance_km) * 10) / 10 } : {})
    }
    return Object.fromEntries(
      Object.entries(event).filter(([key, value]) => value !== null || key === 'price')
    )
  }

  static userFromRow(row) {
    if (!row) return null
    const user = { ...row }
    delete user.uuid_firebase
    delete user.password // nunca se expone en la API
    return Object.fromEntries(
      Object.entries(user).filter(([, value]) => value !== null)
    )
  }

  static solicitudFromRow(row) {
    if (!row) return null
    return Object.fromEntries(
      Object.entries(row).filter(([, value]) => value !== null)
    )
  }

  static async getSeachUserByUsername (search) {
    if (!search) return []
    const [rows] = await connection.query(
      'SELECT * FROM users WHERE LOCATE(LOWER(?), LOWER(username)) > 0;',
      [search]
    )
    return rows.map(BackpackModel.userFromRow)
  }

  static async getEventdByTitle (search) {
    if (!search) return []
    const [rows] = await connection.query(
      'SELECT * FROM events WHERE LOCATE(LOWER(?), LOWER(title)) > 0;',
      [search]
    )
    return rows.map(BackpackModel.eventFromRow)
  }

  static async getEvents () {
    const [rows] = await connection.query('SELECT * FROM events;')
    return rows.map(BackpackModel.eventFromRow)
  }

  // Consulta base con todos los filtros (la usan la búsqueda y la densidad). Añade distance_km si hay lat/lng
  static buildEventsQuery (filters) {
    const where = []
    const params = []
    const withGeo = filters.lat !== null
    // Distancia en km (fórmula del gran círculo); es NULL si el evento no tiene coordenadas (p. ej. online)
    const distance = '(6371 * ACOS(LEAST(1, COS(RADIANS(?)) * COS(RADIANS(latitude)) * COS(RADIANS(longitude) - RADIANS(?)) + SIN(RADIANS(?)) * SIN(RADIANS(latitude)))))'
    const geoParams = withGeo ? [filters.lat, filters.lng, filters.lat] : []

    if (filters.from) { where.push('COALESCE(event_end_date, event_date) >= ?'); params.push(filters.from) }
    if (filters.to) { where.push('event_date <= ?'); params.push(filters.to) }
    if (filters.municipalities.length) {
      where.push(`municipality IN (${filters.municipalities.map(() => '?').join(', ')})`)
      params.push(...filters.municipalities)
    }
    if (filters.categories.length) {
      where.push(`(${filters.categories.map(() => 'JSON_CONTAINS(category, ?)').join(' OR ')})`)
      params.push(...filters.categories.map(category => JSON.stringify(category)))
    }
    if (filters.free) where.push('price = 0')
    if (filters.maxPrice !== null) { where.push('price <= ?'); params.push(filters.maxPrice) }
    if (filters.q) {
      where.push('(LOCATE(LOWER(?), LOWER(title)) > 0 OR LOCATE(LOWER(?), LOWER(description)) > 0)')
      params.push(filters.q, filters.q)
    }

    let sql = `SELECT events.*${withGeo ? `, ${distance} AS distance_km` : ''} FROM events${where.length ? ` WHERE ${where.join(' AND ')}` : ''}`
    let sqlParams = [...geoParams, ...params]
    if (filters.radius !== null) {
      sql = `SELECT * FROM (${sql}) AS located WHERE distance_km <= ?`
      sqlParams = [...sqlParams, filters.radius]
    }
    return { sql, params: sqlParams }
  }

  // Búsqueda con filtros (fechas, ubicación, radio, municipio, categoría, precio...). Devuelve { items, total }
  static async searchEvents (filters) {
    const base = BackpackModel.buildEventsQuery(filters)
    const orderBy = {
      date: 'event_date ASC, title ASC',
      price: 'price ASC, event_date ASC, title ASC',
      distance: '(distance_km IS NULL) ASC, distance_km ASC, event_date ASC, title ASC'
    }[filters.sort]

    const [[{ total }]] = await connection.query(`SELECT COUNT(*) AS total FROM (${base.sql}) AS counted;`, base.params)
    const paging = filters.limit === null ? '' : ' LIMIT ? OFFSET ?'
    const pagingParams = filters.limit === null ? [] : [filters.limit, filters.offset]
    const [rows] = await connection.query(`SELECT * FROM (${base.sql}) AS found ORDER BY ${orderBy}${paging};`, [...base.params, ...pagingParams])
    return { total: Number(total), items: rows.map(BackpackModel.eventFromRow) }
  }

  // Número de eventos por día (solo días con eventos) con los mismos filtros que la búsqueda
  static async getEventDensity (filters) {
    const base = BackpackModel.buildEventsQuery(filters)
    // Un evento de varios días cuenta en cada uno de sus días
    const [rows] = await connection.query(
      `SELECT DATE_FORMAT(event_date, '%Y-%m-%d') AS day, DATE_FORMAT(event_end_date, '%Y-%m-%d') AS end_day FROM (${base.sql}) AS found;`,
      base.params
    )
    const counts = new Map()
    for (const row of rows) for (const day of expandDays(row.day, row.end_day)) counts.set(day, (counts.get(day) ?? 0) + 1)
    return [...counts].map(([date, count]) => ({ date, count })).sort((x, y) => x.date.localeCompare(y.date))
  }

  // Número de eventos por municipio (solo municipios con eventos)
  static async getMunicipalityDensity (filters) {
    const base = BackpackModel.buildEventsQuery(filters)
    const [rows] = await connection.query(
      `SELECT municipality, COUNT(*) AS total FROM (${base.sql}) AS found WHERE municipality IS NOT NULL GROUP BY municipality;`,
      base.params
    )
    return rows.map(row => ({ municipality: row.municipality, count: Number(row.total) }))
  }

  static async getSolicitudes () {
    const [rows] = await connection.query(
      'SELECT id, nombre, titulo, descripcion, fecha_solicitud, estado, contacto FROM solicitudes ORDER BY id;'
    )
    return rows.map(BackpackModel.solicitudFromRow)
  }

  static async postSolicitud ({ solicitud }) {
    if (!solicitud) throw new Error('Solicitud is required')

    const [result] = await connection.query(
      'INSERT INTO solicitudes (nombre, titulo, descripcion, contacto, fecha_solicitud, estado) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, ?);',
      [solicitud.nombre, solicitud.titulo ?? null, solicitud.descripcion, solicitud.contacto ?? null, 'pendiente']
    )
    const [rows] = await connection.query(
      'SELECT id, nombre, titulo, descripcion, fecha_solicitud, estado, contacto FROM solicitudes WHERE id = ?;',
      [result.insertId]
    )
    return BackpackModel.solicitudFromRow(rows[0])
  }

  static async updateSolicitudEstado ({ id, estado }) {
    await connection.query('UPDATE solicitudes SET estado = ? WHERE id = ?;', [estado, id])

    const [rows] = await connection.query(
      'SELECT id, nombre, titulo, descripcion, fecha_solicitud, estado, contacto FROM solicitudes WHERE id = ?;',
      [id]
    )
    return BackpackModel.solicitudFromRow(rows[0])
  }

  static async getEventsById ({ id }) {
    const [rows] = await connection.query(
      'SELECT * FROM events WHERE id = ?;',
      [id]
    )
    if (rows.length === 0) return null
    return BackpackModel.eventFromRow(rows[0])
  }

  static async postEvent ({ event }) {
    if (!event) throw new Error('Event is required')
    const eventWithId = { id: randomUUID(), ...event }
    const { id } = eventWithId
    await connection.query(
      `INSERT INTO events
        (id, title, description, event_date, event_end_date, location, municipality, poster, category, user_uid, label, price, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        id,
        eventWithId.title ?? null,
        eventWithId.description ?? null,
        eventWithId.date ?? null,
        eventWithId.endDate ?? null,
        eventWithId.location ?? null,
        eventWithId.municipality ?? null,
        eventWithId.poster ?? null,
        JSON.stringify(eventWithId.category ?? []),
        eventWithId.user_uid ?? null,
        eventWithId.label ?? null,
        eventWithId.price ?? 0,
        eventWithId.latitude ?? null,
        eventWithId.longitude ?? null
      ]
    )

    const [rows] = await connection.query('SELECT * FROM events WHERE id = ?;', [id])
    return BackpackModel.eventFromRow(rows[0])
  }

  static async updateEvent ({ id, user_uid, event }) {
    const [existing] = await connection.query(
      'SELECT id FROM events WHERE id = ? AND user_uid = ? LIMIT 1;',
      [id, user_uid]
    )
    if (existing.length === 0) return null

    await connection.query(
      `UPDATE events
       SET title = ?, description = ?, event_date = ?, event_end_date = ?, location = ?, municipality = ?, poster = ?,
           price = ?, latitude = ?, longitude = ?
       WHERE id = ? AND user_uid = ?;`,
      [
        event.title,
        event.description,
        event.date,
        event.endDate ?? null,
        event.location,
        event.municipality ?? null,
        event.poster ?? null,
        event.price ?? 0,
        event.latitude ?? null,
        event.longitude ?? null,
        id,
        user_uid
      ]
    )

    const [rows] = await connection.query(
      'SELECT * FROM events WHERE id = ? AND user_uid = ?;',
      [id, user_uid]
    )
    return BackpackModel.eventFromRow(rows[0])
  }

  static async deleteEvent ({ id, user_uid }) {
    await connection.beginTransaction()
    try {
      const [existing] = await connection.query(
        'SELECT id FROM events WHERE id = ? AND user_uid = ? LIMIT 1;',
        [id, user_uid]
      )
      if (existing.length === 0) {
        await connection.rollback()
        return false
      }

      await connection.query('DELETE FROM user_events WHERE event_id = ?;', [id])
      const [result] = await connection.query(
        'DELETE FROM events WHERE id = ? AND user_uid = ?;',
        [id, user_uid]
      )
      if (result.affectedRows === 0) {
        await connection.rollback()
        return false
      }

      await connection.commit()
      return true
    } catch (error) {
      await connection.rollback()
      throw error
    }
  }

  static async getAllUsers () {
    const [rows] = await connection.query("SELECT * FROM users WHERE type NOT IN ('admin', 'suspendida');") // ni el administrador ni las cuentas suspendidas son públicos
    return rows.map(BackpackModel.userFromRow)
  }

  static async postUser ({ user }) {
    if (!user) throw new Error('User is required')

    const user_uid = user.user_uid ?? randomUUID()
    const jsonValue = (value) => value == null ? null : JSON.stringify(value)
    const [result] = await connection.query(
      `INSERT INTO users
        (user_uid, uuid_firebase, username, description, type, socialLinks, img_url, password, location, wants, offers)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        user_uid,
        user.uuid_firebase ?? user_uid,
        user.username,
        user.description ?? null,
        'normal',
        jsonValue(user.socialLinks),
        user.img_url ?? null,
        user.password ?? null,
        jsonValue(user.location),
        jsonValue(user.wants),
        jsonValue(user.offers)
      ]
    )
    const [rows] = await connection.query(
      'SELECT * FROM users WHERE user_id = ?;',
      [result.insertId]
    )
    return BackpackModel.userFromRow(rows[0])
  }

  static async getUserByUserUid ({ user_uid }) {
    const [rows] = await connection.query(
      'SELECT * FROM users WHERE user_uid = ?;',
      [user_uid]
    )
    if (rows.length === 0) return null
    return BackpackModel.userFromRow(rows[0])
  }
  
  // Imágenes subidas: se guardan en la BBDD porque el disco del servidor no es persistente
  static async ensureImagesTable () {
    await connection.query(
      'CREATE TABLE IF NOT EXISTS uploaded_images (id VARCHAR(48) PRIMARY KEY, data MEDIUMBLOB NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);'
    )
  }

  static async saveImage ({ id, data }) {
    await BackpackModel.ensureImagesTable()
    await connection.query('INSERT INTO uploaded_images (id, data) VALUES (?, ?);', [id, data])
  }

  static async getImage ({ id }) {
    await BackpackModel.ensureImagesTable()
    const [rows] = await connection.query('SELECT data FROM uploaded_images WHERE id = ?;', [id])
    return rows[0]?.data ?? null
  }

  // Solo se pueden modificar estas columnas (lista blanca)
  static async updateUser ({ user_uid, fields }) {
    const columns = ['username', 'description', 'img_url'].filter((column) => column in fields)
    if (columns.length) {
      await connection.query(
        `UPDATE users SET ${columns.map((column) => `${column} = ?`).join(', ')} WHERE user_uid = ?;`,
        [...columns.map((column) => fields[column]), user_uid]
      )
    }
    return BackpackModel.getUserByUserUid({ user_uid })
  }

  static async getEventsByUserUid ({ user_uid }) {
    const [rows] = await connection.query(
      'SELECT * FROM events WHERE user_uid = ?;',
      [user_uid]
    )
    return rows.map(BackpackModel.eventFromRow)
  }

  static async getUserLinksByUserUid ({ user_uid }) {
    const [rows] = await connection.query(
      'SELECT * FROM user_links WHERE user_uid = ?;',
      [user_uid]
    )
    return rows
  }

  static async getUserLinksById ({ id }) {
    const [rows] = await connection.query(
      'SELECT * FROM user_links WHERE id = ?;',
      [id]
    )
    if (rows.length === 0) return null
    return rows[0]
  }

  static async getUserEventsByUserUid ({ user_uid }) {
    const [rows] = await connection.query(
      'SELECT id, user_uid, event_id, registered_at, status FROM user_events WHERE user_uid = ? ORDER BY registration_id;',
      [user_uid]
    )
    return rows
  }

  static async getUserEventsById ({ id }) {
    const [rows] = await connection.query(
      'SELECT id, user_uid, event_id, registered_at, status FROM user_events WHERE event_id = ? ORDER BY registration_id;',
      [id]
    )
    return rows
  }

  // Acceso por código: el código se guarda en la columna password (nunca sale de la API, ver userFromRow)
  static async findUserByCode (code) {
    const [rows] = await connection.query('SELECT * FROM users WHERE password = ? LIMIT 1;', [code])
    return rows[0] ? BackpackModel.userFromRow(rows[0]) : null
  }

  // --- Administración de organizadores (borrado lógico: type = 'suspendida') ---
  static async getOrganizers () {
    const [rows] = await connection.query("SELECT * FROM users WHERE type <> 'admin' ORDER BY username;")
    return rows.map(({ password, ...user }) => ({ ...BackpackModel.userFromRow(user), access_code: password }))
  }

  static async setAdminFields ({ user_uid, fields }) {
    const columns = ['type', 'password'].filter((column) => column in fields)
    for (const column of columns) {
      await connection.query(`UPDATE users SET ${column} = ? WHERE user_uid = ? AND type <> 'admin';`, [fields[column], user_uid])
    }
    return BackpackModel.getUserByUserUid({ user_uid })
  }

  static async getSuspendedUids () {
    const [rows] = await connection.query("SELECT user_uid FROM users WHERE type = 'suspendida';")
    return rows.map((row) => row.user_uid)
  }

  // --- Visitas: una fila por evento y día ---
  static async addEventView ({ id }) {
    await connection.query(
      'INSERT INTO event_views (event_id, view_date, views) VALUES (?, CURDATE(), 1) ON DUPLICATE KEY UPDATE views = views + 1;',
      [id]
    )
  }

  // Visitas por evento de los últimos `days` días (null = todas)
  static async getEventViews ({ days = null } = {}) {
    const [rows] = days === null
      ? await connection.query('SELECT event_id, SUM(views) AS views FROM event_views GROUP BY event_id;')
      : await connection.query('SELECT event_id, SUM(views) AS views FROM event_views WHERE view_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY) GROUP BY event_id;', [days])
    return Object.fromEntries(rows.map((row) => [row.event_id, Number(row.views)]))
  }
}
