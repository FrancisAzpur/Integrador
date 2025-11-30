const RegistroModel = require('../models/RegistroModel');

class RegistroService {
    constructor() {
        this.registroModel = new RegistroModel();
    }

    async registrarEntrada(datosEntrada) {
        return await this.registroModel.registrarEntrada(datosEntrada);
    }

    async registrarSalida(registroId, empleadoSalidaId) {
        return await this.registroModel.registrarSalida(registroId, empleadoSalidaId);
    }

    async obtenerRegistrosActivos() {
        return await this.registroModel.getRegistrosActivos();
    }

    async obtenerTodosLosRegistros() {
        return await this.registroModel.getTodosLosRegistros();
    }

    async diagnosticarRegistro(registroId) {
        return await this.registroModel.diagnosticarRegistro(registroId);
    }
    
    async diagnosticarRegistrosBatch(filtros = {}) {
        return await this.registroModel.diagnosticarRegistrosBatch(filtros);
    }
}

module.exports = RegistroService;