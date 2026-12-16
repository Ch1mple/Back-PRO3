-- Migración 003: fecha de fin opcional para eventos de varios días (NULL = un solo día).
-- Ejecutar UNA sola vez. Después se rellenan los eventos cuya descripción indica su duración.
USE backpack;

ALTER TABLE events ADD COLUMN event_end_date DATE NULL AFTER event_date;

UPDATE events SET event_date = '2026-02-04', event_end_date = '2026-02-05' WHERE id = '3b993a02-c892-419c-870c-11a116f74778'; -- FILCA, Feria de la Innovación Logística de Canarias: «los días 4 y 5 de febrero de 2026»
UPDATE events SET event_date = '2026-03-19', event_end_date = '2026-03-20' WHERE id = '3b993a02-c892-419c-870c-11a116f74779'; -- DigiON Canarias, Salón de Digitalización Empresarial de Canarias: «los días 19 y 20 de marzo de 2026»
UPDATE events SET event_date = '2027-04-16', event_end_date = '2027-04-17' WHERE id = 'fe66f0fa-a0b1-5368-8d03-caa9036c5533'; -- Feria de Bodas y Eventos de Gran Canaria: «Dos jornadas»
UPDATE events SET event_date = '2027-06-11', event_end_date = '2027-06-13' WHERE id = 'ae7729b0-c0c2-5b73-82ae-4d2e95871412'; -- Pet Fest Gran Canaria: feria de mascotas: «Un fin de semana» (viernes a domingo)
UPDATE events SET event_date = '2027-06-19', event_end_date = '2027-06-20' WHERE id = '0c994993-86cd-5341-a363-b8dea560e4f6'; -- Torneo de Videojuegos y eSports en Infecar: «Un fin de semana» (sábado y domingo)
UPDATE events SET event_date = '2027-10-16', event_end_date = '2027-10-17' WHERE id = '9c2dcfea-9de4-55f9-bf9b-2c08bd2dd7d5'; -- Retro Gaming Day en Infecar: «Un fin de semana» (sábado y domingo)
UPDATE events SET event_date = '2027-03-12', event_end_date = '2027-03-18' WHERE id = '292b6a28-1e7e-5e41-8c33-81729c6e92f9'; -- Festival Internacional de Cine de Las Palmas de Gran Canaria: «Una semana dedicada al cine»
UPDATE events SET event_date = '2027-04-09', event_end_date = '2027-04-15' WHERE id = '163adb7d-7aca-5178-91c5-f79aa1382f01'; -- Semana de la Tapa en Arucas: «Semana de la Tapa» (7 días)
UPDATE events SET event_date = '2027-10-08', event_end_date = '2027-10-14' WHERE id = '9dd9445a-b647-54f3-9c72-49048dbc94cf'; -- Semana de la Tapa en Agüimes: «Semana de la Tapa» (7 días)
