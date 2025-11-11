// ============================================================
// TarifaController.js - Controlador de Tarifas
// backend/src/controllers/TarifaController.js
// ============================================================

const TarifaService = require('../services/TarifaService');

class TarifaController {
    constructor() {
        this.tarifaService = new TarifaService();
    }

    // ==========================================
    // OBTENER TODAS LAS TARIFAS
    // ==========================================
    obtenerTarifas = async (req, res) => {
        try {
            console.log('📋 GET /api/tarifas - Solicitando todas las tarifas');
            const tarifas = await this.tarifaService.obtenerTodas();
            
            res.json({
                success: true,
                data: tarifas,
                total: tarifas.length
            });
        } catch (error) {
            console.error('❌ Error al obtener tarifas:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener tarifas: ' + error.message
            });
        }
    }

    // ==========================================
    // OBTENER TARIFA POR ID
    // ==========================================
    obtenerTarifaPorId = async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`📋 GET /api/tarifas/${id}`);
            
            const tarifa = await this.tarifaService.obtenerPorId(id);
            
            res.json({
                success: true,
                data: tarifa
            });
        } catch (error) {
            console.error('❌ Error:', error);
            
            if (error.message.includes('no encontrada')) {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }
            
            res.status(500).json({
                success: false,
                message: 'Error al obtener tarifa: ' + error.message
            });
        }
    }

    // ==========================================
    // OBTENER TARIFA ACTUAL POR TIPO DE VEHÍCULO
    // ==========================================
    obtenerTarifaActual = async (req, res) => {
        try {
            const { tipoVehiculoId } = req.params;
            console.log(`📋 GET /api/tarifas/actual/${tipoVehiculoId}`);
            
            const tarifa = await this.tarifaService.obtenerTarifaActual(tipoVehiculoId);
            
            res.json({
                success: true,
                data: tarifa
            });
        } catch (error) {
            console.error('❌ Error:', error);
            
            if (error.message.includes('no encontrada') || error.message.includes('No hay tarifa')) {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }
            
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // ==========================================
    // OBTENER TARIFAS POR TIPO DE VEHÍCULO
    // ==========================================
    obtenerPorTipoVehiculo = async (req, res) => {
        try {
            const { tipoVehiculoId } = req.params;
            console.log(`📋 GET /api/tarifas/tipo/${tipoVehiculoId}`);
            
            const tarifas = await this.tarifaService.obtenerPorTipoVehiculo(tipoVehiculoId);
            
            res.json({
                success: true,
                data: tarifas,
                total: tarifas.length
            });
        } catch (error) {
            console.error('❌ Error:', error);
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // ==========================================
    // CREAR TARIFA
    // ==========================================
    crearTarifa = async (req, res) => {
        try {
            console.log('📝 POST /api/tarifas - Creando nueva tarifa');
            const nuevaTarifa = await this.tarifaService.crear(req.body);
            
            res.status(201).json({
                success: true,
                message: 'Tarifa creada exitosamente',
                data: nuevaTarifa
            });
        } catch (error) {
            console.error('❌ Error al crear tarifa:', error);
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    // ==========================================
    // ACTUALIZAR TARIFA
    // ==========================================
    actualizarTarifa = async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`🔄 PUT /api/tarifas/${id} - Actualizando tarifa`);
            
            const tarifaActualizada = await this.tarifaService.actualizar(id, req.body);
            
            res.json({
                success: true,
                message: 'Tarifa actualizada exitosamente',
                data: tarifaActualizada
            });
        } catch (error) {
            console.error('❌ Error al actualizar tarifa:', error);
            
            if (error.message.includes('no encontrada')) {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }
            
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    // ==========================================
    // ELIMINAR TARIFA
    // ==========================================
    eliminarTarifa = async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`🗑️ DELETE /api/tarifas/${id} - Eliminando tarifa`);
            
            await this.tarifaService.eliminar(id);
            
            res.json({
                success: true,
                message: 'Tarifa eliminada exitosamente'
            });
        } catch (error) {
            console.error('❌ Error al eliminar tarifa:', error);
            
            if (error.message.includes('no encontrada')) {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }
            
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // ==========================================
    // CALCULAR COSTO DE ESTACIONAMIENTO
    // ==========================================
    calcularCosto = async (req, res) => {
        try {
            const { tipoVehiculoId, horaEntrada, horaSalida } = req.body;
            console.log('💰 POST /api/tarifas/calcular - Calculando costo');
            
            if (!tipoVehiculoId || !horaEntrada || !horaSalida) {
                return res.status(400).json({
                    success: false,
                    message: 'Se requiere tipoVehiculoId, horaEntrada y horaSalida'
                });
            }
            
            const costo = await this.tarifaService.calcularCosto(tipoVehiculoId, horaEntrada, horaSalida);
            
            res.json({
                success: true,
                data: costo
            });
        } catch (error) {
            console.error('❌ Error al calcular costo:', error);
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }
}

module.exports = TarifaController;
