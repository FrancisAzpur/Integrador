// ============================================================
// ReporteDAO.js - DAO para gestión de Reportes con Soft Delete
// backend/src/daos/ReporteDAO.js
// ============================================================

const BaseDAO = require('./BaseDAO');

class ReporteDAO extends BaseDAO {
    constructor() {
        super('Reportes');
    }

    /**
     * ✅ Obtener todos los reportes activos (estadoReporte = 1)
     * @returns {Promise<Array>} Lista de reportes activos
     */
    async obtenerReportesActivos() {
        const sql = `
            SELECT 
                r.id,
                r.tipoReporte,
                r.fechaGeneracion,
                r.periodoInicio,
                r.periodoFin,
                r.usuarioGeneradorId,
                u.nombreCompleto as generadoPor
            FROM Reportes r
            LEFT JOIN Usuarios u ON r.usuarioGeneradorId = u.id
            WHERE r.estadoReporte = 1
            ORDER BY r.fechaGeneracion DESC
        `;
        return await this.ejecutarQuery(sql);
    }

    /**
     * ✅ Obtener reportes pendientes (generados pero sin exportar)
     * Estos son reportes activos que pueden ser editados o eliminados lógicamente
     * @returns {Promise<Array>} Lista de reportes pendientes
     */
    async obtenerReportesPendientes() {
        const sql = `
            SELECT 
                r.id,
                r.tipoReporte,
                r.fechaGeneracion,
                r.periodoInicio,
                r.periodoFin,
                r.usuarioGeneradorId,
                u.nombreCompleto as generadoPor,
                r.estadoReporte
            FROM Reportes r
            LEFT JOIN Usuarios u ON r.usuarioGeneradorId = u.id
            WHERE r.estadoReporte = 1
            ORDER BY r.fechaGeneracion DESC
        `;
        return await this.ejecutarQuery(sql);
    }

    /**
     * ✅ Obtener un reporte por ID (incluyendo datos)
     * @param {Number} id - ID del reporte
     * @returns {Promise<Object>} Reporte con todos sus datos
     */
    async obtenerReportePorId(id) {
        const sql = `
            SELECT 
                r.*,
                u.nombreCompleto as generadoPor
            FROM Reportes r
            LEFT JOIN Usuarios u ON r.usuarioGeneradorId = u.id
            WHERE r.id = ?
        `;
        const resultados = await this.ejecutarQuery(sql, [id]);
        return resultados[0];
    }

    /**
     * ✅ Crear un nuevo reporte
     * @param {Object} datos - Datos del reporte
     * @param {String} datos.tipoReporte - Tipo del reporte
     * @param {Date} datos.periodoInicio - Fecha inicio del período
     * @param {Date} datos.periodoFin - Fecha fin del período
     * @param {Object} datos.datos - Datos JSON del reporte
     * @param {Number} datos.usuarioGeneradorId - ID del usuario que genera
     * @returns {Promise<Object>} Resultado de la inserción
     */
    async crearReporte(datos) {
        const sql = `
            INSERT INTO Reportes (
                tipoReporte, 
                fechaGeneracion, 
                periodoInicio, 
                periodoFin, 
                datos, 
                usuarioGeneradorId,
                estadoReporte
            ) VALUES (?, NOW(), ?, ?, ?, ?, 1)
        `;
        const params = [
            datos.tipoReporte,
            datos.periodoInicio,
            datos.periodoFin,
            JSON.stringify(datos.datos || {}),
            datos.usuarioGeneradorId
        ];
        return await this.ejecutarQuery(sql, params);
    }

    /**
     * ✅ Actualizar datos de un reporte
     * @param {Number} id - ID del reporte
     * @param {Object} datos - Datos a actualizar
     * @returns {Promise<Object>} Resultado de la actualización
     */
    async actualizarReporte(id, datos) {
        const campos = [];
        const valores = [];

        if (datos.tipoReporte !== undefined) {
            campos.push('tipoReporte = ?');
            valores.push(datos.tipoReporte);
        }
        if (datos.periodoInicio !== undefined) {
            campos.push('periodoInicio = ?');
            valores.push(datos.periodoInicio);
        }
        if (datos.periodoFin !== undefined) {
            campos.push('periodoFin = ?');
            valores.push(datos.periodoFin);
        }
        if (datos.datos !== undefined) {
            campos.push('datos = ?');
            valores.push(JSON.stringify(datos.datos));
        }

        if (campos.length === 0) {
            throw new Error('No hay campos para actualizar');
        }

        valores.push(id);
        const sql = `UPDATE Reportes SET ${campos.join(', ')} WHERE id = ? AND estadoReporte = 1`;
        return await this.ejecutarQuery(sql, valores);
    }

    /**
     * ✅ SOFT DELETE - Eliminar lógicamente un reporte
     * NO usa DELETE FROM, usa UPDATE para setear estadoReporte = 0
     * @param {Number} id - ID del reporte a eliminar
     * @param {Number} usuarioId - ID del usuario que elimina
     * @returns {Promise<Object>} Resultado de la operación
     */
    async eliminarLogico(id, usuarioId) {
        const sql = `
            UPDATE Reportes 
            SET 
                estadoReporte = 0,
                fechaEliminacion = NOW(),
                eliminadoPor = ?
            WHERE id = ? AND estadoReporte = 1
        `;
        return await this.ejecutarQuery(sql, [usuarioId, id]);
    }

    /**
     * ✅ Restaurar un reporte eliminado lógicamente
     * @param {Number} id - ID del reporte a restaurar
     * @returns {Promise<Object>} Resultado de la operación
     */
    async restaurarReporte(id) {
        const sql = `
            UPDATE Reportes 
            SET 
                estadoReporte = 1,
                fechaEliminacion = NULL,
                eliminadoPor = NULL
            WHERE id = ? AND estadoReporte = 0
        `;
        return await this.ejecutarQuery(sql, [id]);
    }

    /**
     * ✅ Obtener reportes eliminados (estadoReporte = 0)
     * Para auditoría y posible restauración
     * @returns {Promise<Array>} Lista de reportes eliminados
     */
    async obtenerReportesEliminados() {
        const sql = `
            SELECT 
                r.id,
                r.tipoReporte,
                r.fechaGeneracion,
                r.periodoInicio,
                r.periodoFin,
                r.fechaEliminacion,
                u1.nombreCompleto as generadoPor,
                u2.nombreCompleto as eliminadoPorNombre
            FROM Reportes r
            LEFT JOIN Usuarios u1 ON r.usuarioGeneradorId = u1.id
            LEFT JOIN Usuarios u2 ON r.eliminadoPor = u2.id
            WHERE r.estadoReporte = 0
            ORDER BY r.fechaEliminacion DESC
        `;
        return await this.ejecutarQuery(sql);
    }

    /**
     * ✅ Obtener estadísticas de reportes
     * @returns {Promise<Object>} Estadísticas de reportes
     */
    async obtenerEstadisticas() {
        const sql = `
            SELECT 
                COUNT(*) as totalReportes,
                SUM(CASE WHEN estadoReporte = 1 THEN 1 ELSE 0 END) as reportesActivos,
                SUM(CASE WHEN estadoReporte = 0 THEN 1 ELSE 0 END) as reportesEliminados,
                COUNT(DISTINCT tipoReporte) as tiposDistintos
            FROM Reportes
        `;
        const resultados = await this.ejecutarQuery(sql);
        return resultados[0];
    }

    /**
     * ✅ Buscar reportes por tipo
     * @param {String} tipoReporte - Tipo de reporte a buscar
     * @param {Boolean} incluirEliminados - Si incluir eliminados (default: false)
     * @returns {Promise<Array>} Lista de reportes del tipo especificado
     */
    async buscarPorTipo(tipoReporte, incluirEliminados = false) {
        let sql = `
            SELECT 
                r.id,
                r.tipoReporte,
                r.fechaGeneracion,
                r.periodoInicio,
                r.periodoFin,
                r.estadoReporte,
                u.nombreCompleto as generadoPor
            FROM Reportes r
            LEFT JOIN Usuarios u ON r.usuarioGeneradorId = u.id
            WHERE r.tipoReporte = ?
        `;
        
        if (!incluirEliminados) {
            sql += ' AND r.estadoReporte = 1';
        }
        
        sql += ' ORDER BY r.fechaGeneracion DESC';
        
        return await this.ejecutarQuery(sql, [tipoReporte]);
    }

    /**
     * ✅ Buscar reportes por rango de fechas de generación
     * @param {String} fechaInicio - Fecha inicio (YYYY-MM-DD)
     * @param {String} fechaFin - Fecha fin (YYYY-MM-DD)
     * @returns {Promise<Array>} Lista de reportes en el rango
     */
    async buscarPorRangoFechas(fechaInicio, fechaFin) {
        const sql = `
            SELECT 
                r.id,
                r.tipoReporte,
                r.fechaGeneracion,
                r.periodoInicio,
                r.periodoFin,
                r.estadoReporte,
                u.nombreCompleto as generadoPor
            FROM Reportes r
            LEFT JOIN Usuarios u ON r.usuarioGeneradorId = u.id
            WHERE r.estadoReporte = 1
              AND DATE(r.fechaGeneracion) BETWEEN ? AND ?
            ORDER BY r.fechaGeneracion DESC
        `;
        return await this.ejecutarQuery(sql, [fechaInicio, fechaFin]);
    }
}

module.exports = ReporteDAO;
