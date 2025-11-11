// ============================================================
// TarifaService.js - Servicio de lógica de negocio de Tarifas
// backend/src/services/TarifaService.js
// ============================================================

const TarifaModel = require('../models/TarifaModel');

class TarifaService {
    constructor() {
        this.tarifaModel = new TarifaModel();
    }

    // ==========================================
    // OBTENER TODAS LAS TARIFAS
    // ==========================================
    async obtenerTodas() {
        return await this.tarifaModel.obtenerTodas();
    }

    // ==========================================
    // OBTENER TARIFA POR ID
    // ==========================================
    async obtenerPorId(id) {
        return await this.tarifaModel.obtenerPorId(id);
    }

    // ==========================================
    // OBTENER TARIFA ACTUAL POR TIPO DE VEHÍCULO
    // ==========================================
    async obtenerTarifaActual(tipoVehiculoId) {
        return await this.tarifaModel.obtenerTarifaActual(tipoVehiculoId);
    }

    // ==========================================
    // OBTENER TARIFAS POR TIPO DE VEHÍCULO
    // ==========================================
    async obtenerPorTipoVehiculo(tipoVehiculoId) {
        return await this.tarifaModel.obtenerPorTipoVehiculo(tipoVehiculoId);
    }

    // ==========================================
    // CREAR TARIFA
    // ==========================================
    async crear(datosTarifa) {
        return await this.tarifaModel.crear(datosTarifa);
    }

    // ==========================================
    // ACTUALIZAR TARIFA
    // ==========================================
    async actualizar(id, datosTarifa) {
        return await this.tarifaModel.actualizar(id, datosTarifa);
    }

    // ==========================================
    // ELIMINAR TARIFA
    // ==========================================
    async eliminar(id) {
        return await this.tarifaModel.eliminar(id);
    }

    // ==========================================
    // CALCULAR COSTO DE ESTACIONAMIENTO
    // ==========================================
    async calcularCosto(tipoVehiculoId, horaEntrada, horaSalida) {
        return await this.tarifaModel.calcularCosto(tipoVehiculoId, horaEntrada, horaSalida);
    }
}

module.exports = TarifaService;
