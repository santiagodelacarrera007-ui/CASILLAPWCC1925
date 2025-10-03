
CREATE DATABASE IF NOT EXISTS pwcc_database
DEFAULT CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE pwcc_database;

CREATE USER IF NOT EXISTS 'Casillapwcc1925'@'localhost' IDENTIFIED BY 'Pwcc1925';
CREATE USER IF NOT EXISTS 'Martinrojaspwcc'@'localhost' IDENTIFIED BY 'Pwcc1925';

GRANT ALL PRIVILEGES ON pwcc_database.* TO 'Casillapwcc1925'@'localhost';
GRANT ALL PRIVILEGES ON pwcc_database.* TO 'Martinrojaspwcc'@'localhost';
FLUSH PRIVILEGES;


-- Tabla principal de información de socios
CREATE TABLE info_socios (
    numero_socio VARCHAR(50) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    telefono VARCHAR(20),
    email VARCHAR(100),
    fecha_registro DATE DEFAULT (CURRENT_DATE),
    estado ENUM('activo', 'inactivo', 'suspendido') DEFAULT 'activo',
    INDEX idx_nombre_apellido (nombre, apellido)
);

-- Tabla de observaciones.
CREATE TABLE observaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_socio VARCHAR(50) NOT NULL,
    observacion TEXT,
    fecha_observacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    usuario_observacion VARCHAR(100),
    FOREIGN KEY (numero_socio) REFERENCES info_socios(numero_socio) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_numero_socio (numero_socio)
);

-- Tabla de elementos/casilleros
CREATE TABLE elementos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_socio VARCHAR(50) NOT NULL,
    numero_casillero VARCHAR(20),
    tipo_elemento ENUM('Bolso', 'CM', 'CMB', 'CEB', 'CE') DEFAULT 'Bolso',
    sector VARCHAR(100),
    estado_elemento ENUM('disponible', 'ocupado', 'mantenimiento') DEFAULT 'ocupado',
    fecha_asignacion DATE,
    fecha_vencimiento DATE,
    FOREIGN KEY (numero_socio) REFERENCES info_socios(numero_socio) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_numero_socio (numero_socio),
    INDEX idx_numero_casillero (numero_casillero)
);

-- Tabla de ubicación
CREATE TABLE ubicacion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_socio VARCHAR(50) NOT NULL,
    edificio VARCHAR(50),
    piso VARCHAR(20),
    sector VARCHAR(50),
    coordenadas VARCHAR(50),
    notas_ubicacion TEXT,
    FOREIGN KEY (numero_socio) REFERENCES info_socios(numero_socio) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_numero_socio (numero_socio)
);

-- Tabla de bodega externa
CREATE TABLE bodega_externa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_socio VARCHAR(50) NOT NULL,
    tiene_bodega_externa BOOLEAN DEFAULT FALSE,
    direccion_bodega TEXT,
    contacto_bodega VARCHAR(100),
    telefono_bodega VARCHAR(20),
    fecha_contrato DATE,
    fecha_vencimiento_contrato DATE,
    costo_mensual DECIMAL(10,2),
    notas_bodega TEXT,
    FOREIGN KEY (numero_socio) REFERENCES info_socios(numero_socio) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_numero_socio (numero_socio)
);


-- Insertar datos de socios
INSERT INTO info_socios (numero_socio, nombre, apellido) VALUES
('SIN_NUMERO_1', 'Abascal', 'Alberto'),
('3307', 'Jorge', 'Abarzua Mcrostie'),
('2516', 'José Ramon', 'Aboitiz Dominguez'),
('4472-1', 'Fernando', 'Abud C.'),
('4757-1', 'Andrea Patricia', 'Aburto Dattoli'),
('4810', 'Roberto', 'Abusleme Atala'),
('2711', 'Javier', 'Achondo Bauza'),
('6', 'Daniel', 'Achondo Faz'),
('2445', 'Juan Pablo', 'Achondo Doren'),
('4753', 'Raimundo', 'Achondo Reñasco'),
('5193', 'Manuel', 'Achondo Reñasco'),
('4806-3', 'Jose Luis', 'Acuña Barros'),
('4806-1', 'Jose Luis', 'Acuña Velasco'),
('1522', 'Albin', 'Adam Eng'),
('3194', 'Marco Andres', 'Adam Raffo'),
('2267', 'Eduardo', 'Agosin Trumper'),
('4007', 'Jose Felipe', 'Aguilera Navarro'),
('19', 'Arturo', 'Aguirre Lecaros'),
('2171', 'Marcelo Alfredo', 'Aguirre Dumay'),
('1761-1', 'Maria Ismenia', 'Aguirre Couve'),
('5194', 'Miguel Angel', 'Aguirre Moralo'),
('1946', 'Pedro Hernan', 'Aguila Yañez'),
('5045', 'Carolina', 'Aguilar Rodriguez'),
('2802', 'Luis Enrique', 'Alamos Olivos'),
('366', 'Oriana', 'Alamos De Dunford'),
('4919', 'Victor Hugo', 'Alarcon y Sra.'),
('4302', 'Michael', 'Alexandroff Armstrong'),
('4302-4', 'Miguel', 'Alexandroff Ulloa'),
('1875-1', 'Maria Julia', 'Alfaro Silva'),
('30', 'Pedro José', 'Alfonso Gonzalez'),
('1627', 'Jose Manuel', 'Almarza Larrain'),
('2844', 'Thomas', 'Almojuela Nahanee'),
('4782', 'Mariela', 'Almojuela Pizarro'),
('5204', 'Nicolas', 'Alvarado Bustos'),
('3685', 'Gonzalo', 'Alvarez Ferrada'),
('39', 'Claudio', 'Alvarez Urra'),
('3131', 'Rodrigo', 'Alvarez Seguel'),
('3720', 'German', 'Alzerreca Luna'),
('2009', 'German', 'Alzerreca Mitrano'),
('3359-1', 'Francisco Javier', 'Allendes Barros'),
('3814', 'Cristobal', 'Alliende Piwonka'),
('4587', 'Antony', 'Amberg Cam'),
('SIN_NUMERO_2', 'Thomas', 'Amberg Gallardo'),
('4945', 'Alvaro', 'Amenabar Diaz'),
('1262', 'Paulina', 'Amenabar Matte'),
('2122', 'Alejandro', 'Amenabar Tirado'),
('43', 'Rafael', 'Amenabar Villaseca'),
('4984', 'Julian', 'Anderson Anderson'),
('5172', 'Christina', 'Anderson Anderson'),
('3520', 'Gonzalo', 'Andrade Sepulveda'),
-- -- SOCIOS AÑADIDOS PARA INTEGRIDAD REFERENCIAL --
('39-1', 'Socio', '(Dato Faltante)'),
('2090-1', 'Socio', '(Dato Faltante)'),
('4963', 'Socio', '(Dato Faltante)'),
('2586', 'Socio', '(Dato Faltante)'),
('3098', 'Socio', '(Dato Faltante)'),
('2233', 'Socio', '(Dato Faltante)'),
('1128', 'Socio', '(Dato Faltante)'),
('4486', 'Socio', '(Dato Faltante)'),
('1622', 'Socio', '(Dato Faltante)'),
('2878', 'Socio', '(Dato Faltante)');

-- Insertar datos de elementos
INSERT INTO elementos (numero_socio, numero_casillero, tipo_elemento, sector) VALUES
('SIN_NUMERO_1', '388', 'Bolso', 'pasillo'),
('3307', '4', 'Bolso', 'Pasillo A2.1'),
('2516', '2', 'Bolso', 'Pasillo A1.2'),
('4472-1', '246', 'Bolso', 'Pasillo B'),
('4757-1', '285', 'Bolso', 'Pasillo B'),
('4810', '402', 'Bolso', 'Pasillo D'),
('2711', '', 'CM', 'Esp CM Comprado'),
('6', '684', 'Bolso', 'Pasillo E'),
('2445', '545', 'Bolso', 'Casilla E3.5'),
('4753', '290', 'CMB', 'Casilla B'),
('5193', '679', 'Bolso', 'Casilla E'),
('4806-3', '288', 'Bolso', 'Pasillo B'),
('4806-1', '789', 'CMB', 'Pasillo F'),
('1522', '53', 'CMB', 'Pasillo A'),
('3194', '113', 'Bolso', 'Pasillo A3.17'),
('2267', '1', 'Bolso', 'Pasillo A1.1'),
('4007', '154', 'CMB', 'Pasillo A'),
('19', '5', 'Bolso', 'Pasillo A'),
('2171', '975', 'Bolso', 'Pasillo H1.3'),
('1761-1', '344', 'Bolso', 'Pasillo C3.3'),
('5194', '712', 'Bolso', 'Pasillo F'),
('1946', '1462', 'CEB', 'Pasillo Poniente'),
('5045', '1026', 'Bolso', 'Pasillo H2.15'),
('2802', '638', 'Bolso', 'Pasillo - E6.17'),
('366', '612', 'Bolso', 'Pasillo E4.15'),
('4919', '1', 'CEB', 'Sala'),
('4302', '819', 'Bolso', 'Pasillo F3.21'),
('4302-4', '669', 'Bolso', 'Pasillo E2.24'),
('1875-1', '100', 'Bolso', 'Pasillo A'),
('30', '1057', 'Bolso', 'Pasillo H'),
('2844', '27', 'CEB', 'Pasillo A'),
('4782', '1537', 'Bolso', 'Pasillo H'),
('5204', '12', 'Bolso', 'Casilla A'),
('3685', '98', 'CEB', 'Pasillo A'),
('39', '1522', 'CMB', ''),
('3131', '1', 'CEB', 'Sala'),
('3720', '591', 'Bolso', 'Pasillo E4.12'),
('2009', '463', 'CEB', 'Casilla D'),
('3359-1', '1464', 'CMB', 'Poniente'),
('3814', '959', 'Bolso', 'Pasillo G1.23'),
('4587', '984', 'Bolso', 'Pasillo H4.3'),
('SIN_NUMERO_2', '157', 'Bolso', 'Pasillo A'),
('4945', '996', 'Bolso', 'Pasillo H4.6'),
('43', '1360', 'CMB', ''),
('4984', '270', 'CMB', 'Pasillo B6.15'),
('5172', '13', 'Bolso', 'Pasillo A'),
('3520', '92', 'Bolso', 'Pasillo A'),
('39-1', '1560', 'CEB', 'Pasillo C'),
('2090-1', '1046', 'Bolso', 'Pasillo H');

-- Insertar datos de bodega externa
INSERT INTO bodega_externa (numero_socio, tiene_bodega_externa, direccion_bodega) VALUES
('2711', TRUE, 'colgado Bodega externa'),
('4472-1', TRUE, 'CM, colgado bodega externa'),
('4753', TRUE, 'CM, colgado 1361 poniente'),
('4806-1', TRUE, 'CM, colgado 1384 cordillera'),
('1522', TRUE, 'CM colgado 1372, Isabel Raffo Poniente'),
('4007', TRUE, 'CM colgado 1381, cordillera'),
('5194', TRUE, 'CM 1367 Poniente'),
('366', TRUE, 'CM, colgado bodega externa'),
('3359-1', TRUE, 'CM, colgado bodega externa'),
('4587', TRUE, 'CM, colgado bodega'),
('43', TRUE, 'CM, colgado 1360 poniente'),
('4984', TRUE, 'CM, colgado 1372 poniente'),
('4963', TRUE, 'CM, colgado 1353 poniente'),
('2586', TRUE, 'CM, colgado 1386 cordillera'),
('3098', TRUE, 'CM, colgado bodega externa'),
('2233', TRUE, 'CM, colgado 1352 poniente'),
('1128', TRUE, 'CM, colgado bodega externa (retirados Carol Dunford)'),
('4486', TRUE, '1 CM, colgado 1351 cordillera'),
('1622', TRUE, 'CM, colgado bodega externa'),
('2878', TRUE, 'CM, colgado 1402, cordillera');

-- Insertar datos de observaciones
INSERT INTO observaciones (numero_socio, observacion, usuario_observacion) VALUES
('SIN_NUMERO_1', 'por confirmar', 'admin'),
('3307', 'Reincorporado', 'admin'),
('4810', '2 ruedas bod externa', 'admin'),
('2711', 'Comprado CM', 'admin'),
('2445', '13 palos 1 paragua', 'admin'),
('5193', '2 ruedas', 'admin'),
('3194', 'arriendo, ok', 'admin'),
('2267', '2 ruedas bod externa', 'admin'),
('19', 'ok', 'admin'),
('2171', '2 ruedas bod externa', 'admin'),
('4919', 'Trae bateria', 'admin'),
('4302', 'arriendo, ok', 'admin'),
('30', '2 ruedas bod externa', 'admin'),
('1627', 'Vitalicio', 'admin'),
('2844', 'Maneja su bateria', 'admin'),
('5204', 'Ingresa 20-dic-22', 'admin'),
('3685', 'bateria en sala', 'admin'),
('3131', '2 ruedas bod externa', 'admin'),
('2009', '2 ruedas bod externa', 'admin'),
('4587', 'OK', 'admin');