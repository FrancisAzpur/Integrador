-- ============================================================
-- SCRIPT SQL: SOFT DELETE PARA TABLA REPORTES
-- Añade columna estadoReporte para borrado lógico
-- Fecha: 29 de Noviembre 2025
-- ============================================================

USE ParkingDB;

-- ============================================================
-- 1. AÑADIR COLUMNA estadoReporte A LA TABLA REPORTES
-- ============================================================
-- Lógica: 1 = Activo (Visible), 0 = Inactivo (Eliminado Lógicamente)

ALTER TABLE reportes
ADD COLUMN estadoReporte TINYINT(1) NOT NULL DEFAULT 1 
COMMENT '1 = Activo (Visible), 0 = Inactivo (Eliminado Lógicamente)'
AFTER datos;

-- ============================================================
-- 2. AÑADIR COLUMNA exportado PARA RASTREAR EXPORTACIONES
-- ============================================================
-- Lógica: 0 = No Exportado, 1 = Exportado

ALTER TABLE reportes
ADD COLUMN exportado TINYINT(1) NOT NULL DEFAULT 0
COMMENT '0 = No Exportado, 1 = Ya fue exportado'
AFTER estadoReporte;

-- ============================================================
-- 3. AÑADIR COLUMNA fechaExportacion
-- ============================================================

ALTER TABLE reportes
ADD COLUMN fechaExportacion DATETIME DEFAULT NULL
COMMENT 'Fecha y hora de la última exportación'
AFTER exportado;

-- ============================================================
-- 4. ACTUALIZAR REGISTROS EXISTENTES (todos activos por defecto)
-- ============================================================

UPDATE reportes SET estadoReporte = 1 WHERE estadoReporte IS NULL;
UPDATE reportes SET exportado = 0 WHERE exportado IS NULL;

-- ============================================================
-- 5. CREAR ÍNDICE PARA OPTIMIZAR CONSULTAS POR ESTADO
-- ============================================================

CREATE INDEX idx_reporte_estado ON reportes(estadoReporte);
CREATE INDEX idx_reporte_exportado ON reportes(exportado);

-- ============================================================
-- 6. VERIFICAR ESTRUCTURA ACTUALIZADA
-- ============================================================

DESCRIBE reportes;

-- ============================================================
-- 7. MOSTRAR DATOS ACTUALIZADOS
-- ============================================================

SELECT 
    id,
    tipoReporte,
    fechaGeneracion,
    periodoInicio,
    periodoFin,
    estadoReporte,
    exportado,
    fechaExportacion,
    usuarioGeneradorId
FROM reportes
ORDER BY fechaGeneracion DESC;
