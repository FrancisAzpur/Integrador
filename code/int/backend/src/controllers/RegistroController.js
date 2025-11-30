const RegistroService = require('../services/RegistroService');

class RegistroController {
    constructor() {
        this.registroService = new RegistroService();
    }

    registrarEntrada = async (req, res) => {
        try {
            const {
                placa,
                espacioId,
                clienteEntradaId,
                // Datos opcionales para autocreación
                dni,
                telefono,
                nombre,
                primerApellido,
                segundoApellido,
                tipoVehiculoId
            } = req.body;
            // Corrige nombre de propiedad del middleware: authMiddleware asigna req.usuario
            const empleadoEntradaId = (req.usuario && req.usuario.id) || (req.user && req.user.id);
            if (!empleadoEntradaId) {
                return res.status(401).json({
                    success: false,
                    message: 'Usuario no autenticado (token faltante o inválido)'
                });
            }

            if (!placa || !espacioId) {
                return res.status(400).json({
                    success: false,
                    message: 'Placa y espacioId son requeridos'
                });
            }

            const registro = await this.registroService.registrarEntrada({
                placa,
                espacioId,
                empleadoEntradaId,
                clienteEntradaId,
                dni,
                telefono,
                nombre,
                primerApellido,
                segundoApellido,
                tipoVehiculoId
            });

            res.status(201).json({
                success: true,
                message: 'Entrada registrada exitosamente',
                data: registro
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    registrarSalida = async (req, res) => {
        try {
            const { id } = req.params;
            const empleadoSalidaId = (req.usuario && req.usuario.id) || (req.user && req.user.id);
            if (!empleadoSalidaId) {
                return res.status(401).json({
                    success: false,
                    message: 'Usuario no autenticado (token faltante o inválido)'
                });
            }

            const registro = await this.registroService.registrarSalida(id, empleadoSalidaId);

            res.json({
                success: true,
                message: 'Salida registrada exitosamente',
                data: registro
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    obtenerRegistrosActivos = async (req, res) => {
        try {
            const registros = await this.registroService.obtenerRegistrosActivos();
            res.json({
                success: true,
                data: registros,
                count: registros.length
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    obtenerTodosLosRegistros = async (req, res) => {
        try {
            const registros = await this.registroService.obtenerTodosLosRegistros();
            console.log('🔍 RegistroController - Primer registro:', registros[0]);
            res.json({
                success: true,
                data: registros,
                count: registros.length
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    diagnosticarRegistro = async (req, res) => {
        try {
            const { id } = req.params;
            const result = await this.registroService.diagnosticarRegistro(id);
            res.json(result);
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }
    async diagnosticarRegistrosBatch(req, res) {
        try {
            const { estado, fechaInicio, fechaFin } = req.query;
            const result = await this.registroService.diagnosticarRegistrosBatch({ estado, fechaInicio, fechaFin });
            res.json(result);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = RegistroController;