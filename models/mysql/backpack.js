import 'dotenv/config'
import mysql from 'mysql2/promise'
import { randomUUID } from 'crypto'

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

const connection = await mysql.createConnection({
  ...connectionConfig,
  ssl: {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true
  }
})

export class BackpackModel {
  static eventFromRow(row) {
    if (!row) return null
    const event = {
      id: row.id,
      title: row.title,
      description: row.description,
      date: row.event_date instanceof Date
        ? row.event_date.toISOString().slice(0, 10)
        : row.event_date,
      location: row.location,
      poster: row.poster,
      category: row.category,
      user_uid: row.user_uid,
      ...(row.label ? { label: row.label } : {}),
      price: row.price === null ? null : Number(row.price),
      ...(row.latitude !== null ? { latitude: Number(row.latitude) } : {}),
      ...(row.longitude !== null ? { longitude: Number(row.longitude) } : {})
    }
    return Object.fromEntries(
      Object.entries(event).filter(([key, value]) => value !== null || key === 'price')
    )
  }

  static userFromRow(row) {
    if (!row) return null
    const user = { ...row }
    delete user.uuid_firebase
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
        (id, title, description, event_date, location, poster, category, user_uid, label, price, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        id,
        eventWithId.title ?? null,
        eventWithId.description ?? null,
        eventWithId.date ?? null,
        eventWithId.location ?? null,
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

  static async getAllUsers () {
    const [rows] = await connection.query('SELECT * FROM users;')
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

}
