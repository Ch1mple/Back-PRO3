-- Migración 002: unifica las imágenes repetidas (pósters "-2" y avatares "muni-*").
-- Ejecutar UNA vez sobre una BBDD ya cargada. Es idempotente: repetirla no cambia nada más.
-- No es imprescindible para que la app funcione (la API ya traduce las rutas antiguas al responder),
-- pero deja los datos limpios y coherentes con las imágenes que existen en public/.
USE backpack;

UPDATE events
SET poster = CONCAT(SUBSTRING(poster, 1, CHAR_LENGTH(poster) - 6), '-1.jpg')
WHERE poster LIKE '/backpack/posters/%-2.jpg';

UPDATE users
SET img_url = '/backpack/avatars/municipio.jpg'
WHERE img_url LIKE '/backpack/avatars/muni-%';
