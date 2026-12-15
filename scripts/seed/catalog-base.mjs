// Catálogo base del seed: municipios, lugares, organizadores y tipos de póster.
// Los datos de demostración (fechas, descripciones, precios) son ficticios; los lugares y coordenadas son aproximados.

export const RANGE = { start: '2026-12-11', end: '2027-12-31' }

// ---------- Municipios de Gran Canaria ----------
const M = (name, lat, lng, plaza = null, g = 'f') => ({ name, lat, lng, plaza, g })
export const MUNICIPIOS = [
  M('Las Palmas de Gran Canaria', 28.1235, -15.4363, 'Plaza de Santa Ana'),
  M('Telde', 27.9924, -15.4192, 'Plaza de San Juan'),
  M('Santa Lucía de Tirajana', 27.8470, -15.4467),
  M('San Bartolomé de Tirajana', 27.7565, -15.5730),
  M('Mogán', 27.8830, -15.7250),
  M('Agüimes', 27.9054, -15.4455, 'Plaza de San Sebastián'),
  M('Ingenio', 27.9246, -15.4380, 'Plaza de la Candelaria'),
  M('Arucas', 28.1190, -15.5230),
  M('Firgas', 28.1096, -15.5648),
  M('Moya', 28.1130, -15.5860),
  M('Gáldar', 28.1470, -15.6500, 'Plaza de Santiago'),
  M('Santa María de Guía', 28.1400, -15.6250),
  M('Agaete', 28.0988, -15.7003),
  M('La Aldea de San Nicolás', 27.9899, -15.7830),
  M('Artenara', 28.0190, -15.6550),
  M('Tejeda', 27.9954, -15.6154),
  M('Teror', 28.0603, -15.5490, 'Plaza de Nuestra Señora del Pino'),
  M('Valleseco', 28.0440, -15.5780),
  M('Valsequillo', 27.9955, -15.4870),
  M('Vega de San Mateo', 28.0113, -15.5321),
  M('Santa Brígida', 28.0310, -15.5020)
]
export const muni = (name) => MUNICIPIOS.find(m => m.name === name)
// Los ayuntamientos usan todos el mismo avatar (municipio.jpg); el resto, uno propio
export const avatarFile = (o) => (o.key.startsWith('muni:') ? 'municipio' : slug(o.key))

export const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

// ---------- Lugares (V = venue) ----------
// a: frase con artículo para usar tras "en"; o: organizador habitual del lugar
export const V = (n, mun, lat, lng, art = 'el', o = null) => ({ n, mun, lat, lng, a: art ? `${art} ${n}` : n, o })
export const LUGAR = {
  kraus: [V('Auditorio Alfredo Kraus', 'Las Palmas de Gran Canaria', 28.1393, -15.4294, 'el', 'kraus')],
  galdos: [V('Teatro Pérez Galdós', 'Las Palmas de Gran Canaria', 28.1036, -15.4154, 'el', 'galdos')],
  cuyas: [V('Teatro Cuyás', 'Las Palmas de Gran Canaria', 28.1025, -15.4140, 'el', 'cuyas')],
  teatros: [
    V('Teatro Pérez Galdós', 'Las Palmas de Gran Canaria', 28.1036, -15.4154, 'el', 'galdos'),
    V('Teatro Cuyás', 'Las Palmas de Gran Canaria', 28.1025, -15.4140, 'el', 'cuyas')
  ],
  caam: [V('CAAM – Centro Atlántico de Arte Moderno', 'Las Palmas de Gran Canaria', 28.1003, -15.4142, 'el', 'caam')],
  museos: [
    V('CAAM – Centro Atlántico de Arte Moderno', 'Las Palmas de Gran Canaria', 28.1003, -15.4142, 'el', 'caam'),
    V('Museo Canario', 'Las Palmas de Gran Canaria', 28.1007, -15.4132, 'el', 'cabildo'),
    V('Casa de Colón', 'Las Palmas de Gran Canaria', 28.1016, -15.4146, 'la', 'cabildo')
  ],
  vegueta: [
    V('Plaza de Santa Ana', 'Las Palmas de Gran Canaria', 28.1019, -15.4137, 'la', 'sonoro'),
    V('Calle Mayor de Triana', 'Las Palmas de Gran Canaria', 28.1029, -15.4150, 'la', 'sonoro'),
    V('Barrio de Vegueta', 'Las Palmas de Gran Canaria', 28.1005, -15.4135, 'el', 'sonoro')
  ],
  santaCatalina: [
    V('Parque Santa Catalina', 'Las Palmas de Gran Canaria', 28.1397, -15.4326, 'el', 'costasur'),
    V('Playa de Las Canteras', 'Las Palmas de Gran Canaria', 28.1410, -15.4370, 'la', 'costasur')
  ],
  sanTelmo: [V('Parque de San Telmo', 'Las Palmas de Gran Canaria', 28.1100, -15.4170, 'el', 'cabildo')],
  parquesLP: [
    V('Parque de San Telmo', 'Las Palmas de Gran Canaria', 28.1100, -15.4170, 'el'),
    V('Parque Doramas', 'Las Palmas de Gran Canaria', 28.1288, -15.4262, 'el'),
    V('Parque Santa Catalina', 'Las Palmas de Gran Canaria', 28.1397, -15.4326, 'el')
  ],
  arena: [V('Gran Canaria Arena', 'Las Palmas de Gran Canaria', 28.1011, -15.4577, 'el', 'sonoro')],
  festivales: [
    V('Estadio de Gran Canaria', 'Las Palmas de Gran Canaria', 28.0995, -15.4568, 'el', 'sonoro'),
    V('Playa de Las Canteras', 'Las Palmas de Gran Canaria', 28.1410, -15.4370, 'la', 'sonoro'),
    V('Dunas de Maspalomas', 'San Bartolomé de Tirajana', 27.7370, -15.5740, 'las', 'costasur'),
    V('Paseo Marítimo de Meloneras', 'San Bartolomé de Tirajana', 27.7380, -15.6130, 'el', 'costasur')
  ],
  infecar: [V('Infecar', 'Las Palmas de Gran Canaria', 28.10658, -15.44521, '', 'infecar')],
  sur: [
    V('Paseo Marítimo de Meloneras', 'San Bartolomé de Tirajana', 27.7380, -15.6130, 'el', 'costasur'),
    V('Playa del Inglés', 'San Bartolomé de Tirajana', 27.7480, -15.5720, 'la', 'costasur'),
    V('Faro de Maspalomas', 'San Bartolomé de Tirajana', 27.7389, -15.5867, 'el', 'costasur')
  ],
  sports: [
    V('Parque Deportivo de Maspalomas', 'San Bartolomé de Tirajana', 27.7600, -15.5800, 'el', 'costasur'),
    V('Club de Tenis de Las Palmas', 'Las Palmas de Gran Canaria', 28.1260, -15.4300, 'el')
  ],
  surf: [
    V('Playa de Las Canteras', 'Las Palmas de Gran Canaria', 28.1410, -15.4370, 'la', 'surfsc'),
    V('Playa de El Confital', 'Las Palmas de Gran Canaria', 28.1640, -15.4380, 'la', 'surfsc'),
    V('Playa de Pozo Izquierdo', 'Santa Lucía de Tirajana', 27.8160, -15.4140, 'la', 'surfsc'),
    V('Playa de Melenara', 'Telde', 27.9830, -15.3990, 'la', 'surfsc')
  ],
  marinas: [
    V('Puerto Deportivo de Las Palmas', 'Las Palmas de Gran Canaria', 28.1400, -15.4230, 'el', 'vela'),
    V('Puerto de Mogán', 'Mogán', 27.8180, -15.7640, 'el', 'vela'),
    V('Puerto de Arguineguín', 'San Bartolomé de Tirajana', 27.7570, -15.6860, 'el', 'vela'),
    V('Puerto Rico', 'Mogán', 27.7840, -15.7090, 'el', 'vela')
  ],
  cetaceos: [
    V('Puerto de Mogán', 'Mogán', 27.8180, -15.7640, 'el', 'outdoor'),
    V('Puerto Rico', 'Mogán', 27.7840, -15.7090, 'el', 'outdoor'),
    V('Puerto de Arguineguín', 'San Bartolomé de Tirajana', 27.7570, -15.6860, 'el', 'outdoor')
  ],
  playasYoga: [
    V('Playa de Las Canteras', 'Las Palmas de Gran Canaria', 28.1410, -15.4370, 'la', 'outdoor'),
    V('Dunas de Maspalomas', 'San Bartolomé de Tirajana', 27.7370, -15.5740, 'las', 'outdoor'),
    V('Playa de Amadores', 'Mogán', 27.7870, -15.7160, 'la', 'outdoor'),
    V('Playa de Melenara', 'Telde', 27.9830, -15.3990, 'la', 'outdoor')
  ],
  playasLimpieza: [
    V('Playa de Las Canteras', 'Las Palmas de Gran Canaria', 28.1410, -15.4370, 'la', 'verde'),
    V('Playa de Arinaga', 'Agüimes', 27.8580, -15.3960, 'la', 'verde'),
    V('Playa de Melenara', 'Telde', 27.9830, -15.3990, 'la', 'verde'),
    V('Playa de Sardina del Norte', 'Gáldar', 28.1530, -15.6800, 'la', 'verde'),
    V('Playa de Amadores', 'Mogán', 27.7870, -15.7160, 'la', 'verde')
  ],
  natura: [
    V('Roque Nublo', 'Tejeda', 27.9740, -15.6130, 'el', 'outdoor'),
    V('Pinar de Tamadaba', 'Artenara', 28.0510, -15.7020, 'el', 'outdoor'),
    V('Barranco de Guayadeque', 'Agüimes', 27.9080, -15.5000, 'el', 'outdoor'),
    V('Cruz de Tejeda', 'Tejeda', 27.9990, -15.6020, 'la', 'outdoor'),
    V('Los Tilos de Moya', 'Moya', 28.0840, -15.5780, 'los', 'outdoor'),
    V('Barranco de Fataga', 'San Bartolomé de Tirajana', 27.8800, -15.5900, 'el', 'outdoor'),
    V('Presa de Las Niñas', 'Mogán', 27.9040, -15.6890, 'la', 'outdoor')
  ],
  trail: [
    V('Cumbres de Tejeda', 'Tejeda', 27.9954, -15.6154, 'las', 'trail'),
    V('Pinar de Tamadaba', 'Artenara', 28.0510, -15.7020, 'el', 'trail'),
    V('Barranco de Guayadeque', 'Agüimes', 27.9080, -15.5000, 'el', 'trail'),
    V('Roque Nublo', 'Tejeda', 27.9740, -15.6130, 'el', 'trail'),
    V('Valle de Agaete', 'Agaete', 28.0820, -15.7060, 'el', 'trail')
  ],
  cielo: [
    V('Cruz de Tejeda', 'Tejeda', 27.9990, -15.6020, 'la', 'cielo'),
    V('Pico de las Nieves', 'Tejeda', 27.9644, -15.5714, 'el', 'cielo'),
    V('Mirador de Artenara', 'Artenara', 28.0210, -15.6600, 'el', 'cielo')
  ],
  jardin: [
    V('Jardín Canario Viera y Clavijo', 'Las Palmas de Gran Canaria', 28.0700, -15.4520, 'el', 'cabildo'),
    V('Los Tilos de Moya', 'Moya', 28.0840, -15.5780, 'los', 'cabildo'),
    V('Parque Rural de Doramas', 'Valleseco', 28.0500, -15.5900, 'el', 'cabildo')
  ],
  aves: [V('Charca de Maspalomas', 'San Bartolomé de Tirajana', 27.7395, -15.5890, 'la', 'verde')],
  bodegas: [
    V('Bodegas del Monte Lentiscal', 'Santa Brígida', 28.0200, -15.4800, 'las', 'bodegas'),
    V('Finca vitivinícola de Santa Brígida', 'Santa Brígida', 28.0310, -15.5020, 'la', 'bodegas'),
    V('Bodega de Tejeda', 'Tejeda', 27.9954, -15.6154, 'la', 'bodegas'),
    V('Finca de Valsequillo', 'Valsequillo', 27.9955, -15.4870, 'la', 'bodegas')
  ],
  mercados: [
    V('Mercado de Vegueta', 'Las Palmas de Gran Canaria', 28.1010, -15.4150, 'el', 'sabores'),
    V('Mercado Central', 'Las Palmas de Gran Canaria', 28.1310, -15.4370, 'el', 'sabores')
  ],
  cafe: [
    V('Valle de Agaete', 'Agaete', 28.0820, -15.7060, 'el', 'sabores'),
    V('Puerto de Las Nieves', 'Agaete', 28.0983, -15.7100, 'el', 'sabores')
  ],
  elder: [V('Museo Elder de la Ciencia y la Tecnología', 'Las Palmas de Gran Canaria', 28.1405, -15.4300, 'el', 'cabildo')],
  ciencia: [
    V('Museo Elder de la Ciencia y la Tecnología', 'Las Palmas de Gran Canaria', 28.1405, -15.4300, 'el', 'cabildo'),
    V('Parque Científico Tecnológico', 'Las Palmas de Gran Canaria', 28.0720, -15.4520, 'el', 'techisland')
  ],
  tech: [
    V('Parque Científico Tecnológico', 'Las Palmas de Gran Canaria', 28.0720, -15.4520, 'el', 'techisland'),
    V('Infecar', 'Las Palmas de Gran Canaria', 28.10658, -15.44521, '', 'techisland'),
    V('Casa del Estudiante', 'Las Palmas de Gran Canaria', 28.1050, -15.4200, 'la', 'techisland')
  ],
  juventud: [
    V('Casa de la Juventud', 'Las Palmas de Gran Canaria', 28.1100, -15.4300, 'la', 'lpajuventud'),
    V('Parque del Antiguo Estadio Insular', 'Las Palmas de Gran Canaria', 28.12993, -15.44052, 'el', 'lpajuventud')
  ],
  campus: [
    V('Campus de Tafira (ULPGC)', 'Las Palmas de Gran Canaria', 28.0720, -15.4560, 'el', 'ulpgc'),
    V('Campus de San Cristóbal (ULPGC)', 'Las Palmas de Gran Canaria', 28.1000, -15.4200, 'el', 'ulpgc')
  ],
  bibliotecas: [
    V('Biblioteca Insular de Gran Canaria', 'Las Palmas de Gran Canaria', 28.1030, -15.4160, 'la', 'lectura'),
    V('Casa de Colón', 'Las Palmas de Gran Canaria', 28.1016, -15.4146, 'la', 'lectura')
  ],
  online: [{ n: 'Online', mun: null, lat: null, lng: null, a: null, o: 'lpajuventud' }]
}

// Lugar genérico en un municipio: su plaza (real si se conoce) o "Plaza principal".
export const plazaDe = (m) => {
  const mu = typeof m === 'string' ? muni(m) : m
  const name = mu.plaza || 'Plaza principal'
  return { n: name, mun: mu.name, lat: mu.lat, lng: mu.lng, a: mu.plaza ? `la ${mu.plaza}` : `la plaza principal de ${mu.name}`, o: `muni:${mu.name}` }
}
export const campoDe = (m) => {
  const mu = muni(m)
  return { n: 'Campo de fútbol municipal', mun: mu.name, lat: mu.lat, lng: mu.lng, a: `el campo de fútbol municipal de ${mu.name}`, o: `muni:${mu.name}` }
}
export const terreroDe = (m) => {
  const mu = muni(m)
  return { n: `Terrero de Lucha de ${mu.name}`, mun: mu.name, lat: mu.lat, lng: mu.lng, a: `el Terrero de Lucha de ${mu.name}`, o: 'lucha' }
}

// ---------- Organizadores ----------
// Existentes (no se modifican): infecar, turismo, lpajuventud
export const ORG_EXISTENTES = {
  infecar: 'aB1FNMJV5OOOex6jhLJADZJ6VKF3',
  turismo: 'aB2FNMJV5OOOex6jhLJADZJ6VKJ1',
  lpajuventud: 'aB2FNMJV5OOOex6jhLJADZJ6VKJ2'
}
const O = (key, name, description, city, icon, cat) => ({ key, name, description, city, icon, cat })
export const ORGANIZADORES = [
  ...MUNICIPIOS.map(m => O(`muni:${m.name}`, `Ayuntamiento de ${m.name}`,
    `Concejalía de Cultura y Festejos de ${m.name}. Fiestas, tradiciones y programación cultural del municipio.`,
    m.name, 'town-hall', 'Tradition')),
  O('kraus', 'Auditorio Alfredo Kraus', 'Sala sinfónica y de cámara de Las Palmas de Gran Canaria. Temporada de música, ópera y danza.', 'Las Palmas de Gran Canaria', 'violin', 'Music'),
  O('cuyas', 'Teatro Cuyás', 'Teatro histórico de Las Palmas de Gran Canaria con programación de teatro, música y danza.', 'Las Palmas de Gran Canaria', 'drama-masks', 'Culture'),
  O('galdos', 'Teatro Pérez Galdós', 'Teatro histórico de Las Palmas de Gran Canaria. Ópera, teatro, danza y conciertos.', 'Las Palmas de Gran Canaria', 'theater', 'Culture'),
  O('caam', 'CAAM – Centro Atlántico de Arte Moderno', 'Exposiciones, talleres y actividades de arte contemporáneo en Vegueta.', 'Las Palmas de Gran Canaria', 'image-frame', 'Art'),
  O('cabildo', 'Cabildo de Gran Canaria – Cultura', 'Programación cultural, patrimonio y naturaleza de la isla de Gran Canaria.', 'Las Palmas de Gran Canaria', 'bank', 'Culture'),
  O('ulpgc', 'Universidad de Las Palmas de Gran Canaria', 'Actividades de divulgación, orientación y cultura universitaria.', 'Las Palmas de Gran Canaria', 'school', 'Education'),
  O('sonoro', 'Atlántico Sonoro Producciones', 'Promotora de conciertos, festivales y música en directo en Gran Canaria.', 'Las Palmas de Gran Canaria', 'guitar-electric', 'Music'),
  O('costasur', 'Costa Sur Eventos', 'Organización de eventos, sesiones al atardecer y festivales en el sur de Gran Canaria.', 'San Bartolomé de Tirajana', 'weather-sunset', 'Nightlife'),
  O('outdoor', 'Gran Canaria Outdoor Club', 'Rutas de senderismo, observación de fauna y actividades en la naturaleza de la isla.', 'Las Palmas de Gran Canaria', 'hiking', 'Nature'),
  O('trail', 'Canarias Trail Series', 'Circuito de carreras de montaña y carreras populares en Gran Canaria.', 'Tejeda', 'run-fast', 'Sports'),
  O('sabores', 'Sabores de Gran Canaria', 'Mercados, rutas gastronómicas y catas de producto local de la isla.', 'Las Palmas de Gran Canaria', 'chef-hat', 'Food'),
  O('bodegas', 'Asociación de Bodegas del Monte', 'Bodegas y viticultores de la comarca del Monte Lentiscal: catas, visitas y vendimias.', 'Santa Brígida', 'glass-wine', 'Food'),
  O('techisland', 'Tech Island Canarias', 'Comunidad tecnológica de Gran Canaria: meetups, hackathones, talleres y divulgación.', 'Las Palmas de Gran Canaria', 'laptop', 'Technology'),
  O('foto', 'Asociación Fotográfica Isleña', 'Salidas, talleres y exposiciones de fotografía en las islas.', 'Las Palmas de Gran Canaria', 'camera', 'Art'),
  O('surfsc', 'Escuela de Surf Las Canteras', 'Clases, clinics y competiciones de surf y bodyboard en Gran Canaria.', 'Las Palmas de Gran Canaria', 'surfing', 'Sports'),
  O('cielo', 'Fundación Cielo Despejado', 'Divulgación astronómica y observaciones del cielo nocturno desde las cumbres de la isla.', 'Tejeda', 'telescope', 'Nature'),
  O('familias', 'Familias en Ruta Canarias', 'Actividades para familias con niños: granjas, talleres y excursiones por la isla.', 'Las Palmas de Gran Canaria', 'human-child', 'Family'),
  O('lucha', 'Terrero Cultural Canario', 'Promoción de la lucha canaria y otros deportes y juegos tradicionales de Canarias.', 'Santa Brígida', 'karate', 'Sports'),
  O('vela', 'Club de Vela Latina Atlántico', 'Regatas de vela latina canaria y vela ligera en los puertos de la isla.', 'Las Palmas de Gran Canaria', 'sail-boat', 'Sports'),
  O('verde', 'Voluntariado Verde Canarias', 'Limpiezas de playas, plantaciones y voluntariado ambiental en Gran Canaria.', 'Las Palmas de Gran Canaria', 'recycle', 'Nature'),
  O('lectura', 'Círculo de Lectores Isleños', 'Clubes de lectura, presentaciones de libros y encuentros con autores canarios.', 'Las Palmas de Gran Canaria', 'book-open-page-variant', 'Culture')
]

// ---------- Categorías y paletas ----------
export const CATEGORIAS = {
  Music: ['#6D28D9', '#DB2777'],
  Sports: ['#0369A1', '#14B8A6'],
  Food: ['#EA580C', '#DC2626'],
  Art: ['#BE185D', '#4F46E5'],
  Culture: ['#9F1239', '#7C2D12'],
  Family: ['#F59E0B', '#EA580C'],
  Nature: ['#15803D', '#0D9488'],
  Technology: ['#0E7490', '#1E3A8A'],
  Festival: ['#DB2777', '#F97316'],
  Education: ['#4338CA', '#0369A1'],
  Nightlife: ['#1E1B4B', '#7E22CE'],
  Tradition: ['#92400E', '#B91C1C'],
  Business: ['#334155', '#0F766E']
}

// ---------- Tipos de póster: clave -> icono MDI + categoría de paleta ----------
export const POSTERS = {
  concert: ['guitar-electric', 'Music'], orchestra: ['violin', 'Music'], jazz: ['saxophone', 'Music'],
  folk: ['guitar-acoustic', 'Music'], choir: ['music', 'Music'], piano: ['piano', 'Music'], openmic: ['microphone-variant', 'Music'],
  dj: ['headphones', 'Nightlife'], cocktail: ['glass-cocktail', 'Nightlife'], sunset: ['weather-sunset', 'Nightlife'],
  run: ['run', 'Sports'], trail: ['run-fast', 'Sports'], surf: ['surfing', 'Sports'], sail: ['sail-boat', 'Sports'],
  bike: ['bike', 'Sports'], soccer: ['soccer', 'Sports'], basket: ['basketball', 'Sports'], swim: ['swim', 'Sports'],
  tennis: ['tennis', 'Sports'], yoga: ['yoga', 'Sports'], lucha: ['karate', 'Sports'],
  cheese: ['cheese', 'Food'], wine: ['glass-wine', 'Food'], tapas: ['silverware-fork-knife', 'Food'], market: ['basket', 'Food'],
  chef: ['chef-hat', 'Food'], coffee: ['coffee', 'Food'], streetfood: ['food-hot-dog', 'Food'],
  gallery: ['image-frame', 'Art'], photo: ['camera', 'Art'], ceramics: ['pot-mix', 'Art'], crafts: ['storefront', 'Art'], urbanart: ['spray', 'Art'], palette: ['palette', 'Art'],
  theatre: ['drama-masks', 'Culture'], cinema: ['movie-open', 'Culture'], books: ['book-open-page-variant', 'Culture'],
  dance: ['dance-ballroom', 'Culture'], museum: ['bank', 'Culture'],
  kids: ['human-child', 'Family'], ferris: ['ferris-wheel', 'Family'], science: ['robot', 'Family'], farm: ['barn', 'Family'],
  hiking: ['hiking', 'Nature'], stars: ['telescope', 'Nature'], dolphin: ['dolphin', 'Nature'], clean: ['recycle', 'Nature'],
  garden: ['sprout', 'Nature'], birds: ['bird', 'Nature'],
  tech: ['laptop', 'Technology'], chip: ['chip', 'Technology'], gaming: ['controller', 'Technology'],
  festival: ['tent', 'Festival'], fireworks: ['firework', 'Festival'], carnival: ['party-popper', 'Festival'],
  christmas: ['pine-tree', 'Festival'], kings: ['crown', 'Festival'], pride: ['flag-variant', 'Festival'],
  church: ['church', 'Tradition'], fiesta: ['bell-ring', 'Tradition'], easter: ['cross', 'Tradition'], bonfire: ['campfire', 'Tradition'], belen: ['star-four-points', 'Tradition'],
  education: ['school', 'Education'], languages: ['translate', 'Education'], study: ['book-education', 'Education'], idea: ['lightbulb-on', 'Education'],
  expo: ['store-outline', 'Business'], business: ['city', 'Business'], pets: ['paw', 'Family']
}
// Póster por defecto según la categoría (para eventos creados sin imagen)
export const POSTER_POR_CATEGORIA = {
  Music: 'concert', Sports: 'run', Food: 'tapas', Art: 'palette', Culture: 'theatre', Family: 'kids', Nature: 'hiking',
  Technology: 'tech', Festival: 'festival', Education: 'education', Nightlife: 'cocktail', Tradition: 'fiesta', Business: 'expo'
}

// Nombre en español de cada póster (se muestra al organizador al elegir uno)
export const POSTER_NAMES = {
  basket: 'Baloncesto',
  belen: 'Belén',
  bike: 'Ciclismo',
  birds: 'Aves',
  bonfire: 'Hoguera',
  books: 'Libros',
  business: 'Negocios',
  carnival: 'Carnaval',
  ceramics: 'Cerámica',
  cheese: 'Queso',
  chef: 'Cocina',
  chip: 'Informática',
  choir: 'Coro',
  christmas: 'Navidad',
  church: 'Iglesia',
  cinema: 'Cine',
  clean: 'Limpieza',
  cocktail: 'Cócteles',
  coffee: 'Café',
  concert: 'Concierto',
  crafts: 'Artesanía',
  dance: 'Baile',
  dj: 'DJ',
  dolphin: 'Delfines',
  easter: 'Semana Santa',
  education: 'Educación',
  expo: 'Exposición',
  farm: 'Granja',
  ferris: 'Noria',
  festival: 'Festival',
  fiesta: 'Fiesta',
  fireworks: 'Fuegos artificiales',
  folk: 'Folclore',
  gallery: 'Galería',
  gaming: 'Videojuegos',
  garden: 'Jardín',
  hiking: 'Senderismo',
  idea: 'Ideas',
  jazz: 'Jazz',
  kids: 'Infantil',
  kings: 'Reyes Magos',
  languages: 'Idiomas',
  lucha: 'Lucha canaria',
  market: 'Mercadillo',
  museum: 'Museo',
  openmic: 'Micro abierto',
  orchestra: 'Orquesta',
  palette: 'Pintura',
  pets: 'Mascotas',
  photo: 'Fotografía',
  piano: 'Piano',
  pride: 'Orgullo',
  run: 'Carrera',
  sail: 'Vela',
  science: 'Ciencia',
  soccer: 'Fútbol',
  stars: 'Estrellas',
  streetfood: 'Comida callejera',
  study: 'Estudio',
  sunset: 'Atardecer',
  surf: 'Surf',
  swim: 'Natación',
  tapas: 'Tapas',
  tech: 'Tecnología',
  tennis: 'Tenis',
  theatre: 'Teatro',
  trail: 'Trail',
  urbanart: 'Arte urbano',
  wine: 'Vino',
  yoga: 'Yoga',
}
