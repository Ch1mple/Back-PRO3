-- Migración 001: añade events.municipality (para filtrar por municipio) e índices por fecha y municipio.
-- Ejecutar UNA sola vez sobre una BBDD creada con el esquema anterior. Después, ejecutar seed_demo_2026-2027.sql si aún no se ha cargado.
USE backpack;

ALTER TABLE events ADD COLUMN municipality VARCHAR(100) NULL AFTER location;
CREATE INDEX idx_events_date ON events (event_date);
CREATE INDEX idx_events_municipality ON events (municipality);

-- Municipio de los eventos que aún no lo tienen (se deduce del texto de la ubicación)
UPDATE events SET municipality = 'Las Palmas de Gran Canaria' WHERE municipality IS NULL AND location LIKE '%Las Palmas de Gran Canaria%';
UPDATE events SET municipality = 'Telde' WHERE municipality IS NULL AND location LIKE '%Telde%';
UPDATE events SET municipality = 'Santa Lucía de Tirajana' WHERE municipality IS NULL AND location LIKE '%Santa Lucía de Tirajana%';
UPDATE events SET municipality = 'San Bartolomé de Tirajana' WHERE municipality IS NULL AND location LIKE '%San Bartolomé de Tirajana%';
UPDATE events SET municipality = 'Mogán' WHERE municipality IS NULL AND location LIKE '%Mogán%';
UPDATE events SET municipality = 'Agüimes' WHERE municipality IS NULL AND location LIKE '%Agüimes%';
UPDATE events SET municipality = 'Ingenio' WHERE municipality IS NULL AND location LIKE '%Ingenio%';
UPDATE events SET municipality = 'Arucas' WHERE municipality IS NULL AND location LIKE '%Arucas%';
UPDATE events SET municipality = 'Firgas' WHERE municipality IS NULL AND location LIKE '%Firgas%';
UPDATE events SET municipality = 'Moya' WHERE municipality IS NULL AND location LIKE '%Moya%';
UPDATE events SET municipality = 'Gáldar' WHERE municipality IS NULL AND location LIKE '%Gáldar%';
UPDATE events SET municipality = 'Santa María de Guía' WHERE municipality IS NULL AND location LIKE '%Santa María de Guía%';
UPDATE events SET municipality = 'Agaete' WHERE municipality IS NULL AND location LIKE '%Agaete%';
UPDATE events SET municipality = 'La Aldea de San Nicolás' WHERE municipality IS NULL AND location LIKE '%La Aldea de San Nicolás%';
UPDATE events SET municipality = 'Artenara' WHERE municipality IS NULL AND location LIKE '%Artenara%';
UPDATE events SET municipality = 'Tejeda' WHERE municipality IS NULL AND location LIKE '%Tejeda%';
UPDATE events SET municipality = 'Teror' WHERE municipality IS NULL AND location LIKE '%Teror%';
UPDATE events SET municipality = 'Valleseco' WHERE municipality IS NULL AND location LIKE '%Valleseco%';
UPDATE events SET municipality = 'Valsequillo' WHERE municipality IS NULL AND location LIKE '%Valsequillo%';
UPDATE events SET municipality = 'Vega de San Mateo' WHERE municipality IS NULL AND location LIKE '%Vega de San Mateo%';
UPDATE events SET municipality = 'Santa Brígida' WHERE municipality IS NULL AND location LIKE '%Santa Brígida%';
