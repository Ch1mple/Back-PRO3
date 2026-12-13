// Catálogos compartidos: municipios de Gran Canaria y categorías de eventos.

export const MUNICIPALITIES = [
  { name: 'Las Palmas de Gran Canaria', latitude: 28.1235, longitude: -15.4363 },
  { name: 'Telde', latitude: 27.9924, longitude: -15.4192 },
  { name: 'Santa Lucía de Tirajana', latitude: 27.8470, longitude: -15.4467 },
  { name: 'San Bartolomé de Tirajana', latitude: 27.7565, longitude: -15.5730 },
  { name: 'Mogán', latitude: 27.8830, longitude: -15.7250 },
  { name: 'Agüimes', latitude: 27.9054, longitude: -15.4455 },
  { name: 'Ingenio', latitude: 27.9246, longitude: -15.4380 },
  { name: 'Arucas', latitude: 28.1190, longitude: -15.5230 },
  { name: 'Firgas', latitude: 28.1096, longitude: -15.5648 },
  { name: 'Moya', latitude: 28.1130, longitude: -15.5860 },
  { name: 'Gáldar', latitude: 28.1470, longitude: -15.6500 },
  { name: 'Santa María de Guía', latitude: 28.1400, longitude: -15.6250 },
  { name: 'Agaete', latitude: 28.0988, longitude: -15.7003 },
  { name: 'La Aldea de San Nicolás', latitude: 27.9899, longitude: -15.7830 },
  { name: 'Artenara', latitude: 28.0190, longitude: -15.6550 },
  { name: 'Tejeda', latitude: 27.9954, longitude: -15.6154 },
  { name: 'Teror', latitude: 28.0603, longitude: -15.5490 },
  { name: 'Valleseco', latitude: 28.0440, longitude: -15.5780 },
  { name: 'Valsequillo', latitude: 27.9955, longitude: -15.4870 },
  { name: 'Vega de San Mateo', latitude: 28.0113, longitude: -15.5321 },
  { name: 'Santa Brígida', latitude: 28.0310, longitude: -15.5020 }
]

export const CATEGORIES = ['Music', 'Sports', 'Food', 'Art', 'Culture', 'Family', 'Nature', 'Technology', 'Festival', 'Education', 'Nightlife', 'Tradition', 'Business']

// Normaliza para comparar sin tener en cuenta mayúsculas ni acentos
export const normalize = (text) => String(text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

// Devuelve el nombre canónico del municipio (o null si no existe)
export const resolveMunicipality = (input) => {
  const wanted = normalize(input)
  return MUNICIPALITIES.find(m => normalize(m.name) === wanted)?.name ?? null
}

// Devuelve el nombre canónico de la categoría; si no es conocida, devuelve el texto recibido
export const resolveCategory = (input) => CATEGORIES.find(c => normalize(c) === normalize(input)) ?? String(input).trim()

const toRad = (deg) => deg * Math.PI / 180
// Distancia en km entre dos puntos (misma fórmula que usa la consulta SQL, para que ambos modelos coincidan)
export const distanceKm = (lat1, lng1, lat2, lng2) => {
  const cos = Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lng2) - toRad(lng1)) + Math.sin(toRad(lat1)) * Math.sin(toRad(lat2))
  return 6371 * Math.acos(Math.min(1, cos))
}

// Deduce el municipio de un evento: primero por el texto de la ubicación y, si no aparece, por el municipio más cercano (≤ 15 km)
export const municipalityFromLocation = ({ location, latitude, longitude } = {}) => {
  const text = normalize(location)
  const byName = [...MUNICIPALITIES].sort((a, b) => b.name.length - a.name.length).find(m => text.includes(normalize(m.name)))
  if (byName) return byName.name
  const lat = Number(latitude); const lng = Number(longitude)
  if (latitude == null || longitude == null || !Number.isFinite(lat) || !Number.isFinite(lng)) return null
  const nearest = MUNICIPALITIES.map(m => ({ name: m.name, km: distanceKm(lat, lng, m.latitude, m.longitude) })).sort((a, b) => a.km - b.km)[0]
  return nearest.km <= 15 ? nearest.name : null
}
