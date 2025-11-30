-- ============================================
-- LIMPIEZA DE REGISTROS DUPLICADOS
-- Eliminar duplicados y mantener solo 7 registros únicos (uno por cliente)
-- Fecha: 2025-11-27
-- ============================================

USE ParkingDB;

-- Desactivar safe mode para permitir eliminación
SET SQL_SAFE_UPDATES = 0;

-- ============================================
-- PASO 1: Eliminar TODOS los registros actuales
-- ============================================
DELETE FROM Registros;

-- ============================================
-- PASO 2: Insertar 7 registros únicos, uno por cliente
-- Con operarios distribuidos equitativamente
-- ============================================

-- Distribución de Operarios:
-- - Operarios Entrada: 1, 2, 3, 4, 5, 6, 7 (uno para cada registro)
-- - Operarios Salida: 2, 3, 4, 5, 6, 7, 8 (rotación)

INSERT INTO Registros (id, vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado) VALUES
-- Cliente 1: Ana Torres (Vehículo 1 - Automóvil)
(1, 1, 1, 1, 1, '2025-11-01 08:00:00', '2025-11-01 10:00:00', 2, 10.00, 'Finalizado'),

-- Cliente 2: Luis Ramirez (Vehículo 2 - Automóvil)
(2, 2, 2, 2, 2, '2025-11-02 09:00:00', '2025-11-02 13:00:00', 3, 20.00, 'Finalizado'),

-- Cliente 3: María Flores (Vehículo 3 - Automóvil)
(3, 3, 3, 3, 3, '2025-11-03 07:30:00', '2025-11-03 15:30:00', 4, 40.00, 'Finalizado'),

-- Cliente 4: José García (Vehículo 4 - Automóvil)
(4, 4, 4, 4, 4, '2025-11-04 14:00:00', '2025-11-04 15:30:00', 5, 7.50, 'Finalizado'),

-- Cliente 5: Carla Ruiz (Vehículo 5 - Camioneta)
(5, 5, 5, 5, 5, '2025-11-05 08:00:00', '2025-11-05 18:00:00', 6, 70.00, 'Finalizado'),

-- Cliente 6: Pedro Díaz (Vehículo 6 - Camioneta)
(6, 6, 6, 6, 6, '2025-11-06 10:00:00', '2025-11-06 14:30:00', 7, 31.50, 'Finalizado'),

-- Cliente 7: Sofía Vega (Vehículo 7 - Camioneta)
(7, 7, 7, 7, 7, '2025-11-07 18:00:00', '2025-11-07 23:00:00', 8, 35.00, 'Finalizado');

-- ============================================
-- PASO 3: Reactivar safe mode
-- ============================================
SET SQL_SAFE_UPDATES = 1;

-- ============================================
-- VERIFICACIÓN: Ver los registros insertados
-- ============================================
SELECT 
    r.id,
    CONCAT(c.nombre, ' ', c.primerApellido, ' ', c.segundoApellido) as cliente,
    v.placa,
    tv.nombreTipo as tipo_vehiculo,
    e.codigoEspacio,
    ue.nombreCompleto as operario_entrada,
    DATE_FORMAT(r.horaEntrada, '%Y-%m-%d %H:%i') as entrada,
    DATE_FORMAT(r.horaSalida, '%Y-%m-%d %H:%i') as salida,
    TIMESTAMPDIFF(HOUR, r.horaEntrada, r.horaSalida) as horas,
    us.nombreCompleto as operario_salida,
    CONCAT('S/ ', r.montoTotal) as total,
    r.estado
FROM Registros r
INNER JOIN Clientes c ON r.clienteEntradaId = c.id
INNER JOIN Vehiculos v ON r.vehiculoId = v.id
INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
INNER JOIN Espacios e ON r.espacioId = e.id
INNER JOIN Usuarios ue ON r.operarioEntradaId = ue.id
LEFT JOIN Usuarios us ON r.operarioSalidaId = us.id
ORDER BY r.id;

-- ============================================
-- RESUMEN DE OPERARIOS
-- ============================================
SELECT 
    u.nombreCompleto as operario,
    (SELECT COUNT(*) FROM Registros WHERE operarioEntradaId = u.id) as entradas_registradas,
    (SELECT COUNT(*) FROM Registros WHERE operarioSalidaId = u.id) as salidas_registradas
FROM Usuarios u
WHERE u.rolId = 2  -- Rol operario
ORDER BY u.id;

-- ============================================
-- MENSAJE FINAL
-- ============================================
SELECT '✅ Base de datos limpiada exitosamente' as mensaje,
       COUNT(*) as total_registros_actuales
FROM Registros;
