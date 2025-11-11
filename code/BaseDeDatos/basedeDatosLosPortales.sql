-- =========================================================================
-- SISTEMA DE GESTIÓN DE ESTACIONAMIENTO - BASE DE DATOS MEJORADA
-- =========================================================================
-- Autor: Sistema Parking v2.0
-- Fecha: 2025-10-27
-- Cambios principales:
-- 1. ✅ Añadida columna 'activo' en Usuarios para soft delete
-- 2. ✅ Añadida columna 'vehiculoActualId' en Espacios para tracking
-- 3. ✅ Mejorados nombres de tablas y campos para mayor claridad
-- 4. ✅ Datos de prueba actualizados y mejorados
-- =========================================================================
	
-- Eliminar la base de datos si existe (¡CUIDADO: borra todo!)
DROP DATABASE IF EXISTS ParkingDB;

-- Crear la base de datos
CREATE DATABASE ParkingDB;

-- Usar la base de datos
USE ParkingDB;

-- =========================================================================
-- SECCIÓN 1: CREACIÓN DE TABLAS (ORDEN: PADRES → HIJOS)
-- =========================================================================

-- -------------------------------------------------------------------------
-- Tabla 1: Roles
-- Descripción: Define los roles de usuario en el sistema (Administrador, Operario)
-- -------------------------------------------------------------------------
CREATE TABLE Roles (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID único del rol',
    nombreRol VARCHAR(50) NOT NULL UNIQUE COMMENT 'Nombre del rol (ej: Administrador)',
    descripcion VARCHAR(100) NOT NULL COMMENT 'Descripción del rol'
) COMMENT='Roles de usuarios del sistema';


-- -------------------------------------------------------------------------
-- Tabla 2: TiposVehiculo
-- Descripción: Tipos de vehículos permitidos en el estacionamiento
-- -------------------------------------------------------------------------
CREATE TABLE TiposVehiculo (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID único del tipo de vehículo',
    nombreTipo VARCHAR(50) NOT NULL UNIQUE COMMENT 'Nombre del tipo (ej: Automóvil)',
    descripcion TEXT COMMENT 'Descripción detallada del tipo'
) COMMENT='Tipos de vehículos (Automóvil, Camioneta, etc.)';


-- -------------------------------------------------------------------------
-- Tabla 3: Clientes
-- Descripción: Información de los clientes del estacionamiento
-- -------------------------------------------------------------------------
CREATE TABLE Clientes (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID único del cliente',
    dni CHAR(8) UNIQUE NOT NULL COMMENT 'DNI del cliente (8 dígitos)',
    nombre VARCHAR(50) NOT NULL COMMENT 'Nombre del cliente',
    primerApellido VARCHAR(50) NOT NULL COMMENT 'Primer apellido',
    segundoApellido VARCHAR(50) NOT NULL COMMENT 'Segundo apellido',
    telefono VARCHAR(15) UNIQUE COMMENT 'Teléfono de contacto',
    CHECK (dni REGEXP '^[0-9]{8}$') -- Validación: solo 8 dígitos numéricos
) COMMENT='Información de clientes del estacionamiento';


-- -------------------------------------------------------------------------
-- Tabla 4: Espacios (MEJORADA ✅)
-- Descripción: Espacios de estacionamiento disponibles
-- MEJORA: Se agregó 'vehiculoActualId' para rastrear qué vehículo ocupa el espacio
-- -------------------------------------------------------------------------
CREATE TABLE Espacios (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID único del espacio',
    codigoEspacio VARCHAR(10) NOT NULL UNIQUE COMMENT 'Código identificador (ej: E01)',
    tipoVehiculoId INT NULL COMMENT 'Tipo de vehículo asignado al espacio',
    vehiculoActualId INT NULL COMMENT '✅ NUEVO: ID del vehículo que ocupa actualmente el espacio',
    estado ENUM('disponible', 'ocupado', 'mantenimiento') NOT NULL DEFAULT 'disponible' COMMENT 'Estado del espacio',
    FOREIGN KEY (tipoVehiculoId) REFERENCES TiposVehiculo(id)
    -- Nota: vehiculoActualId se vinculará después de crear la tabla Vehiculos
) COMMENT='Espacios de estacionamiento con tracking de ocupación';


-- -------------------------------------------------------------------------
-- Tabla 5: Usuarios (MEJORADA ✅)
-- Descripción: Empleados/operarios del sistema
-- MEJORA: Se agregó 'activo' para soft delete (desactivar sin eliminar)
-- -------------------------------------------------------------------------
CREATE TABLE Usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID único del usuario',
    username VARCHAR(50) NOT NULL UNIQUE COMMENT 'Nombre de usuario para login',
    password VARCHAR(255) NOT NULL COMMENT 'Contraseña del usuario',
    nombreCompleto VARCHAR(100) COMMENT 'Nombre completo del usuario',
    rolId INT NOT NULL COMMENT 'Rol del usuario (FK a Roles)',
    activo TINYINT(1) NOT NULL DEFAULT 1 COMMENT '✅ NUEVO: 1=activo, 0=inactivo (soft delete)',
    fechaCreacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creación del usuario',
    FOREIGN KEY (rolId) REFERENCES Roles(id)
) COMMENT='Usuarios/operarios del sistema con soft delete';


-- -------------------------------------------------------------------------
-- Tabla 6: Tarifas
-- Descripción: Tarifas por tipo de vehículo
-- -------------------------------------------------------------------------
CREATE TABLE Tarifas (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID único de la tarifa',
    tipoVehiculoId INT NOT NULL COMMENT 'Tipo de vehículo al que aplica',
    tarifaPorHora DECIMAL(10,2) NOT NULL COMMENT 'Precio por hora en soles',
    descripcion VARCHAR(100) COMMENT 'Descripción de la tarifa',
    fechaInicio DATE NOT NULL COMMENT 'Fecha de inicio de vigencia',
    FOREIGN KEY (tipoVehiculoId) REFERENCES TiposVehiculo(id)
) COMMENT='Tarifas de estacionamiento por tipo de vehículo';


-- -------------------------------------------------------------------------
-- Tabla 7: Vehiculos
-- Descripción: Vehículos registrados en el sistema
-- -------------------------------------------------------------------------
CREATE TABLE Vehiculos (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID único del vehículo',
    placa VARCHAR(6) NOT NULL UNIQUE COMMENT 'Placa del vehículo (formato ABC123)',
    tipoVehiculoId INT NOT NULL COMMENT 'Tipo de vehículo (FK)',
    clienteId INT COMMENT 'Cliente propietario del vehículo',
    CHECK (placa REGEXP '^[A-Z]{3}[0-9]{3}$'), -- Validación: 3 letras + 3 números
    FOREIGN KEY (tipoVehiculoId) REFERENCES TiposVehiculo(id),
    FOREIGN KEY (clienteId) REFERENCES Clientes(id)
) COMMENT='Vehículos registrados en el estacionamiento';


-- -------------------------------------------------------------------------
-- ACTUALIZACIÓN: Agregar Foreign Key de Espacios a Vehiculos
-- -------------------------------------------------------------------------
ALTER TABLE Espacios 
ADD CONSTRAINT fk_espacio_vehiculo 
FOREIGN KEY (vehiculoActualId) REFERENCES Vehiculos(id) 
ON DELETE SET NULL;


-- -------------------------------------------------------------------------
-- Tabla 8: Registros (MEJORADA ✅)
-- Descripción: Registros de entrada/salida de vehículos
-- MEJORA: Nombres más descriptivos y mejor documentación
-- -------------------------------------------------------------------------
CREATE TABLE Registros (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID único del registro',
    vehiculoId INT NOT NULL COMMENT 'Vehículo que ingresa/sale',
    espacioId INT NOT NULL COMMENT 'Espacio asignado',
    clienteEntradaId INT COMMENT 'Cliente asociado al registro',
    operarioEntradaId INT NOT NULL COMMENT 'Operario que registra la entrada',
    horaEntrada DATETIME NOT NULL COMMENT 'Fecha y hora de entrada',
    horaSalida DATETIME COMMENT 'Fecha y hora de salida (NULL si está estacionado)',
    operarioSalidaId INT COMMENT 'Operario que registra la salida',
    montoTotal DECIMAL(10,2) COMMENT 'Monto total cobrado',
    estado ENUM('Estacionado', 'Finalizado', 'Pagado') NOT NULL DEFAULT 'Estacionado' COMMENT 'Estado del registro',
    FOREIGN KEY (vehiculoId) REFERENCES Vehiculos(id),
    FOREIGN KEY (espacioId) REFERENCES Espacios(id),
    FOREIGN KEY (clienteEntradaId) REFERENCES Clientes(id),
    FOREIGN KEY (operarioEntradaId) REFERENCES Usuarios(id),
    FOREIGN KEY (operarioSalidaId) REFERENCES Usuarios(id)
) COMMENT='Registros de entrada y salida de vehículos';


-- -------------------------------------------------------------------------
-- Tabla 9: Reportes
-- Descripción: Reportes generados por el sistema
-- -------------------------------------------------------------------------
CREATE TABLE Reportes (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID único del reporte',
    tipoReporte VARCHAR(50) NOT NULL COMMENT 'Tipo de reporte generado',
    fechaGeneracion DATETIME NOT NULL COMMENT 'Fecha y hora de generación',
    periodoInicio DATE COMMENT 'Inicio del período analizado',
    periodoFin DATE COMMENT 'Fin del período analizado',
    datos TEXT COMMENT 'Datos del reporte en formato JSON',
    usuarioGeneradorId INT COMMENT 'Usuario que generó el reporte',
    FOREIGN KEY (usuarioGeneradorId) REFERENCES Usuarios(id)
) COMMENT='Reportes del sistema';


-- =========================================================================
-- SECCIÓN 2: INSERCIÓN DE DATOS (ORDEN: PADRES → HIJOS)
-- =========================================================================

-- -------------------------------------------------------------------------
-- 1. Insertar Roles
-- -------------------------------------------------------------------------
INSERT INTO Roles (nombreRol, descripcion) VALUES
('Administrador', 'Administrador del sistema con acceso completo'),
('Operario', 'Empleado operario con permisos de registro');


-- -------------------------------------------------------------------------
-- 2. Insertar Tipos de Vehículo
-- -------------------------------------------------------------------------
INSERT INTO TiposVehiculo (nombreTipo, descripcion) VALUES
('Automóvil', 'Vehículo liviano de 4 ruedas estándar'),
('Camioneta', 'Vehículo utilitario de mayor tamaño (SUV/pickup)');


-- -------------------------------------------------------------------------
-- 3. Insertar Clientes
-- -------------------------------------------------------------------------
INSERT INTO Clientes (nombre, dni, primerApellido, segundoApellido, telefono) VALUES
('Carlos', '67593819', 'Suarez', 'Algodon', '957742236'),
('Ana', '49563218', 'Alcantara', 'Noquieronada', '985962478'),
('Roberto', '79625896', 'Peña', 'Frio', '986673480'),
('Sonia', '67293819', 'Susurro', 'Santos', '974256765'),
('Ruth', '49763218', 'Alca', 'Alvergue', '985835783'),
('Alberto', '74625896', 'Pedral', 'Deduardo', '945623427'),
('Sodimac', '66593819', 'Sun', 'Sheylon', '956874236');


-- -------------------------------------------------------------------------
-- 4. Insertar Espacios (sin vehículos asignados inicialmente)
-- -------------------------------------------------------------------------
INSERT INTO Espacios (codigoEspacio, tipoVehiculoId, vehiculoActualId, estado) VALUES
('E01', NULL, NULL, 'disponible'),
('E02', NULL, NULL, 'disponible'),
('E03', NULL, NULL, 'disponible'),
('E04', NULL, NULL, 'disponible'),
('E05', NULL, NULL, 'disponible'),
('E06', NULL, NULL, 'disponible'),
('E07', NULL, NULL, 'disponible'),
('E08', NULL, NULL, 'disponible'),
('E09', NULL, NULL, 'disponible'),
('E10', NULL, NULL, 'disponible'),
('E11', NULL, NULL, 'disponible'),
('E12', NULL, NULL, 'disponible'),
('E13', NULL, NULL, 'disponible'),
('E14', NULL, NULL, 'disponible'),
('E15', NULL, NULL, 'disponible'),
('E16', NULL, NULL, 'disponible'),
('E17', NULL, NULL, 'disponible'),
('E18', NULL, NULL, 'disponible'),
('E19', NULL, NULL, 'disponible'),
('E20', NULL, NULL, 'disponible');


-- -------------------------------------------------------------------------
-- 5. Insertar Usuarios (con columna 'activo' = 1 por defecto)
-- -------------------------------------------------------------------------
INSERT INTO Usuarios (username, password, nombreCompleto, rolId, activo) VALUES
('tomas12', 'Hola123@', 'Faceles Void', 2, 1),       -- Operario activo
('holamundo123', 'Brisa@90', 'Brisa Santiago', 2, 1), -- Operario activo
('neruda', 'Starlink@12', 'Pablo Neruda', 2, 1),      -- Operario activo
('grande.olp', 'Manuel123@', 'Manuel Turiso', 2, 1),  -- Operario activo
('draco34', 'Cree@2034', 'Draco Nia', 2, 1),          -- Operario activo
('maria90', 'Mari@123', 'Parado B', 2, 1),            -- Operario activo
('simpson', 'Simpsom@123', 'Juan Perez', 2, 1),       -- Operario activo
('root', 'Root@123', 'Administrador', 1, 1);          -- Administrador activo


-- -------------------------------------------------------------------------
-- 6. Insertar Tarifas
-- -------------------------------------------------------------------------
INSERT INTO Tarifas (tipoVehiculoId, tarifaPorHora, descripcion, fechaInicio) VALUES
(1, 5.00, 'Tarifa estándar para automóviles', '2025-11-01'),
(2, 7.00, 'Tarifa estándar para camionetas', '2025-11-01');


-- -------------------------------------------------------------------------
-- 7. Insertar Vehículos
-- -------------------------------------------------------------------------
INSERT INTO Vehiculos (placa, tipoVehiculoId, clienteId) VALUES
('ABC123', 1, 1), -- Automóvil de Carlos
('XYZ789', 1, 2), -- Automóvil de Ana
('ABC456', 1, 3), -- Automóvil de Roberto
('XUI101', 1, 4), -- Automóvil de Sonia
('CAM977', 2, 5), -- Camioneta de Ruth
('CAM822', 2, 6), -- Camioneta de Alberto
('NET344', 2, 7); -- Camioneta de Sodimac


-- -------------------------------------------------------------------------
-- 8. Insertar Registros y ACTUALIZAR Espacios ocupados
-- -------------------------------------------------------------------------

-- Registro 1: Vehículo ABC123 (Finalizado)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado) 
VALUES (1, 1, 1, 1, '2025-10-20 08:00:00', '2025-10-20 10:30:00', 2, 12.50, 'Finalizado');

-- Registro 2: Vehículo XYZ789 (Estacionado actualmente) - ACTUALIZAR ESPACIO
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado) 
VALUES (2, 4, 2, 2, '2025-10-22 09:15:00', NULL, NULL, NULL, 'Estacionado');
-- ✅ Marcar el espacio E04 como ocupado por el vehículo XYZ789
UPDATE Espacios SET vehiculoActualId = 2, tipoVehiculoId = 1, estado = 'ocupado' WHERE id = 4;

-- Registro 3: Vehículo ABC456 (Pagado)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado) 
VALUES (3, 6, 3, 4, '2025-10-21 15:00:00', '2025-10-21 17:00:00', 1, 10.00, 'Pagado');

-- Registro 4: Vehículo XUI101 (Estacionado actualmente) - ACTUALIZAR ESPACIO
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado) 
VALUES (4, 8, 4, 5, '2025-10-22 11:00:00', NULL, NULL, NULL, 'Estacionado');
-- ✅ Marcar el espacio E08 como ocupado por el vehículo XUI101
UPDATE Espacios SET vehiculoActualId = 4, tipoVehiculoId = 1, estado = 'ocupado' WHERE id = 8;

-- Registro 5: Vehículo CAM977 (Finalizado)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado) 
VALUES (5, 10, 5, 3, '2025-10-21 07:00:00', '2025-10-21 12:00:00', 6, 35.00, 'Finalizado');

-- Registro 6: Vehículo CAM822 (Estacionado actualmente) - ACTUALIZAR ESPACIO
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado) 
VALUES (6, 12, 6, 7, '2025-10-22 14:30:00', NULL, NULL, NULL, 'Estacionado');
-- ✅ Marcar el espacio E12 como ocupado por el vehículo CAM822
UPDATE Espacios SET vehiculoActualId = 6, tipoVehiculoId = 2, estado = 'ocupado' WHERE id = 12;


-- -------------------------------------------------------------------------
-- 9. Insertar Reportes
-- -------------------------------------------------------------------------
INSERT INTO Reportes (tipoReporte, fechaGeneracion, periodoInicio, periodoFin, datos, usuarioGeneradorId) VALUES
('Ingresos Diarios', '2025-10-22 23:59:00', '2025-10-22', '2025-10-22', '{"totalIngresos":18.75}', 8),
('Ocupación de Espacios', '2025-10-22 18:00:00', '2025-10-22', '2025-10-22', '{"ocupados":3,"disponibles":17}', 8),
('Vehículos Registrados', '2025-10-21 20:00:00', '2025-10-01', '2025-10-21', '{"totalVehiculos":7}', 8);


-- =========================================================================
-- SECCIÓN 3: CONSULTAS DE VERIFICACIÓN
-- =========================================================================

-- Mostrar todas las tablas con sus datos
SELECT '========== ROLES ==========' AS INFO;
SELECT * FROM Roles;

SELECT '========== TIPOS DE VEHÍCULO ==========' AS INFO;
SELECT * FROM TiposVehiculo;

SELECT '========== CLIENTES ==========' AS INFO;
SELECT * FROM Clientes;

SELECT '========== ESPACIOS (con vehículos ocupando) ==========' AS INFO;
SELECT 
    id,
    codigoEspacio,
    tipoVehiculoId,
    vehiculoActualId AS 'Vehículo Actual',
    estado
FROM Espacios;

SELECT '========== USUARIOS (con columna activo) ==========' AS INFO;
SELECT 
    id,
    username,
    nombreCompleto,
    rolId,
    activo AS 'Activo (1=Sí, 0=No)',
    fechaCreacion
FROM Usuarios;

SELECT '========== TARIFAS ==========' AS INFO;
SELECT * FROM Tarifas;

SELECT '========== VEHÍCULOS (placa formateada) ==========' AS INFO;
SELECT 
    id,
    CONCAT(SUBSTRING(placa, 1, 3), '-', SUBSTRING(placa, 4, 3)) AS placa_formateada,
    tipoVehiculoId,
    clienteId
FROM Vehiculos;

SELECT '========== REGISTROS ==========' AS INFO;
SELECT * FROM Registros;

SELECT '========== REPORTES ==========' AS INFO;
SELECT * FROM Reportes;


-- =========================================================================
-- SECCIÓN 4: CONSULTAS ÚTILES PARA EL SISTEMA
-- =========================================================================

-- Ver espacios ocupados con información del vehículo
SELECT '========== ESPACIOS OCUPADOS CON DETALLE ==========' AS INFO;
SELECT 
    e.codigoEspacio AS 'Espacio',
    e.estado AS 'Estado',
    CONCAT(SUBSTRING(v.placa, 1, 3), '-', SUBSTRING(v.placa, 4, 3)) AS 'Placa',
    tv.nombreTipo AS 'Tipo Vehículo',
    CONCAT(c.nombre, ' ', c.primerApellido) AS 'Cliente'
FROM Espacios e
LEFT JOIN Vehiculos v ON e.vehiculoActualId = v.id
LEFT JOIN TiposVehiculo tv ON e.tipoVehiculoId = tv.id
LEFT JOIN Clientes c ON v.clienteId = c.id
WHERE e.estado = 'ocupado';

-- Ver usuarios activos (no eliminados)
SELECT '========== USUARIOS ACTIVOS ==========' AS INFO;
SELECT 
    id,
    username,
    nombreCompleto,
    CASE rolId WHEN 1 THEN 'Administrador' WHEN 2 THEN 'Operario' END AS rol
FROM Usuarios
WHERE activo = 1;


-- =========================================================================
-- FIN DEL SCRIPT
-- =========================================================================
























/*
-- Select de vehiculo
SELECT 
    id,
    CONCAT(SUBSTRING(placa, 1, 3), '-', SUBSTRING(placa, 4, 3)) AS placa_formateada,
    tipoVehiculoId,
    clienteId
FROM Vehiculos;

-- |||||||||||||||||||||||||||--
SELECT '✅ Estructura de base de datos creada exitosamente' as Mensaje;
SELECT '📋 Catálogos básicos insertados' as Mensaje;
SELECT '🚀 Listo para insertar datos desde tu aplicación HTML/Java' as Mensaje;
-- =============================================
-- VISTAS ÚTILES PARA CONSULTAS FRECUENTES
-- =============================================
-- Vista para mostrar Vehiculos con "-" entre Letras y numeros
CREATE VIEW VistaVehiculos AS
SELECT 
    id,
    CONCAT(SUBSTRING(placa, 1, 3), '-', SUBSTRING(placa, 4, 3)) AS placa,
    tipoVehiculoId,
    clienteId
FROM Vehiculos;
-- Luego se llama al metodo
SELECT * FROM VistaVehiculos;

-- Vista: Espacios disponibles por tipo de vehículo
CREATE VIEW vw_espacios_disponibles AS
SELECT 
    e.id,
    e.codigoEspacio,
    tv.nombreTipo as tipoVehiculo,
    e.estado
FROM Espacios e
INNER JOIN TiposVehiculo tv ON e.tipoVehiculoId = tv.id
WHERE e.estado = 'Disponible'
ORDER BY tv.nombreTipo, e.codigoEspacio;

-- Vista: Vehículos actualmente estacionados
CREATE VIEW vw_vehiculos_estacionados AS
SELECT 
    r.id as registroId,
    v.placa,
    tv.nombreTipo as tipoVehiculo,
    v.marca,
    v.modelo,
    v.color,
    e.codigoEspacio,
    ue.nombreCompleto as usuarioEntrada,
    r.horaEntrada,
    TIMESTAMPDIFF(MINUTE, r.horaEntrada, NOW()) as minutos_estacionado
FROM Registros r
INNER JOIN Vehiculos v ON r.vehiculoId = v.id
INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
INNER JOIN Espacios e ON r.espacioId = e.id
INNER JOIN Usuarios ue ON r.usuarioEntradaId = ue.id
WHERE r.estado = 'Estacionado';

-- Vista: Tarifas vigentes
CREATE VIEW vw_tarifas_vigentes AS
SELECT 
    t.id,
    tv.nombreTipo,
    t.tarifaPorHora,
    t.tarifaPorMinuto
FROM Tarifas t
INNER JOIN TiposVehiculo tv ON t.tipoVehiculoId = tv.id
WHERE t.fechaFin IS NULL;

-- =============================================
-- PROCEDIMIENTOS ALMACENADOS ÚTILES
-- =============================================

-- Procedimiento: Registrar entrada de vehículo
DELIMITER $$
CREATE PROCEDURE sp_registrar_entrada(
    IN p_placa VARCHAR(10),
    IN p_tipoVehiculoId INT,
    IN p_usuarioEntradaId INT
)
BEGIN
    DECLARE v_vehiculoId INT;
    DECLARE v_espacioId INT;
    
    -- Verificar si el vehículo existe, sino crearlo
    SELECT id INTO v_vehiculoId FROM Vehiculos WHERE placa = p_placa;
    
    IF v_vehiculoId IS NULL THEN
        INSERT INTO Vehiculos (placa, tipoVehiculoId) VALUES (p_placa, p_tipoVehiculoId);
        SET v_vehiculoId = LAST_INSERT_ID();
    END IF;
    
    -- Buscar espacio disponible
    SELECT id INTO v_espacioId FROM Espacios 
    WHERE tipoVehiculoId = p_tipoVehiculoId AND estado = 'Disponible' 
    LIMIT 1;
    
    IF v_espacioId IS NOT NULL THEN
        -- Registrar entrada
        INSERT INTO Registros (vehiculoId, espacioId, usuarioEntradaId, horaEntrada)
        VALUES (v_vehiculoId, v_espacioId, p_usuarioEntradaId, NOW());
        
        -- Marcar espacio como ocupado
        UPDATE Espacios SET estado = 'Ocupado' WHERE id = v_espacioId;
        
        SELECT 'OK' as resultado, v_espacioId as espacioAsignado;
    ELSE
        SELECT 'ERROR' as resultado, 'No hay espacios disponibles' as mensaje;
    END IF;
END$$
DELIMITER ;

-- Procedimiento: Registrar salida de vehículo
DELIMITER $$
CREATE PROCEDURE sp_registrar_salida(
    IN p_placa VARCHAR(10),
    IN p_usuarioSalidaId INT
)
BEGIN
    DECLARE v_registroId INT;
    DECLARE v_espacioId INT;
    DECLARE v_tiempoMinutos INT;
    DECLARE v_tarifaPorMinuto DECIMAL(10,4);
    DECLARE v_montoTotal DECIMAL(10,2);
    
    -- Buscar registro activo del vehículo
    SELECT r.id, r.espacioId, TIMESTAMPDIFF(MINUTE, r.horaEntrada, NOW())
    INTO v_registroId, v_espacioId, v_tiempoMinutos
    FROM Registros r
    INNER JOIN Vehiculos v ON r.vehiculoId = v.id
    WHERE v.placa = p_placa AND r.estado = 'Estacionado'
    LIMIT 1;
    
    IF v_registroId IS NOT NULL THEN
        -- Obtener tarifa
        SELECT t.tarifaPorMinuto INTO v_tarifaPorMinuto
        FROM Tarifas t
        INNER JOIN Vehiculos v ON v.id = (SELECT vehiculoId FROM Registros WHERE id = v_registroId)
        INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
        WHERE t.tipoVehiculoId = tv.id AND t.fechaFin IS NULL;
        
        -- Calcular monto
        SET v_montoTotal = v_tiempoMinutos * v_tarifaPorMinuto;
        
        -- Actualizar registro
        UPDATE Registros 
        SET horaSalida = NOW(),
            usuarioSalidaId = p_usuarioSalidaId,
            tiempoEstacionado = v_tiempoMinutos,
            montoTotal = v_montoTotal,
            estado = 'Finalizado'
        WHERE id = v_registroId;
        
        -- Liberar espacio
        UPDATE Espacios SET estado = 'Disponible' WHERE id = v_espacioId;
        
        SELECT 'OK' as resultado, v_montoTotal as montoAPagar, v_tiempoMinutos as tiempoMinutos;
    ELSE
        SELECT 'ERROR' as resultado, 'No se encontró vehículo estacionado' as mensaje;
    END IF;
END$$
DELIMITER ;

-- =============================================
-- CONSULTAS DE VERIFICACIÓN
-- =============================================

-- Verificar datos insertados
SELECT 'Roles' as Tabla, COUNT(*) as Cantidad FROM Roles
UNION ALL
SELECT 'TiposVehiculo', COUNT(*) FROM TiposVehiculo
UNION ALL
SELECT 'Espacios', COUNT(*) FROM Espacios
UNION ALL
SELECT 'Usuarios', COUNT(*) FROM Usuarios
UNION ALL
SELECT 'Vehiculos', COUNT(*) FROM Vehiculos
UNION ALL
SELECT 'Registros Activos', COUNT(*) FROM Registros WHERE estado = 'Estacionado';

-- Mostrar espacios disponibles
SELECT * FROM vw_espacios_disponibles;

-- Mostrar vehículos estacionados
SELECT * FROM vw_vehiculos_estacionados;

-- Mostrar tarifas vigentes
SELECT * FROM vw_tarifas_vigentes;

-- =============================================
-- CONFIGURACIÓN ADICIONAL RECOMENDADA
-- =============================================

-- Crear usuario específico para la aplicación
CREATE USER 'parking_user'@'localhost' IDENTIFIED BY 'parking123';
GRANT SELECT, INSERT, UPDATE ON ParkingDB.* TO 'parking_user'@'localhost';

-- Añadir índices adicionales para mejorar rendimiento
CREATE INDEX idx_usuarios_username ON Usuarios(username);
CREATE INDEX idx_vehiculos_placa ON Vehiculos(placa);
CREATE INDEX idx_registros_hora_salida ON Registros(horaSalida);
CREATE INDEX idx_espacios_estado ON Espacios(estado);

-- =============================================
-- MENSAJE FINAL
-- =============================================

SELECT '✅ Base de datos ParkingDB creada exitosamente' as Mensaje;
SELECT '📊 Datos de prueba insertados' as Mensaje;
SELECT '🔧 Procedimientos almacenados creados' as Mensaje;
SELECT '👤 Usuario de aplicación: parking_user' as Mensaje;
SELECT '🔑 Password: parking123' as Mensaje;
Drop DAtabase parkingdb
*/