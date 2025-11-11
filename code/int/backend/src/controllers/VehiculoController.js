// ============================================================
// VehiculoController.js - Controlador de Vehículos
// backend/src/controllers/VehiculoController.js
// ============================================================

const VehiculoService = require('../services/VehiculoService');

class VehiculoController {
    constructor() {
        this.vehiculoService = new VehiculoService();
    }

    // ==========================================
    // OBTENER TODOS LOS VEHÍCULOS
    // ==========================================
    obtenerVehiculos = async (req, res) => {
        try {
            console.log('📋 GET /api/vehiculos - Solicitando todos los vehículos');
            const vehiculos = await this.vehiculoService.obtenerTodos();
            
            res.json({
                success: true,
                data: vehiculos,
                total: vehiculos.length
            });
        } catch (error) {
            console.error('❌ Error al obtener vehículos:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener vehículos: ' + error.message
            });
        }
    }

    // ==========================================
    // OBTENER VEHÍCULO POR ID
    // ==========================================
    obtenerVehiculoPorId = async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`📋 GET /api/vehiculos/${id}`);
            
            const vehiculo = await this.vehiculoService.obtenerPorId(id);
            
            res.json({
                success: true,
                data: vehiculo
            });
        } catch (error) {
            console.error('❌ Error:', error);
            
            if (error.message.includes('no encontrado')) {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }
            
            res.status(500).json({
                success: false,
                message: 'Error al obtener vehículo: ' + error.message
            });
        }
    }

    // ==========================================
    // BUSCAR VEHÍCULO POR PLACA
    // ==========================================
    buscarPorPlaca = async (req, res) => {
        try {
            const { placa } = req.params;
            console.log(`🔍 GET /api/vehiculos/placa/${placa}`);
            
            const vehiculo = await this.vehiculoService.buscarPorPlaca(placa);
            
            if (!vehiculo) {
                return res.status(404).json({
                    success: false,
                    message: `Vehículo con placa ${placa} no encontrado`
                });
            }
            
            res.json({
                success: true,
                data: vehiculo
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
    // OBTENER VEHÍCULOS POR CLIENTE
    // ==========================================
    obtenerPorCliente = async (req, res) => {
        try {
            const { clienteId } = req.params;
            console.log(`📋 GET /api/vehiculos/cliente/${clienteId}`);
            
            const vehiculos = await this.vehiculoService.obtenerPorCliente(clienteId);
            
            res.json({
                success: true,
                data: vehiculos,
                total: vehiculos.length
            });
        } catch (error) {
            console.error('❌ Error:', error);
            
            if (error.message.includes('no encontrado')) {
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
    // CREAR VEHÍCULO
    // ==========================================
    crearVehiculo = async (req, res) => {
        try {
            console.log('📝 POST /api/vehiculos - Creando nuevo vehículo');
            const nuevoVehiculo = await this.vehiculoService.crear(req.body);
            
            res.status(201).json({
                success: true,
                message: 'Vehículo creado exitosamente',
                data: nuevoVehiculo
            });
        } catch (error) {
            console.error('❌ Error al crear vehículo:', error);
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    // ==========================================
    // ACTUALIZAR VEHÍCULO
    // ==========================================
    actualizarVehiculo = async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`🔄 PUT /api/vehiculos/${id} - Actualizando vehículo`);
            
            const vehiculoActualizado = await this.vehiculoService.actualizar(id, req.body);
            
            res.json({
                success: true,
                message: 'Vehículo actualizado exitosamente',
                data: vehiculoActualizado
            });
        } catch (error) {
            console.error('❌ Error al actualizar vehículo:', error);
            
            if (error.message.includes('no encontrado')) {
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
    // ELIMINAR VEHÍCULO
    // ==========================================
    eliminarVehiculo = async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`🗑️ DELETE /api/vehiculos/${id} - Eliminando vehículo`);
            
            await this.vehiculoService.eliminar(id);
            
            res.json({
                success: true,
                message: 'Vehículo eliminado exitosamente'
            });
        } catch (error) {
            console.error('❌ Error al eliminar vehículo:', error);
            
            if (error.message.includes('no encontrado')) {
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
}

module.exports = VehiculoController;
