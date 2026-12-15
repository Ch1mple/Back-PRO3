// Gestión de imágenes (pósters de eventos y avatares de organizadores).
//
// Los datos guardan rutas relativas (p. ej. /backpack/posters/concert-1.jpg) y la API las convierte
// en URLs absolutas al responder, de modo que funcionan igual en local y en producción.
// Las URL externas (https://...) se dejan tal cual, así que se pueden seguir usando imágenes alojadas fuera.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC_DIR = path.join(__dirname, 'public')

// Nombre y categoría de cada póster (lo genera scripts/seed/generate-posters.mjs)
const POSTER_CATALOG = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'poster-catalog.json'), 'utf-8')) } catch { return {} }
})()

// Imágenes que existieron duplicadas y se unificaron. Las rutas antiguas (guardadas en la BBDD o en
// eventos ya creados) se traducen a la imagen única para que nunca queden enlaces rotos.
const LEGACY_ASSETS = [
  [/^(\/backpack\/posters\/[a-z0-9-]+)-2\.jpg$/, '$1-1.jpg'],
  [/^\/backpack\/avatars\/muni-[a-z0-9-]+\.jpg$/, '/backpack/avatars/municipio.jpg']
]
const canonicalPath = (value) => LEGACY_ASSETS.reduce((current, [pattern, replacement]) => current.replace(pattern, replacement), value)

const POSTER_BY_CATEGORY = {
  Music: 'concert', Sports: 'run', Food: 'tapas', Art: 'palette', Culture: 'theatre', Family: 'kids', Nature: 'hiking',
  Technology: 'tech', Festival: 'festival', Education: 'education', Nightlife: 'cocktail', Tradition: 'fiesta', Business: 'expo'
}

const ASSET_PREFIXES = ['/backpack/posters/', '/backpack/avatars/', '/backpack/uploads/']

// Póster automático según la categoría, para eventos creados sin imagen
export const defaultPoster = (category) => {
  const categories = Array.isArray(category) ? category : [category]
  const key = categories.map(c => POSTER_BY_CATEGORY[c]).find(Boolean) ?? 'festival'
  return `/backpack/posters/${key}-1.jpg`
}

// Recorre una respuesta JSON y convierte las rutas de imágenes locales en URLs absolutas
export const absolutizeAssets = (value, baseUrl) => {
  if (typeof value === 'string') {
    if (!ASSET_PREFIXES.some(prefix => value.startsWith(prefix))) return value
    return `${baseUrl}${canonicalPath(value)}`
  }
  if (Array.isArray(value)) return value.map(item => absolutizeAssets(item, baseUrl))
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, absolutizeAssets(item, baseUrl)]))
  }
  return value
}

const humanize = (id) => id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase())
const jpgIds = (folder) => {
  try { return fs.readdirSync(path.join(PUBLIC_DIR, folder)).filter(f => f.endsWith('.jpg')).map(f => f.slice(0, -4)).sort() } catch { return [] }
}

// Galería de pósters que puede elegir el organizador: { id, name, category, url }
export const listPosters = () => jpgIds('posters').map((id) => {
  const entry = POSTER_CATALOG[id.replace(/-\d+$/, '')]
  return { id, name: entry?.name ?? humanize(id), category: entry?.category ?? 'Other', url: `/backpack/posters/${id}.jpg` }
})

// Galería de avatares que puede elegir el organizador: { id, name, url }
export const listAvatars = () => jpgIds('avatars').map((id) => ({
  id, name: id === 'municipio' ? 'Ayuntamiento' : humanize(id), url: `/backpack/avatars/${id}.jpg`
}))

// Si `value` apunta a una imagen de la galería (ruta relativa o URL absoluta de esta API) devuelve
// { path, exists } con la ruta relativa canónica; si es otra cosa (p. ej. una URL externa) devuelve null.
export const resolveLocalAsset = (value) => {
  if (typeof value !== 'string') return null
  const upload = value.trim().match(/^(?:https?:\/\/[^/]+)?(\/backpack\/uploads\/(?:posters|avatars)-[0-9a-f-]{36}\.jpg)$/)
  if (upload) return { path: upload[1], exists: true }
  const match = value.trim().match(/^(?:https?:\/\/[^/]+)?(\/backpack\/(?:posters|avatars)\/[A-Za-z0-9._-]+)$/)
  if (!match) return null
  const canonical = canonicalPath(match[1])
  return { path: canonical, exists: fs.existsSync(path.join(PUBLIC_DIR, canonical.replace('/backpack/', ''))) }
}
