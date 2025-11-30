-- ============================================================
-- SCRIPT DE REVERSIÓN - Restaurar valores originales
-- Fecha: 26 de Noviembre 2025
-- ============================================================

USE ParkingDB;

-- Restaurar registros a su estado original (basado en la imagen)
-- Nota: operarioEntradaId no puede ser NULL, restauramos con valores originales de la imagen

-- Registro 1: originalmente tenía clienteEntradaId=1
UPDATE Registros 
SET clienteEntradaId = 1
WHERE id = 1;

-- Registro 3: originalmente tenía clienteEntradaId=3
UPDATE Registros 
SET clienteEntradaId = 3
WHERE id = 3;

-- Registro 5: originalmente tenía clienteEntradaId=5
UPDATE Registros 
SET clienteEntradaId = 5
WHERE id = 5;

-- Registro 6: originalmente tenía clienteEntradaId=6
UPDATE Registros 
SET clienteEntradaId = 6
WHERE id = 6;

-- Restaurar registros 20, 21, 22 (si fueron eliminados)
-- Nota: Si ya fueron eliminados, estas inserciones los recrearán

INSERT IGNORE INTO Registros (id, vehiculoId, espacioId, clienteEntradaId, operarioEntradaId, horaEntrada, horaSalida, operarioSalidaId, montoTotal, estado)
VALUES 
(20, 21, 20, 21, 10, '2025-11-26 18:37:01', NULL, NULL, NULL, 'Estacionado'),
(21, 22, 19, 22, 10, '2025-11-26 18:38:39', NULL, NULL, NULL, 'Estacionado'),
(22, 23, 1, 23, 10, '2025-11-26 18:45:24', NULL, NULL, NULL, 'Estacionado');

SELECT '✅ Reversión completada' as resultado;

-- Verificar estado actual
SELECT 
    r.id,
    r.clienteEntradaId,
    r.operarioEntradaId,
    r.operarioSalidaId,
    r.horaEntrada,
    r.horaSalida,
    r.estado
FROM Registros
WHERE r.id IN (1, 3, 5, 6, 20, 21, 22)
ORDER BY r.id;
