-- Actualizar registros con operarios existentes
-- Basado en logs: hay 4 usuarios, necesitamos distribuir aleatoriamente
USE ParkingDB;

-- Primero verificar usuarios
SELECT 'USUARIOS DISPONIBLES:' as info;
SELECT id, nombreCompleto, username FROM Usuarios ORDER BY id;

-- Actualizar con operarios diferentes (distribución aleatoria)
-- Registro 1: Primer operario para entrada, segundo para salida
UPDATE Registros r
CROSS JOIN (SELECT id FROM Usuarios ORDER BY id LIMIT 1) ue
CROSS JOIN (SELECT id FROM Usuarios ORDER BY id LIMIT 1,1) us
SET r.clienteEntradaId = 2, 
    r.operarioEntradaId = ue.id,
    r.operarioSalidaId = us.id
WHERE r.id = 1;

-- Registro 3: Segundo operario para entrada, tercero para salida
UPDATE Registros r
CROSS JOIN (SELECT id FROM Usuarios ORDER BY id LIMIT 1,1) ue
CROSS JOIN (SELECT id FROM Usuarios ORDER BY id LIMIT 2,1) us
SET r.clienteEntradaId = 2,
    r.operarioEntradaId = ue.id,
    r.operarioSalidaId = us.id
WHERE r.id = 3;

-- Registro 5: Tercer operario para entrada, cuarto para salida
UPDATE Registros r
CROSS JOIN (SELECT id FROM Usuarios ORDER BY id LIMIT 2,1) ue
CROSS JOIN (SELECT id FROM Usuarios ORDER BY id LIMIT 3,1) us
SET r.clienteEntradaId = 2,
    r.operarioEntradaId = ue.id,
    r.operarioSalidaId = us.id
WHERE r.id = 5;

-- Registro 6: Cuarto operario para entrada, primer para salida
UPDATE Registros r
CROSS JOIN (SELECT id FROM Usuarios ORDER BY id LIMIT 3,1) ue
CROSS JOIN (SELECT id FROM Usuarios ORDER BY id LIMIT 1) us
SET r.clienteEntradaId = 2,
    r.operarioEntradaId = ue.id,
    r.operarioSalidaId = us.id
WHERE r.id = 6;

SELECT '✅ Actualizaciones completadas' as resultado;

-- Mostrar resultados
SELECT 'REGISTROS ACTUALIZADOS:' as info;
SELECT 
    r.id, 
    CONCAT(c.nombre, ' ', c.primerApellido) as Cliente,
    c.dni as DNI,
    v.placa as Vehiculo,
    e.codigoEspacio as Espacio,
    ue.nombreCompleto as OperarioEntrada, 
    us.nombreCompleto as OperarioSalida,
    r.estado
FROM Registros r 
LEFT JOIN Clientes c ON r.clienteEntradaId = c.id 
LEFT JOIN Vehiculos v ON r.vehiculoId = v.id
LEFT JOIN Espacios e ON r.espacioId = e.id
LEFT JOIN Usuarios ue ON r.operarioEntradaId = ue.id 
LEFT JOIN Usuarios us ON r.operarioSalidaId = us.id 
WHERE r.id IN (1,3,5,6) 
ORDER BY r.id;
