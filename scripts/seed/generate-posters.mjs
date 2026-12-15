// Genera los pósters de eventos (800x450) y los avatares de organizadores (256x256) como JPEG.
// Cada póster combina un degradado según la categoría con un icono (Material Design Icons, licencia Apache 2.0)
// que representa el tipo de evento. Uso (desde back/scripts/seed): npm install && npm run posters
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { POSTERS, POSTER_NAMES, CATEGORIAS, ORGANIZADORES, avatarFile } from './catalog-base.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(__dirname, '../../public')
const ICONS = path.join(__dirname, 'node_modules/@mdi/svg/svg')
fs.mkdirSync(path.join(OUT, 'posters'), { recursive: true })
fs.mkdirSync(path.join(OUT, 'avatars'), { recursive: true })

const iconPath = (name) => {
  const svg = fs.readFileSync(path.join(ICONS, `${name}.svg`), 'utf-8')
  return [...svg.matchAll(/\sd="([^"]+)"/g)].map(m => m[1]).join(' ')
}
const bytes = (s) => createHash('sha256').update(s).digest()

const poster = (key, variant) => {
  const [icon, cat] = POSTERS[key]
  let [c1, c2] = CATEGORIAS[cat]
  const d = iconPath(icon)
  const b = bytes(`${key}:${variant}`)
  const g = variant === 1 ? { x1: 0, y1: 0, x2: 1, y2: 1, a: c1, b: c2 } : { x1: 0, y1: 1, x2: 1, y2: 0, a: c2, b: c1 }
  const circ = [0, 1, 2].map(i => {
    const cx = (b[i * 3] / 255) * 800; const cy = (b[i * 3 + 1] / 255) * 450; const r = 90 + (b[i * 3 + 2] / 255) * 150
    return `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(0)}" fill="#fff" fill-opacity="${(0.05 + (i * 0.02)).toFixed(2)}"/>`
  }).join('')
  const small = Array.from({ length: 9 }, (_, i) => {
    const ang = (i / 9) * Math.PI * 2 + (b[10 + i] / 255) * 0.6
    const rad = 250 + (b[20 + i] / 255) * 90
    const x = 400 + Math.cos(ang) * rad * 1.25; const y = 225 + Math.sin(ang) * rad * 0.62
    const s = 2.2 + (b[i] / 255) * 2.2; const rot = (b[i + 5] / 255) * 60 - 30
    return `<g transform="translate(${(x - 12 * s).toFixed(0)} ${(y - 12 * s).toFixed(0)}) rotate(${rot.toFixed(0)} ${12 * s} ${12 * s}) scale(${s.toFixed(2)})" opacity="0.10"><path d="${d}" fill="#fff"/></g>`
  }).join('')
  const wave = variant === 1
    ? 'M0 360 C 160 330, 320 400, 480 365 S 720 330, 800 360 L800 450 L0 450 Z'
    : 'M0 375 C 140 405, 300 335, 470 370 S 700 400, 800 355 L800 450 L0 450 Z'
  const s = 9
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
<defs>
<linearGradient id="g" x1="${g.x1}" y1="${g.y1}" x2="${g.x2}" y2="${g.y2}"><stop offset="0" stop-color="${g.a}"/><stop offset="1" stop-color="${g.b}"/></linearGradient>
<radialGradient id="r" cx="0.3" cy="0.22" r="0.9"><stop offset="0" stop-color="#fff" stop-opacity="0.30"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
</defs>
<rect width="800" height="450" fill="url(#g)"/><rect width="800" height="450" fill="url(#r)"/>
${circ}${small}
<path d="${wave}" fill="#000" fill-opacity="0.20"/>
<circle cx="400" cy="215" r="168" fill="#fff" fill-opacity="0.13"/><circle cx="400" cy="215" r="168" fill="none" stroke="#fff" stroke-opacity="0.28" stroke-width="3"/>
<g transform="translate(${400 - 12 * s + 5} ${215 - 12 * s + 7}) scale(${s})" opacity="0.28"><path d="${d}" fill="#000"/></g>
<g transform="translate(${400 - 12 * s} ${215 - 12 * s}) scale(${s})"><path d="${d}" fill="#fff"/></g>
</svg>`
}

const avatar = (org) => {
  const [c1, c2] = CATEGORIAS[org.cat]
  const d = iconPath(org.icon)
  const s = 6.4
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
<radialGradient id="r" cx="0.3" cy="0.2" r="0.9"><stop offset="0" stop-color="#fff" stop-opacity="0.3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect width="256" height="256" fill="url(#g)"/><rect width="256" height="256" fill="url(#r)"/>
<circle cx="128" cy="128" r="96" fill="#fff" fill-opacity="0.15"/>
<g transform="translate(${128 - 12 * s + 3} ${128 - 12 * s + 4}) scale(${s})" opacity="0.25"><path d="${d}" fill="#000"/></g>
<g transform="translate(${128 - 12 * s} ${128 - 12 * s}) scale(${s})"><path d="${d}" fill="#fff"/></g>
</svg>`
}

const save = (svg, file, opts) => sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true, ...opts }).toFile(file)

let n = 0
// Un solo archivo por póster y por avatar: así la galería no tiene imágenes repetidas.
for (const key of Object.keys(POSTERS)) { await save(poster(key, 1), path.join(OUT, 'posters', `${key}-1.jpg`)); n++ }
const written = new Set()
for (const o of ORGANIZADORES) {
  const file = avatarFile(o) // los ayuntamientos comparten municipio.jpg
  if (written.has(file)) continue
  written.add(file)
  await save(avatar(o), path.join(OUT, 'avatars', `${file}.jpg`)); n++
}
// Catálogo de pósters (nombre y categoría) que la API ofrece al organizador
const manifest = Object.fromEntries(Object.entries(POSTERS).map(([key, [, category]]) => [key, { name: POSTER_NAMES[key] ?? key, category }]))
fs.writeFileSync(path.resolve(__dirname, '../../poster-catalog.json'), JSON.stringify(manifest, null, 2) + '\n')
const size = (dir) => fs.readdirSync(path.join(OUT, dir)).reduce((a, f) => a + fs.statSync(path.join(OUT, dir, f)).size, 0)
console.log(`${n} imágenes generadas · pósters ${(size('posters') / 1024).toFixed(0)} KB · avatares ${(size('avatars') / 1024).toFixed(0)} KB`)
