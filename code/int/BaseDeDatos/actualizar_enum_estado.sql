-- Script para modificar el ENUM de la columna estado en la tabla Espacios
-- Cambia 'disponible' por 'libre' para que coincida con el código actualizado

USE ParkingDB;

-- Primero, modificar el ENUM para incluir tanto 'disponible' como 'libre' temporalmente
ALTER TABLE Espacios 
MODIFY COLUMN estado ENUM('disponible', 'libre', 'ocupado', 'mantenimiento') NOT NULL DEFAULT 'libre';

-- Actualizar todos los registros de 'disponible' a 'libre'
UPDATE Espacios 
SET estado = 'libre' 
WHERE estado = 'disponible';

-- Finalmente, eliminar 'disponible' del ENUM dejando solo 'libre'
ALTER TABLE Espacios 
MODIFY COLUMN estado ENUM('libre', 'ocupado', 'mantenimiento') NOT NULL DEFAULT 'libre';

-- Verificar el resultado
SELECT estado, COUNT(*) as total 
FROM Espacios 
GROUP BY estado;

-- Mostrar todos los espacios
SELECT id, codigoEspacio, estado, vehiculoActualId 
FROM Espacios 
ORDER BY codigoEspacio;
