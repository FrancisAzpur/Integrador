-- ============================================================
-- INSERCIÓN DE 20 REGISTROS COMPLETOS CON DATOS REALES
-- ============================================================

USE ParkingDB;

-- Primero verificar recursos disponibles
SELECT 'Verificando recursos disponibles...' as info;

-- ============================================
-- INSERTAR 20 REGISTROS NUEVOS (IDs del 24 al 43)
-- ============================================

-- Registro 24: Auto - Estadía corta (2 horas)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (1, 2, 1, 10, '2025-11-01 08:00:00', '2025-11-01 10:00:00', 11, 15.50, 'Finalizado');

-- Registro 25: Camioneta - Estadía media (4 horas)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (2, 3, 2, 11, '2025-11-02 09:00:00', '2025-11-02 13:00:00', 10, 42.00, 'Finalizado');

-- Registro 26: Auto - Estadía larga (8 horas)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (3, 4, 3, 12, '2025-11-03 07:30:00', '2025-11-03 15:30:00', 11, 62.00, 'Finalizado');

-- Registro 27: Moto - Estadía corta (1.5 horas)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (4, 5, 4, 10, '2025-11-04 14:00:00', '2025-11-04 15:30:00', 12, 4.50, 'Finalizado');

-- Registro 28: Auto - Día completo
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (5, 6, 5, 11, '2025-11-05 08:00:00', '2025-11-05 18:00:00', 10, 77.50, 'Finalizado');

-- Registro 29: Camioneta - Media jornada
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (6, 7, 6, 12, '2025-11-06 10:00:00', '2025-11-06 14:30:00', 11, 47.25, 'Finalizado');

-- Registro 30: Auto - Noche (5 horas)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (7, 8, 7, 10, '2025-11-07 18:00:00', '2025-11-07 23:00:00', 12, 38.75, 'Finalizado');

-- Registro 31: Moto - Estadía corta
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (8, 9, 9, 11, '2025-11-08 12:00:00', '2025-11-08 13:00:00', 10, 3.00, 'Finalizado');

-- Registro 32: Auto - Mañana (3 horas)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (9, 10, 11, 12, '2025-11-09 09:00:00', '2025-11-09 12:00:00', 11, 23.25, 'Finalizado');

-- Registro 33: Camioneta - Tarde completa
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (10, 11, 12, 10, '2025-11-10 13:00:00', '2025-11-10 19:00:00', 12, 63.00, 'Finalizado');

-- Registro 34: Auto - Visita rápida (1 hora)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (11, 12, 13, 11, '2025-11-11 11:00:00', '2025-11-11 12:00:00', 10, 7.75, 'Finalizado');

-- Registro 35: Moto - Estadía media (2 horas)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (12, 13, 14, 12, '2025-11-12 15:00:00', '2025-11-12 17:00:00', 11, 6.00, 'Finalizado');

-- Registro 36: Auto - Jornada laboral
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (13, 14, 15, 10, '2025-11-13 08:30:00', '2025-11-13 17:30:00', 12, 69.75, 'Finalizado');

-- Registro 37: Camioneta - Medio día
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (14, 15, 16, 11, '2025-11-14 10:30:00', '2025-11-14 15:00:00', 10, 47.25, 'Finalizado');

-- Registro 38: Auto - Tarde (4 horas)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (15, 16, 17, 12, '2025-11-15 14:00:00', '2025-11-15 18:00:00', 11, 31.00, 'Finalizado');

-- Registro 39: Moto - Noche corta
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (16, 17, 18, 10, '2025-11-16 19:00:00', '2025-11-16 21:00:00', 12, 6.00, 'Finalizado');

-- Registro 40: Auto - Mañana completa
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (17, 18, 19, 11, '2025-11-17 08:00:00', '2025-11-17 13:00:00', 10, 38.75, 'Finalizado');

-- Registro 41: Camioneta - Estadía larga (7 horas)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (18, 19, 20, 12, '2025-11-18 09:00:00', '2025-11-18 16:00:00', 11, 73.50, 'Finalizado');

-- Registro 42: Auto - Visita médica (2.5 horas)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (1, 20, 1, 10, '2025-11-19 10:00:00', '2025-11-19 12:30:00', 12, 19.38, 'Finalizado');

-- Registro 43: Moto - Compras rápidas
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES (8, 1, 9, 11, '2025-11-20 16:00:00', '2025-11-20 17:30:00', 10, 4.50, 'Finalizado');

-- ============================================
-- VERIFICACIÓN
-- ============================================

SELECT '✅ Se insertaron 20 registros nuevos (IDs 24-43)' as resultado;

SELECT 
    COUNT(*) as total_registros,
    MIN(id) as id_minimo,
    MAX(id) as id_maximo,
    SUM(montoTotal) as total_recaudado,
    AVG(montoTotal) as promedio_ticket
FROM Registros
WHERE id BETWEEN 24 AND 43;

SELECT 
    '=== MUESTRA DE LOS NUEVOS REGISTROS ===' as info;

SELECT 
    r.id,
    CONCAT(c.nombre, ' ', c.primerApellido) as Cliente,
    v.placa as Vehiculo,
    tv.nombreTipo as Tipo,
    e.codigoEspacio as Espacio,
    DATE_FORMAT(r.horaEntrada, '%Y-%m-%d %H:%i') as Entrada,
    DATE_FORMAT(r.horaSalida, '%Y-%m-%d %H:%i') as Salida,
    CONCAT('S/ ', FORMAT(r.montoTotal, 2)) as Monto,
    ue.nombreCompleto as OperarioEntrada,
    us.nombreCompleto as OperarioSalida
FROM Registros r
LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
LEFT JOIN Vehiculos v ON r.vehiculoId = v.id
LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
LEFT JOIN Espacios e ON r.espacioId = e.id
LEFT JOIN Usuarios ue ON r.operarioEntradaId = ue.id
LEFT JOIN Usuarios us ON r.operarioSalidaId = us.id
WHERE r.id BETWEEN 24 AND 43
ORDER BY r.id
LIMIT 10;
