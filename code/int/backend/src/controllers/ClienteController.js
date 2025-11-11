// ============================================================
// ClienteController.js - Controlador de Clientes
// backend/src/controllers/ClienteController.js
// ============================================================

const ClienteService = require('../services/ClienteService');

class ClienteController {
    constructor() {
        this.clienteService = new ClienteService();
    }

    // ==========================================
    // OBTENER TODOS LOS CLIENTES
    // ==========================================
    obtenerClientes = async (req, res) => {
        try {
            console.log('📋 GET /api/clientes - Solicitando todos los clientes');
            const clientes = await this.clienteService.obtenerTodos();
            
            res.json({
                success: true,
                data: clientes,
                total: clientes.length
            });
        } catch (error) {
            console.error('❌ Error al obtener clientes:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener clientes: ' + error.message
            });
        }
    }

    // ==========================================
    // OBTENER CLIENTE POR ID
    // ==========================================
    obtenerClientePorId = async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`📋 GET /api/clientes/${id}`);
            
            const cliente = await this.clienteService.obtenerPorId(id);
            
            res.json({
                success: true,
                data: cliente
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
                message: 'Error al obtener cliente: ' + error.message
            });
        }
    }

    // ==========================================
    // CREAR CLIENTE
    // ==========================================
    crearCliente = async (req, res) => {
        try {
            console.log('📝 POST /api/clientes - Creando nuevo cliente');
            const nuevoCliente = await this.clienteService.crear(req.body);
            
            res.status(201).json({
                success: true,
                message: 'Cliente creado exitosamente',
                data: nuevoCliente
            });
        } catch (error) {
            console.error('❌ Error al crear cliente:', error);
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    // ==========================================
    // ACTUALIZAR CLIENTE
    // ==========================================
    actualizarCliente = async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`🔄 PUT /api/clientes/${id} - Actualizando cliente`);
            
            const clienteActualizado = await this.clienteService.actualizar(id, req.body);
            
            res.json({
                success: true,
                message: 'Cliente actualizado exitosamente',
                data: clienteActualizado
            });
        } catch (error) {
            console.error('❌ Error al actualizar cliente:', error);
            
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
    // ELIMINAR CLIENTE
    // ==========================================
    eliminarCliente = async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`🗑️ DELETE /api/clientes/${id} - Eliminando cliente`);
            
            await this.clienteService.eliminar(id);
            
            res.json({
                success: true,
                message: 'Cliente eliminado exitosamente'
            });
        } catch (error) {
            console.error('❌ Error al eliminar cliente:', error);
            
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

module.exports = ClienteController;
