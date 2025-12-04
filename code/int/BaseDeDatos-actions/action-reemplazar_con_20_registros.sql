-- Eliminar todos los registros actuales y reinsertar 20 nuevos
USE ParkingDB;

-- Desactivar modo seguro temporalmente
SET SQL_SAFE_UPDATES = 0;

-- Eliminar todos los registros existentes
DELETE FROM Registros;

-- Reactivar modo seguro
SET SQL_SAFE_UPDATES = 1;

-- Insertar 20 registros con cálculos correctos (Automóvil=S/5/hora, Camioneta=S/7/hora)
-- Vehículos 1-4: Automóvil (S/5/hora), Vehículos 5-7: Camioneta (S/7/hora)
INSERT INTO Registros (vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado) VALUES
(1, 1, 1, 1, '2025-11-01 08:00:00', '2025-11-01 10:00:00', 2, 10.00, 'Finalizado'),   -- 2h * S/5 = S/10
(2, 2, 2, 2, '2025-11-02 09:00:00', '2025-11-02 13:00:00', 3, 20.00, 'Finalizado'),   -- 4h * S/5 = S/20
(3, 3, 3, 3, '2025-11-03 07:30:00', '2025-11-03 15:30:00', 4, 40.00, 'Finalizado'),   -- 8h * S/5 = S/40
(4, 4, 4, 4, '2025-11-04 14:00:00', '2025-11-04 15:30:00', 5, 7.50, 'Finalizado'),    -- 1.5h * S/5 = S/7.50
(5, 5, 5, 5, '2025-11-05 08:00:00', '2025-11-05 18:00:00', 6, 70.00, 'Finalizado'),   -- 10h * S/7 = S/70
(6, 6, 6, 6, '2025-11-06 10:00:00', '2025-11-06 14:30:00', 7, 31.50, 'Finalizado'),   -- 4.5h * S/7 = S/31.50
(7, 7, 7, 7, '2025-11-07 18:00:00', '2025-11-07 23:00:00', 8, 35.00, 'Finalizado'),   -- 5h * S/7 = S/35
(1, 8, 1, 8, '2025-11-08 12:00:00', '2025-11-08 13:00:00', 1, 5.00, 'Finalizado'),    -- 1h * S/5 = S/5
(2, 9, 2, 1, '2025-11-09 09:00:00', '2025-11-09 12:00:00', 2, 15.00, 'Finalizado'),   -- 3h * S/5 = S/15
(3, 10, 3, 2, '2025-11-10 13:00:00', '2025-11-10 19:00:00', 3, 30.00, 'Finalizado'),  -- 6h * S/5 = S/30
(4, 11, 4, 3, '2025-11-11 11:00:00', '2025-11-11 12:00:00', 4, 5.00, 'Finalizado'),   -- 1h * S/5 = S/5
(5, 12, 5, 4, '2025-11-12 15:00:00', '2025-11-12 17:00:00', 5, 14.00, 'Finalizado'),  -- 2h * S/7 = S/14
(6, 13, 6, 5, '2025-11-13 08:30:00', '2025-11-13 17:30:00', 6, 63.00, 'Finalizado'),  -- 9h * S/7 = S/63
(7, 14, 7, 6, '2025-11-14 10:30:00', '2025-11-14 15:00:00', 7, 31.50, 'Finalizado'),  -- 4.5h * S/7 = S/31.50
(1, 15, 1, 7, '2025-11-15 14:00:00', '2025-11-15 18:00:00', 8, 20.00, 'Finalizado'),  -- 4h * S/5 = S/20
(2, 16, 2, 8, '2025-11-16 19:00:00', '2025-11-16 21:00:00', 1, 10.00, 'Finalizado'),  -- 2h * S/5 = S/10
(3, 17, 3, 1, '2025-11-17 08:00:00', '2025-11-17 13:00:00', 2, 25.00, 'Finalizado'),  -- 5h * S/5 = S/25
(4, 18, 4, 2, '2025-11-18 09:00:00', '2025-11-18 16:00:00', 3, 35.00, 'Finalizado'),  -- 7h * S/5 = S/35
(5, 19, 5, 3, '2025-11-19 10:00:00', '2025-11-19 12:30:00', 4, 17.50, 'Finalizado'),  -- 2.5h * S/7 = S/17.50
(6, 20, 6, 4, '2025-11-20 16:00:00', '2025-11-20 17:30:00', 5, 10.50, 'Finalizado');  -- 1.5h * S/7 = S/10.50

SELECT CONCAT('✅ Se insertaron ', COUNT(*), ' registros') as resultado FROM Registros;

SELECT r.id, CONCAT(c.nombre, ' ', c.primerApellido) as Cliente, v.placa as Vehiculo, e.codigoEspacio as Espacio, r.montoTotal, r.estado FROM Registros r LEFT JOIN Clientes c ON r.clienteEntradaId = c.id LEFT JOIN Vehiculos v ON r.vehiculoId = v.id LEFT JOIN Espacios e ON r.espacioId = e.id ORDER BY r.id LIMIT 20;
