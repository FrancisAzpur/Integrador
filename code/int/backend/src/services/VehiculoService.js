// ============================================================
// VehiculoService.js - Servicio de lógica de negocio de Vehículos
// backend/src/services/VehiculoService.js
// ============================================================

const VehiculoModel = require('../models/VehiculoModel');

class VehiculoService {
    constructor() {
        this.vehiculoModel = new VehiculoModel();
    }

    // ==========================================
    // OBTENER TODOS LOS VEHÍCULOS
    // ==========================================
    async obtenerTodos() {
        return await this.vehiculoModel.obtenerTodos();
    }

    // ==========================================
    // OBTENER VEHÍCULO POR ID
    // ==========================================
    async obtenerPorId(id) {
        return await this.vehiculoModel.obtenerPorId(id);
    }

    // ==========================================
    // BUSCAR VEHÍCULO POR PLACA
    // ==========================================
    async buscarPorPlaca(placa) {
        return await this.vehiculoModel.buscarPorPlaca(placa);
    }

    // ==========================================
    // OBTENER VEHÍCULOS POR CLIENTE
    // ==========================================
    async obtenerPorCliente(clienteId) {
        return await this.vehiculoModel.obtenerPorCliente(clienteId);
    }

    // ==========================================
    // CREAR VEHÍCULO
    // ==========================================
    async crear(datosVehiculo) {
        return await this.vehiculoModel.crear(datosVehiculo);
    }

    // ==========================================
    // ACTUALIZAR VEHÍCULO
    // ==========================================
    async actualizar(id, datosVehiculo) {
        return await this.vehiculoModel.actualizar(id, datosVehiculo);
    }

    // ==========================================
    // ELIMINAR VEHÍCULO
    // ==========================================
    async eliminar(id) {
        return await this.vehiculoModel.eliminar(id);
    }
}

module.exports = VehiculoService;
