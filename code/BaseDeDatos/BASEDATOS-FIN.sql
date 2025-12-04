-- ============================================================
-- BACKUP COMPLETO DE BASE DE DATOS - SISTEMA DE ESTACIONAMIENTO
-- Base de datos: ParkingDB
-- Fecha de exportación: 2025-12-04T06:05:26.350Z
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
) ENGINE=InnoDB AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Información de clientes del estacionamiento';

-- Insertar datos en clientes
INSERT INTO clientes (`id`, `dni`, `nombre`, `primerApellido`, `segundoApellido`, `telefono`) VALUES
(1, '67593819', 'Carlos', 'Suarez', 'Algodon', '957742236'),
(2, '49563218', 'Ana', 'Alcantara', 'Noquieronada', '985962478'),
(3, '79625896', 'Roberto', 'Peña', 'Frio', '986673480'),
(4, '67293819', 'Sonia', 'Susurro', 'Santos', '974256765'),
(5, '49763218', 'Ruth', 'Alca', 'Alvergue', '985835783'),
(6, '74625896', 'Alberto', 'Pedral', 'Deduardo', '945623427'),
(7, '66593819', 'Sodimac', 'Sun', 'Sheylon', '956874236'),
(8, '36879505', 'Pool', 'Hurtado', 'Arnao', '9258735702'),
(9, '25252587', 'Rodrigo', 'Sanchez', 'Contreras', '987123456'),
(10, '25937156', 'Maribel', 'Kick', 'Ramirez', '963751862'),
(11, '15976432', 'Pedro', 'Pedro', 'Pedro', '14596328'),
(12, '14253685', 'Juan', 'Bautista', 'Zegarra', '958623541'),
(13, '35267489', 'Alexa', 'Samanez', 'García', '954876231'),
(14, '77854236', 'Marcel', 'Arista', 'Palomares', '925654328'),
(15, '42563178', 'Mariam', 'Gola', 'Sata', '956824135'),
(16, '74859632', 'Nidia Margot', 'Sanchez', 'Tejada', '960724252'),
(17, '74589653', 'Pedro', 'Saco', 'Oliveros', '985647563'),
(18, '65874523', 'Pablo Jean', 'Lapa', 'Flores', '985674236'),
(19, '23568974', 'Carlos', 'Pérez', 'Galindo', '954456238'),
(20, '41257896', 'Mario Bros', 'Carmelio', 'Brunoz', '955447862'),
(21, '85695658', 'Francisco', 'Parparo', 'Bravo', '936365574'),
(22, '78695484', 'Rodrigo', 'Parrilla', 'Canales', '921374264'),
(23, '96789846', 'Pepe', 'Neruda', 'Espinoza', '974651687'),
(24, '46579846', 'Jair', 'Aguilar', 'Anyosa', '984654612'),
(25, '65498132', 'Gian', 'Carlota', 'Falco', '987456139'),
(26, '85416164', 'Paul', 'Cáceres', 'Hugarte', '984131981'),
(27, '32564784', 'Gianella', 'Loa', 'Alcántara', '945613217'),
(28, '15487888', 'José', 'Ortíz', 'De Las Casas', '932326564'),
(29, '85656478', 'Juan Carlo', 'Bodoque', 'Mogrovejo', '902458713'),
(30, '49846519', 'Angela', 'Chahuayo', 'Dueñas', '943216547'),
(31, '76528946', 'Tulio', 'Triguiño', 'Acosta', '945653216'),
(32, '68456516', 'Jun', 'Wang', 'Xhan', '926546132'),
(33, '84984635', 'Luan', 'Kim', 'Lee', '981651321'),
(34, '72319823', 'Haru', 'Miku', 'Hatsune', '918135173'),
(35, '65959431', 'Hugo', 'Chávez', 'García', '946168745'),
(36, '73453795', 'Franco', 'Julcamarca', 'Monoplasto', '962354672'),
(37, '45649879', 'Grisel', 'Pillaca', 'Colonio', '912315647');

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
(1, 'E01', NULL, 25, 'ocupado'),
(2, 'E02', NULL, NULL, 'disponible'),
(3, 'E03', NULL, NULL, 'disponible'),
(4, 'E04', NULL, NULL, 'disponible'),
(5, 'E05', NULL, NULL, 'disponible'),
(6, 'E06', NULL, NULL, 'disponible'),
(7, 'E07', NULL, NULL, 'disponible'),
(8, 'E08', NULL, 32, 'ocupado'),
(9, 'E09', NULL, NULL, 'disponible'),
(10, 'E10', NULL, NULL, 'disponible'),
(11, 'E11', NULL, 35, 'ocupado'),
(12, 'E12', NULL, 36, 'ocupado'),
(13, 'E13', NULL, 37, 'ocupado'),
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
) ENGINE=InnoDB AUTO_INCREMENT=82 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Insertar datos en refreshtokens
INSERT INTO refreshtokens (`id`, `userId`, `jti`, `tokenHash`, `expiresAt`, `revokedAt`, `createdAt`) VALUES
(1, 8, 'de5f1a81d517d0c239c4e6890b122167', 'c86ad718bb457d842abf5bef4bf6a174a07119c70134c68769555eac742a73bd', '2025-12-18 09:05:28', NULL, '2025-11-11 09:05:28'),
(3, 8, '7f8d3e23e8ee6ebbd4a146c6d1677c3a', '6fc8da05512dcbbb324ae3e28ae42f8d6eca8b3624c44a2867d276070e92b2bd', '2025-12-18 09:28:56', NULL, '2025-11-11 09:28:56'),
(4, 8, '2047f16d5438e4267caee6fcbed82dbe', '5d46fec79abeae20dad1febe62f65bea70e4730fa414e0f5b89adc1508b76548', '2025-12-18 09:37:27', NULL, '2025-11-11 09:37:26'),
(5, 8, 'c0aa1350b3abc35219607717f4582300', '14082d22d76da23341a2346199e3be299526495bef778615c1e4891e2fc81aef', '2025-12-20 23:50:16', NULL, '2025-11-13 23:50:15'),
(7, 8, '1734e394a7a3eb6ee76a0d22f98ee140', 'e795165f65e78b1cf691287c377bd212b8ccd7b05024805ab4ddcd4af0b2964b', '2025-12-21 00:24:18', NULL, '2025-11-14 00:24:18'),
(8, 8, '97a4f6465b824df3b7ffbe42e0125b06', '8827bfee0981aaff63a8879a1f7a0ee3d7498012075f7691e59287168b485f65', '2025-12-21 01:05:07', NULL, '2025-11-14 01:05:07'),
(9, 8, '604b70f1241f9b2792c46d1020a6d894', 'bf4f9c0dc3527c5f8cb1ad73cf58039b85ea6265102cdc25010858a280436c74', '2025-12-21 01:39:11', NULL, '2025-11-14 01:39:11'),
(10, 10, '2841675ec444e130b66c76bc5fe1b2fe', '6f296a8580035f96840979d73aeebfee80fd9137763c067a3c37adfbe62325d2', '2025-12-21 01:40:00', NULL, '2025-11-14 01:39:59'),
(11, 10, 'e4bb7576506e51f192ec22163a545fd5', '1db8c04626275b239d6fce8f52b9b7f3413808e8dfccda856d698f5ee1adbf5f', '2025-12-21 01:51:36', NULL, '2025-11-14 01:51:36'),
(12, 10, 'f87c0edbb56aaca4feb7491c464eb329', 'aa0e7a2cbc26171518cf73e75016b6ae094a4e2a1882ecb785e482f7470a175f', '2025-12-21 02:02:26', NULL, '2025-11-14 02:02:25'),
(13, 10, '7d0a0e89416abbc00ff43deec5525f95', '0da9010105e19aa320c9e19bc0236a08afb79d78402a0a74786fba271c2f1806', '2025-12-21 02:06:40', NULL, '2025-11-14 02:06:40'),
(14, 8, 'cfa4505c1fac66be6cdb3aae03a8396c', '34ca31bbfaeea12ed8f25a01a4c69f9958f150f04a7c05d4497d5131cdb52457', '2025-12-21 02:22:29', NULL, '2025-11-14 02:22:29'),
(15, 10, '82f57b7180c9dcfb19f74db846f3ff2d', 'ddfeb4ee499b836ee8abfcf39d8166326c3c24c075830395920daa2688adb74e', '2025-12-21 02:25:03', NULL, '2025-11-14 02:25:03'),
(16, 8, 'f1337183e760136bedb1f105b45269ea', 'eaa9cd8dd2e795692f4a0dccbb970ed061edc0be85a6fa19451dbc64b46845a3', '2025-12-27 23:36:13', NULL, '2025-11-20 23:36:12'),
(17, 10, '35fa16411ae1bbb781a6dc4ccc234c4f', 'e346c5832dfa0b2587bfb5a018c7d52301747f70d11ab036c6e1d2304a84b5cf', '2025-12-27 23:42:43', NULL, '2025-11-20 23:42:42'),
(18, 8, 'fd873ae53ec853cb6728b7815622ad7b', '8d37bc4bda14f1f1481d1606470f1f8592e16a17c6733670cca9d21800178169', '2025-12-28 00:23:20', NULL, '2025-11-21 00:23:19'),
(19, 12, '661dfcc872910a96a6421b8f1a4ff80a', 'a0e52f1a3f5fcdd99f83f74927761fdd6f5d3bb07efb660d431267367cd83aeb', '2025-12-28 00:50:54', NULL, '2025-11-21 00:50:54'),
(20, 11, 'e63658e81d9fa117a2fba9ee156a8313', '75536559281a009cc7ef1d6d7e289f98b41bb4a3602b6f6d91ec062de625647f', '2025-12-28 00:55:55', NULL, '2025-11-21 00:55:54'),
(21, 11, '821da676093ef31d31be0703ed18f344', 'fce3127a0f77c0a8ecfd4797fee237661bfbd5b1288474580d2f32b528fb33f6', '2025-12-28 01:11:14', NULL, '2025-11-21 01:11:14'),
(22, 14, '3a94a79d58dbd570395709cbe1f5e506', '2d08726d2b4261c7de7cbed2558be84209de03ecf2dd6d74392a599449309a19', '2025-12-28 01:11:24', NULL, '2025-11-21 01:11:23'),
(23, 10, '75b48c3757d37efb447855accaba0828', '1c00359ffa6ba0927e44161e8e7ca839b82be8730fbd92c97951a219d20dab97', '2025-12-28 01:37:18', NULL, '2025-11-21 01:37:17'),
(24, 12, '4989b86856525ef590853fa3f5b60f89', 'f2c298dfee6f9ab5756dd97f396d2a197b8fb5eeb9a7d5542f9e7e91817675b9', '2025-12-28 01:49:59', NULL, '2025-11-21 01:49:59'),
(25, 11, '092ae0d5031d951337d01afc51535440', 'd781ea0dafe363ac3eb756061bc544f88e0dc521f5cca93835db11ded16c21f9', '2025-12-28 02:18:36', NULL, '2025-11-21 02:18:36'),
(26, 13, '325c42a4cd7dc620901922d47f9682fc', '6d4904b6d64ac37559496145de5e3be3b476e2d912a5b335f65f9711a772fe4b', '2025-12-28 02:21:19', NULL, '2025-11-21 02:21:18'),
(27, 10, '406bbac04de5902ffa0167066ed1c959', '0ff54c0a15874a525415f090b02577783fd3033ef2d9dcf3571356fdb48d7cb2', '2025-12-28 02:50:59', NULL, '2025-11-21 02:50:58'),
(28, 15, 'e167373089cf1574978b1df3da3af823', '08d237e17562c3e90370e46b82770f20ca20f89e3fcfbb6c441e4b20fdd1a16b', '2025-12-28 02:54:23', NULL, '2025-11-21 02:54:22'),
(29, 10, '57e30b3d68fd20932d3bc2bfe400df81', '995d137cbf7f4b0f2a8f4a83d86202a04a216050d1bc62b6a2f08c99cabd72ef', '2025-12-28 03:01:29', NULL, '2025-11-21 03:01:28'),
(30, 16, 'df56aaa367fbca51ed928f9c2a05e3c5', 'a6d963ba03ff999a6788b29cb3c47a2a26a521f16dea7aaf8623627868505331', '2025-12-29 04:23:26', NULL, '2025-11-22 04:23:26'),
(31, 10, '04a664c33e9e53a60805ee91841446ad', '3e2a55619449fb545030dc63bb6bfb01c0c638ef014d518c11badc05ef8db8da', '2025-12-29 06:04:01', NULL, '2025-11-22 06:04:01'),
(32, 10, '83374ea89b463505e71e55341919277b', '001daaf62c31880196e3a738bb1ae4300207e52972a65bbf2e3ba24182d4d8e7', '2025-12-29 07:04:29', NULL, '2025-11-22 07:04:29'),
(33, 13, 'e6b0e6dd49c0f135d9c378d331ede01c', 'f635f07028f707868c769c08ad6edb1d53d3db1c8319f6bcf00f70efaeb06513', '2025-12-29 07:37:41', NULL, '2025-11-22 07:37:40'),
(34, 14, 'af8cf13cbdd388f07ca9f53a6364338f', '11f15e3c655fb0de1c672769aa6577f622af8b3104d675463dbd24b3717647ba', '2025-12-29 07:57:37', NULL, '2025-11-22 07:57:37'),
(35, 15, '1ce54c922505373c1ec9336088e246bf', 'cb95bfa8740f3202965962b6864f95a46e0f0c48b869c364a12e510c4f0badf8', '2025-12-29 08:47:10', NULL, '2025-11-22 08:47:10'),
(36, 16, '8119d106bcab0b7a4ed8ba1a150daddf', 'a6b2cffa076b3d4933954a94777bcaa93083ccc37fe68e38d7f7418fe9879d25', '2025-12-29 10:48:40', NULL, '2025-11-22 10:48:40'),
(37, 13, '50ee5bc6840a944cb5ffbb220e8ed96c', 'a730810f51328d9c22cc54b9fdf9452c1abe5bacb3472dfee99baa37a18329a5', '2025-12-31 04:31:49', NULL, '2025-11-24 04:31:48'),
(38, 10, '1a21508abd6cb0124f17fe7856c8122a', '9ebefee69aa8bc86783688447c0464c9259c43ae00083f4adf6a1179f9941062', '2025-12-31 04:32:21', NULL, '2025-11-24 04:32:21'),
(39, 14, '62e32eeaeb665e7b43651218eee209bc', 'cf97e56c53b26c3e8d9aeabcd07824a85df3daece7de034335bb0200380f3426', '2025-12-31 04:51:19', NULL, '2025-11-24 04:51:19'),
(40, 8, 'b6a8ebd0952ff210951669f68ff03ea6', '87aab7352502c6dcd3487fd2fd093c91f7f5d8ca7c31edfa8ed0c5f3c214a3d1', '2025-12-08 03:00:21', NULL, '2025-12-01 03:00:20'),
(41, 8, 'e50c0606efeb22e93a803c9786cb7653', 'aa43139a1054f63042e16276402db45dd827a625873b5bf3464cdd6d9d6d72e3', '2025-12-08 03:54:30', NULL, '2025-12-01 03:54:29'),
(42, 8, 'b60ec91885ba5f596e57f34c3ae8124d', '106c8b809794af9ae4ef3651e77870a84920d78a278ac74b37485fc0dd068d7a', '2025-12-08 04:00:18', NULL, '2025-12-01 04:00:18'),
(43, 16, '0d0b86354ae49779054e53a53d4bb853', '8c10ffdc73e8fb2ba6dd1274b8670d709970ba1efd6fbffaf5774801eb0919c1', '2025-12-08 04:03:17', NULL, '2025-12-01 04:03:17'),
(44, 8, 'c1f8ea928ffb9ccab4c0065e6df6afb5', 'd5887f1d4c8667b19c7f88afb49232b0e8043e4f9d2ab4051fd173b3ea2e0898', '2025-12-08 04:24:02', NULL, '2025-12-01 04:24:02'),
(45, 10, '5749398b28808000574ef9ff2091e3cb', '76e0963f524323dc2bff6f5e5c58fc903838faf8f5f8c7dfd9570c428643e343', '2025-12-08 04:24:29', NULL, '2025-12-01 04:24:29'),
(46, 10, 'ccdfd0cc4e56a750d7e16b6e2a731d0e', '77067684b6f2070afb2812d6252aa59071e86953c9d701f5e300e905392718df', '2025-12-08 04:50:26', NULL, '2025-12-01 04:50:26'),
(47, 8, '6366b9d63ae2cc31a5fa34ad8fba4313', 'f64cca8b490e227eb5545123fb1eac1789d29c7e4ab2ec114391a64e4e0ff8b0', '2025-12-08 04:57:30', NULL, '2025-12-01 04:57:30'),
(48, 8, '48095b425ebfd84e0490b00ad4e1f3af', 'a424b801e7dfff12e4b641d4cc3b17e08656f18cfe0eff28703cd34f62715529', '2025-12-08 05:28:59', NULL, '2025-12-01 05:28:58'),
(49, 8, 'ff2c469ae1ea7b95cce7870db5a34c72', '2f147e2edb8d7b02a3c02932b9649b212de6c4e03a776e75d81c7c53d5285c91', '2025-12-08 05:42:38', NULL, '2025-12-01 05:42:38'),
(50, 11, 'f6b75a1d0cfc0e63db0f4900e26f378e', '753609d224d2d4bb07d4754f6ba013a0c7132d7942d51a67f1ca4bce759e2f9a', '2025-12-08 05:44:26', NULL, '2025-12-01 05:44:26'),
(51, 8, 'bab835ca145256fcfd97721b631c8bd4', '8a58d6bbb9fb7bd0eae5386a30b1f347491117616a30d20ddaeb156bf13753af', '2025-12-08 05:46:06', NULL, '2025-12-01 05:46:05'),
(52, 8, 'd4ad0c1eb22995bd91537389263d5f98', 'b3de20227b8c49bcc27614b1b822938d16bf7416a4169bcf8a545d3cc02d5fca', '2025-12-08 06:07:11', NULL, '2025-12-01 06:07:10');

INSERT INTO refreshtokens (`id`, `userId`, `jti`, `tokenHash`, `expiresAt`, `revokedAt`, `createdAt`) VALUES
(53, 8, '9e30967e1a6c9db8264899facf83a288', '4b6f9c98f3691e19510ae535ff7dd2f4c5e2a07e9d305106ae83e401986d9673', '2025-12-08 06:29:11', NULL, '2025-12-01 06:29:10'),
(54, 8, '0e638e592a4619cf39540aee2a33964b', '49f55dfaf67f56697c941c42a1732e19bf0ea8dac1faecd6fed7308fdcb9d4cb', '2025-12-08 06:46:17', NULL, '2025-12-01 06:46:16'),
(55, 13, 'd4c3ef04ac1f2a2b16dfb02a9f515f90', 'f444dcad30a626375668a6f9082e61e0ca9ab4edb2d3fa55f7a8cd0a4b5886e3', '2025-12-08 06:47:36', NULL, '2025-12-01 06:47:36'),
(56, 8, '8a181d0ddbfbba9e97257e461d32fd93', '07a94ee1b77415546d5c69db847755cb9a72d89c0d30a0f169f70db88bf09e3c', '2025-12-08 06:48:13', NULL, '2025-12-01 06:48:13'),
(57, 13, '99b2dbfafb061299a7cc7100934c80d5', '8c79f6f44cc0e3ac50967a9b5d0c95cb336ccd134e16189b20428be149beb0b9', '2025-12-08 06:56:48', NULL, '2025-12-01 06:56:48'),
(58, 8, '2fd3fd40b276048727b9aa7168921d9d', 'c19b97f8e5e5cc8926f44fafd9a2e2aed6a5dbc1a56cb739ca29b9954c7e6832', '2025-12-08 06:57:16', NULL, '2025-12-01 06:57:15'),
(59, 13, 'b05e02cada0b7425cb07e12db68db896', '48a0417539c9751975552c314f63625d2fa7783e4af20adcb180950258993235', '2025-12-08 07:31:55', NULL, '2025-12-01 07:31:54'),
(60, 8, '297c89ad2a84883b189ddb5e9cb5cfe7', '8c4fe37751526e5b1faa3ac34d6c7f5cc6f8b594588be2da01461d5cf2ae0483', '2025-12-08 07:47:45', NULL, '2025-12-01 07:47:44'),
(61, 8, '43be7651fe1038bdeba1c9f6bd7f4e70', 'ef7ddf3481a0199b95805a147ce950caf587334b9d2e89a1eca3a00496d7c3bf', '2025-12-08 07:58:20', NULL, '2025-12-01 07:58:20'),
(62, 8, '6434338ee22e74ea2c625e77372bf599', '959427d1b9926137369b59a9723f949e583d211ff7863e46c26a20b6c04eb0e8', '2025-12-08 08:01:47', NULL, '2025-12-01 08:01:46'),
(63, 8, '87b71e03877f4c6bfcaede52b00ac760', '630e14d210eb2ca889e558e9c32130b9fd45184ece24bceed30c85bc881a71f1', '2025-12-08 08:28:17', NULL, '2025-12-01 08:28:16'),
(64, 8, '61094095e1a99ef90118b1d854e8c826', '2dd2b194bfed5565606ffd9afb0cb585d715f0c6174bc81bd30184348769e1e9', '2025-12-08 08:34:58', NULL, '2025-12-01 08:34:58'),
(65, 8, 'c0ae374dfc8318eedebaa5de768ef903', '1f7ca4e02c06d1472fe2e5c0711a6916bab7840aa479658cd278b17b1792f7b9', '2025-12-08 08:36:17', NULL, '2025-12-01 08:36:17'),
(66, 14, '6668ef13570e0d9988444fed92caa51a', '39a1c79b5319b9fff31fc5418849c6583e6e91e5e13b034cf73862d3af03d9d9', '2025-12-11 04:09:50', NULL, '2025-12-04 04:09:50'),
(67, 15, 'e7fc1630c80d02cfe84b1dc749c3cbb7', '67a8b51f5c7d910ab71d73cf36178c98152e8037ed8c525577b99ccd89f83318', '2025-12-11 04:15:13', NULL, '2025-12-04 04:15:13'),
(68, 13, '984de3c39d00955f985ed14d945372da', 'cc0e9ae24f471c6687391be63a2b2b8e38b4976b12cf55737035ce3bdf61bebf', '2025-12-11 04:20:45', NULL, '2025-12-04 04:20:45'),
(69, 16, '8d1113889ad0aca79ba8a11fae638362', '5dc6e62fb662d1831e5e6762f5144e1d3f42faa8da21d262c00f42dbcb11f410', '2025-12-11 04:26:22', NULL, '2025-12-04 04:26:21'),
(70, 8, 'ab6ea809e65f9c219a85c8fb6ed666fb', '6a5127bbaf9134a0b442a016baf2c6e9cc1d75e4c9da08df1b8dbfab32afbbc3', '2025-12-11 04:40:51', NULL, '2025-12-04 04:40:51'),
(71, 8, '56cae8f5970368c0e10d0b6f60ad6033', '28ecacce197685753dca55fd5662e7123500d02437b949a288393305b2617b58', '2025-12-11 05:03:58', NULL, '2025-12-04 05:03:58'),
(72, 8, '37029898fcfa22a0f17675082e2a8b4d', '1cd527ecede51b259232aeee4c4da0dd56d54305733c56310554e030e073f1f1', '2025-12-11 05:18:18', NULL, '2025-12-04 05:18:17'),
(73, 17, '03822294d233f99b7e318df390378144', 'e1c1337560ea8d3051714dd51887c489da796779091e2f7cd3b535eab617a735', '2025-12-11 05:19:54', NULL, '2025-12-04 05:19:53'),
(74, 8, 'c74f7ddf1033c964a77ede742f9cc954', '20f4c6cedb902746fd6972e9e56075ce6909149c0a348587cf4e9797b9934cb5', '2025-12-11 05:20:17', NULL, '2025-12-04 05:20:16'),
(75, 8, '83c14eb4c1a4fcfce99f01c0fd27d7a7', 'd6c431ed273b95cd2aed2eaa75cd4ecd71858f43f6b71bebac07d6242b5364aa', '2025-12-11 05:21:54', NULL, '2025-12-04 05:21:53'),
(76, 8, '7549a8d43146f5200dfd75ab7108395d', '89c14fd28e6ba2e7a8461a3709bbaf3fb0ccc7ee83ce598c78ef3fc5d5958b9a', '2025-12-11 05:29:06', NULL, '2025-12-04 05:29:05'),
(77, 17, '8af74d50700f6f127a2f9d60a94b569b', '39c10ac241cb2875b9b5590cd110b039507b29b1418fa7fbedfbab67295b357b', '2025-12-11 05:54:38', NULL, '2025-12-04 05:54:37'),
(78, 17, 'e1262cfea9ed53aa05c76aa2f6b026b0', 'a758d38a0440c5f4b1c915fd92e93f320bc44f6e8fcab89b35d3ce9512851d0f', '2025-12-11 05:57:38', NULL, '2025-12-04 05:57:38'),
(79, 10, '88416d90b6beb80ac517254aede62e55', '67c5918165488dad4ea8a8d30b8b78d6dc15e04ac65133f4ba0b00fb26c610ee', '2025-12-11 05:59:05', NULL, '2025-12-04 05:59:04'),
(80, 14, 'b338196c9bc5399bfb4ff2bcff517c4e', '2072ca82da9f7d690d6124d191e8d1fb813eff7f846b688086b62f2e137b9992', '2025-12-11 05:59:51', NULL, '2025-12-04 05:59:50'),
(81, 13, '6b43a7f40d38c391e235bef69333ac8d', 'f2e6947307cdc7aa49353013bdafec1ba5c2180b8f842b9cb2020cee8514d93a', '2025-12-11 06:01:01', NULL, '2025-12-04 06:01:00');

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
  `registro_estado` enum('activo','inactivo') NOT NULL DEFAULT 'activo' COMMENT 'Estado lógico del registro para soft delete',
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
) ENGINE=InnoDB AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Registros de entrada y salida de vehículos';

-- Insertar datos en registros
INSERT INTO registros (`id`, `vehiculoId`, `espacioId`, `clienteEntradaId`, `operarioEntradaId`, `horaEntrada`, `horaSalida`, `operarioSalidaId`, `montoTotal`, `estado`, `registro_estado`) VALUES
(1, 1, 1, 1, 15, '2025-10-20 18:00:00', '2025-10-20 20:30:00', 15, '17.70', 'Finalizado', 'activo'),
(2, 5, 10, 5, 14, '2025-10-21 17:00:00', '2025-10-21 22:00:00', 15, '41.30', 'Finalizado', 'activo'),
(3, 3, 6, 3, 16, '2025-10-22 01:00:00', '2025-10-22 03:00:00', 16, '11.80', 'Finalizado', 'activo'),
(4, 2, 4, 2, 14, '2025-10-22 19:00:00', '2025-10-25 19:00:00', 15, '424.80', 'Finalizado', 'inactivo'),
(5, 4, 8, 4, 13, '2025-10-22 21:00:00', '2025-10-23 01:00:00', 16, '23.60', 'Finalizado', 'activo'),
(6, 6, 12, 6, 15, '2025-10-23 00:30:00', '2025-10-25 00:30:00', 15, '396.48', 'Finalizado', 'activo'),
(7, 7, 11, 7, 11, '2025-10-26 23:30:00', '2025-10-28 11:00:00', 16, '297.36', 'Finalizado', 'inactivo'),
(8, 10, 20, 10, 10, '2025-11-14 02:00:00', '2025-11-15 02:00:00', 10, '198.24', 'Finalizado', 'inactivo'),
(9, 8, 1, 8, 10, '2025-11-20 01:00:00', '2025-11-21 01:00:00', 10, '198.24', 'Finalizado', 'activo'),
(10, 9, 3, 9, 10, '2025-11-20 01:00:00', '2025-11-21 01:00:00', 10, '198.24', 'Finalizado', 'activo'),
(11, 11, 1, 11, 12, '2025-11-21 00:52:05', '2025-11-21 01:33:07', 11, '8.26', 'Finalizado', 'activo'),
(12, 12, 2, 12, 12, '2025-11-21 00:53:12', '2025-11-21 01:33:14', 11, '5.90', 'Finalizado', 'activo'),
(13, 13, 3, 13, 12, '2025-11-21 00:55:17', '2025-11-21 02:18:56', 11, '11.80', 'Finalizado', 'activo'),
(14, 14, 20, 14, 10, '2025-11-21 01:47:57', '2025-11-22 06:04:11', 10, '239.54', 'Finalizado', 'activo'),
(15, 15, 8, 15, 10, '2025-11-21 01:49:31', '2025-11-22 06:04:16', 10, '171.10', 'Finalizado', 'activo'),
(16, 16, 1, 16, 10, '2025-11-21 02:51:56', '2025-11-21 02:52:54', 10, '8.26', 'Finalizado', 'activo'),
(17, 17, 1, 17, 10, '2025-11-24 04:40:10', '2025-11-24 06:59:11', 11, '24.78', 'Finalizado', 'activo'),
(18, 18, 2, 18, 11, '2025-11-24 04:52:16', '2025-11-24 06:59:14', 11, '17.70', 'Finalizado', 'inactivo'),
(19, 19, 3, 19, 11, '2025-11-24 04:53:15', '2025-11-24 06:59:18', 11, '17.70', 'Finalizado', 'activo'),
(20, 20, 3, 20, 11, '2025-11-24 04:53:15', '2025-11-24 06:59:18', 11, '24.78', 'Finalizado', 'activo'),
(21, 21, 10, 21, 16, '2025-12-01 04:05:03', '2025-12-01 04:33:48', 10, '2.83', 'Finalizado', 'activo'),
(22, 22, 11, 22, 16, '2025-12-01 04:05:47', '2025-12-01 04:41:32', 10, '3.52', 'Finalizado', 'inactivo'),
(23, 23, 12, 23, 10, '2025-12-01 04:54:22', '2025-12-01 05:44:41', 11, '6.93', 'Finalizado', 'inactivo'),
(24, 24, 7, 24, 13, '2025-12-01 07:01:31', '2025-12-01 07:16:45', 13, '2.10', 'Finalizado', 'activo'),
(25, 25, 1, 25, 13, '2025-12-01 07:39:08', NULL, NULL, NULL, 'Estacionado', 'activo'),
(26, 26, 2, 26, 14, '2025-12-04 04:11:57', '2025-12-04 05:55:34', 17, '14.27', 'Finalizado', 'activo'),
(27, 27, 3, 27, 14, '2025-12-04 04:13:29', '2025-12-04 05:58:28', 17, '10.33', 'Finalizado', 'activo'),
(28, 28, 4, 28, 14, '2025-12-04 04:14:43', '2025-12-04 05:59:12', 10, '14.38', 'Finalizado', 'activo'),
(29, 29, 5, 29, 15, '2025-12-04 04:17:05', '2025-12-04 05:59:16', 10, '14.07', 'Finalizado', 'activo'),
(30, 30, 6, 30, 15, '2025-12-04 04:19:11', '2025-12-04 06:00:30', 14, '13.95', 'Finalizado', 'activo'),
(31, 31, 7, 31, 15, '2025-12-04 04:20:30', '2025-12-04 06:00:36', 14, '13.78', 'Finalizado', 'activo'),
(32, 32, 8, 32, 13, '2025-12-04 04:22:23', NULL, NULL, NULL, 'Estacionado', 'activo'),
(33, 33, 9, 33, 13, '2025-12-04 04:23:54', '2025-12-04 06:01:16', 13, '9.57', 'Finalizado', 'activo'),
(34, 34, 10, 34, 13, '2025-12-04 04:25:57', '2025-12-04 06:01:11', 13, '9.37', 'Finalizado', 'activo'),
(35, 35, 11, 35, 16, '2025-12-04 04:27:17', NULL, NULL, NULL, 'Estacionado', 'activo'),
(36, 36, 12, 36, 16, '2025-12-04 04:27:52', NULL, NULL, NULL, 'Estacionado', 'activo'),
(37, 37, 13, 37, 16, '2025-12-04 04:28:20', NULL, NULL, NULL, 'Estacionado', 'activo');

-- ============================================================
-- Tabla: reportes
-- ============================================================

DROP TABLE IF EXISTS reportes;
CREATE TABLE `reportes` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID único del reporte',
  `tipoReporte` varchar(50) NOT NULL COMMENT 'Tipo de reporte (Ingresos, Ocupación, etc.)',
  `fechaGeneracion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Cuándo se creó el reporte',
  `periodoInicio` date DEFAULT NULL COMMENT 'Fecha inicio del filtro',
  `periodoFin` date DEFAULT NULL COMMENT 'Fecha fin del filtro',
  `datos` json DEFAULT NULL COMMENT 'EL JSON CALCULADO AUTOMÁTICAMENTE',
  `usuarioGeneradorId` int DEFAULT NULL COMMENT 'Quien lo generó',
  PRIMARY KEY (`id`),
  KEY `usuarioGeneradorId` (`usuarioGeneradorId`),
  CONSTRAINT `reportes_ibfk_1` FOREIGN KEY (`usuarioGeneradorId`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Insertar datos en reportes
INSERT INTO reportes (`id`, `tipoReporte`, `fechaGeneracion`, `periodoInicio`, `periodoFin`, `datos`, `usuarioGeneradorId`) VALUES
(1, 'Reporte de Ingresos Generales', '2025-12-01 02:31:23', '2025-10-20 05:00:00', '2025-11-30 05:00:00', [object Object], 8),
(2, 'Reporte por Fechas', '2025-12-01 02:31:26', '2025-11-23 05:00:00', '2025-11-30 05:00:00', [object Object], 8),
(3, 'Indicadores Estadísticos', '2025-12-01 02:31:29', '2025-11-01 05:00:00', '2025-11-30 05:00:00', [object Object], 8),
(4, 'Máximos y Mínimos', '2025-12-01 02:31:33', '2025-01-01 05:00:00', '2025-11-30 05:00:00', [object Object], 8),
(5, 'Registros Eliminados', '2025-12-01 02:31:36', '2025-10-31 05:00:00', '2025-11-30 05:00:00', [object Object], 8),
(6, 'Utilidad y Disponibilidad', '2025-12-01 02:31:43', '2025-11-30 05:00:00', '2025-11-30 05:00:00', [object Object], 8);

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
  `fechaInicio` datetime NOT NULL COMMENT 'Fecha de inicio de vigencia',
  PRIMARY KEY (`id`),
  KEY `tipoVehiculoId` (`tipoVehiculoId`),
  CONSTRAINT `tarifas_ibfk_1` FOREIGN KEY (`tipoVehiculoId`) REFERENCES `tiposvehiculo` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Tarifas de estacionamiento por tipo de vehículo';

-- Insertar datos en tarifas
INSERT INTO tarifas (`id`, `tipoVehiculoId`, `tarifaPorHora`, `descripcion`, `fechaInicio`) VALUES
(1, 1, '5.00', 'Tarifa estándar para automóviles', '2025-10-01 05:00:00'),
(2, 2, '7.00', 'Tarifa estándar para camionetas', '2025-10-01 05:00:00');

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
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Usuarios/operarios del sistema con soft delete';

-- Insertar datos en usuarios
INSERT INTO usuarios (`id`, `username`, `password`, `nombreCompleto`, `rolId`, `activo`, `fechaCreacion`) VALUES
(8, 'root', 'Root@123', 'Administrador', 1, 1, '2025-10-27 21:39:42'),
(10, 'adamcito12', 'Ad@mcito123', 'Adam De la Cruz Rodriguez', 2, 1, '2025-11-13 23:53:02'),
(11, 'anamaria', 'Mari@123', 'Ana María Collantes Loza', 2, 0, '2025-11-21 00:24:47'),
(12, 'julianzora', 'Juli@n123', 'Julian Casa Blanca Zora', 2, 0, '2025-11-21 00:36:21'),
(13, 'xiomara', 'Xiomar@123', 'Kioto Cuak Miau', 2, 1, '2025-11-29 05:11:21'),
(14, 'rodrigo', 'Rodrigo@123', 'Rodri Anton Ferrua', 2, 1, '2025-11-29 05:11:51'),
(15, 'jeremy', 'Jeremy@123', 'Jeremy Luces Tortilla', 2, 1, '2025-11-29 05:12:21'),
(16, 'francis', 'Fr@ncis123', 'Franchezco Romucho Flores', 2, 1, '2025-11-29 05:13:21'),
(17, 'ruth', 'Rut@1234', 'Ruth Figueroa', 2, 1, '2025-12-01 07:37:05');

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
) ENGINE=InnoDB AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Vehículos registrados en el estacionamiento';

-- Insertar datos en vehiculos
INSERT INTO vehiculos (`id`, `placa`, `tipoVehiculoId`, `clienteId`) VALUES
(1, 'ABC123', 1, 1),
(2, 'XYZ789', 1, 2),
(3, 'ABC456', 1, 3),
(4, 'XUI101', 1, 4),
(5, 'CAM977', 2, 5),
(6, 'CAM822', 2, 6),
(7, 'NET354', 2, 7),
(8, 'ZXC456', 2, 8),
(9, 'CVB525', 2, 9),
(10, 'NET344', 2, 10),
(11, 'KOL485', 2, 11),
(12, 'GHY987', 1, 12),
(13, 'ERT454', 1, 13),
(14, 'NMF345', 2, 14),
(15, 'NMM485', 1, 15),
(16, 'MIA232', 2, 16),
(17, 'GBN478', 2, 17),
(18, 'NMH145', 1, 18),
(19, 'KKL458', 1, 19),
(20, 'CVB434', 2, 20),
(21, 'PLL787', 1, 21),
(22, 'TTR434', 1, 22),
(23, 'RRT778', 2, 23),
(24, 'HHM666', 2, 24),
(25, 'VVV333', 2, 25),
(26, 'PPP444', 2, 26),
(27, 'GGG999', 1, 27),
(28, 'CTM323', 2, 28),
(29, 'JCM789', 2, 29),
(30, 'JSL222', 2, 30),
(31, 'MLP347', 2, 31),
(32, 'WXY677', 1, 32),
(33, 'FGR841', 1, 33),
(34, 'HRX753', 1, 34),
(35, 'LPZ783', 2, 35),
(36, 'XXX111', 2, 36),
(37, 'GAP555', 2, 37);

-- ============================================================
-- FIN DEL BACKUP
-- ============================================================
