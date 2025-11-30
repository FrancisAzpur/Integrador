-- ============================================================
-- OPTIMIZACIÓN DE ÍNDICES PARA SISTEMA DE REPORTES
-- Estacionamiento Los Portales
-- ============================================================

USE ParkingDB;

-- ========================================
-- VERIFICAR ÍNDICES EXISTENTES
-- ========================================
SELECT 
    TABLE_NAME,
    INDEX_NAME,
    COLUMN_NAME,
    SEQ_IN_INDEX,
    INDEX_TYPE
FROM information_schema.STATISTICS 
WHERE TABLE_SCHEMA = 'ParkingDB'
  AND TABLE_NAME IN ('Registros', 'Vehiculos', 'Espacios', 'Usuarios', 'Clientes')
ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;

-- ========================================
-- TABLA: Registros (CRÍTICA - 90% de consultas)
-- ========================================

-- Índice compuesto para rangos de fechas (MÁS USADO EN REPORTES)
-- Beneficia: obtenerRegistrosPorRango(), todas las consultas de reportes
CREATE INDEX idx_registros_fecha_estado 
ON Registros(horaEntrada, estado, horaSalida);

-- Índice para búsquedas por vehículo
-- Beneficia: obtenerRegistrosPaginados() con filtro de vehículo
CREATE INDEX idx_registros_vehiculo 
ON Registros(vehiculoId, horaEntrada);

-- Índice para búsquedas por espacio
-- Beneficia: findActiveByEspacio(), reporte de utilidad por espacio
CREATE INDEX idx_registros_espacio 
ON Registros(espacioId, estado);

-- Índice para búsquedas por operario
-- Beneficia: obtenerIngresosPorOperario(), filtros por operario
CREATE INDEX idx_registros_operario 
ON Registros(operarioEntradaId, horaEntrada);

-- Índice para cálculos de ingresos y estadísticas
-- Beneficia: obtenerResumenIngresos(), cálculos de totales
CREATE INDEX idx_registros_ingresos 
ON Registros(horaEntrada, montoTotal, estado);

-- Índice para cálculos de estadía
-- Beneficia: obtenerEstadisticasEstadia(), cálculos de promedios de tiempo
CREATE INDEX idx_registros_estadia 
ON Registros(horaEntrada, horaSalida);

-- ========================================
-- TABLA: Vehiculos
-- ========================================

-- Índice para JOIN con Registros
-- Beneficia: TODAS las consultas de reportes que hacen JOIN
CREATE INDEX idx_vehiculos_tipo 
ON Vehiculos(tipoVehiculoId);

-- Índice para búsquedas por placa
-- Beneficia: búsquedas específicas, validaciones
CREATE INDEX idx_vehiculos_placa 
ON Vehiculos(placa);

-- Índice compuesto para optimizar JOINs complejos
CREATE INDEX idx_vehiculos_tipo_id 
ON Vehiculos(id, tipoVehiculoId);

-- ========================================
-- TABLA: Espacios
-- ========================================

-- Índice para consultas de disponibilidad
-- Beneficia: obtenerEspaciosDisponibles(), reportes de utilidad
CREATE INDEX idx_espacios_estado 
ON Espacios(estado, tipoVehiculoId);

-- Índice por código de espacio
CREATE INDEX idx_espacios_codigo 
ON Espacios(codigoEspacio);

-- ========================================
-- TABLA: Usuarios (Operarios)
-- ========================================

-- Índice para JOINs en reportes por operario
CREATE INDEX idx_usuarios_rol 
ON Usuarios(rolId);

-- Índice compuesto para búsquedas rápidas
CREATE INDEX idx_usuarios_nombre 
ON Usuarios(nombre, apellidoPaterno);

-- ========================================
-- TABLA: Clientes
-- ========================================

-- Índice para búsquedas por DNI
CREATE INDEX idx_clientes_dni 
ON Clientes(dni);

-- Índice para búsquedas por nombre
CREATE INDEX idx_clientes_nombre 
ON Clientes(nombre, primerApellido);

-- ========================================
-- TABLA: Tarifas
-- ========================================

-- Índice para búsquedas de tarifas vigentes
CREATE INDEX idx_tarifas_tipo_fecha 
ON Tarifas(tipoVehiculoId, fechaInicio, fechaFin);

-- ========================================
-- VERIFICAR ÍNDICES CREADOS
-- ========================================

SHOW INDEX FROM Registros;
SHOW INDEX FROM Vehiculos;
SHOW INDEX FROM Espacios;
SHOW INDEX FROM Usuarios;
SHOW INDEX FROM Clientes;
SHOW INDEX FROM Tarifas;

-- ========================================
-- ANALIZAR PERFORMANCE DE CONSULTA TÍPICA
-- ========================================

-- Test 1: Consulta de reporte de ingresos generales
EXPLAIN SELECT 
    r.id,
    r.horaEntrada,
    r.horaSalida,
    r.montoTotal,
    r.estado,
    v.placa,
    tv.nombreTipo as tipoVehiculo
FROM Registros r
INNER JOIN Vehiculos v ON r.vehiculoId = v.id
INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
WHERE r.horaEntrada BETWEEN '2025-11-01' AND '2025-11-30'
ORDER BY r.horaEntrada DESC
LIMIT 100;

-- Debe mostrar: 
-- - type = 'range' o 'ref' (NO 'ALL')
-- - key = 'idx_registros_fecha_estado'
-- - rows < 1000 (para 1 mes de datos)

-- Test 2: Consulta de resumen de ingresos agregado
EXPLAIN SELECT 
    COUNT(*) as cantidadRegistros,
    COALESCE(SUM(r.montoTotal), 0) as totalIngresos,
    tv.nombreTipo as tipoVehiculo
FROM Registros r
INNER JOIN Vehiculos v ON r.vehiculoId = v.id
INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
WHERE r.horaEntrada BETWEEN '2025-11-01' AND '2025-11-30'
GROUP BY tv.nombreTipo;

-- Debe mostrar: 
-- - key = 'idx_registros_fecha_estado' en tabla Registros
-- - key = 'idx_vehiculos_tipo' o 'idx_vehiculos_tipo_id' en Vehiculos

-- Test 3: Consulta de estadísticas de estadía
EXPLAIN SELECT 
    COALESCE(AVG(TIMESTAMPDIFF(MINUTE, horaEntrada, horaSalida)), 0) as promedioMinutos,
    COUNT(*) as totalRegistros
FROM Registros
WHERE horaEntrada BETWEEN '2025-11-01' AND '2025-11-30'
  AND horaSalida IS NOT NULL;

-- Debe mostrar:
-- - key = 'idx_registros_fecha_estado' o 'idx_registros_estadia'
-- - Extra = 'Using where' (filtrado eficiente)

-- ========================================
-- ESTADÍSTICAS DE TABLAS
-- ========================================

-- Analizar tabla Registros (actualizar estadísticas para query optimizer)
ANALYZE TABLE Registros;
ANALYZE TABLE Vehiculos;
ANALYZE TABLE Espacios;
ANALYZE TABLE Usuarios;
ANALYZE TABLE Clientes;
ANALYZE TABLE Tarifas;

-- Ver estadísticas de cardinalidad
SELECT 
    TABLE_NAME,
    INDEX_NAME,
    CARDINALITY,
    COLUMN_NAME
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'ParkingDB'
  AND TABLE_NAME = 'Registros'
ORDER BY CARDINALITY DESC;

-- ========================================
-- VERIFICACIÓN FINAL DE MEJORAS
-- ========================================

-- Comparar tamaño de tablas e índices
SELECT 
    TABLE_NAME,
    ROUND(((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024), 2) AS `Size (MB)`,
    ROUND((INDEX_LENGTH / 1024 / 1024), 2) AS `Indexes (MB)`,
    ROUND((DATA_LENGTH / 1024 / 1024), 2) AS `Data (MB)`,
    TABLE_ROWS
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'ParkingDB'
  AND TABLE_NAME IN ('Registros', 'Vehiculos', 'Espacios', 'Usuarios', 'Clientes')
ORDER BY (DATA_LENGTH + INDEX_LENGTH) DESC;

-- ========================================
-- NOTAS IMPORTANTES
-- ========================================

/*
IMPACTO ESPERADO:
- Query time: 10-30s → 0.3-1s (10-100x más rápido)
- Rows scanned: 100K → 1K-10K (filtrado eficiente)
- Type: FULL TABLE SCAN → INDEX RANGE SCAN

TRADE-OFFS:
- Espacio en disco: +5-15% (aceptable)
- Inserts: +10-20% más lentos (aceptable para sistema de reportes)
- Updates: +5-10% más lentos (impacto mínimo)

MANTENIMIENTO:
- Ejecutar ANALYZE TABLE mensualmente
- Verificar fragmentación con:
  SHOW TABLE STATUS LIKE 'Registros';
- Si Data_free > 20% del tamaño:
  OPTIMIZE TABLE Registros;

MONITOREO:
- Ver queries lentas en MySQL slow query log
- Usar EXPLAIN en consultas problemáticas
- Revisar índices no utilizados:
  SELECT * FROM sys.schema_unused_indexes WHERE object_schema = 'ParkingDB';
*/

-- ✅ Script completado exitosamente
SELECT 'Índices creados y optimizaciones aplicadas correctamente' AS STATUS;
