// Conceptos de eventos recurrentes y eventos anuales explícitos (datos de demostración).
import { LUGAR, MUNICIPIOS, plazaDe, campoDe, terreroDe, V } from './catalog-base.mjs'

const todos = MUNICIPIOS.map(m => m.name)
const plazas = (names) => names.map(plazaDe)
const NORTE = ['Arucas', 'Firgas', 'Moya', 'Gáldar', 'Santa María de Guía', 'Agaete', 'Teror', 'Valleseco']
const CENTRO_SUR = ['Telde', 'Ingenio', 'Agüimes', 'Santa Lucía de Tirajana', 'Valsequillo', 'Vega de San Mateo', 'Santa Brígida', 'Tejeda', 'Artenara', 'Mogán', 'La Aldea de San Nicolás']

// ---------------------------------------------------------------------------
// CONCEPTOS RECURRENTES. n = número de ediciones en el rango; dow = días de la semana (0=domingo)
// ---------------------------------------------------------------------------
export const CONCEPTOS = [
  // ===================== MÚSICA =====================
  {
    id: 'filarmonica', cat: ['Music', 'Culture'], poster: 'orchestra', n: 12, dow: [5, 6], months: [1, 2, 3, 4, 5, 6, 9, 10, 11, 12], price: [14, 48], pool: LUGAR.kraus, org: 'venue',
    times: ['20:00', '20:30', '19:30'],
    vars: { prog: ['Sinfonía n.º 5 de Beethoven', 'Sinfonía del Nuevo Mundo de Dvořák', 'Concierto para piano n.º 2 de Rachmaninov', 'Sheherazade de Rimski-Kórsakov', 'Sinfonía n.º 1 de Mahler', 'Noche de Vals Vienés', 'Cuadros de una exposición de Músorgski', 'Concierto para violín de Tchaikovsky', 'Música de cine: de Williams a Zimmer', 'El lago de los cisnes (selección)', 'Sinfonía «Heroica» de Beethoven', 'Sinfonía n.º 7 de Dvořák'] },
    titles: ['Orquesta Filarmónica de Gran Canaria: {prog}'],
    intro: ['La Orquesta Filarmónica de Gran Canaria vuelve al Auditorio Alfredo Kraus con un programa dedicado a {prog}.', 'Una cita ineludible de la temporada sinfónica: {prog} en la sala sinfónica del Auditorio Alfredo Kraus.'],
    detail: ['Dirigen la velada un director invitado y un solista de primer nivel internacional, en una noche pensada tanto para melómanos como para quienes se acercan por primera vez a la música sinfónica.', 'La acústica de la sala convierte este concierto en una de las experiencias musicales más recomendables de la temporada.']
  },
  {
    id: 'jazz', cat: ['Music', 'Nightlife'], poster: 'jazz', n: 10, dow: [4, 5], price: [8, 14], pool: LUGAR.vegueta, org: 'venue', times: ['21:00', '21:30', '22:00'],
    titles: ['Noches de Jazz en Vegueta', 'Jazz en la Calle Mayor: sesión de {mes}', 'Jam Session de Jazz y Soul en Vegueta'],
    intro: ['Una noche de jazz en directo en pleno casco histórico de Vegueta, con un cuarteto de músicos locales y un invitado especial.', 'Sesión de jazz íntimo y cercano en uno de los rincones con más encanto de Las Palmas de Gran Canaria.'],
    detail: ['El repertorio recorre estándares clásicos, bossa nova y composiciones propias, y termina con una improvisación abierta a músicos del público.', 'Ambiente relajado, copa en mano y música en directo: la mejor excusa para descubrir la escena jazzística de la isla.']
  },
  {
    id: 'festival-musica', cat: ['Music', 'Festival'], poster: 'concert', n: 7, dow: [5, 6], months: [4, 5, 6, 7, 8, 9, 10], price: [25, 75], pool: LUGAR.festivales, org: 'venue', times: ['18:00', '19:00', '17:30'],
    titles: ['Atlántico Sonoro Festival', 'Costa Sur Sessions', 'Mar de Sonidos Festival', 'Dunas Live Maspalomas', 'Canteras Sunset Festival', 'Festival Islas de Música', 'Sonidos del Sur'],
    intro: ['{title} reúne en {at} a una selección de bandas y artistas de la escena nacional y canaria, con varios escenarios y propuestas para todos los gustos.', 'Vuelve {title} con un cartel que mezcla pop, indie, rock y música electrónica en un entorno privilegiado de Gran Canaria.'],
    detail: ['Habrá zona gastronómica con food trucks de producto local y espacio de descanso; las puertas abren con varias horas de antelación.', 'El festival apuesta por la sostenibilidad: vasos reutilizables, puntos de reciclaje y transporte colectivo desde los principales núcleos turísticos.']
  },
  {
    id: 'arena', cat: ['Music'], poster: 'concert', n: 6, dow: [5, 6], price: [30, 70], pool: LUGAR.arena, org: 'venue', times: ['21:00', '21:30'],
    titles: ['Marea Atlántica en concierto: Gira «Sal»', 'Los Hijos del Alisio: Gira «Veinte años»', 'Vientos del Sur en directo', 'Brisa Eléctrica: Gira «Luz de Cumbre»', 'Nueva Ola Isleña en concierto', 'Noche de Pop Canario con Alisios'],
    intro: ['Gran Canaria Arena se prepara para una noche de música en directo con {title}.', 'Una de las propuestas musicales más esperadas del año llega a Gran Canaria Arena: {title}.'],
    detail: ['El espectáculo incluye puesta en escena con pantallas, iluminación y un repertorio que repasa los grandes éxitos del grupo y sus nuevas canciones.', 'Las puertas abren dos horas antes; habrá zona de barras y servicio de guardarropa.']
  },
  {
    id: 'timple', cat: ['Music', 'Tradition'], poster: 'folk', n: 10, dow: [4, 5, 6], price: [0, 6], pool: [...plazas(['Telde', 'Agüimes', 'Ingenio', 'Teror', 'Gáldar', 'Santa Brígida', 'Tejeda', 'Arucas']), ...LUGAR.teatros], org: 'venue', times: ['20:00', '20:30', '21:00'],
    titles: ['Noche de Timple y Folclore en {mun}', 'Encuentro de Parrandas en {mun}', 'Muestra de Folclore Canario en {mun}', 'Concierto de Cuerda y Timple en {mun}'],
    intro: ['Las parrandas y agrupaciones folclóricas de la zona se dan cita para mantener viva la música tradicional canaria.', 'Isas, folías, malagueñas y seguidillas suenan en directo en una velada dedicada al folclore de Gran Canaria.'],
    detail: ['El timple, la guitarra, la bandurria y el laúd son los protagonistas de una noche que invita a cantar, bailar y compartir tradición.', 'Al finalizar el concierto habrá degustación de dulces y vino de la tierra para todos los asistentes.']
  },
  {
    id: 'coral', cat: ['Music', 'Tradition'], poster: 'choir', n: 6, months: [12], price: 0, pool: [...plazas(['Las Palmas de Gran Canaria', 'Telde', 'Arucas', 'Gáldar', 'Teror', 'Agüimes']), ...LUGAR.teatros], org: 'venue', times: ['19:00', '19:30', '20:00'],
    titles: ['Concierto de Villancicos en {mun}', 'Gala Coral de Navidad en {mun}', 'Navidad en Coro: villancicos y música tradicional en {mun}'],
    intro: ['Los coros de la comarca ofrecen un repertorio de villancicos tradicionales y piezas navideñas de compositores canarios.', 'Una cita imprescindible del calendario navideño con coros, solistas y agrupaciones instrumentales.'],
    detail: ['La velada terminará con un villancico colectivo en el que están invitados a participar todos los asistentes.', 'Habrá chocolate caliente y dulces navideños para el público al finalizar el concierto.']
  },
  {
    id: 'camara', cat: ['Music', 'Culture'], poster: 'piano', n: 5, dow: [0, 6], price: [0, 10], pool: LUGAR.museos, org: 'venue', times: ['12:00', '19:00', '19:30'],
    titles: ['Ciclo de Música de Cámara: cuarteto de cuerda en {venue}', 'Recital de piano en {venue}', 'Música de cámara en {venue}: trío con piano'],
    intro: ['Un ciclo para disfrutar de la música de cámara en espacios singulares de la capital grancanaria.', 'Intérpretes de la isla y músicos invitados ofrecen un programa íntimo de obras para cuerda y piano.'],
    detail: ['El programa incluye obras de Haydn, Schubert y compositores canarios contemporáneos.', 'El aforo es limitado, por lo que se recomienda llegar con antelación.']
  },
  {
    id: 'dj', cat: ['Nightlife', 'Music'], poster: 'dj', n: 8, dow: [5, 6], months: [5, 6, 7, 8, 9, 10], price: [10, 25], pool: LUGAR.sur, org: 'venue', times: ['19:00', '19:30', '20:00'],
    titles: ['Sunset Sessions en {venue}', 'Fiesta de Verano en {venue}: DJs invitados', 'Beach Party en {venue}'],
    intro: ['La mejor música electrónica al ritmo de la puesta de sol, con DJs residentes e invitados internacionales.', 'Una sesión de house y música chill-out frente al mar para despedir el día en el sur de la isla.'],
    detail: ['Cócteles de autor, zona lounge y un ambiente cuidado en uno de los mejores atardeceres de Gran Canaria.', 'El evento tiene aforo limitado; se recomienda comprar la entrada de forma anticipada.']
  },
  {
    id: 'openmic', cat: ['Music', 'Culture'], poster: 'openmic', n: 6, dow: [3, 4], price: 0, pool: [...LUGAR.vegueta, ...LUGAR.santaCatalina], org: 'venue', times: ['21:00', '21:30'],
    titles: ['Noche de Micro Abierto en {venue}', 'Open Mic: música, poesía y monólogos en {venue}'],
    intro: ['Sube al escenario y comparte tu música, tus poemas o tus monólogos en una noche abierta a nuevos talentos.', 'Una velada informal con banda de acompañamiento para quienes quieran probar su repertorio ante el público.'],
    detail: ['Las inscripciones se abren una hora antes y los turnos son de diez minutos.', 'Ambiente cercano y relajado, ideal para descubrir la escena emergente de la isla.']
  },

  // ===================== DEPORTES =====================
  {
    id: 'carrera', cat: ['Sports'], poster: 'run', n: 10, dow: [0, 6], price: [8, 20], insc: true, pool: plazas(todos), org: 'muni', times: ['09:00', '09:30', '10:00', '08:30'],
    titles: ['Carrera Popular {mun} 10K', 'Carrera Solidaria de {mun}: 5K y 10K', 'Media Maratón de {mun}', 'Carrera Nocturna de {mun}'],
    intro: ['Una cita para corredores de todos los niveles con circuito urbano y modalidades de 5K y 10K.', 'Carrera popular con ambiente festivo y recorrido por las calles de {mun}.'],
    detail: ['Todos los participantes recibirán camiseta técnica, bolsa del corredor y avituallamiento en meta.', 'Parte de lo recaudado se destinará a una entidad social del municipio.']
  },
  {
    id: 'trail', cat: ['Sports', 'Nature'], poster: 'trail', n: 5, dow: [6], price: [18, 45], insc: true, pool: LUGAR.trail, org: 'venue', times: ['07:00', '07:30', '08:00'],
    titles: ['Trail {venue}', 'Trail {venue}: carrera de montaña', 'Vertical {venue}'],
    intro: ['Carrera de montaña con distintas modalidades por senderos y pistas de las cumbres de Gran Canaria.', 'Una prueba exigente y espectacular que combina desnivel, paisaje y mucho ambiente.'],
    detail: ['El recorrido está balizado y cuenta con avituallamientos, control sanitario y servicio de escoba.', 'Es obligatorio llevar material de seguridad: mochila, manta térmica, agua y teléfono.']
  },
  {
    id: 'surf', cat: ['Sports'], poster: 'surf', n: 6, dow: [0, 5, 6], price: [0, 15], insc: true, pool: LUGAR.surf, org: 'venue', times: ['09:00', '10:00', '08:30'],
    titles: ['Open de Surf {del}', 'Campeonato Insular de Surf: jornada en {venue}', 'Clinic de Surf para Principiantes en {venue}', 'Torneo de Bodyboard en {venue}'],
    intro: ['Las mejores olas de Gran Canaria sirven de escenario a una jornada de competición y exhibición de surf.', 'Una jornada para aprender, competir o disfrutar viendo surf desde la orilla.'],
    detail: ['Habrá categorías infantil, juvenil y absoluta, con material de seguridad y vigilancia en el agua.', 'Los monitores explicarán conceptos básicos de seguridad, lectura del mar y técnica de remada.']
  },
  {
    id: 'lucha', cat: ['Sports', 'Tradition'], poster: 'lucha', n: 8, dow: [6], price: [3, 8], pool: ['Telde', 'Santa Brígida', 'Agüimes', 'Ingenio', 'Vega de San Mateo', 'Gáldar', 'Arucas', 'Teror'].map(terreroDe), org: 'lucha', times: ['18:00', '18:30', '19:00'],
    titles: ['Jornada de Lucha Canaria en {venue}', 'Liga Insular de Lucha Canaria: {mun}', 'Torneo de Lucha Canaria Villa de {mun}'],
    intro: ['La lucha canaria, deporte autóctono y patrimonio de las islas, llena el terrero con luchadores de los mejores equipos.', 'Una tarde de agarradas, mañas y nobleza en el deporte más genuino de Canarias.'],
    detail: ['Los equipos se enfrentan al mejor de doce luchadas con arbitraje federado y ambiente familiar.', 'Una ocasión perfecta para acercar a los más jóvenes a una tradición con siglos de historia.']
  },
  {
    id: 'futbol', cat: ['Sports', 'Family'], poster: 'soccer', n: 4, dow: [0, 6], price: [0, 5], insc: true, pool: ['Telde', 'Arucas', 'Gáldar', 'Ingenio'].map(campoDe), org: 'muni', times: ['09:00', '10:00', '10:30'],
    titles: ['Torneo de Fútbol Base «Ciudad de {mun}»', 'Copa de Fútbol Base de {mun}'],
    intro: ['Torneo para categorías benjamín, alevín e infantil con equipos de toda la isla.', 'Una jornada de deporte base con partidos durante toda la mañana y entrega de trofeos.'],
    detail: ['Habrá servicio de bar y zona de juegos para hermanos más pequeños.', 'El torneo promueve valores como el juego limpio, el compañerismo y el respeto.']
  },
  {
    id: 'basket', cat: ['Sports'], poster: 'basket', n: 3, dow: [6, 0], months: [4, 5, 6, 9, 10], price: 0, pool: LUGAR.parquesLP, org: 'cabildo', times: ['10:00', '11:00'],
    titles: ['Circuito 3x3 de Baloncesto en {venue}', 'Torneo 3x3 «Canasta Urbana» en {venue}'],
    intro: ['Baloncesto callejero en formato 3x3 con equipos de todas las edades y música en directo.', 'Torneo abierto de baloncesto 3x3 con categorías masculina, femenina y mixta.'],
    detail: ['Los tres primeros equipos de cada categoría recibirán trofeos y material deportivo.', 'Habrá concurso de triples y exhibición de mates entre partidos.']
  },
  {
    id: 'bike', cat: ['Sports', 'Nature'], poster: 'bike', n: 5, dow: [0, 6], price: [0, 20], insc: true, pool: plazas(['Mogán', 'Tejeda', 'Santa Brígida', 'Teror', 'Agüimes', 'Moya']), org: 'outdoor', times: ['08:30', '09:00'],
    titles: ['Gran Canaria Bike Weekend: ruta {mun}', 'Marcha Cicloturista de {mun}', 'Ruta en Bici por las Cumbres: salida desde {mun}'],
    intro: ['Una jornada de ciclismo para descubrir carreteras y pistas de la isla a ritmo cicloturista.', 'Pedaleo en grupo por paisajes de montaña, con paradas para disfrutar de las vistas.'],
    detail: ['Habrá vehículo de apoyo, avituallamiento y control mecánico a lo largo del recorrido.', 'El uso del casco es obligatorio y el recorrido se adapta a distintos niveles.']
  },
  {
    id: 'vela', cat: ['Sports'], poster: 'sail', n: 4, dow: [0, 6], months: [4, 5, 6, 7, 8, 9, 10], price: [0, 10], insc: true, pool: LUGAR.marinas, org: 'venue', times: ['11:00', '12:00'],
    titles: ['Regata de Vela Latina Canaria en {venue}', 'Trofeo de Vela «{venue}»'],
    intro: ['Los barquillos de vela latina, símbolo del deporte tradicional canario, compiten en una regata llena de colorido.', 'Una jornada de vela para ver embarcaciones de enormes velas triangulares navegando frente a la costa.'],
    detail: ['Desde el muelle se puede seguir la regata y participar en la entrega de premios.', 'Habrá bautismos de mar para niños y aficionados con inscripción previa.']
  },
  {
    id: 'yoga', cat: ['Sports', 'Nature'], poster: 'yoga', n: 6, dow: [0, 6], months: [3, 4, 5, 6, 7, 8, 9, 10], price: [0, 12], insc: true, pool: LUGAR.playasYoga, org: 'venue', times: ['08:00', '08:30', '09:00'],
    titles: ['Yoga al Amanecer en {venue}', 'Sesión de Yoga y Meditación frente al mar en {venue}'],
    intro: ['Una sesión de yoga al aire libre para comenzar el día con energía y buena respiración.', 'Una clase abierta para todos los niveles, en un entorno natural y tranquilo.'],
    detail: ['Se recomienda llevar esterilla, toalla y agua; las clases se imparten con monitores titulados.', 'Al terminar habrá un desayuno saludable con fruta y zumos naturales.']
  },
  {
    id: 'swim', cat: ['Sports'], poster: 'swim', n: 3, dow: [0, 6], months: [5, 6, 7, 8, 9, 10], price: [15, 35], insc: true, pool: [...LUGAR.santaCatalina.slice(1), ...LUGAR.marinas.slice(2)], org: 'surfsc', times: ['09:30', '10:00'],
    titles: ['Travesía a Nado {del}', 'Triatlón {del}'],
    intro: ['Prueba de natación en aguas abiertas con salida en grupos por categorías y control de seguridad en el mar.', 'Un reto para nadadores y triatletas con recorrido balizado y embarcaciones de apoyo.'],
    detail: ['Se exige gorro de natación y flotador de seguridad; se entregará chip de cronometraje.', 'La organización dispone de equipo sanitario y vigilancia desde el agua.']
  },
  {
    id: 'padel', cat: ['Sports'], poster: 'tennis', n: 3, dow: [0, 6], price: [5, 20], insc: true, pool: LUGAR.sports, org: 'venue', times: ['09:00', '10:00'],
    titles: ['Torneo de Pádel Solidario en {mun}', 'Torneo de Tenis «Open {mun}»'],
    intro: ['Torneo por parejas con distintos niveles y fase final con premios y sorteos.', 'Una jornada de raqueta para jugadores aficionados y federados.'],
    detail: ['Parte de la inscripción se destina a un proyecto solidario del municipio.', 'Se facilitará pelotas, agua y fruta a todos los participantes.']
  },

  // ===================== GASTRONOMÍA =====================
  {
    id: 'ruta-queso', cat: ['Food'], poster: 'cheese', n: 4, dow: [6, 0], price: [0, 15], pool: plazas(['Santa María de Guía', 'Gáldar', 'Valleseco', 'Artenara', 'Tejeda']), org: 'muni', times: ['11:00', '11:30'],
    titles: ['Ruta del Queso de Gran Canaria: queserías de {mun}', 'Jornada del Queso Artesano en {mun}'],
    intro: ['Visita a queserías familiares de la zona para conocer cómo se elaboran los quesos tradicionales de la isla.', 'Una ruta para descubrir el queso de flor, el queso de cabra y la cultura pastoril de Gran Canaria.'],
    detail: ['Incluye degustación guiada de varios quesos acompañados de mermeladas, pan y vino de la tierra.', 'Los queseros explicarán el proceso desde el ordeño hasta la maduración.']
  },
  {
    id: 'vino', cat: ['Food'], poster: 'wine', n: 6, dow: [5, 6, 0], months: [3, 4, 5, 6, 7, 8, 9, 10, 11], price: [10, 35], pool: LUGAR.bodegas, org: 'venue', times: ['12:00', '18:00', '19:00'],
    titles: ['Cata de Vinos de Gran Canaria en {venue}', 'Jornada de Puertas Abiertas en {venue}', 'Maridaje de Vinos y Quesos en {venue}'],
    intro: ['Una cita con los vinos de Gran Canaria, entre los más singulares del archipiélago.', 'Las bodegas de la zona abren sus puertas para enseñar su trabajo en viñedo y bodega.'],
    detail: ['Un enólogo guiará la cata de varias referencias, desde blancos afrutados hasta tintos de montaña.', 'Incluye visita a la bodega y una degustación de producto local.']
  },
  {
    id: 'tapas', cat: ['Food', 'Festival'], poster: 'tapas', n: 5, dow: [5, 6], price: 0, pool: plazas(['Las Palmas de Gran Canaria', 'Telde', 'Arucas', 'Gáldar', 'Agüimes', 'Mogán']), org: 'muni', times: ['12:00', '13:00'],
    titles: ['Ruta de la Tapa de {mun}', 'Semana de la Tapa en {mun}'],
    intro: ['Los bares y restaurantes del municipio proponen tapas de autor con producto de la isla a precios populares.', 'Una ruta gastronómica para descubrir la cocina de {mun} de bar en bar.'],
    detail: ['Cada establecimiento presenta su tapa estrella y el público vota la mejor mediante una app y sellos.', 'Habrá música en directo en distintos puntos de la ruta y un sorteo entre los participantes.']
  },
  {
    id: 'mercadillo', cat: ['Food', 'Family'], poster: 'market', n: 10, dow: [6, 0], price: 0, pool: plazas(['Agüimes', 'Santa Brígida', 'Teror', 'Tejeda', 'Mogán', 'Arucas', 'Valsequillo', 'Vega de San Mateo']), org: 'muni', times: ['09:00', '10:00'],
    titles: ['Mercadillo del Agricultor de {mun}', 'Mercado de Productos de la Tierra de {mun}', 'Feria de Productos Ecológicos de {mun}'],
    intro: ['Un mercadillo para comprar directamente a agricultores, ganaderos y artesanos de la zona.', 'Frutas, verduras, quesos, mieles, gofio y dulces tradicionales en un ambiente de plaza de pueblo.'],
    detail: ['Con puestos de proximidad, productos de temporada y música en directo.', 'Se recomienda acudir con bolsa propia para reducir el uso de plásticos.']
  },
  {
    id: 'showcooking', cat: ['Food'], poster: 'chef', n: 5, dow: [4, 5, 6], price: [12, 40], insc: true, pool: LUGAR.mercados, org: 'venue', times: ['12:00', '19:00', '20:00'],
    titles: ['Showcooking de Cocina Canaria con chefs de la isla', 'Taller de Cocina Canaria: mojos, gofio y pescado fresco', 'Cena Maridaje: sabores de Gran Canaria'],
    intro: ['Cocineros de la isla muestran en directo cómo preparar platos tradicionales con un toque de vanguardia.', 'Una experiencia gastronómica para aprender recetas canarias y degustarlas al momento.'],
    detail: ['Cada asistente se lleva el recetario completo de los platos y recomendaciones de producto.', 'Las plazas son limitadas y están sujetas a inscripción previa.']
  },
  {
    id: 'cafe', cat: ['Food', 'Nature'], poster: 'coffee', n: 3, dow: [6, 0], price: [0, 10], pool: LUGAR.cafe, org: 'venue', times: ['10:30', '11:00'],
    titles: ['Ruta del Café de Agaete: cata y visita a plantación', 'Jornada del Café Canario en {venue}'],
    intro: ['Agaete es la única zona de Europa donde se cultiva café; esta jornada permite conocer su historia.', 'Una visita guiada para descubrir cómo se cultiva, tuesta y prepara el café canario.'],
    detail: ['Incluye cata de varios cafés de origen local y degustación de dulces típicos.', 'Una experiencia sensorial para los amantes del café en un entorno natural.']
  },
  {
    id: 'streetfood', cat: ['Food', 'Nightlife'], poster: 'streetfood', n: 5, dow: [5, 6], price: 0, pool: [...LUGAR.santaCatalina, ...LUGAR.sur.slice(0, 2)], org: 'sabores', times: ['18:00', '19:00'],
    titles: ['Street Food Festival en {venue}', 'Festival de Food Trucks en {venue}'],
    intro: ['Food trucks de cocina del mundo y de producto canario se reúnen para ofrecer una gran fiesta gastronómica.', 'Una cita para picar, brindar y disfrutar de música en directo en plena calle.'],
    detail: ['La entrada es libre y cada puesto ofrece raciones a precios cerrados.', 'Habrá zona infantil y opciones vegetarianas y sin gluten.']
  },

  // ===================== ARTE =====================
  {
    id: 'expo', cat: ['Art', 'Culture'], poster: 'gallery', n: 8, dow: [3, 4, 5], price: [0, 6], pool: LUGAR.museos, org: 'venue', times: ['19:00', '20:00'],
    vars: { exp: ['Atlántico en blanco y negro', 'Memorias de la isla', 'Raíces y volcanes', 'Paisajes en movimiento', 'Luz de Canarias', 'Territorios de agua', 'Cuerpos y arcillas', 'Archipiélago íntimo'] },
    titles: ['Exposición «{exp}»'],
    intro: ['Inauguración de la exposición «{exp}», una muestra que reúne obra de artistas canarios contemporáneos.', 'La sala acoge «{exp}», un recorrido por la creación artística de las islas desde una mirada actual.'],
    detail: ['La inauguración contará con la presencia de comisarios y artistas, y la muestra permanecerá abierta varias semanas.', 'Incluye visitas guiadas los fines de semana y un programa de talleres para centros educativos.']
  },
  {
    id: 'urbano', cat: ['Art'], poster: 'urbanart', n: 4, dow: [6, 0], months: [3, 4, 5, 6, 7, 8, 9, 10], price: 0, pool: plazas(['Las Palmas de Gran Canaria', 'Telde', 'Arucas', 'Agüimes']), org: 'muni', times: ['10:00', '11:00'],
    titles: ['Festival de Arte Urbano de {mun}', 'Mural Participativo en {mun}', 'Ruta de Arte Urbano por {mun}'],
    intro: ['Artistas locales e invitados pintan murales en directo en distintas fachadas del municipio.', 'Una jornada para ver trabajar a los muralistas y participar en talleres de grafiti para todos los públicos.'],
    detail: ['El proyecto transforma muros abandonados en obras abiertas a la ciudadanía.', 'Habrá DJ, zona de mercadillo y talleres de pintura con sprays para jóvenes.']
  },
  {
    id: 'foto', cat: ['Art'], poster: 'photo', n: 4, dow: [6, 0], price: [0, 10], pool: [...LUGAR.vegueta, ...LUGAR.santaCatalina], org: 'foto', times: ['07:30', '10:00', '20:00'],
    titles: ['Salida Fotográfica al Amanecer en {venue}', 'Taller de Fotografía Nocturna en {venue}', 'Maratón Fotográfico en {venue}'],
    intro: ['Una salida pensada para practicar fotografía con luz natural y descubrir nuevos encuadres de la ciudad.', 'Los fotógrafos de la asociación guían una jornada de práctica para aficionados de todos los niveles.'],
    detail: ['Se recomienda llevar trípode, cámara réflex o móvil y ganas de aprender.', 'Al final se hará una puesta en común y revisión de las imágenes de los participantes.']
  },
  {
    id: 'ceramica', cat: ['Art', 'Tradition'], poster: 'ceramics', n: 5, dow: [6, 0], price: [0, 18], insc: true, pool: plazas(['Santa Brígida', 'Gáldar', 'Telde', 'Agüimes', 'Moya']), org: 'muni', times: ['10:30', '11:00', '17:00'],
    titles: ['Taller de Cerámica Tradicional en {mun}', 'Jornada de Alfarería Canaria en {mun}'],
    intro: ['La alfarería aborigen y tradicional de Gran Canaria se mantiene viva gracias a artesanos que modelan el barro a mano.', 'Un taller para aprender las técnicas de la cerámica canaria sin torno.'],
    detail: ['Cada participante se llevará una pieza modelada a casa tras el proceso de cocción.', 'Dirigido a adultos y a niños acompañados.']
  },
  {
    id: 'artesania', cat: ['Art', 'Family'], poster: 'crafts', n: 8, dow: [6, 0], price: 0, pool: [...plazas(['Teror', 'Telde', 'Arucas', 'Agüimes', 'Tejeda', 'Ingenio']), ...LUGAR.vegueta.slice(0, 1)], org: 'venue', times: ['10:00', '10:30'],
    titles: ['Mercadillo de Artesanía de {mun}', 'Feria de Artesanía y Productos Locales en {mun}', 'Mercadillo de Vegueta: artesanía y arte'],
    intro: ['Artesanos de toda la isla muestran su trabajo en cestería, cerámica, calado, bordado y joyería.', 'Un mercadillo para encontrar piezas únicas hechas a mano y conocer a quienes las crean.'],
    detail: ['Hay demostraciones de oficios tradicionales y talleres para niños durante toda la jornada.', 'Se podrán adquirir recuerdos y regalos auténticos con sello canario.']
  },

  // ===================== CULTURA =====================
  {
    id: 'teatro', cat: ['Culture'], poster: 'theatre', n: 14, dow: [4, 5, 6, 0], price: [10, 28], pool: LUGAR.teatros, org: 'venue', times: ['20:00', '20:30', '19:00'],
    vars: { play: ['La casa de los cuatro vientos', 'El último ferry', 'Cartas desde el Alisio', 'Un verano en Las Canteras', 'La isla que no existía', 'Mareas', 'Lo que cuenta el volcán', 'Hotel Atlántico', 'Los herederos del timple', 'Nadie sabe lo que guarda el mar', 'La tormenta de febrero', 'Tres mujeres y un faro', 'El cartero de Fataga', 'Noche de luna en Agaete'] },
    titles: ['Temporada de Teatro: «{play}»'],
    intro: ['{at_cap} estrena «{play}», una comedia dramática con humor y mucha emoción a cargo de una compañía canaria.', 'La compañía vuelve a escena con «{play}», una obra que combina humor, ternura y crítica social.'],
    detail: ['La función dura aproximadamente 90 minutos, sin intermedio, y el elenco responde a las preguntas del público al terminar.', 'El montaje cuenta con dirección escénica de una de las voces más personales del teatro canario y una escenografía muy cuidada.']
  },
  {
    id: 'cine', cat: ['Culture'], poster: 'cinema', n: 10, dow: [4, 5, 6], price: [0, 6], pool: [...LUGAR.sanTelmo, ...LUGAR.teatros, ...plazas(['Arucas', 'Telde'])], org: 'venue', times: ['21:00', '21:30', '19:00'],
    titles: ['Cine al Aire Libre en {venue}', 'Ciclo de Cine Canario en {venue}', 'Cine Fórum: cine documental canario', 'Sesión de Cortometrajes Canarios en {venue}'],
    intro: ['Una sesión de cine para disfrutar con amigos o en familia, con proyección en pantalla grande y buen sonido.', 'El ciclo apuesta por el cine hecho en Canarias, con títulos de directores y directoras de las islas.'],
    detail: ['Tras la proyección habrá un coloquio con parte del equipo y el público asistente.', 'Se recomienda llevar manta o silla para las sesiones al aire libre.']
  },
  {
    id: 'libros', cat: ['Culture', 'Education'], poster: 'books', n: 6, dow: [2, 3, 4, 6], price: 0, pool: LUGAR.bibliotecas, org: 'lectura', times: ['18:00', '19:00', '19:30'],
    vars: { libro: ['Cenizas y salitre', 'El silbo de la tarde', 'Las islas del medio', 'Cuaderno de Fataga', 'Memorias de un farero', 'Cuando el mar se fue'] },
    titles: ['Presentación del libro «{libro}»', 'Club de Lectura: sesión de {mes}', 'Encuentro con autores canarios en {venue}'],
    intro: ['Una tarde para conversar con autores y lectores, descubrir novedades editoriales y compartir la pasión por los libros.', 'Los clubes de lectura de la isla se reúnen para debatir una obra de la literatura reciente.'],
    detail: ['La entrada es libre hasta completar aforo y habrá firma de ejemplares al finalizar.', 'Las sesiones son abiertas y no requieren haber leído previamente el libro.']
  },
  {
    id: 'danza', cat: ['Culture'], poster: 'dance', n: 5, dow: [5, 6], price: [8, 22], pool: [...LUGAR.teatros, ...LUGAR.kraus], org: 'venue', times: ['20:00', '20:30'],
    vars: { show: ['Mareas', 'Raíz', 'Cumbre', 'Alisios', 'Isla en movimiento'] },
    titles: ['Gala de Danza «{show}»', 'Noche de Flamenco en {venue}', 'Espectáculo de Danza Contemporánea «{show}»'],
    intro: ['Una noche de danza con compañías de la isla y artistas invitados.', 'Un espectáculo de movimiento, música y luz que combina tradición y vanguardia.'],
    detail: ['La coreografía se acompaña de música en directo y un trabajo de iluminación muy cuidado.', 'Una oportunidad para disfrutar del talento de los bailarines canarios.']
  },
  {
    id: 'museos', cat: ['Culture', 'Education'], poster: 'museum', n: 6, dow: [3, 4, 5, 6], price: [0, 5], pool: LUGAR.museos, org: 'venue', times: ['18:00', '19:00', '20:00'],
    titles: ['Visita guiada nocturna: {venue}', 'Conferencia: «Historia y patrimonio de Las Palmas de Gran Canaria»', 'Jornada de Puertas Abiertas en {venue}'],
    intro: ['Una visita diferente a uno de los espacios culturales más importantes de la ciudad.', 'Un recorrido por la historia y el patrimonio de la isla de la mano de especialistas.'],
    detail: ['Las explicaciones están a cargo de historiadores y guías especializados.', 'Los grupos son reducidos para garantizar una experiencia cercana.']
  },

  // ===================== FAMILIA =====================
  {
    id: 'cuentos', cat: ['Family', 'Culture'], poster: 'kids', n: 10, dow: [6, 0], price: [0, 6], pool: [...LUGAR.bibliotecas, ...LUGAR.parquesLP, ...plazas(['Telde', 'Arucas', 'Agüimes', 'Ingenio'])], org: 'venue', times: ['11:00', '12:00', '17:00', '18:00'],
    vars: { kidshow: ['La princesa y el timple', 'El pirata de Las Canteras', 'Gofio, el volcán travieso', 'La sirena del Confital', 'El dragón de la Caldera'] },
    titles: ['Cuentacuentos en {venue}', 'Teatro Infantil: «{kidshow}»', 'Tarde de Títeres en {venue}', 'Taller de Cuentos y Juegos Tradicionales en {venue}'],
    intro: ['Una tarde pensada para los más pequeños, con historias, juegos y mucha imaginación.', 'Un espectáculo familiar con canciones, humor y participación del público infantil.'],
    detail: ['La actividad está recomendada para niños de 3 a 10 años acompañados de un adulto.', 'Los talleres son participativos y se adaptan a cada edad.']
  },
  {
    id: 'ciencia', cat: ['Family', 'Education'], poster: 'science', n: 6, dow: [6, 0], price: [0, 8], pool: LUGAR.ciencia, org: 'venue', times: ['11:00', '12:00', '17:00'],
    titles: ['Taller de Robótica para Niños en {venue}', 'Sábado de Ciencia en Familia en {venue}', 'Jornada de Astronomía para Familias en {venue}'],
    intro: ['Una experiencia para que niños y adultos experimenten, construyan y aprendan ciencia de forma práctica.', 'Talleres, experimentos y demostraciones para acercar la ciencia y la tecnología a las familias.'],
    detail: ['Cada taller dura unos 60 minutos y cuenta con monitores especializados.', 'Las plazas son limitadas y se asignan por orden de inscripción.']
  },
  {
    id: 'granja', cat: ['Family', 'Nature'], poster: 'farm', n: 4, dow: [6, 0], price: [5, 12], pool: plazas(['Santa Brígida', 'Teror', 'Valsequillo', 'Vega de San Mateo']), org: 'familias', times: ['10:30', '11:00'],
    titles: ['Día en la Granja: animales y huerta en {mun}', 'Jornada Familiar en la Finca de {mun}'],
    intro: ['Una jornada para que los niños conozcan de cerca a los animales de granja y aprendan a cultivar una huerta.', 'Una excursión familiar al campo con actividades pensadas para pequeños y mayores.'],
    detail: ['Incluye taller de elaboración de pan y recorrido por la huerta ecológica.', 'Se recomienda llevar ropa cómoda, calzado cerrado y gorra.']
  },
  {
    id: 'navidad-infantil', cat: ['Family', 'Festival'], poster: 'ferris', n: 4, months: [12], price: 0, pool: [...LUGAR.santaCatalina.slice(0, 1), ...plazas(['Telde', 'Arucas', 'Las Palmas de Gran Canaria'])], org: 'venue', times: ['17:00', '17:30', '18:00'],
    titles: ['Parque de Navidad en {venue}', 'Pueblito Navideño en {venue}'],
    intro: ['La ciudad se llena de ilusión con un espacio navideño pensado para los niños: atracciones, juegos y talleres.', 'Una tarde de magia con hinchables, pintacaras, música y villancicos.'],
    detail: ['Los más pequeños podrán dejar su carta a los pajes reales.', 'Habrá chocolate caliente y churros para todas las familias.']
  },

  // ===================== NATURALEZA =====================
  {
    id: 'senderismo', cat: ['Nature', 'Sports'], poster: 'hiking', n: 12, dow: [6, 0], price: [0, 15], pool: LUGAR.natura, org: 'venue', times: ['08:00', '08:30', '09:00'],
    titles: ['Ruta guiada: {venue}', 'Senderismo por {at}: ruta circular', 'Caminata al Amanecer en {venue}'],
    intro: ['Ruta de senderismo guiada de dificultad media por uno de los paisajes más impresionantes de la isla.', 'Una jornada para caminar, respirar aire puro y descubrir la flora y la geología de Gran Canaria.'],
    detail: ['Se recomienda calzado de montaña, agua suficiente y protección solar; el grupo está limitado a 25 personas.', 'Un guía especializado explicará la historia, la fauna y la vegetación endémica durante todo el recorrido.']
  },
  {
    id: 'estrellas', cat: ['Nature', 'Education'], poster: 'stars', n: 6, dow: [5, 6], price: [5, 18], pool: LUGAR.cielo, org: 'cielo', times: ['21:30', '22:00', '22:30'],
    titles: ['Noche de Estrellas en {venue}', 'Observación Astronómica en {venue}', 'Taller de Astrofotografía en {venue}'],
    intro: ['Las cumbres de la isla ofrecen cielos especialmente limpios y oscuros, ideales para mirar hacia arriba.', 'Una noche de telescopios, constelaciones y divulgación astronómica con expertos.'],
    detail: ['Se proporcionan telescopios y se recomienda llevar ropa de abrigo, ya que en las cumbres refresca por la noche.', 'Los monitores guían la observación de planetas, cúmulos y constelaciones visibles esa noche.']
  },
  {
    id: 'cetaceos', cat: ['Nature', 'Family'], poster: 'dolphin', n: 5, price: [25, 45], insc: true, pool: LUGAR.cetaceos, org: 'venue', times: ['10:00', '11:00', '16:00'],
    titles: ['Avistamiento de Cetáceos desde {venue}', 'Excursión en Velero para ver Delfines desde {venue}'],
    intro: ['En las aguas del suroeste de la isla es habitual ver delfines mulares y calderones tropicales.', 'Una excursión marina para descubrir la fauna del Atlántico desde cubierta.'],
    detail: ['La salida dura unas tres horas, con biólogo a bordo y observación responsable de los animales.', 'Se recomienda llevar protección solar, gorra y calzado cómodo.']
  },
  {
    id: 'limpieza', cat: ['Nature'], poster: 'clean', n: 5, dow: [6, 0], price: 0, pool: LUGAR.playasLimpieza, org: 'venue', times: ['09:30', '10:00'],
    titles: ['Limpieza de Playa en {venue}', 'Voluntariado Ambiental: recogida de residuos en {venue}'],
    intro: ['Una mañana de voluntariado para cuidar de nuestras playas y recoger residuos de la costa.', 'Una actividad abierta a familias, colegios y colectivos que quieran colaborar con el medio ambiente.'],
    detail: ['Se facilitan guantes, bolsas y material; los voluntarios recibirán un pequeño refrigerio.', 'Al finalizar se pesarán y clasificarán los residuos para saber qué tipo de basura es más frecuente.']
  },
  {
    id: 'jardin', cat: ['Nature', 'Education'], poster: 'garden', n: 4, dow: [6, 0], price: [0, 6], pool: LUGAR.jardin, org: 'venue', times: ['10:00', '11:00'],
    titles: ['Visita Guiada: {venue}', 'Taller de Plantas Autóctonas en {venue}', 'Jornada de Plantación de Árboles en {venue}'],
    intro: ['Una visita para descubrir la flora endémica de Canarias y su importancia ecológica.', 'Una jornada para conocer, plantar y cuidar especies autóctonas junto a expertos.'],
    detail: ['Los asistentes aprenderán a identificar especies y a reproducirlas en casa.', 'El material de plantación y las plantas son proporcionados por la organización.']
  },
  {
    id: 'aves', cat: ['Nature'], poster: 'birds', n: 3, dow: [6, 0], price: 0, pool: LUGAR.aves, org: 'verde', times: ['08:00', '08:30'],
    titles: ['Observación de Aves en la Charca de Maspalomas', 'Jornada de Anillamiento de Aves en {venue}'],
    intro: ['Una mañana para observar las aves acuáticas y migratorias que visitan este humedal único.', 'Una actividad guiada para identificar especies y conocer su comportamiento.'],
    detail: ['Se recomienda llevar prismáticos, ropa discreta y calzado cómodo.', 'Un ornitólogo explicará cómo se estudian y protegen las aves de la isla.']
  },

  // ===================== TECNOLOGÍA =====================
  {
    id: 'meetup', cat: ['Technology', 'Education'], poster: 'tech', n: 8, dow: [2, 3, 4], price: 0, pool: LUGAR.tech, org: 'venue', times: ['18:30', '19:00'],
    vars: { topic: ['Inteligencia Artificial aplicada', 'Desarrollo móvil con React Native', 'Ciberseguridad para pymes', 'Cloud y DevOps', 'Datos abiertos y turismo', 'Energías renovables y software', 'Diseño de APIs REST', 'Accesibilidad web'] },
    titles: ['Meetup de Desarrolladores de Gran Canaria: {topic}', 'Taller práctico: {topic}', 'Hackathon Isla Digital: {topic}'],
    intro: ['Un encuentro abierto para profesionales, estudiantes y curiosos del sector tecnológico de Gran Canaria.', 'Dos charlas breves y un espacio de networking para compartir ideas y proyectos.'],
    detail: ['Tema de la jornada: {topic}. Se ruega traer portátil para seguir las demostraciones.', 'Al terminar habrá picoteo y tiempo para conocer a otros miembros de la comunidad.']
  },
  {
    id: 'gaming', cat: ['Technology', 'Family'], poster: 'gaming', n: 4, dow: [6, 0], price: [0, 10], pool: LUGAR.infecar, org: 'infecar', times: ['10:00', '11:00'],
    titles: ['Gran Canaria Gaming Weekend', 'Torneo de Videojuegos y eSports en {venue}', 'Salón del Cómic y la Fantasía de Gran Canaria', 'Retro Gaming Day en {venue}'],
    intro: ['Torneos, zonas libres de juego, tienda y encuentros con creadores en un evento para fans del videojuego.', 'Un fin de semana de cultura gamer con competiciones, exposiciones y actividades familiares.'],
    detail: ['Hay zonas de juego libre, consolas retro y espacio de lanzamiento de juegos desarrollados en Canarias.', 'Los torneos requieren inscripción previa; la entrada general da acceso al resto de actividades.']
  },
  {
    id: 'jovenes-tech', cat: ['Technology', 'Education'], poster: 'chip', n: 5, dow: [6, 3, 4], price: 0, pool: LUGAR.juventud, org: 'lpajuventud', times: ['10:00', '17:00', '18:00'],
    vars: { topic: ['Scratch y primeros pasos', 'Python desde cero', 'Robótica con Arduino', 'Diseño de videojuegos', 'Inteligencia Artificial para jóvenes'] },
    titles: ['Taller de Programación para Jóvenes: {topic}', 'Bootcamp Juvenil de Robótica e IA'],
    intro: ['Un taller práctico para que jóvenes de 12 a 17 años den sus primeros pasos en la programación.', 'Un espacio para aprender, crear y experimentar con la tecnología.'],
    detail: ['No hace falta tener conocimientos previos; los equipos se facilitan en el aula.', 'Las plazas son limitadas y se otorgan por orden de inscripción.']
  },

  // ===================== EDUCACIÓN =====================
  {
    id: 'puertas-abiertas', cat: ['Education'], poster: 'education', n: 4, dow: [2, 3, 4], months: [2, 3, 4, 5], price: 0, pool: LUGAR.campus, org: 'venue', times: ['10:00', '11:00'],
    titles: ['Jornada de Puertas Abiertas de la ULPGC', 'Feria de Orientación Universitaria'],
    intro: ['Estudiantes de bachillerato y ciclos formativos pueden conocer la oferta de grados, másteres y servicios de la universidad.', 'Una jornada para resolver dudas sobre acceso, becas y salidas profesionales.'],
    detail: ['Habrá visitas por las instalaciones, charlas por facultades y stands informativos.', 'La asistencia es gratuita y abierta a familias y orientadores.']
  },
  {
    id: 'idiomas', cat: ['Education', 'Culture'], poster: 'languages', n: 6, dow: [3, 4], price: 0, pool: LUGAR.juventud, org: 'lpajuventud', times: ['19:00', '19:30'],
    titles: ['Language Exchange Las Palmas: inglés, alemán y francés', 'Intercambio de Idiomas en {venue}'],
    intro: ['Una cita informal para practicar idiomas con hablantes nativos y estudiantes de la isla.', 'Conversación libre en distintas mesas por idioma y nivel, en un ambiente abierto y amable.'],
    detail: ['No es necesario inscribirse; basta con acudir y elegir la mesa del idioma que quieras practicar.', 'Una buena forma de conocer gente nueva mientras mejoras tu nivel.']
  },
  {
    id: 'grada', cat: ['Education'], poster: 'study', n: 4, months: [1, 5, 6, 12], price: 0, pool: [LUGAR.juventud[1]], org: 'lpajuventud', times: ['09:00', '08:30'],
    titles: ['¡GRADA ABIERTA! | Sala de Estudios en época de exámenes'],
    intro: ['Tu sala de estudios favorita del Parque del Antiguo Estadio Insular abre en época de exámenes con horario ampliado.', 'Un espacio tranquilo, con wifi y enchufes, para preparar los exámenes en compañía.'],
    detail: ['Abierta a estudiantes de todos los niveles sin necesidad de reserva previa.', 'Se pide respetar el silencio y mantener limpia la zona de estudio.']
  },
  {
    id: 'emprende', cat: ['Education', 'Technology'], poster: 'idea', n: 4, dow: [2, 3, 4], price: [0, 10], pool: [...LUGAR.tech.slice(0, 1), ...LUGAR.juventud.slice(0, 1)], org: 'lpajuventud', times: ['18:00', '18:30'],
    titles: ['Charla de Emprendimiento: de la idea al negocio', 'Jornada para Jóvenes Emprendedores: financiación y primeros pasos'],
    intro: ['Emprendedores de la isla cuentan su experiencia y comparten consejos para lanzar un proyecto propio.', 'Una jornada práctica para convertir una idea en un modelo de negocio viable.'],
    detail: ['Habrá turno de preguntas y orientación personalizada sobre ayudas y subvenciones.', 'La actividad está dirigida a jóvenes de 16 a 35 años.']
  },
  {
    id: 'infojuvenil', cat: ['Education'], poster: 'idea', n: 3, dow: [2, 4], price: 0, pool: LUGAR.online, org: 'lpajuventud', times: ['17:00', '18:00'],
    titles: ['INFOJUVENIL | Pregunta y respondemos'],
    intro: ['Toda la información que buscas, a un toque de tu móvil o a un clic del ratón.', 'Sesión informativa en línea para resolver dudas sobre becas, empleo, formación y ocio juvenil.'],
    detail: ['Podrás participar en directo con tus preguntas o enviarlas con antelación.', 'Habrá información sobre educación, empleo, salud, movilidad y tiempo libre.']
  }
]

// ---------------------------------------------------------------------------
// EVENTOS ANUALES / PUNTUALES (fecha fija, descripción propia)
// ---------------------------------------------------------------------------
const LP = 'Las Palmas de Gran Canaria'
const canteras = LUGAR.santaCatalina[1]
const sCatalina = LUGAR.santaCatalina[0]
const inf = LUGAR.infecar[0]
const W = (n, mun, lat, lng, art, o) => V(n, mun, lat, lng, art, o)

export const ANUALES = [
  { date: '2026-12-12', title: 'Belén de Arena de Las Canteras', cat: ['Tradition', 'Family'], poster: 'belen', v: canteras, org: `muni:${LP}`, price: 0,
    d: 'Cada Navidad, artistas especializados en escultura de arena recrean en la playa de Las Canteras un gran belén de figuras monumentales. La obra permanece expuesta durante todas las fiestas y se ilumina al caer la tarde, por lo que es uno de los paseos navideños más visitados de la ciudad.' },
  { date: '2026-12-13', title: 'Fiestas de Santa Lucía: misa solemne y romería', cat: ['Tradition'], poster: 'church', v: plazaDe('Santa Lucía de Tirajana'), org: 'muni:Santa Lucía de Tirajana', price: 0,
    d: 'El municipio celebra a su patrona con una misa solemne, procesión por las calles del casco y una romería con carretas engalanadas, parrandas y degustación de productos de la tierra. Una jornada para vivir la tradición canaria en familia.' },
  { date: '2026-12-18', title: 'Concierto de Navidad de la Orquesta Filarmónica de Gran Canaria', cat: ['Music', 'Festival'], poster: 'orchestra', v: LUGAR.kraus[0], org: 'kraus', price: 25,
    d: 'El tradicional concierto navideño reúne a la orquesta y a un coro invitado en un programa de música festiva que incluye villancicos, valses y páginas célebres del repertorio sinfónico. Una cita muy esperada para despedir el año con música en directo.' },
  { date: '2026-12-19', title: 'Mercadillo Navideño de Teror', cat: ['Festival', 'Family'], poster: 'christmas', v: plazaDe('Teror'), org: 'muni:Teror', price: 0,
    d: 'El casco histórico de Teror se llena de puestos de artesanía, dulces tradicionales y adornos navideños en un mercadillo pensado para pasear en familia. Habrá villancicos en directo y talleres infantiles durante toda la jornada.' },
  { date: '2026-12-26', title: 'Planeta Gran Canaria 2026-27 (26ª edición)', cat: ['Family', 'Festival'], poster: 'ferris', v: inf, org: 'infecar', price: 0, hot: true,
    d: 'Planeta Gran Canaria vuelve a Infecar en su 26ª edición con el festival familiar más esperado de la Navidad. Habrá hinchables gigantes, talleres lúdico-educativos, espectáculos en directo y propuestas de ocio para todas las edades.' },
  { date: '2026-12-31', title: 'Nochevieja en Las Canteras: campanadas y fiesta frente al mar', cat: ['Festival', 'Nightlife'], poster: 'fireworks', v: canteras, org: `muni:${LP}`, price: 0, hot: true,
    d: 'La despedida del año se celebra junto al mar con campanadas en pantalla gigante, música en directo y un espectáculo de fuegos artificiales sobre la bahía. El paseo de Las Canteras se convierte en una gran fiesta al aire libre.' },
  { date: '2027-01-05', title: 'Cabalgata de Reyes Magos de Las Palmas de Gran Canaria', cat: ['Family', 'Tradition'], poster: 'kings', v: sCatalina, org: `muni:${LP}`, price: 0, hot: true,
    d: 'Sus Majestades los Reyes Magos de Oriente recorren la ciudad en una vistosa cabalgata con carrozas, grupos musicales, zancudos y mucho caramelo. Los niños podrán entregar sus cartas a los pajes reales en la plaza de llegada.' },
  { date: '2027-01-17', title: 'Fiesta de San Antón Abad: bendición de animales', cat: ['Tradition', 'Family'], poster: 'farm', v: plazaDe('Vega de San Mateo'), org: 'muni:Vega de San Mateo', price: 0,
    d: 'Tradicional bendición de animales de compañía y de granja con motivo de San Antón Abad, patrón de los animales. Tras la ceremonia habrá exhibición de ganado, mercado de productos del campo y animación para los niños.' },
  { date: '2027-01-22', title: 'Festival de Música de Canarias: concierto de apertura en Gran Canaria', cat: ['Music', 'Culture'], poster: 'orchestra', v: LUGAR.kraus[0], org: 'kraus', price: 28,
    d: 'Gran Canaria acoge uno de los conciertos del festival de música clásica más importante del archipiélago, con una orquesta de primer nivel y un solista internacional. La velada recorre obras fundamentales del repertorio romántico.' },
  { date: '2027-01-29', title: 'Gala de la Reina del Carnaval de Las Palmas de Gran Canaria', cat: ['Festival'], poster: 'carnival', v: sCatalina, org: `muni:${LP}`, price: 18, hot: true,
    d: 'El Carnaval de Las Palmas de Gran Canaria abre sus galas más vistosas con la elección de la reina, un desfile de fantasía con trajes de gran formato, música en directo y un derroche de plumas, brillo y color.' },
  { date: '2027-02-03', title: 'Gala Drag Queen del Carnaval de Las Palmas de Gran Canaria', cat: ['Festival', 'Nightlife'], poster: 'carnival', v: sCatalina, org: `muni:${LP}`, price: 15,
    d: 'Ingenio, humor y mucho brillo en una de las galas más aclamadas del carnaval. Las drag queens compiten con espectaculares montajes, coreografías y vestuarios, bajo la mirada de un jurado y la ovación del público.' },
  { date: '2027-02-04', title: 'FILCA 2027, Feria de la Innovación Logística de Canarias', cat: ['Business'], poster: 'expo', v: inf, org: 'infecar', price: 0,
    d: 'FILCA regresa para reunir a los principales actores del sector logístico. Canarias, como enclave estratégico entre continentes, es el escenario perfecto para debatir nuevas soluciones, compartir conocimientos y anticipar el futuro de la cadena de suministro.' },
  { date: '2027-02-06', title: 'Cabalgata Anunciadora del Carnaval de Las Palmas de Gran Canaria', cat: ['Festival'], poster: 'carnival', v: sCatalina, org: `muni:${LP}`, price: 0,
    d: 'Miles de personas salen a la calle disfrazadas para acompañar a comparsas, batucadas, carrozas y murgas en la gran cabalgata que anuncia la llegada del carnaval. El recorrido atraviesa la ciudad con música y ambiente de fiesta hasta bien entrada la noche.' },
  { date: '2027-02-07', title: 'Fiesta del Almendro en Flor de Tejeda', cat: ['Nature', 'Tradition'], poster: 'fiesta', v: plazaDe('Tejeda'), org: 'muni:Tejeda', price: 0,
    d: 'Los almendros en flor tiñen de blanco y rosa las cumbres de Tejeda en una fiesta que combina senderismo, música en directo, degustación de dulces de almendra y actividades tradicionales. Una oportunidad única para disfrutar de uno de los paisajes más fotografiados de la isla.' },
  { date: '2027-02-09', title: 'Gran Coso Apoteosis del Carnaval de Las Palmas de Gran Canaria', cat: ['Festival'], poster: 'carnival', v: sCatalina, org: `muni:${LP}`, price: 0, hot: true,
    d: 'El gran desfile final del carnaval reúne a comparsas, carrozas y grupos de baile en un recorrido multitudinario. Música, color y disfraces llenan la ciudad en la jornada más festiva del año.' },
  { date: '2027-02-14', title: 'Entierro de la Sardina', cat: ['Festival', 'Tradition'], poster: 'carnival', v: canteras, org: `muni:${LP}`, price: 0,
    d: 'Para poner fin al carnaval, un cortejo fúnebre cómico acompaña a la sardina hasta su entierro simbólico, entre llantos fingidos, música y mucho humor. Una tradición muy querida que cierra la fiesta con ironía y buen ambiente.' },
  { date: '2027-02-20', title: 'Cabalgata del Carnaval Internacional de Maspalomas', cat: ['Festival'], poster: 'carnival', v: LUGAR.sur[1], org: 'muni:San Bartolomé de Tirajana', price: 0,
    d: 'El carnaval del sur de la isla se celebra al aire libre, con cabalgata de carrozas, grupos de disfraces y espectáculos en el entorno turístico de Playa del Inglés y Maspalomas. Una fiesta abierta a residentes y visitantes.' },
  { date: '2027-02-26', title: 'Transgrancanaria 2027', cat: ['Sports'], poster: 'trail', v: plazaDe('Tejeda'), org: 'trail', price: 35, hot: true,
    d: 'La carrera de ultrafondo más emblemática de Canarias cruza la isla de norte a sur con distintas modalidades, desde la distancia reina hasta recorridos más cortos para corredores populares. Cientos de voluntarios y aficionados animan a los participantes por pueblos y caminos de montaña.' },
  { date: '2027-03-08', title: 'Día Internacional de la Mujer: acto institucional y marcha', cat: ['Culture'], poster: 'books', v: plazaDe(LP), org: `muni:${LP}`, price: 0,
    d: 'Con motivo del 8M, el Ayuntamiento organiza una jornada con actos institucionales, mesas redondas, actuaciones artísticas y una marcha por las calles de la ciudad. El objetivo es dar visibilidad al papel de las mujeres en la sociedad y reivindicar la igualdad.' },
  { date: '2027-03-12', title: 'Festival Internacional de Cine de Las Palmas de Gran Canaria', cat: ['Culture'], poster: 'cinema', v: LUGAR.cuyas[0], org: 'cuyas', price: 6,
    d: 'Una semana dedicada al cine con estrenos, ópera prima, cortometrajes y encuentros con directores y actores. El festival convierte a la ciudad en punto de encuentro para el cine independiente y la creación audiovisual canaria.' },
  { date: '2027-03-18', title: 'DigiON Canarias 2027, Salón de Digitalización Empresarial de Canarias', cat: ['Business', 'Technology'], poster: 'chip', v: inf, org: 'infecar', price: 0,
    d: 'DigiON Canarias regresa a Infecar en su quinta edición. Un encuentro profesional que reúne soluciones digitales e innovación tecnológica para impulsar la transformación digital de las empresas canarias, con ponencias, demostraciones y espacio de networking.' },
  { date: '2027-03-21', title: 'Domingo de Ramos: procesión de La Borriquita en Vegueta', cat: ['Tradition'], poster: 'easter', v: plazaDe(LP), org: `muni:${LP}`, price: 0,
    d: 'La Semana Santa se abre con la bendición de palmas y ramos y la procesión de La Borriquita por el casco histórico de Vegueta. Las calles se llenan de familias con palmas trenzadas y música de bandas.' },
  { date: '2027-03-25', title: 'Jueves Santo: Procesión del Silencio en Teror', cat: ['Tradition'], poster: 'easter', v: plazaDe('Teror'), org: 'muni:Teror', price: 0,
    d: 'Una de las procesiones más recogidas de la Semana Santa grancanaria recorre el centro histórico de Teror a la luz de las velas, con pasos de imaginería y acompañamiento musical. Se recomienda llegar con antelación.' },
  { date: '2027-03-26', title: 'Viernes Santo: Santo Entierro en Telde', cat: ['Tradition'], poster: 'easter', v: plazaDe('Telde'), org: 'muni:Telde', price: 0,
    d: 'El casco histórico de Telde acoge una de las procesiones más solemnes de la isla, con tronos y pasos de gran valor artístico y la participación de cofradías y bandas de música. Un acto de profundo recogimiento para residentes y visitantes.' },
  { date: '2027-04-16', title: 'Feria de Bodas y Eventos de Gran Canaria', cat: ['Business'], poster: 'expo', v: inf, org: 'infecar', price: 5,
    d: 'Dos jornadas con expositores de fotografía, catering, moda nupcial, decoración y espacios para celebraciones. Habrá desfiles, asesoramiento personalizado y sorteos entre los asistentes.' },
  { date: '2027-04-23', title: 'Día del Libro: feria y firmas de autores', cat: ['Culture', 'Education'], poster: 'books', v: LUGAR.bibliotecas[0], org: 'lectura', price: 0,
    d: 'Con motivo del Día del Libro, la ciudad celebra una jornada de lectura con puestos de librerías, firmas de autores canarios, cuentacuentos infantiles y un maratón de lectura en voz alta abierto al público.' },
  { date: '2027-05-01', title: 'Feria del Queso de Flor de Guía', cat: ['Food', 'Tradition'], poster: 'cheese', v: plazaDe('Santa María de Guía'), org: 'muni:Santa María de Guía', price: 0,
    d: 'La localidad de Guía rinde homenaje a uno de sus productos más emblemáticos con una feria dedicada al queso de flor: puestos de queserías, demostraciones de elaboración, concurso de quesos, música tradicional y degustaciones de producto local.' },
  { date: '2027-05-15', title: 'Maspalomas Pride Gran Canaria: gran desfile', cat: ['Festival'], poster: 'pride', v: LUGAR.sur[1], org: 'muni:San Bartolomé de Tirajana', price: 0, hot: true,
    d: 'Una semana de celebración del orgullo LGTBIQ+ culmina con un gran desfile por el corazón turístico del sur de la isla, con carrozas, música y miles de participantes de toda Europa. Un evento de diversidad, respeto y fiesta.' },
  { date: '2027-05-18', title: 'Día Internacional de los Museos: puertas abiertas', cat: ['Culture', 'Education'], poster: 'museum', v: LUGAR.museos[0], org: 'caam', price: 0,
    d: 'Los museos de la isla abren sus puertas con visitas guiadas, talleres y actividades para todos los públicos con motivo del Día Internacional de los Museos. Una ocasión ideal para redescubrir el patrimonio cultural de Gran Canaria.' },
  { date: '2027-05-30', title: 'Día de Canarias: fiesta tradicional en Gáldar', cat: ['Tradition'], poster: 'fiesta', v: plazaDe('Gáldar'), org: 'muni:Gáldar', price: 0,
    d: 'Con motivo del Día de Canarias, Gáldar organiza una jornada de folclore, lucha canaria, juegos tradicionales, degustación de productos locales y actuaciones musicales en el casco histórico. Una cita para celebrar la identidad canaria en familia.' },
  { date: '2027-05-30', title: 'Día de Canarias en Vegueta: folclore y artesanía', cat: ['Tradition', 'Culture'], poster: 'folk', v: plazaDe(LP), org: `muni:${LP}`, price: 0,
    d: 'El casco histórico de Vegueta se viste de fiesta con grupos folclóricos, mercadillo de artesanía, exhibición de juegos tradicionales y degustación de productos canarios. Una jornada para disfrutar en familia de la cultura de las islas.' },
  { date: '2027-06-11', title: 'Pet Fest Gran Canaria: feria de mascotas', cat: ['Family'], poster: 'pets', v: inf, org: 'infecar', price: 4,
    d: 'Un fin de semana para los amantes de los animales, con expositores, concursos caninos, demostraciones de adiestramiento y adopciones responsables. Habrá zona infantil y actividades para toda la familia.' },
  { date: '2027-06-21', title: 'Fiesta de la Música: conciertos gratuitos en la calle', cat: ['Music', 'Festival'], poster: 'concert', v: sCatalina, org: `muni:${LP}`, price: 0,
    d: 'Con la llegada del verano, la ciudad celebra el Día Europeo de la Música con conciertos gratuitos al aire libre en varios escenarios. Bandas locales, coros y solistas llenan de música plazas y parques durante toda la jornada.' },
  { date: '2027-06-23', title: 'Noche de San Juan en Las Canteras: hogueras y baño de medianoche', cat: ['Tradition', 'Festival'], poster: 'bonfire', v: canteras, org: `muni:${LP}`, price: 0, hot: true,
    d: 'Es una de las noches más especiales del año: la playa se llena de hogueras, música y ambiente festivo, y a medianoche cientos de personas se dan el tradicional baño de San Juan para pedir deseos. Se recomienda seguir las indicaciones de los servicios de emergencias.' },
  { date: '2027-06-24', title: 'Fiestas de San Juan de Telde: día del patrón', cat: ['Tradition'], poster: 'fiesta', v: plazaDe('Telde'), org: 'muni:Telde', price: 0,
    d: 'Telde celebra a su patrón con una jornada que combina actos religiosos, música en directo y una animada verbena en el casco histórico. Es una de las fiestas más populares del municipio.' },
  { date: '2027-07-16', title: 'Fiesta de la Virgen del Carmen: procesión marinera en Puerto de Mogán', cat: ['Tradition'], poster: 'fiesta', v: W('Puerto de Mogán', 'Mogán', 27.8180, -15.7640, 'el', 'muni:Mogán'), org: 'muni:Mogán', price: 0,
    d: 'La patrona de los marineros recorre el puerto en una procesión marítima con barcos engalanados, música y ofrendas florales al mar. Después se celebra una verbena en el paseo del puerto.' },
  { date: '2027-07-16', title: 'Procesión marinera de la Virgen del Carmen en Arinaga', cat: ['Tradition'], poster: 'fiesta', v: W('Playa de Arinaga', 'Agüimes', 27.8580, -15.3960, 'la', 'muni:Agüimes'), org: 'muni:Agüimes', price: 0,
    d: 'El barrio marinero de Arinaga celebra a la Virgen del Carmen con una procesión por mar y tierra, bandas de música y ofrendas de los pescadores. La jornada termina con una verbena frente al mar.' },
  { date: '2027-07-24', title: 'Festival de Windsurf y Olas de Pozo Izquierdo', cat: ['Sports'], poster: 'surf', v: LUGAR.surf[2], org: 'surfsc', price: 0, hot: true,
    d: 'Pozo Izquierdo, uno de los mejores spots de viento y olas de Europa, acoge competiciones de windsurf y kitesurf con los mejores riders del circuito. Los espectadores pueden seguir las mangas desde la playa, con food trucks y música en directo.' },
  { date: '2027-07-25', title: 'Fiestas de Santiago de los Caballeros: gran cabalgata en Gáldar', cat: ['Tradition'], poster: 'fiesta', v: plazaDe('Gáldar'), org: 'muni:Gáldar', price: 0,
    d: 'Gáldar celebra a su patrono con una cabalgata de carrozas y grupos folclóricos, seguida de actuaciones musicales y verbena popular. Una tarde de ambiente festivo en el casco histórico.' },
  { date: '2027-08-04', title: 'Fiesta de la Rama de Agaete: Bajada de la Rama', cat: ['Tradition', 'Festival'], poster: 'fiesta', v: LUGAR.cafe[1], org: 'muni:Agaete', price: 0, hot: true,
    d: 'Una de las fiestas más singulares de Canarias: cientos de vecinos descienden en procesión con ramas hasta el mar, golpeándolo con ellas al ritmo de tambores y pitos. El ambiente se prolonga con música y celebración en el Puerto de Las Nieves.' },
  { date: '2027-08-16', title: 'Fiestas de San Roque en Firgas: romería y verbena', cat: ['Tradition'], poster: 'fiesta', v: plazaDe('Firgas'), org: 'muni:Firgas', price: 0,
    d: 'Firgas celebra a San Roque con una animada romería por las calles del casco, carretas engalanadas, parrandas y degustación de productos locales. La jornada termina con una verbena popular en la plaza.' },
  { date: '2027-09-08', title: 'Fiestas del Pino: Bajada de la Virgen en Teror', cat: ['Tradition'], poster: 'church', v: plazaDe('Teror'), org: 'muni:Teror', price: 0, hot: true,
    d: 'Teror honra a su patrona, la Virgen del Pino, con una gran jornada de procesiones, ofrendas y romerías a la que acuden miles de devotos de toda la isla. El casco histórico se llena de música, trajes tradicionales y puestos de comida típica.' },
  { date: '2027-09-11', title: 'Fiesta del Charco de La Aldea', cat: ['Tradition', 'Festival'], poster: 'fiesta', v: plazaDe('La Aldea de San Nicolás'), org: 'muni:La Aldea de San Nicolás', price: 0,
    d: 'La Aldea de San Nicolás vive una de sus citas más populares con la tradicional pesca en el charco, entre risas y mucha participación vecinal, seguida de verbena y música en directo.' },
  { date: '2027-09-21', title: 'Fiestas de San Mateo: feria de ganado y cabalgata', cat: ['Tradition'], poster: 'fiesta', v: plazaDe('Vega de San Mateo'), org: 'muni:Vega de San Mateo', price: 0,
    d: 'Vega de San Mateo celebra a su patrón con una feria de ganado, exposición de productos del campo, actuaciones folclóricas y una animada cabalgata. Una fiesta de raíz rural con mucho ambiente familiar.' },
  { date: '2027-09-24', title: 'Feria Gran Canaria Hogar y Mueble', cat: ['Business'], poster: 'expo', v: inf, org: 'infecar', price: 3,
    d: 'Una feria para renovar el hogar con expositores de mobiliario, decoración, cocinas, iluminación y reformas. Habrá ofertas exclusivas, asesoramiento personalizado y financiación para particulares.' },
  { date: '2027-10-15', title: 'Salón del Automóvil y la Movilidad Eléctrica', cat: ['Business', 'Technology'], poster: 'business', v: inf, org: 'infecar', price: 5,
    d: 'Concesionarios y marcas presentan sus últimas novedades en vehículos de combustión, híbridos y eléctricos, junto con soluciones de recarga y movilidad urbana. Con pruebas de conducción y asesoramiento financiero.' },
  { date: '2027-10-30', title: 'Noche de Halloween en Vegueta: ruta de leyendas y fiesta', cat: ['Nightlife', 'Festival'], poster: 'carnival', v: LUGAR.vegueta[0], org: 'sonoro', price: 8,
    d: 'Una noche de disfraces y misterio en el casco histórico de Vegueta, con ruta teatralizada de leyendas canarias, concurso de disfraces y fiesta con música hasta la madrugada.' },
  { date: '2027-11-06', title: 'Fiesta de la Castaña de Valleseco', cat: ['Tradition', 'Food'], poster: 'market', v: plazaDe('Valleseco'), org: 'muni:Valleseco', price: 0,
    d: 'Valleseco celebra la cosecha de la castaña con degustación de castañas asadas, dulces de la tierra, vino nuevo, música folclórica y mercado de productos locales. Una cita otoñal para disfrutar del campo.' },
  { date: '2027-11-19', title: 'Feria de Empleo y Formación de Gran Canaria', cat: ['Business', 'Education'], poster: 'business', v: inf, org: 'infecar', price: 0,
    d: 'Empresas, centros de formación y servicios públicos de empleo se reúnen para orientar a quienes buscan trabajo o quieren mejorar su cualificación. Habrá talleres de currículum, entrevistas y ofertas de empleo en directo.' },
  { date: '2027-12-11', title: 'Belén de Arena de Las Canteras 2027', cat: ['Tradition', 'Family'], poster: 'belen', v: canteras, org: `muni:${LP}`, price: 0,
    d: 'Un año más, la playa de Las Canteras acoge su gran belén de arena con figuras monumentales esculpidas por artistas especializados. La obra permanece expuesta durante las fiestas navideñas y se ilumina al caer la tarde.' },
  { date: '2027-12-13', title: 'Fiestas de Santa Lucía 2027: misa solemne y romería', cat: ['Tradition'], poster: 'church', v: plazaDe('Santa Lucía de Tirajana'), org: 'muni:Santa Lucía de Tirajana', price: 0,
    d: 'El municipio celebra de nuevo a su patrona con misa solemne, procesión y una romería con carretas engalanadas, parrandas y degustación de productos de la tierra.' },
  { date: '2027-12-18', title: 'Concierto de Navidad de la Orquesta Filarmónica de Gran Canaria 2027', cat: ['Music', 'Festival'], poster: 'orchestra', v: LUGAR.kraus[0], org: 'kraus', price: 26,
    d: 'El concierto navideño regresa con orquesta, coro invitado y un programa de villancicos, valses y obras emblemáticas para disfrutar en familia y despedir el año con música.' },
  { date: '2027-12-19', title: 'Mercadillo Navideño de Teror 2027', cat: ['Festival', 'Family'], poster: 'christmas', v: plazaDe('Teror'), org: 'muni:Teror', price: 0,
    d: 'Puestos de artesanía, dulces tradicionales y adornos navideños llenan de nuevo el casco histórico de Teror, con villancicos en directo y talleres para niños.' },
  { date: '2027-12-26', title: 'Planeta Gran Canaria 2027-28 (27ª edición)', cat: ['Family', 'Festival'], poster: 'ferris', v: inf, org: 'infecar', price: 0,
    d: 'El festival familiar de la Navidad regresa a Infecar en su 27ª edición, con hinchables, talleres, espectáculos y propuestas de ocio para todas las edades.' },
  { date: '2027-12-31', title: 'Nochevieja 2027 en Las Canteras: campanadas y fiesta', cat: ['Festival', 'Nightlife'], poster: 'fireworks', v: canteras, org: `muni:${LP}`, price: 0, hot: true,
    d: 'La playa de Las Canteras despide el año con campanadas en pantalla gigante, música en directo y fuegos artificiales sobre la bahía.' }
]
