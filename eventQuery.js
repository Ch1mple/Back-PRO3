// Validación de los filtros de GET /events y búsqueda en memoria (usada por el modelo local).
import { resolveMunicipality, resolveCategory, distanceKm, MUNICIPALITIES } from './catalog.js'

export class QueryError extends Error {
  constructor (message) { super(message); this.status = 400 }
}

const last = (value) => Array.isArray(value) ? value[value.length - 1] : value
const csv = (value) => (Array.isArray(value) ? value : [value]).flatMap(item => String(item).split(',')).map(item => item.trim()).filter(Boolean)

const parseDate = (value, name) => {
  const text = String(last(value))
  const date = new Date(`${text}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) {
    throw new QueryError(`${name} debe ser una fecha válida con formato AAAA-MM-DD.`)
  }
  return text
}
const parseNumber = (value, name, min, max) => {
  const text = String(last(value)).trim()
  const number = Number(text)
  if (text === '' || !Number.isFinite(number) || number < min || number > max) throw new QueryError(`${name} debe ser un número entre ${min} y ${max}.`)
  return number
}
const parseBool = (value, name) => {
  const text = String(last(value)).toLowerCase()
  if (['true', '1'].includes(text)) return true
  if (['false', '0'].includes(text)) return false
  throw new QueryError(`${name} debe ser true o false.`)
}

// Convierte los parámetros de la URL en un objeto de filtros validado
export const parseEventQuery = (query = {}) => {
  const filters = { from: null, to: null, lat: null, lng: null, radius: null, municipalities: [], categories: [], free: false, maxPrice: null, q: null, sort: 'date', limit: null, offset: 0 }

  if (query.from !== undefined) filters.from = parseDate(query.from, 'from')
  if (query.to !== undefined) filters.to = parseDate(query.to, 'to')
  if (filters.from && filters.to && filters.from > filters.to) throw new QueryError('from no puede ser posterior a to.')

  if (query.lat !== undefined || query.lng !== undefined) {
    if (query.lat === undefined || query.lng === undefined) throw new QueryError('lat y lng deben indicarse juntos.')
    filters.lat = parseNumber(query.lat, 'lat', -90, 90)
    filters.lng = parseNumber(query.lng, 'lng', -180, 180)
  }
  if (query.radius !== undefined) {
    if (filters.lat === null) throw new QueryError('radius requiere lat y lng.')
    filters.radius = parseNumber(query.radius, 'radius', 0.1, 500)
  }

  if (query.municipality !== undefined) {
    filters.municipalities = csv(query.municipality).map(name => {
      const canonical = resolveMunicipality(name)
      if (!canonical) throw new QueryError(`Municipio desconocido: "${name}". Consulta GET /municipalities.`)
      return canonical
    })
  }
  if (query.category !== undefined) filters.categories = csv(query.category).map(resolveCategory)
  if (query.free !== undefined) filters.free = parseBool(query.free, 'free')
  if (query.maxPrice !== undefined) filters.maxPrice = parseNumber(query.maxPrice, 'maxPrice', 0, 100000)
  if (query.q !== undefined) {
    const q = String(last(query.q)).trim()
    if (q.length > 100) throw new QueryError('q no puede superar los 100 caracteres.')
    filters.q = q || null
  }

  if (query.sort !== undefined) {
    filters.sort = String(last(query.sort))
    if (!['date', 'distance', 'price'].includes(filters.sort)) throw new QueryError('sort debe ser date, distance o price.')
    if (filters.sort === 'distance' && filters.lat === null) throw new QueryError('sort=distance requiere lat y lng.')
  }
  if (query.limit !== undefined) filters.limit = parseNumber(query.limit, 'limit', 1, 500)
  if (query.offset !== undefined) filters.offset = parseNumber(query.offset, 'offset', 0, 1000000)
  if (filters.offset > 0 && filters.limit === null) filters.limit = 500
  return filters
}

const round1 = (value) => Math.round(value * 10) / 10

// Aplica los filtros sobre una lista de eventos (misma semántica que la consulta SQL del modelo MySQL)
export const searchInMemory = (events, filters) => {
  const withGeo = filters.lat !== null
  const found = []
  for (const event of events) {
    if (filters.from && (event.endDate ?? event.date) < filters.from) continue // un evento de varios días cuenta si algún día cae en el rango
    if (filters.to && event.date > filters.to) continue
    if (filters.municipalities.length && !filters.municipalities.includes(event.municipality)) continue
    if (filters.categories.length && !filters.categories.some(category => (event.category ?? []).includes(category))) continue
    if (filters.free && Number(event.price) !== 0) continue
    if (filters.maxPrice !== null && !(Number(event.price) <= filters.maxPrice)) continue
    if (filters.q) {
      const q = filters.q.toLowerCase()
      if (!(event.title?.toLowerCase().includes(q) || event.description?.toLowerCase().includes(q))) continue
    }
    let km = null
    if (withGeo && event.latitude != null && event.longitude != null) km = distanceKm(filters.lat, filters.lng, Number(event.latitude), Number(event.longitude))
    if (filters.radius !== null && (km === null || km > filters.radius)) continue
    found.push({ event, km })
  }

  const byDate = (a, b) => a.event.date.localeCompare(b.event.date) || a.event.title.localeCompare(b.event.title)
  if (filters.sort === 'distance') found.sort((a, b) => (a.km === null) - (b.km === null) || (a.km - b.km) || byDate(a, b))
  else if (filters.sort === 'price') found.sort((a, b) => (Number(a.event.price) - Number(b.event.price)) || byDate(a, b))
  else found.sort(byDate)

  const total = found.length
  const page = filters.limit === null ? found : found.slice(filters.offset, filters.offset + filters.limit)
  return { total, items: page.map(({ event, km }) => (km === null ? event : { ...event, distance_km: round1(km) })) }
}

export const listMunicipalities = () => MUNICIPALITIES.map(m => ({ ...m }))

// ---------- Densidad de eventos (base del caso de uso 3: "¿cuándo o dónde hay menos competencia?") ----------
const MAX_DENSITY_DAYS = 400
const DAY_MS = 86400000

// Nivel de ocupación de un día según el número de eventos
export const densityLevel = (count) => count === 0 ? 'none' : count <= 2 ? 'low' : count <= 4 ? 'medium' : 'high'

// Densidad por día solo admite rangos de fechas acotados
export const requireDateRange = (filters) => {
  if (!filters.from || !filters.to) throw new QueryError('from y to son obligatorios.')
  const days = Math.round((Date.parse(`${filters.to}T00:00:00Z`) - Date.parse(`${filters.from}T00:00:00Z`)) / DAY_MS) + 1
  if (days > MAX_DENSITY_DAYS) throw new QueryError(`El rango no puede superar ${MAX_DENSITY_DAYS} días.`)
}

// Recuentos por fecha (solo días con eventos) -> un elemento por cada día del rango, también los vacíos
export const buildDailyDensity = (rows, from, to) => {
  const counts = new Map(rows.map(row => [row.date, row.count]))
  const result = []
  for (let time = Date.parse(`${from}T00:00:00Z`); time <= Date.parse(`${to}T00:00:00Z`); time += DAY_MS) {
    const date = new Date(time).toISOString().slice(0, 10)
    const count = counts.get(date) ?? 0
    result.push({ date, count, level: densityLevel(count) })
  }
  return result
}

// Recuentos por municipio (solo los que tienen eventos) -> los 21 municipios, ordenados por número de eventos
export const buildMunicipalityDensity = (rows, order = 'asc') => {
  const counts = new Map(rows.map(row => [row.municipality, row.count]))
  const result = MUNICIPALITIES.map(m => ({ municipality: m.name, count: counts.get(m.name) ?? 0, latitude: m.latitude, longitude: m.longitude }))
  const sign = order === 'desc' ? -1 : 1
  return result.sort((a, b) => sign * (a.count - b.count) || a.municipality.localeCompare(b.municipality))
}

// Agrupaciones sobre eventos ya filtrados (modelo local)
// Valida la fecha de fin opcional de un evento y la normaliza (null si no hay o es el mismo día)
export const normalizeEndDate = (event) => {
  const raw = event.endDate
  if (raw === undefined || raw === null || raw === '') { event.endDate = null; return }
  const text = String(raw).slice(0, 10)
  const start = String(event.date ?? '').slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(Date.parse(`${text}T00:00:00Z`))) throw new QueryError('endDate debe ser una fecha válida con formato AAAA-MM-DD.')
  if (text < start) throw new QueryError('endDate no puede ser anterior a la fecha de inicio.')
  if ((Date.parse(`${text}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / DAY_MS > 366) throw new QueryError('Un evento no puede durar más de un año.')
  event.endDate = text === start ? null : text
}

// Cada evento cuenta en todos los días que dura
export const expandDays = (date, endDate) => {
  const days = []
  for (let time = Date.parse(`${date}T00:00:00Z`); time <= Date.parse(`${endDate ?? date}T00:00:00Z`); time += DAY_MS) days.push(new Date(time).toISOString().slice(0, 10))
  return days
}

export const countByDate = (events) => {
  const counts = new Map()
  for (const event of events) for (const day of expandDays(event.date, event.endDate)) counts.set(day, (counts.get(day) ?? 0) + 1)
  return [...counts].map(([date, count]) => ({ date, count })).sort((a, b) => a.date.localeCompare(b.date))
}
export const countByMunicipality = (events) => {
  const counts = new Map()
  for (const event of events) if (event.municipality) counts.set(event.municipality, (counts.get(event.municipality) ?? 0) + 1)
  return [...counts].map(([municipality, count]) => ({ municipality, count }))
}
