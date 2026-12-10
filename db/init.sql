-- Estructura y datos de demo de la base del TP.
-- No crea ni selecciona la base: se carga sobre la que corresponda.
--   Docker: la crea MYSQL_DATABASE y MySQL ejecuta este archivo al iniciar.
--   Servidor: mysql tpdsw < db/init.sql

SET NAMES utf8mb4;

-- Estructura

CREATE TABLE `usuario` (
  `legajo` varchar(6) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `apellido` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(100) NOT NULL,
  `tipoUsuario` varchar(45) NOT NULL,
  PRIMARY KEY (`legajo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `laboratorio` (
  `idLaboratorio` int NOT NULL AUTO_INCREMENT,
  `nombreLaboratorio` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`idLaboratorio`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `computadora` (
  `idComputadora` int NOT NULL AUTO_INCREMENT,
  `procesador` varchar(100) DEFAULT NULL,
  `descripcionRam` varchar(100) DEFAULT NULL,
  `descripcionAlmacenamiento` varchar(200) DEFAULT NULL,
  `Laboratorio_idLaboratorio` int NOT NULL,
  `imagen` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`idComputadora`),
  KEY `fk_Computadora_Laboratorio1_idx` (`Laboratorio_idLaboratorio`),
  CONSTRAINT `fk_Computadora_Laboratorio1` FOREIGN KEY (`Laboratorio_idLaboratorio`) REFERENCES `laboratorio` (`idLaboratorio`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `maquinavirtual` (
  `idMaquinaVirtual` int NOT NULL AUTO_INCREMENT,
  `sistemaOperativo` varchar(100) DEFAULT NULL,
  `materias` varchar(300) DEFAULT NULL,
  `programas` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`idMaquinaVirtual`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `computadora_maquinavirtual` (
  `idComputadora` int NOT NULL,
  `idMaquinaVirtual` int NOT NULL,
  PRIMARY KEY (`idComputadora`,`idMaquinaVirtual`),
  KEY `fk_maquinavirtual_idx` (`idMaquinaVirtual`),
  CONSTRAINT `fk_computadora` FOREIGN KEY (`idComputadora`) REFERENCES `computadora` (`idComputadora`) ON DELETE CASCADE,
  CONSTRAINT `fk_maquinavirtual` FOREIGN KEY (`idMaquinaVirtual`) REFERENCES `maquinavirtual` (`idMaquinaVirtual`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `requerimiento` (
  `idRequerimiento` int NOT NULL AUTO_INCREMENT,
  `tipoRequerimiento` varchar(45) NOT NULL,
  `estado` varchar(45) NOT NULL DEFAULT 'En revision',
  `comentarioEncargado` varchar(1000) DEFAULT NULL,
  `legajoEncargado` varchar(6) DEFAULT NULL,
  `legajoDocente` varchar(6) DEFAULT NULL,
  `hdmi` tinyint(1) DEFAULT NULL,
  `vga` tinyint(1) DEFAULT NULL,
  `mouse` tinyint(1) DEFAULT NULL,
  `idLaboratorio` int DEFAULT NULL,
  `tipoReserva` varchar(45) DEFAULT NULL,
  `descripcion` varchar(45) DEFAULT NULL,
  `materia` varchar(45) DEFAULT NULL,
  `fechaInicio` date DEFAULT NULL,
  `fechaFin` date DEFAULT NULL,
  `horaInicio` time DEFAULT NULL,
  `horaFin` time DEFAULT NULL,
  `zapatilla` int DEFAULT NULL,
  `proyector` int DEFAULT NULL,
  PRIMARY KEY (`idRequerimiento`),
  KEY `fk_requerimiento_docente_idx` (`legajoDocente`),
  KEY `fk_requerimiento_encargado_idx` (`legajoEncargado`),
  KEY `fk_requerimiento_laboratorio_idx` (`idLaboratorio`),
  CONSTRAINT `fk_requerimiento_docente` FOREIGN KEY (`legajoDocente`) REFERENCES `usuario` (`legajo`),
  CONSTRAINT `fk_requerimiento_encargado` FOREIGN KEY (`legajoEncargado`) REFERENCES `usuario` (`legajo`),
  CONSTRAINT `fk_requerimiento_laboratorio` FOREIGN KEY (`idLaboratorio`) REFERENCES `laboratorio` (`idLaboratorio`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `files` (
  `id` int NOT NULL AUTO_INCREMENT,
  `imagen` varchar(250) DEFAULT NULL,
  `nombre` varchar(250) DEFAULT NULL,
  `fecha_creacion` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Datos de demo (la contraseña de los tres usuarios es salademo2026)

INSERT INTO `usuario` (`legajo`, `nombre`, `apellido`, `email`, `password`, `tipoUsuario`) VALUES
('10001', 'Laura', 'Fernández', 'encargado@demo.com', '$2b$10$L4xjg6kJgNW03LB9dDLXGezuQTivPF3DPnxc22kLBmvyg1T/IR1/G', 'Encargado'),
('20001', 'Martín', 'Rossi', 'docente@demo.com', '$2b$10$L4xjg6kJgNW03LB9dDLXGezuQTivPF3DPnxc22kLBmvyg1T/IR1/G', 'Docente'),
('20002', 'Carolina', 'Benítez', 'docente2@demo.com', '$2b$10$L4xjg6kJgNW03LB9dDLXGezuQTivPF3DPnxc22kLBmvyg1T/IR1/G', 'Docente');

INSERT INTO `laboratorio` (`idLaboratorio`, `nombreLaboratorio`) VALUES
(1, 'Lenguajes I'),
(2, 'Lenguajes II'),
(3, 'Microsoft'),
(4, 'IBM'),
(5, 'La Segunda'),
(6, 'Redes'),
(7, 'Interconectividad');

INSERT INTO `computadora` (`idComputadora`, `procesador`, `descripcionRam`, `descripcionAlmacenamiento`, `Laboratorio_idLaboratorio`, `imagen`) VALUES
(1, 'Intel Core i5-10400', '8 GB DDR4', 'SSD 240 GB', 1, 'uploads/LenguajesI.jpg'),
(2, 'Intel Core i5-10400', '8 GB DDR4', 'SSD 240 GB', 1, 'uploads/LenguajesI.jpg'),
(3, 'Intel Core i5-10400', '8 GB DDR4', 'SSD 240 GB', 1, 'uploads/LenguajesI.jpg'),
(4, 'Intel Core i5-10400', '16 GB DDR4', 'SSD 480 GB', 2, 'uploads/LenguajesII.jpg'),
(5, 'Intel Core i5-10400', '16 GB DDR4', 'SSD 480 GB', 2, 'uploads/LenguajesII.jpg'),
(6, 'AMD Ryzen 5 5600G', '16 GB DDR4', 'SSD NVMe 512 GB', 3, NULL),
(7, 'AMD Ryzen 5 5600G', '16 GB DDR4', 'SSD NVMe 512 GB', 3, NULL),
(8, 'Intel Core i7-9700', '16 GB DDR4', 'SSD 512 GB', 4, NULL),
(9, 'Intel Core i7-9700', '16 GB DDR4', 'SSD 512 GB', 4, NULL),
(10, 'Intel Core i3-10100', '8 GB DDR4', 'SSD 240 GB', 5, 'uploads/LaSegunda.jpg'),
(11, 'Intel Core i3-10100', '8 GB DDR4', 'SSD 240 GB', 5, 'uploads/LaSegunda.jpg'),
(12, 'Intel Core i5-9400', '8 GB DDR4', 'SSD 256 GB + HDD 1 TB', 6, 'uploads/Redes.jpg'),
(13, 'Intel Core i5-9400', '8 GB DDR4', 'SSD 256 GB + HDD 1 TB', 6, 'uploads/Redes.jpg'),
(14, 'Intel Core i5-9400', '8 GB DDR4', 'SSD 256 GB + HDD 1 TB', 6, 'uploads/Redes.jpg'),
(15, 'Intel Core i5-10400', '16 GB DDR4', 'SSD 480 GB', 7, 'uploads/Interconectividad.jpg'),
(16, 'Intel Core i5-10400', '16 GB DDR4', 'SSD 480 GB', 7, 'uploads/Interconectividad.jpg');

INSERT INTO `maquinavirtual` (`idMaquinaVirtual`, `sistemaOperativo`, `materias`, `programas`) VALUES
(1, 'Ubuntu 22.04 LTS', 'Paradigmas de Programación, Sistemas Operativos', 'GCC, GDB, Git, Visual Studio Code'),
(2, 'Windows 10 Pro', 'Algoritmos y Estructuras de Datos, Sintaxis y Semántica de los Lenguajes', 'Code::Blocks, MinGW, Visual Studio Code'),
(3, 'Debian 12', 'Redes de Datos, Comunicaciones', 'Wireshark, Packet Tracer, GNS3'),
(4, 'Windows Server 2019', 'Bases de Datos, Diseño de Sistemas', 'MySQL Server, MySQL Workbench, SQL Server Management Studio');

INSERT INTO `computadora_maquinavirtual` (`idComputadora`, `idMaquinaVirtual`) VALUES
(1, 2),
(2, 2),
(3, 2),
(4, 1),
(5, 1),
(5, 4),
(6, 4),
(12, 3),
(13, 3),
(14, 3);

INSERT INTO `requerimiento` (`idRequerimiento`, `tipoRequerimiento`, `estado`, `comentarioEncargado`, `legajoEncargado`, `legajoDocente`, `hdmi`, `vga`, `mouse`, `idLaboratorio`, `tipoReserva`, `descripcion`, `materia`, `fechaInicio`, `fechaFin`, `horaInicio`, `horaFin`, `zapatilla`, `proyector`) VALUES
(1, 'Reserva de laboratorio', 'Pendiente', NULL, NULL, '20001', 1, 0, 1, NULL, 'Cuatrimestral', NULL, 'Desarrollo de Software', '2027-03-15', '2027-07-02', '18:00:00', '21:00:00', 0, 1),
(2, 'Reserva de laboratorio', 'Atendido', 'Reservado el laboratorio Lenguajes II los lunes por la noche.', '10001', '20001', 0, 1, 0, 2, 'Anual', NULL, 'Paradigmas de Programación', '2027-03-15', '2027-11-26', '19:00:00', '22:00:00', 1, 1),
(3, 'Reserva de laboratorio', 'Finalizado', 'Parcial realizado sin inconvenientes.', '10001', '20002', 0, 0, 0, 6, 'Por fecha', NULL, 'Redes de Datos', '2026-10-08', '2026-10-08', '14:00:00', '16:30:00', 0, 0),
(4, 'Reserva de laboratorio', 'Cancelado', NULL, NULL, '20002', 1, 0, 0, NULL, 'Por fecha', NULL, 'Bases de Datos', '2026-11-20', '2026-11-20', '09:00:00', '11:00:00', 0, 1),
(5, 'Otro', 'Pendiente', NULL, NULL, '20002', 0, 0, 0, NULL, NULL, 'Instalar MySQL Workbench en el Lab Microsoft', NULL, NULL, NULL, NULL, NULL, 0, 0);
