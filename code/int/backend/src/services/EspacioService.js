// ============================================================
// EspacioService.js - Lógica de negocio de Espacios
// backend/src/services/EspacioService.js
// ============================================================
// backend/src/services/EspacioService.js
const EspacioDAO = require('../daos/EspacioDAO');

class EspacioService {
    constructor() {
        this.espacioDAO = new EspacioDAO();
    }

    async obtenerTodosEspacios() {
        try {
            console.log('🔍 Service: Obteniendo todos los espacios con detalle...');
            const espacios = await this.espacioDAO.obtenerTodosConDetalle();
            console.log(`✅ Service: ${espacios.length} espacios obtenidos`);
            return espacios;
        } catch (error) {
            console.error('❌ Service: Error al obtener espacios:', error);
            throw error;
        }
    }

    async obtenerEspaciosLibres() {
        return await this.espacioDAO.obtenerEspaciosLibres();
    }

    async actualizarEstadoEspacio(id, nuevoEstado) {
        console.log(`🔄 Service: Actualizando espacio ${id} a ${nuevoEstado}`);
        return await this.espacioDAO.actualizarEstado(id, nuevoEstado);
    }

    async liberarTodosEspacios() {
        console.log('🅿️ Service: Liberando todos los espacios...');
        return await this.espacioDAO.liberarTodos();
    }
}

module.exports = EspacioService;
