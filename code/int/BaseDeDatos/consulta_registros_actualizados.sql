-- ============================================================
-- CONSULTA DE REGISTROS ACTUALIZADOS
-- Fecha: 26 de Noviembre 2025
-- ============================================================

USE ParkingDB;

-- ============================================
-- TABLA COMPLETA DE REGISTROS ACTUALIZADA
-- ============================================

SELECT 
    '=== TABLA REGISTROS ACTUALIZADA ===' as info;

SELECT 
    r.id,
    CONCAT(c.nombre, ' ', c.primerApellido, ' ', COALESCE(c.segundoApellido, '')) as Cliente,
    c.dni as DNI,
    v.placa as Vehiculo,
    tv.nombreTipo as TipoVehiculo,
    e.codigoEspacio as Espacio,
    DATE_FORMAT(r.horaEntrada, '%Y-%m-%d %H:%i') as Entrada,
    DATE_FORMAT(r.horaSalida, '%Y-%m-%d %H:%i') as Salida,
    CONCAT('S/ ', FORMAT(r.montoTotal, 2)) as Monto,
    r.estado as Estado,
    ue.nombreCompleto as OperarioEntrada,
    us.nombreCompleto as OperarioSalida,
    TIMESTAMPDIFF(MINUTE, r.horaEntrada, COALESCE(r.horaSalida, NOW())) as MinutosTotales
FROM Registros r
LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
LEFT JOIN Vehiculos v ON r.vehiculoId = v.id
LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
LEFT JOIN Espacios e ON r.espacioId = e.id
LEFT JOIN Usuarios ue ON r.operarioEntradaId = ue.id
LEFT JOIN Usuarios us ON r.operarioSalidaId = us.id
ORDER BY r.id;

-- ============================================
-- REGISTROS MODIFICADOS (1, 3, 5, 6)
-- ============================================

SELECT 
    '=== REGISTROS MODIFICADOS (Ahora con Cliente Ana Alcantara) ===' as info;

SELECT 
    r.id,
    CONCAT(c.nombre, ' ', c.primerApellido) as Cliente,
    c.dni as DNI,
    c.telefono as Telefono,
    v.placa as Vehiculo,
    e.codigoEspacio as Espacio,
    DATE_FORMAT(r.horaEntrada, '%d/%m/%Y %H:%i') as Entrada,
    DATE_FORMAT(r.horaSalida, '%d/%m/%Y %H:%i') as Salida,
    CONCAT('S/ ', FORMAT(r.montoTotal, 2)) as Monto,
    r.estado
FROM Registros r
LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
LEFT JOIN Vehiculos v ON r.vehiculoId = v.id
LEFT JOIN Espacios e ON r.espacioId = e.id
WHERE r.id IN (1, 3, 5, 6)
ORDER BY r.id;

-- ============================================
-- ESTADÍSTICAS
-- ============================================

SELECT 
    '=== ESTADÍSTICAS GENERALES ===' as info;

SELECT 
    COUNT(*) as TotalRegistros,
    SUM(CASE WHEN horaSalida IS NOT NULL THEN 1 ELSE 0 END) as RegistrosCompletos,
    SUM(CASE WHEN horaSalida IS NULL THEN 1 ELSE 0 END) as RegistrosActivos,
    COUNT(DISTINCT clienteEntradaId) as ClientesUnicos,
    COUNT(DISTINCT vehiculoId) as VehiculosUnicos,
    CONCAT('S/ ', FORMAT(SUM(montoTotal), 2)) as TotalRecaudado
FROM Registros;
