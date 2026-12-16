-- Migración 004: visitas por evento y día (estadísticas del organizador y destacados automáticos).
-- Ejecutar UNA sola vez.
USE backpack;

CREATE TABLE event_views (
    event_id VARCHAR(36) NOT NULL,
    view_date DATE NOT NULL,
    views INT NOT NULL DEFAULT 0,
    PRIMARY KEY (event_id, view_date),
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    INDEX idx_event_views_date (view_date)
);
