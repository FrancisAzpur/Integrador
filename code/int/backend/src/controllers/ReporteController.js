// ============================================================
// ReporteController.js - CONTROLADOR DE REPORTES (Backend)
// Con soporte para Soft Delete
// ============================================================

const ReporteService = require('../services/ReporteService');
const ValidacionService = require('../services/ValidacionService');
const ReporteDAO = require('../daos/ReporteDAO');

class ReporteController {
    constructor() {
        this.reporteService = new ReporteService();
        this.validacionService = new ValidacionService();
        this.reporteDAO = new ReporteDAO();
    }

    /**
     * Generar reporte según tipo
     * POST /api/reportes/generar
     * Body: { tipo, fechaInicio, fechaFin, filtros }
     */
    generarReporte = async (req, res) => {
        try {
            const { tipo, fechaInicio, fechaFin, filtros = {} } = req.body;

            // Validar tipo de reporte
            const tiposValidos = ['ingresosGenerales', 'porFechas', 'estadisticos', 'maximosMinimos', 'registrosEliminados', 'utilidadStock'];
            if (!tipo || !tiposValidos.includes(tipo)) {
                return res.status(400).json({
                    success: false,
                    message: `Tipo de reporte inválido. Debe ser uno de: ${tiposValidos.join(', ')}`
                });
            }

            // Validar rango de fechas (solo para reportes que lo requieren)
            if (tipo !== 'registrosEliminados') {
                if (!fechaInicio || !fechaFin) {
                    return res.status(400).json({
                        success: false,
                        message: 'Fechas de inicio y fin son requeridas para este tipo de reporte'
                    });
                }

                const validacionFechas = this.validacionService.validarRangoFechas(fechaInicio, fechaFin);
                if (!validacionFechas.valido) {
                    return res.status(400).json({
                        success: false,
                        message: 'Validación de fechas fallida',
                        errores: validacionFechas.errores
                    });
                }
            }

            // Generar reporte
            const resultado = await this.reporteService.generarReporte(tipo, fechaInicio, fechaFin, filtros);

            res.json({
                success: true,
                message: 'Reporte generado exitosamente',
                data: resultado
            });

        } catch (error) {
            console.error('Error al generar reporte:', error);
            res.status(500).json({
                success: false,
                message: 'Error al generar reporte',
                error: error.message
            });
        }
    }

    /**
     * Obtener reporte de ingresos generales
     * GET /api/reportes/ingresos-generales
     * Query: fechaInicio, fechaFin OR mes, anio OR mesInicio, anioInicio, mesFin, anioFin
     */
    obtenerIngresosGenerales = async (req, res) => {
        try {
            let { fechaInicio, fechaFin, mes, anio, mesInicio, anioInicio, mesFin, anioFin } = req.query;

            // CASO 1: Filtro por mes específico
            if (mes && anio) {
                const rango = this.reporteService.convertirMesARangoFechas(parseInt(mes), parseInt(anio));
                fechaInicio = rango.fechaInicio;
                fechaFin = rango.fechaFin;
            }
            // CASO 2: Filtro por rango de meses
            else if (mesInicio && anioInicio && mesFin && anioFin) {
                const rango = this.reporteService.convertirRangoMesesARangoFechas(
                    { mes: parseInt(mesInicio), anio: parseInt(anioInicio) },
                    { mes: parseInt(mesFin), anio: parseInt(anioFin) }
                );
                fechaInicio = rango.fechaInicio;
                fechaFin = rango.fechaFin;
            }
            // CASO 3: Validar que existan fechas
            else if (!fechaInicio || !fechaFin) {
                return res.status(400).json({
                    success: false,
                    message: 'Debe proporcionar fechaInicio/fechaFin, mes/anio, o mesInicio/anioInicio/mesFin/anioFin'
                });
            }

            // ✅ VALIDACIONES ROBUSTAS
            // 1. Validar formato de fecha YYYY-MM-DD
            const regexFecha = /^\d{4}-\d{2}-\d{2}$/;
            if (!regexFecha.test(fechaInicio) || !regexFecha.test(fechaFin)) {
                return res.status(400).json({
                    success: false,
                    message: 'Formato de fecha inválido. Debe ser YYYY-MM-DD',
                    ejemplo: '2025-11-01'
                });
            }

            // 2. Validar que fechaInicio <= fechaFin
            if (new Date(fechaInicio) > new Date(fechaFin)) {
                return res.status(400).json({
                    success: false,
                    message: 'La fecha de inicio debe ser anterior o igual a la fecha de fin'
                });
            }

            // 3. Validar rango máximo (365 días)
            const dias = (new Date(fechaFin) - new Date(fechaInicio)) / (1000 * 60 * 60 * 24);
            if (dias > 365) {
                return res.status(400).json({
                    success: false,
                    message: 'El rango de fechas no puede exceder 365 días',
                    rangoActual: `${Math.ceil(dias)} días`
                });
            }

            // 4. Validar que las fechas sean válidas
            if (isNaN(new Date(fechaInicio).getTime()) || isNaN(new Date(fechaFin).getTime())) {
                return res.status(400).json({
                    success: false,
                    message: 'Las fechas proporcionadas no son válidas'
                });
            }

            const validacionFechas = this.validacionService.validarRangoFechas(fechaInicio, fechaFin);
            if (!validacionFechas.valido) {
                return res.status(400).json({
                    success: false,
                    message: 'Validación de fechas fallida',
                    errores: validacionFechas.errores
                });
            }

            const resultado = await this.reporteService.generarReporteIngresosGenerales(fechaInicio, fechaFin);

            res.json({
                success: true,
                data: resultado
            });

        } catch (error) {
            console.error('Error al obtener ingresos generales:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener ingresos generales',
                error: error.message
            });
        }
    }

    /**
     * Obtener reporte por fechas
     * GET /api/reportes/por-fechas
     * Query: fechaInicio, fechaFin OR mes, anio OR mesInicio, anioInicio, mesFin, anioFin
     */
    obtenerReporteFechas = async (req, res) => {
        try {
            let { fechaInicio, fechaFin, mes, anio, mesInicio, anioInicio, mesFin, anioFin } = req.query;

            if (mes && anio) {
                const rango = this.reporteService.convertirMesARangoFechas(parseInt(mes), parseInt(anio));
                fechaInicio = rango.fechaInicio;
                fechaFin = rango.fechaFin;
            } else if (mesInicio && anioInicio && mesFin && anioFin) {
                const rango = this.reporteService.convertirRangoMesesARangoFechas(
                    { mes: parseInt(mesInicio), anio: parseInt(anioInicio) },
                    { mes: parseInt(mesFin), anio: parseInt(anioFin) }
                );
                fechaInicio = rango.fechaInicio;
                fechaFin = rango.fechaFin;
            } else if (!fechaInicio || !fechaFin) {
                return res.status(400).json({
                    success: false,
                    message: 'Debe proporcionar fechaInicio/fechaFin, mes/anio, o mesInicio/anioInicio/mesFin/anioFin'
                });
            }

            // ✅ VALIDACIONES ROBUSTAS
            const regexFecha = /^\d{4}-\d{2}-\d{2}$/;
            if (!regexFecha.test(fechaInicio) || !regexFecha.test(fechaFin)) {
                return res.status(400).json({
                    success: false,
                    message: 'Formato de fecha inválido. Debe ser YYYY-MM-DD'
                });
            }

            if (new Date(fechaInicio) > new Date(fechaFin)) {
                return res.status(400).json({
                    success: false,
                    message: 'La fecha de inicio debe ser anterior o igual a la fecha de fin'
                });
            }

            const dias = (new Date(fechaFin) - new Date(fechaInicio)) / (1000 * 60 * 60 * 24);
            if (dias > 365) {
                return res.status(400).json({
                    success: false,
                    message: 'El rango de fechas no puede exceder 365 días'
                });
            }

            const validacionFechas = this.validacionService.validarRangoFechas(fechaInicio, fechaFin);
            if (!validacionFechas.valido) {
                return res.status(400).json({
                    success: false,
                    message: 'Validación de fechas fallida',
                    errores: validacionFechas.errores
                });
            }

            const resultado = await this.reporteService.generarReportePorFechas(fechaInicio, fechaFin);

            res.json({
                success: true,
                data: resultado
            });

        } catch (error) {
            console.error('Error al obtener reporte por fechas:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener reporte por fechas',
                error: error.message
            });
        }
    }

    /**
     * Obtener indicadores estadísticos
     * GET /api/reportes/estadisticos
     * Query: fechaInicio, fechaFin OR mes, anio OR mesInicio, anioInicio, mesFin, anioFin
     */
    obtenerEstadisticos = async (req, res) => {
        try {
            let { fechaInicio, fechaFin, mes, anio, mesInicio, anioInicio, mesFin, anioFin } = req.query;

            if (mes && anio) {
                const rango = this.reporteService.convertirMesARangoFechas(parseInt(mes), parseInt(anio));
                fechaInicio = rango.fechaInicio;
                fechaFin = rango.fechaFin;
            } else if (mesInicio && anioInicio && mesFin && anioFin) {
                const rango = this.reporteService.convertirRangoMesesARangoFechas(
                    { mes: parseInt(mesInicio), anio: parseInt(anioInicio) },
                    { mes: parseInt(mesFin), anio: parseInt(anioFin) }
                );
                fechaInicio = rango.fechaInicio;
                fechaFin = rango.fechaFin;
            } else if (!fechaInicio || !fechaFin) {
                return res.status(400).json({
                    success: false,
                    message: 'Debe proporcionar fechaInicio/fechaFin, mes/anio, o mesInicio/anioInicio/mesFin/anioFin'
                });
            }

            // ✅ VALIDACIONES ROBUSTAS
            const regexFecha = /^\d{4}-\d{2}-\d{2}$/;
            if (!regexFecha.test(fechaInicio) || !regexFecha.test(fechaFin)) {
                return res.status(400).json({
                    success: false,
                    message: 'Formato de fecha inválido. Debe ser YYYY-MM-DD'
                });
            }

            if (new Date(fechaInicio) > new Date(fechaFin)) {
                return res.status(400).json({
                    success: false,
                    message: 'La fecha de inicio debe ser anterior o igual a la fecha de fin'
                });
            }

            const dias = (new Date(fechaFin) - new Date(fechaInicio)) / (1000 * 60 * 60 * 24);
            if (dias > 365) {
                return res.status(400).json({
                    success: false,
                    message: 'El rango de fechas no puede exceder 365 días'
                });
            }

            const validacionFechas = this.validacionService.validarRangoFechas(fechaInicio, fechaFin);
            if (!validacionFechas.valido) {
                return res.status(400).json({
                    success: false,
                    message: 'Validación de fechas fallida',
                    errores: validacionFechas.errores
                });
            }

            const resultado = await this.reporteService.generarReporteEstadisticos(fechaInicio, fechaFin);

            res.json({
                success: true,
                data: resultado
            });

        } catch (error) {
            console.error('Error al obtener estadísticos:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener estadísticos',
                error: error.message
            });
        }
    }

    /**
     * Obtener máximos y mínimos
     * GET /api/reportes/maximos-minimos
     * Query: fechaInicio, fechaFin OR mes, anio OR mesInicio, anioInicio, mesFin, anioFin
     */
    obtenerMaximosMinimos = async (req, res) => {
        try {
            let { fechaInicio, fechaFin, mes, anio, mesInicio, anioInicio, mesFin, anioFin } = req.query;

            if (mes && anio) {
                const rango = this.reporteService.convertirMesARangoFechas(parseInt(mes), parseInt(anio));
                fechaInicio = rango.fechaInicio;
                fechaFin = rango.fechaFin;
            } else if (mesInicio && anioInicio && mesFin && anioFin) {
                const rango = this.reporteService.convertirRangoMesesARangoFechas(
                    { mes: parseInt(mesInicio), anio: parseInt(anioInicio) },
                    { mes: parseInt(mesFin), anio: parseInt(anioFin) }
                );
                fechaInicio = rango.fechaInicio;
                fechaFin = rango.fechaFin;
            } else if (!fechaInicio || !fechaFin) {
                return res.status(400).json({
                    success: false,
                    message: 'Debe proporcionar fechaInicio/fechaFin, mes/anio, o mesInicio/anioInicio/mesFin/anioFin'
                });
            }

            // ✅ VALIDACIONES ROBUSTAS
            const regexFecha = /^\d{4}-\d{2}-\d{2}$/;
            if (!regexFecha.test(fechaInicio) || !regexFecha.test(fechaFin)) {
                return res.status(400).json({
                    success: false,
                    message: 'Formato de fecha inválido. Debe ser YYYY-MM-DD'
                });
            }

            if (new Date(fechaInicio) > new Date(fechaFin)) {
                return res.status(400).json({
                    success: false,
                    message: 'La fecha de inicio debe ser anterior o igual a la fecha de fin'
                });
            }

            const dias = (new Date(fechaFin) - new Date(fechaInicio)) / (1000 * 60 * 60 * 24);
            if (dias > 365) {
                return res.status(400).json({
                    success: false,
                    message: 'El rango de fechas no puede exceder 365 días'
                });
            }

            const validacionFechas = this.validacionService.validarRangoFechas(fechaInicio, fechaFin);
            if (!validacionFechas.valido) {
                return res.status(400).json({
                    success: false,
                    message: 'Validación de fechas fallida',
                    errores: validacionFechas.errores
                });
            }

            const resultado = await this.reporteService.generarReporteMaximosMinimos(fechaInicio, fechaFin);

            res.json({
                success: true,
                data: resultado
            });

        } catch (error) {
            console.error('Error al obtener máximos y mínimos:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener máximos y mínimos',
                error: error.message
            });
        }
    }

    /**
     * Obtener utilidad y disponibilidad
     * GET /api/reportes/utilidad-stock
     * Query: fechaInicio, fechaFin OR mes, anio OR mesInicio, anioInicio, mesFin, anioFin
     */
    obtenerUtilidadStock = async (req, res) => {
        try {
            let { fechaInicio, fechaFin, mes, anio, mesInicio, anioInicio, mesFin, anioFin } = req.query;

            if (mes && anio) {
                const rango = this.reporteService.convertirMesARangoFechas(parseInt(mes), parseInt(anio));
                fechaInicio = rango.fechaInicio;
                fechaFin = rango.fechaFin;
            } else if (mesInicio && anioInicio && mesFin && anioFin) {
                const rango = this.reporteService.convertirRangoMesesARangoFechas(
                    { mes: parseInt(mesInicio), anio: parseInt(anioInicio) },
                    { mes: parseInt(mesFin), anio: parseInt(anioFin) }
                );
                fechaInicio = rango.fechaInicio;
                fechaFin = rango.fechaFin;
            } else if (!fechaInicio || !fechaFin) {
                return res.status(400).json({
                    success: false,
                    message: 'Debe proporcionar fechaInicio/fechaFin, mes/anio, o mesInicio/anioInicio/mesFin/anioFin'
                });
            }

            const validacionFechas = this.validacionService.validarRangoFechas(fechaInicio, fechaFin);
            if (!validacionFechas.valido) {
                return res.status(400).json({
                    success: false,
                    message: 'Validación de fechas fallida',
                    errores: validacionFechas.errores
                });
            }

            const resultado = await this.reporteService.generarReporteUtilidadStock(fechaInicio, fechaFin);

            res.json({
                success: true,
                data: resultado
            });

        } catch (error) {
            console.error('Error al obtener utilidad y stock:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener utilidad y stock',
                error: error.message
            });
        }
    }

    /**
     * Obtener registros eliminados (auditoría)
     * GET /api/reportes/registros-eliminados
     */
    obtenerRegistrosEliminados = async (req, res) => {
        try {
            const { fechaInicio, fechaFin, tipoVehiculo, operario } = req.query;
            
            // Construir objeto de filtros
            const filtros = {};
            if (tipoVehiculo) filtros.tipoVehiculo = tipoVehiculo;
            if (operario) filtros.operario = operario;
            
            const resultado = await this.reporteService.generarReporteRegistrosEliminados(fechaInicio, fechaFin, filtros);

            res.json({
                success: true,
                data: resultado
            });

        } catch (error) {
            console.error('Error al obtener registros eliminados:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener registros eliminados',
                error: error.message
            });
        }
    }

    // ============================================================
    // MÉTODOS PARA GESTIÓN DE REPORTES PENDIENTES (SOFT DELETE)
    // ============================================================

    /**
     * Obtener reportes pendientes (generados pero no exportados)
     * GET /api/reportes/pendientes
     */
    obtenerReportesPendientes = async (req, res) => {
        try {
            const reportes = await this.reporteDAO.obtenerReportesPendientes();
            
            res.json({
                success: true,
                message: 'Reportes pendientes obtenidos exitosamente',
                data: reportes,
                total: reportes.length
            });
        } catch (error) {
            console.error('Error al obtener reportes pendientes:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener reportes pendientes',
                error: error.message
            });
        }
    }

    /**
     * Obtener un reporte específico por ID
     * GET /api/reportes/pendientes/:id
     */
    obtenerReportePorId = async (req, res) => {
        try {
            const { id } = req.params;
            
            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de reporte inválido'
                });
            }

            const reporte = await this.reporteDAO.obtenerReportePorId(parseInt(id));
            
            if (!reporte) {
                return res.status(404).json({
                    success: false,
                    message: 'Reporte no encontrado'
                });
            }

            res.json({
                success: true,
                data: reporte
            });
        } catch (error) {
            console.error('Error al obtener reporte:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener reporte',
                error: error.message
            });
        }
    }

    /**
     * Actualizar un reporte existente
     * PUT /api/reportes/pendientes/:id
     * Body: { tipoReporte, periodoInicio, periodoFin, datos }
     */
    actualizarReporte = async (req, res) => {
        try {
            const { id } = req.params;
            const datos = req.body;
            
            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de reporte inválido'
                });
            }

            // Verificar que el reporte existe y está activo
            const reporteExistente = await this.reporteDAO.obtenerReportePorId(parseInt(id));
            if (!reporteExistente) {
                return res.status(404).json({
                    success: false,
                    message: 'Reporte no encontrado'
                });
            }

            if (reporteExistente.estadoReporte === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'No se puede editar un reporte eliminado'
                });
            }

            await this.reporteDAO.actualizarReporte(parseInt(id), datos);

            res.json({
                success: true,
                message: 'Reporte actualizado exitosamente'
            });
        } catch (error) {
            console.error('Error al actualizar reporte:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar reporte',
                error: error.message
            });
        }
    }

    /**
     * SOFT DELETE - Eliminar lógicamente un reporte
     * DELETE /api/reportes/pendientes/:id
     * NO usa DELETE FROM, usa UPDATE para setear estadoReporte = 0
     */
    eliminarReporteLogico = async (req, res) => {
        try {
            const { id } = req.params;
            const usuarioId = req.user?.id; // ID del usuario autenticado
            
            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de reporte inválido'
                });
            }

            // Verificar que el reporte existe
            const reporteExistente = await this.reporteDAO.obtenerReportePorId(parseInt(id));
            if (!reporteExistente) {
                return res.status(404).json({
                    success: false,
                    message: 'Reporte no encontrado'
                });
            }

            if (reporteExistente.estadoReporte === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'El reporte ya fue eliminado anteriormente'
                });
            }

            // Soft Delete: UPDATE en lugar de DELETE
            await this.reporteDAO.eliminarLogico(parseInt(id), usuarioId || null);

            res.json({
                success: true,
                message: 'Reporte eliminado exitosamente (soft delete)'
            });
        } catch (error) {
            console.error('Error al eliminar reporte:', error);
            res.status(500).json({
                success: false,
                message: 'Error al eliminar reporte',
                error: error.message
            });
        }
    }

    /**
     * Restaurar un reporte eliminado
     * PUT /api/reportes/pendientes/:id/restaurar
     */
    restaurarReporte = async (req, res) => {
        try {
            const { id } = req.params;
            
            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de reporte inválido'
                });
            }

            // Verificar que el reporte existe
            const reporteExistente = await this.reporteDAO.obtenerReportePorId(parseInt(id));
            if (!reporteExistente) {
                return res.status(404).json({
                    success: false,
                    message: 'Reporte no encontrado'
                });
            }

            if (reporteExistente.estadoReporte === 1) {
                return res.status(400).json({
                    success: false,
                    message: 'El reporte ya está activo'
                });
            }

            await this.reporteDAO.restaurarReporte(parseInt(id));

            res.json({
                success: true,
                message: 'Reporte restaurado exitosamente'
            });
        } catch (error) {
            console.error('Error al restaurar reporte:', error);
            res.status(500).json({
                success: false,
                message: 'Error al restaurar reporte',
                error: error.message
            });
        }
    }

    /**
     * Obtener reportes eliminados (para auditoría y restauración)
     * GET /api/reportes/eliminados-logicos
     */
    obtenerReportesEliminadosLogicos = async (req, res) => {
        try {
            const reportes = await this.reporteDAO.obtenerReportesEliminados();
            
            res.json({
                success: true,
                message: 'Reportes eliminados obtenidos exitosamente',
                data: reportes,
                total: reportes.length
            });
        } catch (error) {
            console.error('Error al obtener reportes eliminados:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener reportes eliminados',
                error: error.message
            });
        }
    }

    /**
     * Obtener estadísticas de reportes
     * GET /api/reportes/estadisticas-reportes
     */
    obtenerEstadisticasReportes = async (req, res) => {
        try {
            const estadisticas = await this.reporteDAO.obtenerEstadisticas();
            
            res.json({
                success: true,
                data: estadisticas
            });
        } catch (error) {
            console.error('Error al obtener estadísticas:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener estadísticas de reportes',
                error: error.message
            });
        }
    }
}

module.exports = ReporteController;
