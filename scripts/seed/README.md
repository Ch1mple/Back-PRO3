# Datos de demostración (eventos y organizadores)

Genera organizadores y eventos para el periodo **11/12/2026 – 31/12/2027**, tanto para la BBDD (SQL) como para el
modelo local (JSON), y las imágenes asociadas. Todo es **determinista**: ejecutarlo varias veces produce los mismos
datos y no duplica filas.

> Los textos, fechas, precios y organizadores son ficticios (los lugares y coordenadas, aproximados). Sirven para
> demostrar y validar la aplicación, no como agenda real.

## Qué genera

| Salida | Contenido |
|---|---|
| `events.json`, `users.json` | Se **añaden** los nuevos eventos y organizadores a los existentes (los `user_id` de `users.json` se alinean con la BBDD: 5-10). |
| `bbdd.sql` | Script completo (esquema + datos). Se añade un bloque entre las marcas `SEED DEMO 2026-2027`, que se reemplaza si se vuelve a generar. |
| `sql/migration_001_municipality.sql` | Para una BBDD **ya creada** con el esquema anterior: añade `events.municipality`, dos índices (fecha y municipio) y rellena el municipio de los eventos existentes. Ejecutar **una sola vez**. |
| `sql/seed_demo_2026-2027.sql` | Solo los `INSERT IGNORE` nuevos, para una BBDD que ya existe (p. ej. TiDB Cloud). No recrea tablas y se puede ejecutar varias veces. Requiere la migración 001. |
| `public/posters/*.jpg` | 70 pósters, uno por tipo (800×450), sin repetidos. |
| `public/avatars/*.jpg` | Un avatar por organizador (256×256). Los ayuntamientos comparten `municipio.jpg`. |
| `poster-catalog.json` | Nombre (español) y categoría de cada póster; la API lo usa para la galería. |
| `sql/migration_002_dedupe_images.sql` | Para una BBDD **ya cargada** con las imágenes antiguas (`-2.jpg`, `muni-*.jpg`): apunta los datos a la imagen única. Ejecutar una vez. |

## Uso

```bash
# desde back/
node scripts/seed/generate-seed.mjs          # datos (JSON + SQL), sin dependencias

# solo si quieres regenerar las imágenes
cd scripts/seed && npm install && npm run posters
```

Para cargar los datos en una BBDD ya creada: ejecuta primero `sql/migration_001_municipality.sql` (una vez) y después `sql/seed_demo_2026-2027.sql`.
Si usas un cliente `mysql` de línea de comandos, añade `--default-character-set=utf8mb4` para no corromper las tildes.

## Imágenes automáticas

- Los datos guardan **rutas relativas** (`/backpack/posters/concert-1.jpg`). La API las sirve como archivos estáticos
  y las convierte en **URL absolutas** al responder (`assets.js` + middleware en `app.js`), así que funcionan igual en local y
  en producción. Si la URL pública no se detecta bien, define la variable de entorno `PUBLIC_URL`.
- Las URL externas (`https://i.ibb.co/...`) se respetan tal cual: se pueden seguir usando imágenes de imgbb u otro servicio.
- Cada imagen existe **una sola vez**: la API traduce las rutas antiguas (`concert-2.jpg`, `muni-telde.jpg`) a la imagen única al responder.
- El organizador elige cartel y avatar entre las galerías `GET /backpack/images/posters` y `/backpack/images/avatars`.
- Si se crea un evento **sin poster** (`POST /backpack/event`), se asigna uno automático según su categoría.
- Los iconos de los pósters son de [Material Design Icons](https://pictogrammers.com/library/mdi/) (licencia Apache 2.0).

## Estructura

- `catalog-base.mjs`: municipios, lugares con coordenadas, organizadores, categorías y tipos de póster.
- `catalog-events.mjs`: 55 conceptos recurrentes (con plantillas de título y descripción) y los eventos anuales de fecha fija.
- `generate-seed.mjs` / `generate-posters.mjs`: generadores.

## Categorías usadas

`Music`, `Sports`, `Food`, `Art`, `Culture`, `Family`, `Nature`, `Technology`, `Festival`, `Education`, `Nightlife`,
`Tradition`, `Business`. La pantalla de creación de eventos solo ofrece `Food`, `Music`, `Art` y `Sports`.
