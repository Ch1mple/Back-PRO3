// Genera datos de demostración (organizadores y eventos) para la BBDD (SQL) y el modelo local (JSON).
// Uso: node scripts/seed/generate-seed.mjs        (desde la carpeta back/)
// Es determinista: siempre produce los mismos ids y datos, y se puede ejecutar varias veces sin duplicar.
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { RANGE, MUNICIPIOS, ORGANIZADORES, ORG_EXISTENTES, POSTERS, slug } from './catalog-base.mjs'
import { CONCEPTOS, ANUALES } from './catalog-events.mjs'
import { MUNICIPALITIES as CATALOGO, municipalityFromLocation } from '../../catalog.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const BACK = path.resolve(__dirname, '../..')
const MAX_POR_DIA = 6
const FIRST_NEW_USER_ID = 11

// ---------- utilidades ----------
const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const rng = mulberry32(20261211)
const ri = (a, b) => a + Math.floor(rng() * (b - a + 1))
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const hash = (s) => createHash('sha256').update(s).digest()
const uuidFrom = (name) => { const h = createHash('sha1').update('canarias-events:' + name).digest(); h[6] = (h[6] & 0x0f) | 0x50; h[8] = (h[8] & 0x3f) | 0x80; const x = h.subarray(0, 16).toString('hex'); return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20, 32)}` }
const B62 = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
const uidFrom = (key) => Array.from(hash('uid:' + key).subarray(0, 28), b => B62[b % 62]).join('')
const capFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const round5 = (n) => Math.round(n * 1e5) / 1e5

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const iso = (d) => d.toISOString().slice(0, 10)
const parse = (s) => new Date(`${s}T00:00:00Z`)
const fechaLarga = (d) => `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`

const allDates = []
for (let d = parse(RANGE.start); d <= parse(RANGE.end); d = new Date(d.getTime() + 86400000)) allDates.push(new Date(d))

// ---------- organizadores ----------
const orgUid = (key) => ORG_EXISTENTES[key] ?? uidFrom(key)
const orgKeys = new Set([...Object.keys(ORG_EXISTENTES), ...ORGANIZADORES.map(o => o.key)])

// ---------- textos ----------
const HORA = {
  Music: ['20:00', '21:00'], Nightlife: ['21:00', '22:00'], Culture: ['20:00', '19:00'], Sports: ['09:00', '10:00'], Food: ['12:00', '13:00'],
  Family: ['11:00', '17:00'], Nature: ['09:00', '10:00'], Tradition: ['12:00', '18:00'], Festival: ['18:00', '20:00'], Business: ['10:00'],
  Education: ['18:00', '19:00'], Art: ['11:00', '19:00'], Technology: ['18:30']
}
const horaAnual = (title, cat) => {
  if (/Nochevieja/.test(title)) return '23:30'
  if (/Noche de San Juan/.test(title)) return '22:30'
  if (/Transgrancanaria/.test(title)) return '23:00'
  if (/Gala|Gran Coso|Cabalgata|Reyes/.test(title)) return '20:00'
  if (/Procesión|Santo Entierro|Silencio/.test(title)) return '19:00'
  if (/Halloween/.test(title)) return '21:00'
  return HORA[cat[0]][0]
}
const CUANDO = [
  (c) => `Tendrá lugar el ${c.dl} en ${c.at}${c.mun ? ` (${c.mun})` : ''}, a las ${c.time} h.`,
  (c) => `Te esperamos el ${c.dl} en ${c.at}${c.mun ? `, en ${c.mun}` : ''}. Comienzo: ${c.time} h.`,
  (c) => `Cita el ${c.dl}, a partir de las ${c.time} h, en ${c.at}${c.mun ? ` (${c.mun})` : ''}.`
]
const CUANDO_ONLINE = [
  (c) => `Se celebrará en línea el ${c.dl}, a las ${c.time} h.`,
  (c) => `Sesión online el ${c.dl}, a partir de las ${c.time} h.`
]
const GRATIS = ['Entrada gratuita hasta completar aforo.', 'Acceso libre y gratuito.', 'Actividad gratuita; se recomienda llegar con antelación.']
const GRATIS_INSC = ['Participación gratuita con inscripción previa.', 'Inscripción gratuita hasta completar plazas.']
const PAGO = ['Entradas desde {p} € en taquilla y en venta anticipada.', 'Entrada general: {p} €. Consulta descuentos para jóvenes y mayores.', 'Plazas limitadas; precio: {p} €.']
const PAGO_INSC = ['Inscripción: {p} € (plazas limitadas).', 'Cuota de inscripción: {p} €, con seguro incluido.']
const precioTexto = (price, insc, k) => price === 0
  ? (insc ? GRATIS_INSC : GRATIS)[k % (insc ? GRATIS_INSC : GRATIS).length]
  : (insc ? PAGO_INSC : PAGO)[k % (insc ? PAGO_INSC : PAGO).length].replace('{p}', String(price).replace('.', ','))

const rellenar = (tpl, ctx) => {
  const out = tpl.replace(/\{(\w+)\}/g, (m, k) => (ctx[k] ?? m))
  if (/\{\w+\}/.test(out)) throw new Error(`Plantilla sin resolver: ${out}`)
  return out
}

const ubicacion = (v) => {
  if (!v.mun) return 'Online'
  if (v.n === 'Infecar') return 'Avenida de La Feria (Infecar), Avenida de La Feria, La Feria del Atlántico, Las Palmas de Gran Canaria, Las Palmas, Canarias, 35019, España'
  if (v.n === 'Parque del Antiguo Estadio Insular') return 'Mesa Y López, Avenida José Mesa y López, Guanarteme, Las Palmas de Gran Canaria, Las Palmas, Canarias, 35006, España'
  return `${v.n}, ${v.mun}, Las Palmas, Canarias, España`
}

// ---------- construcción de eventos ----------
const porDia = new Map()
const cuenta = (d) => porDia.get(d) ?? 0
const eventos = []

const crearEvento = ({ key, date, title, cat, poster, v, org, price, label, desc, time, insc, k }) => {
  if (!POSTERS[poster]) throw new Error(`Póster desconocido: ${poster} (${title})`)
  if (!orgKeys.has(org)) throw new Error(`Organizador desconocido: ${org} (${title})`)
  const id = uuidFrom(key)
  const dl = fechaLarga(parse(date))
  const cuando = v.mun
    ? CUANDO[k % CUANDO.length]({ dl, at: v.a, mun: v.a.includes(v.mun) ? null : v.mun, time })
    : CUANDO_ONLINE[k % CUANDO_ONLINE.length]({ dl, time })
  const description = `${desc} ${cuando} ${precioTexto(price, insc, k)}`
  const variante = (hash(id)[0] % 2) + 1
  const ev = {
    id, title, description, date, location: ubicacion(v),
    ...(v.mun ? { municipality: v.mun } : {}),
    poster: `/backpack/posters/${poster}-${variante}.jpg`,
    category: cat, user_uid: orgUid(org),
    ...(label ? { label } : {}),
    price,
    ...(v.lat != null ? { latitude: round5(v.lat), longitude: round5(v.lng) } : {})
  }
  eventos.push(ev)
  porDia.set(date, cuenta(date) + 1)
}

// 1) Eventos anuales / puntuales (fecha fija)
ANUALES.forEach((a, i) => {
  if (a.date < RANGE.start || a.date > RANGE.end) throw new Error(`Fuera de rango: ${a.title}`)
  crearEvento({
    key: `anual:${a.date}:${a.title}`, date: a.date, title: a.title, cat: a.cat, poster: a.poster, v: a.v, org: a.org,
    price: a.price, label: a.hot ? 'hot' : null, desc: a.d, time: horaAnual(a.title, a.cat), insc: false, k: i
  })
})

// 2) Eventos recurrentes (distribuidos de forma estratificada en el rango)
for (const c of CONCEPTOS) {
  const elegibles = allDates.filter(d => (!c.dow || c.dow.includes(d.getUTCDay())) && (!c.months || c.months.includes(d.getUTCMonth() + 1)))
  if (elegibles.length < c.n) throw new Error(`Pocas fechas elegibles para ${c.id}`)
  const orden = shuffle(c.pool.map((_, i) => i))
  const usadas = new Set()
  for (let i = 0; i < c.n; i++) {
    const trozo = elegibles.slice(Math.floor(i * elegibles.length / c.n), Math.floor((i + 1) * elegibles.length / c.n))
    let candidatas = shuffle(trozo.map(iso)).filter(d => !usadas.has(d))
    const libres = candidatas.filter(d => cuenta(d) < MAX_POR_DIA)
    const date = (libres.length ? libres : candidatas)[0]
    usadas.add(date)
    const d = parse(date)
    const v = c.pool[orden[i % orden.length]]
    const ctx = { mun: v.mun ?? 'Gran Canaria', venue: v.n, at: v.a ?? 'Online', mes: MESES[d.getUTCMonth()] }
    ctx.at_cap = capFirst(ctx.at)
    ctx.del = ctx.at.startsWith('el ') ? `del ${v.n}` : `de ${ctx.at}`
    for (const [name, list] of Object.entries(c.vars ?? {})) ctx[name] = list[i % list.length]
    const title = rellenar(c.titles[i % c.titles.length].replace(/ (en|desde) \{venue\}/g, ' $1 {at}'), ctx)
    ctx.title = title
    const intro = rellenar(c.intro[i % c.intro.length], ctx)
    const detail = rellenar(c.detail[Math.floor(i / c.intro.length) % c.detail.length], ctx)
    let price = 0
    if (Array.isArray(c.price)) {
      const [a, b] = c.price
      price = (a === 0 && rng() < 0.45) ? 0 : ri(Math.max(a, 3), b)
    } else price = c.price
    const org = c.org === 'venue' ? (v.o ?? 'cabildo') : c.org === 'muni' ? `muni:${v.mun}` : c.org
    const time = (c.times ?? HORA[c.cat[0]])[ri(0, (c.times ?? HORA[c.cat[0]]).length - 1)]
    crearEvento({ key: `${c.id}:${i}`, date, title, cat: c.cat, poster: c.poster, v, org, price, desc: `${intro} ${detail}`, time, insc: !!c.insc, k: i })
  }
}
eventos.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title))

// ---------- usuarios (organizadores) ----------
const nuevosUsuarios = ORGANIZADORES.map((o, i) => {
  const handle = o.key.startsWith('muni:') ? `ayto-${slug(o.key.slice(5))}` : o.key
  return {
    user_id: FIRST_NEW_USER_ID + i,
    user_uid: orgUid(o.key),
    username: o.name,
    description: o.description,
    type: 'normal',
    socialLinks: { email: `contacto@${handle}.example`, website: `https://${handle}.example` },
    img_url: `/backpack/avatars/${slug(o.key)}.jpg`,
    location: { country: 'España', region: 'Las Palmas', island: 'Gran Canaria', city: o.city, country_img: 'https://flagsapi.com/ES/shiny/64.png' },
    created_at: '2026-12-11 09:00:00'
  }
})


// ---------- coherencia con el catálogo de municipios de la API ----------
MUNICIPIOS.forEach(m => { if (!CATALOGO.some(c => c.name === m.name)) throw new Error(`Municipio ausente en back/catalog.js: ${m.name}`) })
eventos.forEach(e => { if (e.municipality && municipalityFromLocation(e) !== e.municipality) throw new Error(`Municipio incoherente con la ubicación: ${e.title}`) })

// ---------- validación de longitudes frente al esquema (bbdd.sql) ----------
const LIM = { username: 50, uid: 255, img_url: 255, title: 255, location: 255, poster: 255, label: 50 }
const demasiado = (valor, max, que) => { if (String(valor ?? '').length > max) throw new Error(`${que} supera ${max} caracteres: ${valor}`) }
nuevosUsuarios.forEach(u => { demasiado(u.username, LIM.username, 'username'); demasiado(u.user_uid, LIM.uid, 'user_uid'); demasiado(u.img_url, LIM.img_url, 'img_url') })
eventos.forEach(e => { demasiado(e.title, LIM.title, 'title'); demasiado(e.location, LIM.location, 'location'); demasiado(e.poster, LIM.poster, 'poster'); demasiado(e.label, LIM.label, 'label') })
const uidsUsuarios = new Set([...nuevosUsuarios.map(u => u.user_uid), ...Object.values(ORG_EXISTENTES)])
eventos.forEach(e => { if (!uidsUsuarios.has(e.user_uid)) throw new Error(`Evento sin organizador: ${e.title}`) })
if (new Set(eventos.map(e => e.id)).size !== eventos.length) throw new Error('Ids de evento duplicados')
if (new Set(nuevosUsuarios.map(u => u.user_uid)).size !== nuevosUsuarios.length) throw new Error('user_uid duplicados')

// ---------- SQL ----------
const q = (v) => v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/\\/g, '\\\\').replace(/'/g, "''")}'`
const userRow = (u) => `(${[u.user_id, u.user_uid, u.username, u.description, u.type, JSON.stringify(u.socialLinks), u.img_url, null, JSON.stringify(u.location), u.created_at].map(q).join(', ')})`
const eventRow = (e) => `(${[e.id, e.title, e.description, e.date, e.location, e.municipality ?? null, e.poster, JSON.stringify(e.category), e.user_uid, e.label ?? null, e.price, e.latitude ?? null, e.longitude ?? null].map(q).join(', ')})`
const chunk = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, (i + 1) * n))
// Municipio de los eventos que aún no lo tienen (se deduce del texto de la ubicación)
const BACKFILL = '-- Municipio de los eventos que aún no lo tienen (se deduce del texto de la ubicación)\n' +
  CATALOGO.map(m => `UPDATE events SET municipality = ${q(m.name)} WHERE municipality IS NULL AND location LIKE ${q('%' + m.name + '%')};`).join('\n') + '\n'
const insertBlock = (verb, nuevos, eventos_) => {
  const out = []
  for (const part of chunk(nuevos, 50)) {
    out.push(`${verb} INTO users (user_id, user_uid, username, description, type, socialLinks, img_url, password, location, created_at) VALUES\n${part.map(userRow).join(',\n')};\n`)
  }
  for (const part of chunk(eventos_, 50)) {
    out.push(`${verb} INTO events (id, title, description, event_date, location, municipality, poster, category, user_uid, label, price, latitude, longitude) VALUES\n${part.map(eventRow).join(',\n')};\n`)
  }
  return out.join('\n')
}
const HEADER = `-- Datos de demostración: organizadores y eventos del ${RANGE.start} al ${RANGE.end}.\n-- Generado con scripts/seed/generate-seed.mjs (determinista). Los textos y fechas son ficticios; los lugares y coordenadas, aproximados.\n-- Los pósters y avatares son rutas relativas (/backpack/posters, /backpack/avatars) que la API convierte en URL absolutas.\n`
const MARK_A = '-- >>> SEED DEMO 2026-2027 (generado) >>>'
const MARK_B = '-- <<< SEED DEMO 2026-2027 (generado) <<<'

// bbdd.sql: se añade (o reemplaza) el bloque generado al final del script completo
const sqlPath = path.join(BACK, 'bbdd.sql')
let sql = fs.readFileSync(sqlPath, 'utf-8')
const a = sql.indexOf(MARK_A); const b = sql.indexOf(MARK_B)
if (a !== -1 && b !== -1) sql = sql.slice(0, a).trimEnd() + '\n' + sql.slice(b + MARK_B.length).trimStart()
sql = sql.trimEnd() + `\n\n${MARK_A}\n${HEADER}\n${insertBlock('INSERT', nuevosUsuarios, eventos)}\n${BACKFILL}${MARK_B}\n`
fs.writeFileSync(sqlPath, sql)

// SQL incremental para una BBDD que ya existe (no recrea tablas; ignora duplicados)
fs.mkdirSync(path.join(BACK, 'sql'), { recursive: true })
fs.writeFileSync(path.join(BACK, 'sql', 'seed_demo_2026-2027.sql'), `${HEADER}-- Para una BBDD ya creada: usa INSERT IGNORE, así puede ejecutarse varias veces sin duplicar filas.\n-- Requiere la columna events.municipality: si tu BBDD es anterior, ejecuta antes sql/migration_001_municipality.sql.\nUSE backpack;\n\n${insertBlock('INSERT IGNORE', nuevosUsuarios, eventos)}\n${BACKFILL}`)

fs.writeFileSync(path.join(BACK, 'sql', 'migration_001_municipality.sql'), `-- Migración 001: añade events.municipality (para filtrar por municipio) e índices por fecha y municipio.\n-- Ejecutar UNA sola vez sobre una BBDD creada con el esquema anterior. Después, ejecutar seed_demo_2026-2027.sql si aún no se ha cargado.\nUSE backpack;\n\nALTER TABLE events ADD COLUMN municipality VARCHAR(100) NULL AFTER location;\nCREATE INDEX idx_events_date ON events (event_date);\nCREATE INDEX idx_events_municipality ON events (municipality);\n\n${BACKFILL}`)

// ---------- JSON ----------
const readJ = (f) => JSON.parse(fs.readFileSync(path.join(BACK, f), 'utf-8'))
const writeJ = (f, data) => fs.writeFileSync(path.join(BACK, f), JSON.stringify(data, null, 2) + '\n')

// users.json: se alinean los user_id de los usuarios existentes con la BBDD (5-10) y se añaden los nuevos
const ID_BBDD = { aB1FNMJV5OOOex6jhLJADZJ6VKF3: 5, aB2FNMJV5OOOex6jhLJADZJ6VKJ1: 6, aB2FNMJV5OOOex6jhLJADZJ6VKJ2: 7, 'a9e09e42-0117-462b-84d5-1c77ecdb721c': 8, '883b60dd-7724-4026-8587-5eef7fcd9104': 9, 'f515b08e-6510-41e3-b39a-73fc1c232b43': 10 }
const nuevosUids = new Set(nuevosUsuarios.map(u => u.user_uid))
const usersJ = readJ('users.json').filter(u => !nuevosUids.has(u.user_uid)).map(u => ({ ...u, user_id: ID_BBDD[u.user_uid] ?? u.user_id }))
writeJ('users.json', [...usersJ, ...nuevosUsuarios.map(u => ({ ...u, created_at: u.created_at.replace(' ', 'T') + 'Z' }))])

const nuevosIds = new Set(eventos.map(e => e.id))
// Los eventos anteriores reciben su municipio (deducido de la ubicación), justo después de "location"
const conMunicipio = (e) => {
  if (e.municipality !== undefined) return e
  const m = municipalityFromLocation(e)
  return m ? Object.fromEntries(Object.entries(e).flatMap(([k, v]) => k === 'location' ? [[k, v], ['municipality', m]] : [[k, v]])) : e
}
const eventsJ = readJ('events.json').filter(e => !nuevosIds.has(e.id)).map(conMunicipio)
writeJ('events.json', [...eventsJ, ...eventos])

// ---------- resumen ----------
const porMes = {}; const porCat = {}; const sinPoster = []
for (const e of eventos) { porMes[e.date.slice(0, 7)] = (porMes[e.date.slice(0, 7)] ?? 0) + 1; for (const c of e.category) porCat[c] = (porCat[c] ?? 0) + 1 }
const dias = [...porDia.entries()]
const orgCount = {}; for (const e of eventos) orgCount[e.user_uid] = (orgCount[e.user_uid] ?? 0) + 1
console.log(JSON.stringify({
  organizadoresNuevos: nuevosUsuarios.length, eventosNuevos: eventos.length, eventosTotalesJSON: eventsJ.length + eventos.length,
  diasConEventos: dias.length, diasSinEventos: allDates.length - dias.length, maxEnUnDia: Math.max(...dias.map(d => d[1])),
  gratis: eventos.filter(e => e.price === 0).length, hot: eventos.filter(e => e.label === 'hot').length,
  organizadoresSinEventos: nuevosUsuarios.filter(u => !orgCount[u.user_uid]).map(u => u.username),
  descMin: Math.min(...eventos.map(e => e.description.length)), descMax: Math.max(...eventos.map(e => e.description.length)),
  porMes, porCat
}, null, 1))
