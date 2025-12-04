-- ============================================================
-- SCRIPT DE ACTUALIZACIÓN DE REGISTROS
-- Fecha: 26 de Noviembre 2025
-- ============================================================

USE ParkingDB;

-- ============================================
-- PASO 1: ELIMINAR REGISTROS INCOMPLETOS
-- ============================================
-- Eliminar registros con ID 20, 21 y 22 (vehículos sin salida)

DELETE FROM Registros WHERE id = 20;
DELETE FROM Registros WHERE id = 21;
DELETE FROM Registros WHERE id = 22;

SELECT CONCAT('✅ Se eliminaron ', ROW_COUNT(), ' registros incompletos') as resultado;

-- ============================================
-- PASO 1.5: VERIFICAR CLIENTES DISPONIBLES
-- ============================================

SELECT '=== CLIENTES DISPONIBLES ===' as info;
SELECT id, CONCAT(nombre, ' ', primerApellido, ' ', COALESCE(segundoApellido, '')) as nombreCompleto, dni, telefono FROM Clientes;

-- ============================================
-- PASO 1.6: VERIFICAR OPERARIOS DISPONIBLES
-- ============================================

SELECT '=== OPERARIOS DISPONIBLES ===' as info;
SELECT id, nombreCompleto, username FROM Usuarios;

-- ============================================
-- PASO 2: ACTUALIZAR CLIENTE Y OPERARIOS EN REGISTROS
-- ============================================
-- Asignar cliente (ID=2) y operarios aleatorios a los registros 1, 3, 5 y 6

-- Registro ID 1: Cliente 2, Operario Entrada 10, Operario Salida 9
UPDATE Registros 
SET clienteEntradaId = 2,
    operarioEntradaId = 10,
    operarioSalidaId = 9
WHERE id = 1;

-- Registro ID 3: Cliente 2, Operario Entrada 9, Operario Salida 10
UPDATE Registros 
SET clienteEntradaId = 2,
    operarioEntradaId = 9,
    operarioSalidaId = 10
WHERE id = 3;

-- Registro ID 5: Cliente 2, Operario Entrada 8, Operario Salida 9
UPDATE Registros 
SET clienteEntradaId = 2,
    operarioEntradaId = 8,
    operarioSalidaId = 9
WHERE id = 5;

-- Registro ID 6: Cliente 2, Operario Entrada 10, Operario Salida 8
UPDATE Registros 
SET clienteEntradaId = 2,
    operarioEntradaId = 10,
    operarioSalidaId = 8
WHERE id = 6;

SELECT CONCAT('✅ Se actualizaron ', ROW_COUNT(), ' registros con cliente y operarios') as resultado;

-- ============================================
-- PASO 3: VERIFICAR CAMBIOS
-- ============================================

SELECT 
    '=== REGISTROS ACTUALIZADOS (Con Cliente y Operarios) ===' as info;

SELECT 
    r.id,
    r.vehiculoId,
    r.espacioId,
    CONCAT(c.nombre, ' ', c.primerApellido) as Cliente,
    c.dni as ClienteDNI,
    ue.nombreCompleto as OperarioEntrada,
    us.nombreCompleto as OperarioSalida,
    r.horaEntrada,
    r.horaSalida,
    r.estado
FROM Registros r
LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
LEFT JOIN Usuarios ue ON r.operarioEntradaId = ue.id
LEFT JOIN Usuarios us ON r.operarioSalidaId = us.id
WHERE r.id IN (1, 3, 5, 6)
ORDER BY r.id;

-- Verificar que los registros 20, 21, 22 fueron eliminados
SELECT 
    CONCAT('Registros eliminados (debe ser 0): ', COUNT(*)) as verificacion
FROM Registros
WHERE id IN (20, 21, 22);

-- ============================================
-- RESUMEN FINAL
-- ============================================

SELECT 
    COUNT(*) as total_registros,
    SUM(CASE WHEN horaSalida IS NOT NULL THEN 1 ELSE 0 END) as registros_completos,
    SUM(CASE WHEN horaSalida IS NULL THEN 1 ELSE 0 END) as registros_sin_salida
FROM Registros;

SELECT '✅ Script ejecutado correctamente' as resultado;
