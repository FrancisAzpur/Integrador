// ============================================================
// ClienteService.js - Servicio de lógica de negocio de Clientes
// backend/src/services/ClienteService.js
// ============================================================

const ClienteModel = require('../models/ClienteModel');

class ClienteService {
    constructor() {
        this.clienteModel = new ClienteModel();
    }

    // ==========================================
    // OBTENER TODOS LOS CLIENTES
    // ==========================================
    async obtenerTodos() {
        return await this.clienteModel.obtenerTodos();
    }

    // ==========================================
    // OBTENER CLIENTE POR ID
    // ==========================================
    async obtenerPorId(id) {
        return await this.clienteModel.obtenerPorId(id);
    }

    // ==========================================
    // BUSCAR CLIENTE POR DNI
    // ==========================================
    async buscarPorDni(dni) {
        return await this.clienteModel.buscarPorDni(dni);
    }

    // ==========================================
    // CREAR CLIENTE
    // ==========================================
    async crear(datosCliente) {
        return await this.clienteModel.crear(datosCliente);
    }

    // ==========================================
    // ACTUALIZAR CLIENTE
    // ==========================================
    async actualizar(id, datosCliente) {
        return await this.clienteModel.actualizar(id, datosCliente);
    }

    // ==========================================
    // ELIMINAR CLIENTE
    // ==========================================
    async eliminar(id) {
        return await this.clienteModel.eliminar(id);
    }
}

module.exports = ClienteService;
