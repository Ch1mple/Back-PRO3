/*DROP DATABASE IF EXISTS backpack;

CREATE DATABASE backpack;*/

USE backpack;

CREATE TABLE users (
    user_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_uid VARCHAR(255) NOT NULL UNIQUE,
    uuid_firebase VARCHAR(255),
    username VARCHAR(50) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL DEFAULT 'normal',
    socialLinks JSON,
    img_url VARCHAR(255),
    password VARCHAR(255),
    location JSON,
    wants JSON,
    offers JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE events (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    event_date DATE,
    location VARCHAR(255),
    poster VARCHAR(255),
    category JSON,
    user_uid VARCHAR(255),
    label VARCHAR(50),
    price DECIMAL(10, 2) DEFAULT 0,
    latitude DECIMAL(10, 5),
    longitude DECIMAL(10, 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_uid) REFERENCES users(user_uid)
);

CREATE TABLE user_links (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    link TEXT,
    description TEXT,
    label VARCHAR(50),
    poster VARCHAR(255),
    category VARCHAR(50),
    user_uid VARCHAR(255)
);

CREATE TABLE user_events (
    registration_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id INT NOT NULL,
    user_uid VARCHAR(255),
    event_id VARCHAR(36),
    registered_at TIMESTAMP NULL,
    status VARCHAR(50) DEFAULT 'registered'
);

CREATE TABLE solicitudes (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    titulo VARCHAR(255),
    descripcion TEXT NOT NULL,
    fecha_solicitud TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('pendiente', 'aceptada', 'cancelada') NOT NULL DEFAULT 'pendiente',
    contacto VARCHAR(255)
);

CREATE TABLE cards (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type TEXT,
    supertype VARCHAR(50),
    subtype VARCHAR(50),
    rarity VARCHAR(50),
    setName VARCHAR(50),
    img_url VARCHAR(255)
);

CREATE TABLE trades (
    trade_id INT AUTO_INCREMENT PRIMARY KEY,
    sender_id VARCHAR(255),
    receiver_id VARCHAR(255),
    card_ids JSON,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users(user_uid),
    FOREIGN KEY (receiver_id) REFERENCES users(user_uid)
);

INSERT INTO users (user_id, user_uid, username, description, type, socialLinks, img_url, password, location, created_at) VALUES
(5, 'aB1FNMJV5OOOex6jhLJADZJ6VKF3', 'Infecar', 'Ferias y Eventos Gran Canaria', 'normal',
 '{"instagram":"https://instagram.com/john_shopper","twitter":"https://twitter.com/john_shopper","email":"john.doe@example.com"}',
 'https://i.ibb.co/v6BqKhmG/infecar.jpg', 'hashed_password_1',
 '{"country":"España","region":"Las Palmas","island":"Gran Canaria","city":"Las Palmas de Gran Canaria","country_img":"https://flagsapi.com/ES/shiny/64.png"}',
 '2025-02-18 10:00:00'),
(6, 'aB2FNMJV5OOOex6jhLJADZJ6VKJ1', 'Gran Canaria Turismo', 'Eventos en Gran Canaria #MuchoPorVivir', 'normal',
 '{"instagram":"https://instagram.com/john_shopper","twitter":"https://twitter.com/john_shopper","email":"john.doe@example.com"}',
 'https://i.ibb.co/rRygN4Kk/turismogc.jpg', 'hashed_password_1',
 '{"country":"United States","region":"California","island":"","city":"Los Angeles","country_img":"https://flagsapi.com/US/shiny/64.png"}',
 '2025-02-18 10:00:00'),
(7, 'aB2FNMJV5OOOex6jhLJADZJ6VKJ2', 'LPA Juventud', 'Oficina dedel Ayuntamiento de Las Palmas de Gran Canaria', 'normal',
 '{"instagram":"https://instagram.com/john_shopper","twitter":"https://twitter.com/john_shopper","email":"john.doe@example.com"}',
 'https://i.ibb.co/NgRNg1qD/hq720.jpg', 'hashed_password_1',
 '{"country":"United States","region":"California","island":"","city":"Los Angeles","country_img":"https://flagsapi.com/US/shiny/64.png"}',
 '2025-02-18 10:00:00'),
(8, 'a9e09e42-0117-462b-84d5-1c77ecdb721c', 'Juegame', NULL, 'normal', NULL, NULL, NULL, NULL, '2026-10-22 15:06:38'),
(9, '883b60dd-7724-4026-8587-5eef7fcd9104', 'cuentaprueba', NULL, 'cancelada', NULL, NULL, NULL, NULL, '2026-10-22 15:06:47'),
(10, 'f515b08e-6510-41e3-b39a-73fc1c232b43', 'bbbbb', NULL, 'normal', NULL, NULL, NULL, NULL, '2026-10-22 17:12:59');

INSERT INTO events (id, title, description, event_date, location, poster, category, user_uid, label, price, latitude, longitude) VALUES
('3b993a02-c892-419c-870c-11a116f74780', '50 Rally Islas Canarias', 'El Rally Islas Canarias, una de las competiciones de rally más prestigiosas de España, celebra su 50ª edición en 2026. Este evento emblemático atrae a pilotos y equipos de todo el mundo, ofreciendo emocionantes tramos de rally que recorren los impresionantes paisajes de Gran Canaria. Los días 4 y 5 de febrero, los aficionados al motor podrán disfrutar de la adrenalina y la emoción que solo el Rally Islas Canarias puede ofrecer.', '2026-04-23', 'Arucas, Las Palmas, Canarias, España', 'https://i.ibb.co/gLkJM6x1/rally.jpg', '["Sports"]', 'aB2FNMJV5OOOex6jhLJADZJ6VKJ1', NULL, 0, 28.11845, -15.52322),
('3b993a02-c892-419c-870c-11a116f74777', 'Planeta Gran Canaria', 'Planeta Gran Canaria es el festival familiar por excelencia, que en su 25ª edición sigue ofreciendo una amplia variedad de actividades lúdico-educativas diseñadas para el disfrute de toda la familia. Desde su creación, este evento ha sido un espacio único de diversión, ilusión y fantasía, pensado para que las familias de Gran Canaria disfruten juntas del tiempo de ocio educativo durante la Navidad.', '2026-01-04', 'Avenida de La Feria (Infecar), Avenida de La Feria, La Feria del Atlántico, Las Palmas de Gran Canaria, Las Palmas, Canarias, 35019, España', 'https://i.ibb.co/4nQWvPrt/INFECAR-PLANETAGC25-WEB-INFECAR-600-X600-1.png', '["Sports"]', 'aB1FNMJV5OOOex6jhLJADZJ6VKF3', 'empty', 0, 28.10658, -15.44521),
('3b993a02-c892-419c-870c-11a116f74778', 'FILCA, Feria de la Innovación Logística de Canarias', 'FILCA, la Feria de la Innovación Logística de Canarias, una feria que impulsa el futuro de la logística. Canarias, como hub estratégico entre continentes es el escenario perfecto para debatir y desarrollar nuevas soluciones logísticas. FILCA reunirá a los principales actores del sector para crear oportunidades, compartir conocimientos y anticipar el futuro de la cadena de suministro los días 4 Y 5 de febrero de 2026 en Infecar.', '2026-02-05', 'Avenida de La Feria (Infecar), Avenida de La Feria, La Feria del Atlántico, Las Palmas de Gran Canaria, Las Palmas, Canarias, 35019, España', 'https://i.ibb.co/gMNvBm2V/Banners-Web-Infecar-600x600px-1.png', '["Sports"]', 'aB1FNMJV5OOOex6jhLJADZJ6VKF3', NULL, 0, 28.10658, -15.44521),
('3b993a02-c892-419c-870c-11a116f74779', 'DigiON Canarias, Salón de Digitalización Empresarial de Canarias', 'DigiON Canarias, el Salón de Digitalización Empresarial de Canarias, regresará a Infecar en su cuarta edición los días 19 y 20 de marzo de 2026 Este encuentro profesional y multisectorial tiene como objetivo reunir las últimas soluciones digitales y la innovación tecnológica en un mismo espacio, impulsando así la transformación digital de las empresas canarias.', '2026-02-05', 'Avenida de La Feria (Infecar), Avenida de La Feria, La Feria del Atlántico, Las Palmas de Gran Canaria, Las Palmas, Canarias, 35019, España', 'https://i.ibb.co/7thHkDxn/INFECARWEB-1600x1600-2.jpg', '["Sports"]', 'aB1FNMJV5OOOex6jhLJADZJ6VKF3', 'hot', 0, 28.10658, -15.44521),
('3b993a02-c892-419c-870c-11a116f74781', 'Fiesta del Almendro - Tejeda', 'La Fiesta del Almendro en Flor en Tejeda es un evento anual que celebra la belleza natural y la cultura de Gran Canaria. Durante este festival, los visitantes pueden disfrutar de rutas de senderismo entre los almendros en flor, degustaciones de productos locales, música en vivo y actividades tradicionales. La fiesta tiene lugar en febrero, cuando los almendros están en su máximo esplendor, ofreciendo un espectáculo visual impresionante en el corazón de la isla.', '2026-02-08', 'Tejeda, Las Palmas, Canarias, España', 'https://i.ibb.co/HTTLW1xh/10361-Tejeda-almendro-g.jpg', '["Sports"]', 'aB2FNMJV5OOOex6jhLJADZJ6VKJ1', 'hot', 0, 27.99538, -15.61537),
('3b993a02-c892-419c-870c-11a116f74782', 'Transgrancanaria', 'La Transgrancanaria es una carrera de ultrafondo que atraviesa la isla de Gran Canaria de norte a sur, ofreciendo a los corredores una experiencia única en paisajes variados y desafiantes. Este evento deportivo atrae a atletas de élite y aficionados del trail running de todo el mundo, quienes compiten en diferentes modalidades', '2026-03-04', 'Tejeda, Las Palmas, Canarias, España', 'https://i.ibb.co/Gv9h1jBf/11728-Gran-Canaria-Trans-Gran-Canaria-g.jpg', '["Sports"]', 'aB2FNMJV5OOOex6jhLJADZJ6VKJ1', 'hot', 25, 27.99538, -15.61537),
('3b993a02-c892-419c-870c-11a116f74783', 'INFOJUVENIL | Pregunta y respondemos', '¡Toda la información que buscas a un toque de tu móvil -o a un click del ratón! Para que tengas la mejor información posible de todos aquellos temas de tu interés: educación, deportes, empleo, salud, medio ambiente, movilidad, ocio y tiempo libre...', '2026-04-04', 'Online', 'https://i.ibb.co/yns6Y23h/df0c52d85b683386f2cf8d9236d6e0c5.png', '["Sports"]', 'aB2FNMJV5OOOex6jhLJADZJ6VKJ2', NULL, 0, NULL, NULL),
('3b993a02-c892-419c-870c-11a116f74784', '¡GRADA ABIERTA! | Tu nueva Sala de Estudios', 'Tu sala de estudios favorita del Parque del Antiguo Estadio Insular abierta todo el año (salvo festivos)', '2026-03-30', 'Mesa Y López, Avenida José Mesa y López, Guanarteme, Las Palmas de Gran Canaria, Las Palmas, Canarias, 35006, España', 'https://i.ibb.co/Z6qSDGdC/35f416dd659667e7bf893022916324a3.png', '["Sports"]', 'aB2FNMJV5OOOex6jhLJADZJ6VKJ2', 'hot', 0, 28.12993, -15.44052);

INSERT INTO user_links (id, title, link, description, label, poster, category, user_uid) VALUES
('dcdd0fad-a94c-4810-8acc-5f108d3b18c5', 'Gew a ticket for my next event', 'https://www.google.com/', 'ticket will meke fodfgd....', 'empty', 'https://placehold.co/600x400/png', 'list', 'aB1FNMJV5OOOex6jhLJADZJ6VKF5'),
('dcdd0fad-a94c-4810-8acc-5f108d3b18c6', 'Visit my online Store', 'https://www.google.com/', 'blbla....', 'empty', 'https://placehold.co/600x400/png', 'list', 'aB1FNMJV5OOOex6jhLJADZJ6VKF5'),
('dcdd0fad-a94c-4810-8acc-5f108d3b18c7', 'My last interview', 'https://www.youtube.com/watch?v=E7NrnG_Xd4c', 'interview about my recent...', 'hot', 'https://placehold.co/600x400/png', 'preview', 'aB1FNMJV5OOOex6jhLJADZJ6VKF5'),
('dcdd0fad-a94c-4810-8acc-5f108d3b18c8', 'Whislist for my next cosplay', 'https://www.google.com/', 'which will be the next cosplay....', 'empty', 'https://placehold.co/600x400/png', 'list', 'aB1FNMJV5OOOex6jhLJADZJ6VKF5'),
('dcdd0fad-a94c-4810-8acc-5f108d3b18c9', 'lok', '', '00', 'empty', 'https://placehold.co/600x400/png', 'list', 'aB1FNMJV5OOOex6jhLJADZJ6VKF5'),
('dcdd0fad-a94c-4810-8acc-5f108d3b1801', 'to', '', '01', 'empty', 'https://placehold.co/600x400/png', 'gallery', 'aB1FNMJV5OOOex6jhLJADZJ6VKF5');

INSERT INTO user_events (id, user_uid, event_id, registered_at, status) VALUES
(1, 'aB1FNMJV5OOOex6jhLJADZJ6VKF3', 'dcdd0fad-a94c-4810-8acc-5f108d3b18c3', '2025-09-24 14:20:00', 'registered'),
(2, 'aB1FNMJV5OOOex6jhLJADZJ6VKF5', 'dcdd0fad-a94c-4810-8acc-5f108d3b18c3', '2025-09-25 10:00:00', 'registered'),
(1, 'aB1FNMJV5OOOex6jhLJADZJ6VKF3', 'dcdd0fad-a94c-4810-8acc-5f108d3b18c3', '2025-09-24 14:20:00', 'registered'),
(2, 'aB1FNMJV5OOOex6jhLJADZJ6VKF5', 'dcdd0fad-a94c-4810-8acc-5f108d3b18c3', '2025-09-25 10:00:00', 'registered');

INSERT INTO solicitudes (id, nombre, titulo, descripcion, fecha_solicitud, estado, contacto) VALUES
(1, 'Eventos LP', 'Cuenta empresa', 'loremm ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.', '2025-09-24 14:20:00', 'pendiente', 'aaa@gmail.com'),
(2, 'Juegame', 'Cuenta juegos de mesa', 'Solicitud para crear eventos de juegos de mesa.', '2025-09-27 10:00:00', 'aceptada', 'bbb@gmail.com'),
(3, 'Jane Doe', 'Cuenta personal', 'Solicitud para crear una cuenta de empresa.', '2025-09-24 14:20:00', 'cancelada', 'ccc@gmail.com'),
(4, 'cuentaprueba', 'micuenta', 'blbablablalbb', '2026-10-22 13:51:32', 'cancelada', NULL),
(5, 'aaa', NULL, 'asasasaassa\nsa\nsa\n\nas\nassas', '2026-10-22 17:09:37', 'pendiente', NULL),
(6, 'bbbbb', NULL, 'bbbbbbb\nb\nb\n\nbbbb', '2026-10-22 17:12:47', 'aceptada', 'bbbbbb@vcvcv.sss');
