// ============================================================
// reporteRoutes.js - RUTAS DE REPORTES (Backend)
// Con soporte para Soft Delete
// ============================================================

const express = require('express');
const ReporteController = require('../controllers/ReporteController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();
const reporteController = new ReporteController();

// Todas las rutas requieren autenticación y rol de administrador
router.use(authMiddleware);
router.use(roleMiddleware(['Administrador']));

// ============================================================
// RUTAS DE GENERACIÓN DE REPORTES
// ============================================================

/**
 * POST /api/reportes/generar
 * Generar reporte según tipo
 * Body: { tipo, fechaInicio, fechaFin, filtros }
 */
router.post('/generar', reporteController.generarReporte);

/**
 * GET /api/reportes/ingresos-generales
 * Obtener reporte de ingresos generales
 * Query: fechaInicio, fechaFin
 */
router.get('/ingresos-generales', reporteController.obtenerIngresosGenerales);

/**
 * GET /api/reportes/por-fechas
 * Obtener reporte por fechas (entradas/salidas)
 * Query: fechaInicio, fechaFin
 */
router.get('/por-fechas', reporteController.obtenerReporteFechas);

/**
 * GET /api/reportes/estadisticos
 * Obtener indicadores estadísticos avanzados
 * Query: fechaInicio, fechaFin
 */
router.get('/estadisticos', reporteController.obtenerEstadisticos);

/**
 * GET /api/reportes/maximos-minimos
 * Obtener análisis de máximos y mínimos
 * Query: fechaInicio, fechaFin
 */
router.get('/maximos-minimos', reporteController.obtenerMaximosMinimos);

/**
 * GET /api/reportes/utilidad-stock
 * Obtener utilidad y disponibilidad
 * Query: fechaInicio, fechaFin
 */
router.get('/utilidad-stock', reporteController.obtenerUtilidadStock);

/**
 * GET /api/reportes/registros-eliminados
 * Obtener auditoría de registros eliminados
 * Query: fechaInicio (opcional), fechaFin (opcional)
 */
router.get('/registros-eliminados', reporteController.obtenerRegistrosEliminados);

// ============================================================
// RUTAS DE GESTIÓN DE REPORTES PENDIENTES (SOFT DELETE)
// ============================================================

/**
 * GET /api/reportes/pendientes
 * Obtener reportes generados pero no exportados
 */
router.get('/pendientes', reporteController.obtenerReportesPendientes);

/**
 * GET /api/reportes/pendientes/:id
 * Obtener un reporte específico por ID
 */
router.get('/pendientes/:id', reporteController.obtenerReportePorId);

/**
 * PUT /api/reportes/pendientes/:id
 * Actualizar un reporte existente
 * Body: { tipoReporte, periodoInicio, periodoFin, datos }
 */
router.put('/pendientes/:id', reporteController.actualizarReporte);

/**
 * DELETE /api/reportes/pendientes/:id
 * SOFT DELETE - Eliminar lógicamente un reporte
 * NO borra de la BD, solo marca estadoReporte = 0
 */
router.delete('/pendientes/:id', reporteController.eliminarReporteLogico);

/**
 * PUT /api/reportes/pendientes/:id/restaurar
 * Restaurar un reporte eliminado lógicamente
 */
router.put('/pendientes/:id/restaurar', reporteController.restaurarReporte);

/**
 * GET /api/reportes/eliminados-logicos
 * Obtener reportes que fueron eliminados lógicamente
 * Para auditoría y restauración
 */
router.get('/eliminados-logicos', reporteController.obtenerReportesEliminadosLogicos);

/**
 * GET /api/reportes/estadisticas-reportes
 * Obtener estadísticas generales de reportes
 */
router.get('/estadisticas-reportes', reporteController.obtenerEstadisticasReportes);

module.exports = router;
