// Gestión de imágenes (pósters de eventos y avatares de organizadores).
//
// Los datos guardan rutas relativas (p. ej. /backpack/posters/concert-1.jpg) y la API las convierte
// en URLs absolutas al responder, de modo que funcionan igual en local y en producción.
// Las URL externas (https://...) se dejan tal cual, así que se pueden seguir usando imágenes alojadas fuera.

const POSTER_BY_CATEGORY = {
  Music: 'concert', Sports: 'run', Food: 'tapas', Art: 'palette', Culture: 'theatre', Family: 'kids', Nature: 'hiking',
  Technology: 'tech', Festival: 'festival', Education: 'education', Nightlife: 'cocktail', Tradition: 'fiesta', Business: 'expo'
}

const ASSET_PREFIXES = ['/backpack/posters/', '/backpack/avatars/']

// Póster automático según la categoría, para eventos creados sin imagen
export const defaultPoster = (category) => {
  const categories = Array.isArray(category) ? category : [category]
  const key = categories.map(c => POSTER_BY_CATEGORY[c]).find(Boolean) ?? 'festival'
  return `/backpack/posters/${key}-1.jpg`
}

// Recorre una respuesta JSON y convierte las rutas de imágenes locales en URLs absolutas
export const absolutizeAssets = (value, baseUrl) => {
  if (typeof value === 'string') {
    return ASSET_PREFIXES.some(prefix => value.startsWith(prefix)) ? `${baseUrl}${value}` : value
  }
  if (Array.isArray(value)) return value.map(item => absolutizeAssets(item, baseUrl))
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, absolutizeAssets(item, baseUrl)]))
  }
  return value
}
