-- ============================================================
-- RESTAURACIÓN COMPLETA - Estado original de la imagen
-- ============================================================

USE ParkingDB;

-- ============================================
-- RESTAURAR REGISTROS 1, 3, 5, 6 A SU ESTADO ORIGINAL
-- ============================================

-- Registro ID 1: Cliente 1, operarios NULL en imagen
UPDATE Registros 
SET clienteEntradaId = 1
WHERE id = 1;

-- Registro ID 3: Cliente 3, operarios NULL en imagen  
UPDATE Registros 
SET clienteEntradaId = 3
WHERE id = 3;

-- Registro ID 5: Cliente 5, operarios NULL en imagen
UPDATE Registros 
SET clienteEntradaId = 5
WHERE id = 5;

-- Registro ID 6: Cliente 6, operarios NULL en imagen
UPDATE Registros 
SET clienteEntradaId = 6
WHERE id = 6;

-- ============================================
-- RESTAURAR REGISTROS 20, 21, 22 (Estacionados)
-- ============================================

-- Nota: No recrear registros 20, 21, 22 porque sus vehículos/clientes no existen
-- Solo eliminarlos si fueron recreados

DELETE FROM Registros WHERE id IN (20, 21, 22);

SELECT '⚠️  Registros 20, 21, 22 eliminados (no se pueden recrear - vehículos/clientes inexistentes)' as nota;

-- ============================================
-- VERIFICACIÓN
-- ============================================

SELECT '=== REGISTROS RESTAURADOS (1, 3, 5, 6) ===' as info;
SELECT 
    r.id,
    r.clienteEntradaId,
    r.operarioEntradaId,
    r.operarioSalidaId,
    CONCAT(c.nombre, ' ', c.primerApellido) as Cliente,
    r.horaEntrada,
    r.horaSalida,
    r.estado
FROM Registros r
LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
WHERE r.id IN (1, 3, 5, 6)
ORDER BY r.id;

SELECT '=== REGISTROS ESTACIONADOS (20, 21, 22) ===' as info;
SELECT 
    CASE 
        WHEN COUNT(*) = 0 THEN 'Eliminados correctamente'
        ELSE CONCAT('Aún existen: ', COUNT(*))
    END as estado
FROM Registros
WHERE id IN (20, 21, 22);

SELECT '✅ Restauración completada - Solo clientes de registros 1, 3, 5, 6' as resultado;
