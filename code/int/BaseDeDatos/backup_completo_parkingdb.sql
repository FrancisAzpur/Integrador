-- ============================================================
-- BACKUP COMPLETO DE BASE DE DATOS - SISTEMA DE ESTACIONAMIENTO
-- Base de datos: ParkingDB
-- Fecha de exportación: 2025-11-29T06:20:29.492Z
-- ============================================================

DROP DATABASE IF EXISTS ParkingDB;
CREATE DATABASE ParkingDB;
USE ParkingDB;

-- ============================================================
-- Tabla: clientes
-- ============================================================

DROP TABLE IF EXISTS clientes;
CREATE TABLE `clientes` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID único del cliente',
  `dni` char(8) NOT NULL COMMENT 'DNI del cliente (8 dígitos)',
  `nombre` varchar(50) NOT NULL COMMENT 'Nombre del cliente',
  `primerApellido` varchar(50) NOT NULL COMMENT 'Primer apellido',
  `segundoApellido` varchar(50) NOT NULL COMMENT 'Segundo apellido',
  `telefono` varchar(15) DEFAULT NULL COMMENT 'Teléfono de contacto',
  PRIMARY KEY (`id`),
  UNIQUE KEY `dni` (`dni`),
  UNIQUE KEY `telefono` (`telefono`),
  CONSTRAINT `clientes_chk_1` CHECK (regexp_like(`dni`,_utf8mb4'^[0-9]{8}$'))
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Información de clientes del estacionamiento';

-- Insertar datos en clientes
INSERT INTO clientes (`id`, `dni`, `nombre`, `primerApellido`, `segundoApellido`, `telefono`) VALUES
(1, '67593819', 'Carlos', 'Suarez', 'Algodon', '957742236'),
(2, '49563218', 'Ana', 'Alcantara', 'Noquieronada', '985962478'),
(3, '79625896', 'Roberto', 'Peña', 'Frio', '986673480'),
(4, '67293819', 'Sonia', 'Susurro', 'Santos', '974256765'),
(5, '49763218', 'Ruth', 'Alca', 'Alvergue', '985835783'),
(6, '74625896', 'Alberto', 'Pedral', 'Deduardo', '945623427'),
(7, '66593819', 'Sodimac', 'Sun', 'Sheylon', '956874236'),
(9, '25252587', 'Rodrigo', 'Sanchez', 'Contreras', '987123456'),
(11, '14596328', 'Pedro', 'Pedro', 'Pedro', '958674362'),
(12, '14253685', 'Juan', 'Bautista', 'Zegarra', '958623541'),
(13, '35267489', 'Alexa', 'Samanez', 'García', '954876231'),
(14, '77854236', 'Marcel', 'Arista', 'Palomares', '925654328'),
(15, '42563178', 'Mariam', 'Gola', 'Sata', '956824135'),
(16, '74859632', 'Nidia Margot', 'Sanchez', 'Tejada', '960724252'),
(17, '74589653', 'Pedro', 'Saco', 'Oliveros', '985647563'),
(18, '65874523', 'Pablo Jean', 'Lapa', 'Flores', '985674236'),
(19, '23568974', 'Carlos', 'Pérez', 'Galindo', '954456238'),
(20, '41257896', 'Mario Bros', 'Carmelio', 'Brunoz', '955447862');

-- ============================================================
-- Tabla: espacios
-- ============================================================

DROP TABLE IF EXISTS espacios;
CREATE TABLE `espacios` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID único del espacio',
  `codigoEspacio` varchar(10) NOT NULL COMMENT 'Código identificador (ej: E01)',
  `tipoVehiculoId` int DEFAULT NULL COMMENT 'Tipo de vehículo asignado al espacio',
  `vehiculoActualId` int DEFAULT NULL COMMENT '✅ NUEVO: ID del vehículo que ocupa actualmente el espacio',
  `estado` enum('disponible','ocupado','mantenimiento') NOT NULL DEFAULT 'disponible' COMMENT 'Estado del espacio',
  PRIMARY KEY (`id`),
  UNIQUE KEY `codigoEspacio` (`codigoEspacio`),
  KEY `tipoVehiculoId` (`tipoVehiculoId`),
  KEY `fk_espacio_vehiculo` (`vehiculoActualId`),
  CONSTRAINT `espacios_ibfk_1` FOREIGN KEY (`tipoVehiculoId`) REFERENCES `tiposvehiculo` (`id`),
  CONSTRAINT `fk_espacio_vehiculo` FOREIGN KEY (`vehiculoActualId`) REFERENCES `vehiculos` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Espacios de estacionamiento con tracking de ocupación';

-- Insertar datos en espacios
INSERT INTO espacios (`id`, `codigoEspacio`, `tipoVehiculoId`, `vehiculoActualId`, `estado`) VALUES
(1, 'E01', NULL, NULL, 'disponible'),
(2, 'E02', NULL, NULL, 'disponible'),
(3, 'E03', NULL, NULL, 'disponible'),
(4, 'E04', NULL, NULL, 'disponible'),
(5, 'E05', NULL, NULL, 'disponible'),
(6, 'E06', NULL, NULL, 'disponible'),
(7, 'E07', NULL, NULL, 'disponible'),
(8, 'E08', NULL, NULL, 'disponible'),
(9, 'E09', NULL, NULL, 'disponible'),
(10, 'E10', NULL, NULL, 'disponible'),
(11, 'E11', NULL, NULL, 'disponible'),
(12, 'E12', NULL, NULL, 'disponible'),
(13, 'E13', NULL, NULL, 'disponible'),
(14, 'E14', NULL, NULL, 'disponible'),
(15, 'E15', NULL, NULL, 'disponible'),
(16, 'E16', NULL, NULL, 'disponible'),
(17, 'E17', NULL, NULL, 'disponible'),
(18, 'E18', NULL, NULL, 'disponible'),
(19, 'E19', NULL, NULL, 'disponible'),
(20, 'E20', NULL, NULL, 'disponible');

-- ============================================================
-- Tabla: refreshtokens
-- ============================================================

DROP TABLE IF EXISTS refreshtokens;
CREATE TABLE `refreshtokens` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `jti` varchar(64) NOT NULL,
  `tokenHash` char(64) NOT NULL,
  `expiresAt` datetime NOT NULL,
  `revokedAt` datetime DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_jti` (`jti`),
  KEY `idx_user` (`userId`),
  CONSTRAINT `refreshtokens_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=42 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Insertar datos en refreshtokens
INSERT INTO refreshtokens (`id`, `userId`, `jti`, `tokenHash`, `expiresAt`, `revokedAt`, `createdAt`) VALUES
(1, 8, 'de5f1a81d517d0c239c4e6890b122167', 'c86ad718bb457d842abf5bef4bf6a174a07119c70134c68769555eac742a73bd', '2025-11-18 04:05:28', NULL, '2025-11-11 04:05:28'),
(3, 8, '7f8d3e23e8ee6ebbd4a146c6d1677c3a', '6fc8da05512dcbbb324ae3e28ae42f8d6eca8b3624c44a2867d276070e92b2bd', '2025-11-18 04:28:56', NULL, '2025-11-11 04:28:56'),
(4, 8, '2047f16d5438e4267caee6fcbed82dbe', '5d46fec79abeae20dad1febe62f65bea70e4730fa414e0f5b89adc1508b76548', '2025-11-18 04:37:27', NULL, '2025-11-11 04:37:26'),
(5, 8, 'c0aa1350b3abc35219607717f4582300', '14082d22d76da23341a2346199e3be299526495bef778615c1e4891e2fc81aef', '2025-11-20 18:50:16', NULL, '2025-11-13 18:50:15'),
(7, 8, '1734e394a7a3eb6ee76a0d22f98ee140', 'e795165f65e78b1cf691287c377bd212b8ccd7b05024805ab4ddcd4af0b2964b', '2025-11-20 19:24:18', NULL, '2025-11-13 19:24:18'),
(8, 8, '97a4f6465b824df3b7ffbe42e0125b06', '8827bfee0981aaff63a8879a1f7a0ee3d7498012075f7691e59287168b485f65', '2025-11-20 20:05:07', NULL, '2025-11-13 20:05:07'),
(9, 8, '604b70f1241f9b2792c46d1020a6d894', 'bf4f9c0dc3527c5f8cb1ad73cf58039b85ea6265102cdc25010858a280436c74', '2025-11-20 20:39:11', NULL, '2025-11-13 20:39:11'),
(10, 10, '2841675ec444e130b66c76bc5fe1b2fe', '6f296a8580035f96840979d73aeebfee80fd9137763c067a3c37adfbe62325d2', '2025-11-20 20:40:00', NULL, '2025-11-13 20:39:59'),
(11, 10, 'e4bb7576506e51f192ec22163a545fd5', '1db8c04626275b239d6fce8f52b9b7f3413808e8dfccda856d698f5ee1adbf5f', '2025-11-20 20:51:36', NULL, '2025-11-13 20:51:36'),
(12, 10, 'f87c0edbb56aaca4feb7491c464eb329', 'aa0e7a2cbc26171518cf73e75016b6ae094a4e2a1882ecb785e482f7470a175f', '2025-11-20 21:02:26', NULL, '2025-11-13 21:02:25'),
(13, 10, '7d0a0e89416abbc00ff43deec5525f95', '0da9010105e19aa320c9e19bc0236a08afb79d78402a0a74786fba271c2f1806', '2025-11-20 21:06:40', NULL, '2025-11-13 21:06:40'),
(14, 8, 'cfa4505c1fac66be6cdb3aae03a8396c', '34ca31bbfaeea12ed8f25a01a4c69f9958f150f04a7c05d4497d5131cdb52457', '2025-11-20 21:22:29', NULL, '2025-11-13 21:22:29'),
(15, 10, '82f57b7180c9dcfb19f74db846f3ff2d', 'ddfeb4ee499b836ee8abfcf39d8166326c3c24c075830395920daa2688adb74e', '2025-11-20 21:25:03', NULL, '2025-11-13 21:25:03'),
(16, 8, 'f1337183e760136bedb1f105b45269ea', 'eaa9cd8dd2e795692f4a0dccbb970ed061edc0be85a6fa19451dbc64b46845a3', '2025-11-27 18:36:13', NULL, '2025-11-20 18:36:12'),
(17, 10, '35fa16411ae1bbb781a6dc4ccc234c4f', 'e346c5832dfa0b2587bfb5a018c7d52301747f70d11ab036c6e1d2304a84b5cf', '2025-11-27 18:42:43', NULL, '2025-11-20 18:42:42'),
(18, 8, 'fd873ae53ec853cb6728b7815622ad7b', '8d37bc4bda14f1f1481d1606470f1f8592e16a17c6733670cca9d21800178169', '2025-11-27 19:23:20', NULL, '2025-11-20 19:23:19'),
(19, 12, '661dfcc872910a96a6421b8f1a4ff80a', 'a0e52f1a3f5fcdd99f83f74927761fdd6f5d3bb07efb660d431267367cd83aeb', '2025-11-27 19:50:54', NULL, '2025-11-20 19:50:54'),
(20, 11, 'e63658e81d9fa117a2fba9ee156a8313', '75536559281a009cc7ef1d6d7e289f98b41bb4a3602b6f6d91ec062de625647f', '2025-11-27 19:55:55', NULL, '2025-11-20 19:55:54'),
(21, 11, '821da676093ef31d31be0703ed18f344', 'fce3127a0f77c0a8ecfd4797fee237661bfbd5b1288474580d2f32b528fb33f6', '2025-11-27 20:11:14', NULL, '2025-11-20 20:11:14'),
(22, 8, '3a94a79d58dbd570395709cbe1f5e506', '2d08726d2b4261c7de7cbed2558be84209de03ecf2dd6d74392a599449309a19', '2025-11-27 20:11:24', NULL, '2025-11-20 20:11:23'),
(23, 10, '75b48c3757d37efb447855accaba0828', '1c00359ffa6ba0927e44161e8e7ca839b82be8730fbd92c97951a219d20dab97', '2025-11-27 20:37:18', NULL, '2025-11-20 20:37:17'),
(24, 12, '4989b86856525ef590853fa3f5b60f89', 'f2c298dfee6f9ab5756dd97f396d2a197b8fb5eeb9a7d5542f9e7e91817675b9', '2025-11-27 20:49:59', NULL, '2025-11-20 20:49:59'),
(25, 11, '092ae0d5031d951337d01afc51535440', 'd781ea0dafe363ac3eb756061bc544f88e0dc521f5cca93835db11ded16c21f9', '2025-11-27 21:18:36', NULL, '2025-11-20 21:18:36'),
(26, 8, '325c42a4cd7dc620901922d47f9682fc', '6d4904b6d64ac37559496145de5e3be3b476e2d912a5b335f65f9711a772fe4b', '2025-11-27 21:21:19', NULL, '2025-11-20 21:21:18'),
(27, 10, '406bbac04de5902ffa0167066ed1c959', '0ff54c0a15874a525415f090b02577783fd3033ef2d9dcf3571356fdb48d7cb2', '2025-11-27 21:50:59', NULL, '2025-11-20 21:50:58'),
(28, 8, 'e167373089cf1574978b1df3da3af823', '08d237e17562c3e90370e46b82770f20ca20f89e3fcfbb6c441e4b20fdd1a16b', '2025-11-27 21:54:23', NULL, '2025-11-20 21:54:22'),
(29, 10, '57e30b3d68fd20932d3bc2bfe400df81', '995d137cbf7f4b0f2a8f4a83d86202a04a216050d1bc62b6a2f08c99cabd72ef', '2025-11-27 22:01:29', NULL, '2025-11-20 22:01:28'),
(30, 8, 'df56aaa367fbca51ed928f9c2a05e3c5', 'a6d963ba03ff999a6788b29cb3c47a2a26a521f16dea7aaf8623627868505331', '2025-11-28 23:23:26', NULL, '2025-11-21 23:23:26'),
(31, 10, '04a664c33e9e53a60805ee91841446ad', '3e2a55619449fb545030dc63bb6bfb01c0c638ef014d518c11badc05ef8db8da', '2025-11-29 01:04:01', NULL, '2025-11-22 01:04:01'),
(32, 10, '83374ea89b463505e71e55341919277b', '001daaf62c31880196e3a738bb1ae4300207e52972a65bbf2e3ba24182d4d8e7', '2025-11-29 02:04:29', NULL, '2025-11-22 02:04:29'),
(33, 8, 'e6b0e6dd49c0f135d9c378d331ede01c', 'f635f07028f707868c769c08ad6edb1d53d3db1c8319f6bcf00f70efaeb06513', '2025-11-29 02:37:41', NULL, '2025-11-22 02:37:40'),
(34, 8, 'af8cf13cbdd388f07ca9f53a6364338f', '11f15e3c655fb0de1c672769aa6577f622af8b3104d675463dbd24b3717647ba', '2025-11-29 02:57:37', NULL, '2025-11-22 02:57:37'),
(35, 8, '1ce54c922505373c1ec9336088e246bf', 'cb95bfa8740f3202965962b6864f95a46e0f0c48b869c364a12e510c4f0badf8', '2025-11-29 03:47:10', NULL, '2025-11-22 03:47:10'),
(36, 8, '8119d106bcab0b7a4ed8ba1a150daddf', 'a6b2cffa076b3d4933954a94777bcaa93083ccc37fe68e38d7f7418fe9879d25', '2025-11-29 05:48:40', NULL, '2025-11-22 05:48:40'),
(37, 8, '50ee5bc6840a944cb5ffbb220e8ed96c', 'a730810f51328d9c22cc54b9fdf9452c1abe5bacb3472dfee99baa37a18329a5', '2025-11-30 23:31:49', NULL, '2025-11-23 23:31:48'),
(38, 10, '1a21508abd6cb0124f17fe7856c8122a', '9ebefee69aa8bc86783688447c0464c9259c43ae00083f4adf6a1179f9941062', '2025-11-30 23:32:21', NULL, '2025-11-23 23:32:21'),
(39, 11, '62e32eeaeb665e7b43651218eee209bc', 'cf97e56c53b26c3e8d9aeabcd07824a85df3daece7de034335bb0200380f3426', '2025-11-30 23:51:19', NULL, '2025-11-23 23:51:19'),
(40, 8, '72a28aa7a9589ac8d8d3c8448b96fd38', '4398f85fa103c2c1f68735f81da8f74e0115d505f72520b8ecf95ef0e7ac74b1', '2025-12-06 04:46:50', NULL, '2025-11-29 04:46:49'),
(41, 12, 'a27af5ae898e34102578c6023a03e21b', '968ad04f6509fb7d56a7c4a67783e2e38feab387ef5236b7b83a62c5efa204c2', '2025-12-06 04:54:14', NULL, '2025-11-29 04:54:13');

-- ============================================================
-- Tabla: registros
-- ============================================================

DROP TABLE IF EXISTS registros;
CREATE TABLE `registros` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID único del registro',
  `vehiculoId` int NOT NULL COMMENT 'Vehículo que ingresa/sale',
  `espacioId` int NOT NULL COMMENT 'Espacio asignado',
  `clienteEntradaId` int DEFAULT NULL COMMENT 'Cliente asociado al registro',
  `operarioEntradaId` int DEFAULT NULL COMMENT 'Operario que registra la entrada (puede ser NULL si se elimina)',
  `horaEntrada` datetime NOT NULL COMMENT 'Fecha y hora de entrada',
  `horaSalida` datetime DEFAULT NULL COMMENT 'Fecha y hora de salida (NULL si está estacionado)',
  `operarioSalidaId` int DEFAULT NULL,
  `montoTotal` decimal(10,2) DEFAULT NULL COMMENT 'Monto total cobrado',
  `estado` enum('Estacionado','Finalizado','Pagado') NOT NULL DEFAULT 'Estacionado' COMMENT 'Estado del registro',
  PRIMARY KEY (`id`),
  KEY `vehiculoId` (`vehiculoId`),
  KEY `espacioId` (`espacioId`),
  KEY `clienteEntradaId` (`clienteEntradaId`),
  KEY `operarioEntradaId` (`operarioEntradaId`),
  KEY `operarioSalidaId` (`operarioSalidaId`),
  CONSTRAINT `registros_ibfk_1` FOREIGN KEY (`vehiculoId`) REFERENCES `vehiculos` (`id`),
  CONSTRAINT `registros_ibfk_2` FOREIGN KEY (`espacioId`) REFERENCES `espacios` (`id`),
  CONSTRAINT `registros_ibfk_3` FOREIGN KEY (`clienteEntradaId`) REFERENCES `clientes` (`id`),
  CONSTRAINT `registros_ibfk_4` FOREIGN KEY (`operarioEntradaId`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `registros_ibfk_5` FOREIGN KEY (`operarioSalidaId`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Registros de entrada y salida de vehículos';

-- Insertar datos en registros
INSERT INTO registros (`id`, `vehiculoId`, `espacioId`, `clienteEntradaId`, `operarioEntradaId`, `horaEntrada`, `horaSalida`, `operarioSalidaId`, `montoTotal`, `estado`) VALUES
(1, 1, 1, 1, 15, '2025-10-20 13:00:00', '2025-10-20 15:30:00', 15, '12.50', 'Finalizado'),
(2, 2, 4, 2, 14, '2025-10-22 14:15:00', '2025-11-13 20:52:45', 15, '3156.50', 'Finalizado'),
(3, 3, 6, 3, 16, '2025-10-21 20:00:00', '2025-10-21 22:00:00', 16, '10.00', 'Pagado'),
(4, 4, 8, 4, 13, '2025-10-22 16:00:00', '2025-11-13 20:52:40', 16, '3144.70', 'Finalizado'),
(5, 5, 10, 5, 14, '2025-10-21 12:00:00', '2025-10-21 17:00:00', 15, '35.00', 'Finalizado'),
(6, 6, 12, 6, 15, '2025-10-22 19:30:00', '2025-11-11 04:24:41', 15, '3840.90', 'Finalizado'),
(8, 9, 1, 9, 10, '2025-11-13 20:42:58', '2025-11-20 18:57:01', 10, '1379.42', 'Finalizado'),
(10, 11, 20, 11, 10, '2025-11-13 21:26:37', '2025-11-20 18:57:21', 10, '1371.16', 'Finalizado'),
(11, 12, 1, 12, 12, '2025-11-20 19:52:05', '2025-11-20 20:33:07', 11, '5.90', 'Finalizado'),
(12, 13, 2, 13, 12, '2025-11-20 19:53:12', '2025-11-20 20:33:14', 11, '5.90', 'Finalizado'),
(13, 14, 3, 14, 12, '2025-11-20 19:55:17', '2025-11-20 21:18:56', 11, '16.52', 'Finalizado'),
(14, 15, 20, 15, 10, '2025-11-20 20:47:57', '2025-11-22 01:04:11', 10, '171.10', 'Finalizado'),
(15, 16, 8, 16, 10, '2025-11-20 20:49:31', '2025-11-22 01:04:16', 10, '239.54', 'Finalizado'),
(16, 17, 1, 17, 10, '2025-11-20 21:51:56', '2025-11-20 21:52:54', 10, '8.26', 'Finalizado'),
(17, 18, 1, 18, 10, '2025-11-23 23:40:10', '2025-11-24 01:59:11', 11, '13.66', 'Finalizado'),
(18, 19, 2, 19, 11, '2025-11-23 23:52:16', '2025-11-24 01:59:14', 11, '12.48', 'Finalizado'),
(19, 20, 3, 20, 11, '2025-11-23 23:53:15', '2025-11-24 01:59:18', 11, '17.35', 'Finalizado');

-- ============================================================
-- Tabla: reportes
-- ============================================================

DROP TABLE IF EXISTS reportes;
CREATE TABLE `reportes` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID único del reporte',
  `tipoReporte` varchar(50) NOT NULL COMMENT 'Tipo de reporte generado',
  `fechaGeneracion` datetime NOT NULL COMMENT 'Fecha y hora de generación',
  `periodoInicio` date DEFAULT NULL COMMENT 'Inicio del período analizado',
  `periodoFin` date DEFAULT NULL COMMENT 'Fin del período analizado',
  `datos` text COMMENT 'Datos del reporte en formato JSON',
  `usuarioGeneradorId` int DEFAULT NULL COMMENT 'Usuario que genera el reporte (puede ser NULL si se elimina)',
  `estadoReporte` tinyint(1) NOT NULL DEFAULT '1',
  `fechaEliminacion` datetime DEFAULT NULL,
  `eliminadoPor` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `usuarioGeneradorId` (`usuarioGeneradorId`),
  CONSTRAINT `reportes_ibfk_1` FOREIGN KEY (`usuarioGeneradorId`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Reportes del sistema';

-- Insertar datos en reportes
INSERT INTO reportes (`id`, `tipoReporte`, `fechaGeneracion`, `periodoInicio`, `periodoFin`, `datos`, `usuarioGeneradorId`, `estadoReporte`, `fechaEliminacion`, `eliminadoPor`) VALUES
(1, 'ingresosGenerales', '2025-10-23 04:59:00', '2025-01-01 05:00:00', '2025-11-29 05:00:00', '{"totalIngresos":18.75}', 8, 1, NULL, NULL),
(2, 'porFechas', '2025-10-22 23:00:00', '2025-11-01 05:00:00', '2025-11-29 05:00:00', '{"ocupados":3,"disponibles":17}', 8, 1, NULL, NULL),
(3, 'estadisticos', '2025-10-22 01:00:00', '2025-10-01 05:00:00', '2025-11-29 05:00:00', '{"totalVehiculos":7}', 8, 1, NULL, NULL),
(5, 'maximosMinimos', '2025-11-29 06:20:20', '2025-09-01 05:00:00', '2025-11-29 05:00:00', NULL, 8, 1, NULL, NULL),
(6, 'utilidadStock', '2025-11-29 06:20:20', '2025-11-01 05:00:00', '2025-11-29 05:00:00', NULL, 8, 1, NULL, NULL),
(7, 'registrosEliminados', '2025-11-29 06:20:20', '2025-01-01 05:00:00', '2025-11-29 05:00:00', NULL, 8, 1, NULL, NULL);

-- ============================================================
-- Tabla: roles
-- ============================================================

DROP TABLE IF EXISTS roles;
CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID único del rol',
  `nombreRol` varchar(50) NOT NULL COMMENT 'Nombre del rol (ej: Administrador)',
  `descripcion` varchar(100) NOT NULL COMMENT 'Descripción del rol',
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombreRol` (`nombreRol`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Roles de usuarios del sistema';

-- Insertar datos en roles
INSERT INTO roles (`id`, `nombreRol`, `descripcion`) VALUES
(1, 'Administrador', 'Administrador del sistema con acceso completo'),
(2, 'Operario', 'Empleado operario con permisos de registro');

-- ============================================================
-- Tabla: tarifas
-- ============================================================

DROP TABLE IF EXISTS tarifas;
CREATE TABLE `tarifas` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID único de la tarifa',
  `tipoVehiculoId` int NOT NULL COMMENT 'Tipo de vehículo al que aplica',
  `tarifaPorHora` decimal(10,2) NOT NULL COMMENT 'Precio por hora en soles',
  `descripcion` varchar(100) DEFAULT NULL COMMENT 'Descripción de la tarifa',
  `fechaInicio` date NOT NULL COMMENT 'Fecha de inicio de vigencia',
  PRIMARY KEY (`id`),
  KEY `tipoVehiculoId` (`tipoVehiculoId`),
  CONSTRAINT `tarifas_ibfk_1` FOREIGN KEY (`tipoVehiculoId`) REFERENCES `tiposvehiculo` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Tarifas de estacionamiento por tipo de vehículo';

-- Insertar datos en tarifas
INSERT INTO tarifas (`id`, `tipoVehiculoId`, `tarifaPorHora`, `descripcion`, `fechaInicio`) VALUES
(1, 1, '5.00', 'Tarifa estándar para automóviles', '2025-11-01 05:00:00'),
(2, 2, '7.00', 'Tarifa estándar para camionetas', '2025-11-01 05:00:00');

-- ============================================================
-- Tabla: tiposvehiculo
-- ============================================================

DROP TABLE IF EXISTS tiposvehiculo;
CREATE TABLE `tiposvehiculo` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID único del tipo de vehículo',
  `nombreTipo` varchar(50) NOT NULL COMMENT 'Nombre del tipo (ej: Automóvil)',
  `descripcion` text COMMENT 'Descripción detallada del tipo',
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombreTipo` (`nombreTipo`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Tipos de vehículos (Automóvil, Camioneta, etc.)';

-- Insertar datos en tiposvehiculo
INSERT INTO tiposvehiculo (`id`, `nombreTipo`, `descripcion`) VALUES
(1, 'Automóvil', 'Vehículo liviano de 4 ruedas estándar'),
(2, 'Camioneta', 'Vehículo utilitario de mayor tamaño (SUV/pickup)');

-- ============================================================
-- Tabla: usuarios
-- ============================================================

DROP TABLE IF EXISTS usuarios;
CREATE TABLE `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID único del usuario',
  `username` varchar(50) NOT NULL COMMENT 'Nombre de usuario para login',
  `password` varchar(255) NOT NULL COMMENT 'Contraseña del usuario',
  `nombreCompleto` varchar(100) DEFAULT NULL COMMENT 'Nombre completo del usuario',
  `rolId` int NOT NULL COMMENT 'Rol del usuario (FK a Roles)',
  `activo` tinyint(1) NOT NULL DEFAULT '1' COMMENT '✅ NUEVO: 1=activo, 0=inactivo (soft delete)',
  `fechaCreacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creación del usuario',
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  KEY `rolId` (`rolId`),
  CONSTRAINT `usuarios_ibfk_1` FOREIGN KEY (`rolId`) REFERENCES `roles` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Usuarios/operarios del sistema con soft delete';

-- Insertar datos en usuarios
INSERT INTO usuarios (`id`, `username`, `password`, `nombreCompleto`, `rolId`, `activo`, `fechaCreacion`) VALUES
(8, 'root', 'Root@123', 'Administrador', 1, 1, '2025-10-27 16:39:42'),
(10, 'adamcito12', 'Ad@mcito123', 'Adam De la Cruz Rodriguez', 2, 1, '2025-11-13 18:53:02'),
(11, 'anamaria', 'Mari@123', 'Ana María Collantes Loza', 2, 1, '2025-11-20 19:24:47'),
(12, 'julianzora', 'Juli@n123', 'Julian Casa Blanca Zora', 2, 1, '2025-11-20 19:36:21'),
(13, 'xiomara', 'Xiomar@123', 'Kioto Cuak Miau', 2, 1, '2025-11-29 05:07:16'),
(14, 'rodrigo', 'Rodrigo@123', 'Rodri Anton Ferrua', 2, 1, '2025-11-29 05:09:26'),
(15, 'jeremy', 'Jeremy@123', 'Jeremy Luces Tortilla', 2, 1, '2025-11-29 05:09:49'),
(16, 'francis', 'Fr@ncis123', 'Franchezco Romucho Flores', 2, 1, '2025-11-29 05:10:52');

-- ============================================================
-- Tabla: vehiculos
-- ============================================================

DROP TABLE IF EXISTS vehiculos;
CREATE TABLE `vehiculos` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID único del vehículo',
  `placa` varchar(6) NOT NULL COMMENT 'Placa del vehículo (formato ABC123)',
  `tipoVehiculoId` int NOT NULL COMMENT 'Tipo de vehículo (FK)',
  `clienteId` int DEFAULT NULL COMMENT 'Cliente propietario del vehículo',
  PRIMARY KEY (`id`),
  UNIQUE KEY `placa` (`placa`),
  KEY `tipoVehiculoId` (`tipoVehiculoId`),
  KEY `clienteId` (`clienteId`),
  CONSTRAINT `vehiculos_ibfk_1` FOREIGN KEY (`tipoVehiculoId`) REFERENCES `tiposvehiculo` (`id`),
  CONSTRAINT `vehiculos_ibfk_2` FOREIGN KEY (`clienteId`) REFERENCES `clientes` (`id`),
  CONSTRAINT `vehiculos_chk_1` CHECK (regexp_like(`placa`,_utf8mb4'^[A-Z]{3}[0-9]{3}$'))
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Vehículos registrados en el estacionamiento';

-- Insertar datos en vehiculos
INSERT INTO vehiculos (`id`, `placa`, `tipoVehiculoId`, `clienteId`) VALUES
(1, 'ABC123', 1, 1),
(2, 'XYZ789', 1, 2),
(3, 'ABC456', 1, 3),
(4, 'XUI101', 1, 4),
(5, 'CAM977', 2, 5),
(6, 'CAM822', 2, 6),
(7, 'NET344', 2, 7),
(9, 'CVB525', 2, 9),
(11, 'KOL485', 2, 11),
(12, 'GHY987', 1, 12),
(13, 'ERT454', 1, 13),
(14, 'NMF345', 2, 14),
(15, 'NMM485', 1, 15),
(16, 'MIA232', 2, 16),
(17, 'GBN478', 2, 17),
(18, 'NMH145', 1, 18),
(19, 'KKL458', 1, 19),
(20, 'CVB434', 2, 20);

-- ============================================================
-- FIN DEL BACKUP
-- ============================================================
