// ============================================================
// reportePendienteService.js - Servicio para gestión de reportes pendientes
// frontend/js/services/reportePendienteService.js
// ============================================================

const API_BASE_URL_PENDIENTES = window.API_BASE_URL || 'http://localhost:3000/api';

/**
 * Servicio para gestionar reportes pendientes con Soft Delete
 */
const ReportePendienteService = {
    /**
     * Obtener el token de autenticación
     */
    getAuthHeaders() {
        const token = sessionStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    },

    /**
     * Obtener todos los reportes pendientes (activos)
     * @returns {Promise<Object>} Lista de reportes pendientes
     */
    async obtenerReportesPendientes() {
        try {
            const response = await fetch(`${API_BASE_URL_PENDIENTES}/reportes/pendientes`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Error al obtener reportes pendientes');
            }

            return data;
        } catch (error) {
            console.error('Error en obtenerReportesPendientes:', error);
            throw error;
        }
    },

    /**
     * Obtener un reporte específico por ID
     * @param {Number} id - ID del reporte
     * @returns {Promise<Object>} Reporte con sus datos
     */
    async obtenerReportePorId(id) {
        try {
            const response = await fetch(`${API_BASE_URL_PENDIENTES}/reportes/pendientes/${id}`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Error al obtener reporte');
            }

            return data;
        } catch (error) {
            console.error('Error en obtenerReportePorId:', error);
            throw error;
        }
    },

    /**
     * Actualizar un reporte existente
     * @param {Number} id - ID del reporte
     * @param {Object} datos - Datos a actualizar
     * @returns {Promise<Object>} Resultado de la operación
     */
    async actualizarReporte(id, datos) {
        try {
            const response = await fetch(`${API_BASE_URL_PENDIENTES}/reportes/pendientes/${id}`, {
                method: 'PUT',
                headers: this.getAuthHeaders(),
                body: JSON.stringify(datos)
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Error al actualizar reporte');
            }

            return data;
        } catch (error) {
            console.error('Error en actualizarReporte:', error);
            throw error;
        }
    },

    /**
     * Eliminar lógicamente un reporte (Soft Delete)
     * NO borra de la BD, solo marca como inactivo
     * @param {Number} id - ID del reporte a eliminar
     * @returns {Promise<Object>} Resultado de la operación
     */
    async eliminarReporte(id) {
        try {
            const response = await fetch(`${API_BASE_URL_PENDIENTES}/reportes/pendientes/${id}`, {
                method: 'DELETE',
                headers: this.getAuthHeaders()
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Error al eliminar reporte');
            }

            return data;
        } catch (error) {
            console.error('Error en eliminarReporte:', error);
            throw error;
        }
    },

    /**
     * Restaurar un reporte eliminado
     * @param {Number} id - ID del reporte a restaurar
     * @returns {Promise<Object>} Resultado de la operación
     */
    async restaurarReporte(id) {
        try {
            const response = await fetch(`${API_BASE_URL_PENDIENTES}/reportes/pendientes/${id}/restaurar`, {
                method: 'PUT',
                headers: this.getAuthHeaders()
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Error al restaurar reporte');
            }

            return data;
        } catch (error) {
            console.error('Error en restaurarReporte:', error);
            throw error;
        }
    },

    /**
     * Obtener reportes eliminados lógicamente
     * @returns {Promise<Object>} Lista de reportes eliminados
     */
    async obtenerReportesEliminados() {
        try {
            const response = await fetch(`${API_BASE_URL_PENDIENTES}/reportes/eliminados-logicos`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Error al obtener reportes eliminados');
            }

            return data;
        } catch (error) {
            console.error('Error en obtenerReportesEliminados:', error);
            throw error;
        }
    },

    /**
     * Obtener estadísticas de reportes
     * @returns {Promise<Object>} Estadísticas
     */
    async obtenerEstadisticas() {
        try {
            const response = await fetch(`${API_BASE_URL_PENDIENTES}/reportes/estadisticas-reportes`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Error al obtener estadísticas');
            }

            return data;
        } catch (error) {
            console.error('Error en obtenerEstadisticas:', error);
            throw error;
        }
    },

    /**
     * Formatear fecha para mostrar
     * @param {String} fecha - Fecha en formato ISO
     * @returns {String} Fecha formateada
     */
    formatearFecha(fecha) {
        if (!fecha) return '-';
        const date = new Date(fecha);
        return date.toLocaleDateString('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    /**
     * Obtener nombre legible del tipo de reporte
     * @param {String} tipoReporte - Código del tipo
     * @returns {String} Nombre legible
     */
    obtenerNombreTipo(tipoReporte) {
        const tipos = {
            'ingresosGenerales': 'Ingresos Generales',
            'porFechas': 'Por Fechas',
            'estadisticos': 'Indicadores Estadísticos',
            'maximosMinimos': 'Máximos y Mínimos',
            'utilidadStock': 'Utilidad y Stock',
            'registrosEliminados': 'Registros Eliminados'
        };
        return tipos[tipoReporte] || tipoReporte;
    }
};

// Exportar para uso global
if (typeof window !== 'undefined') {
    window.ReportePendienteService = ReportePendienteService;
}

// Para módulos ES6
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ReportePendienteService;
}
