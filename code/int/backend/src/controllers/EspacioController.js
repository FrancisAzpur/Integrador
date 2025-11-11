// ============================================================
// EspacioController.js - Controlador de Espacios
// backend/src/controllers/EspacioController.js
// ============================================================

const EspacioService = require('../services/EspacioService');
const espacioService = new EspacioService();

class EspacioController {
    // ==========================================
    // OBTENER TODOS LOS ESPACIOS
    // ==========================================
    async obtenerEspacios(req, res) {
        try {
            console.log('📋 Controller: Solicitando lista de espacios...');
            
            const espacios = await espacioService.obtenerTodosEspacios();
            
            console.log(`✅ Controller: ${espacios.length} espacios encontrados`);
            
            res.status(200).json({
                success: true,
                data: espacios,
                total: espacios.length
            });
            
        } catch (error) {
            console.error('❌ Error en obtenerEspacios:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener los espacios',
                error: error.message
            });
        }
    }

    // ==========================================
    // OBTENER ESPACIOS LIBRES
    // ==========================================
    async obtenerEspaciosLibres(req, res) {
        try {
            const espaciosLibres = await espacioService.obtenerEspaciosLibres();
            
            res.status(200).json({
                success: true,
                data: espaciosLibres,
                total: espaciosLibres.length
            });
            
        } catch (error) {
            console.error('❌ Error en obtenerEspaciosLibres:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener espacios libres',
                error: error.message
            });
        }
    }

    // ==========================================
    // ACTUALIZAR ESTADO DE UN ESPACIO
    // ==========================================
    async actualizarEspacio(req, res) {
        try {
            const { id } = req.params;
            const { estadoEspacio } = req.body;

            console.log(`🔄 Controller: Actualizando espacio ${id} a estado: ${estadoEspacio}`);

            if (!estadoEspacio || !['libre', 'ocupado'].includes(estadoEspacio)) {
                return res.status(400).json({
                    success: false,
                    message: 'Estado inválido. Debe ser "libre" u "ocupado"'
                });
            }

            const resultado = await espacioService.actualizarEstadoEspacio(id, estadoEspacio);

            res.status(200).json({
                success: true,
                message: `Espacio actualizado a ${estadoEspacio}`,
                data: resultado
            });

        } catch (error) {
            console.error('❌ Error en actualizarEspacio:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar el espacio',
                error: error.message
            });
        }
    }

    // ==========================================
    // ACTUALIZAR MÚLTIPLES ESPACIOS (MASIVO)
    // ==========================================
    async actualizarMasivo(req, res) {
        try {
            const { espacios } = req.body;

            console.log(`💾 Controller: Actualizando ${espacios?.length} espacios...`);

            if (!espacios || !Array.isArray(espacios)) {
                return res.status(400).json({
                    success: false,
                    message: 'Se requiere un array de espacios'
                });
            }

            const resultados = await espacioService.actualizarEspaciosMasivo(espacios);

            res.status(200).json({
                success: true,
                message: 'Espacios actualizados correctamente',
                data: resultados
            });

        } catch (error) {
            console.error('❌ Error en actualizarMasivo:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar espacios masivamente',
                error: error.message
            });
        }
    }

    // ==========================================
    // LIBERAR TODOS LOS ESPACIOS
    // ==========================================
    async liberarTodos(req, res) {
        try {
            console.log('🅿️ Controller: Liberando todos los espacios...');

            const resultado = await espacioService.liberarTodosEspacios();

            res.status(200).json({
                success: true,
                message: 'Todos los espacios han sido liberados',
                data: resultado
            });

        } catch (error) {
            console.error('❌ Error en liberarTodos:', error);
            res.status(500).json({
                success: false,
                message: 'Error al liberar los espacios',
                error: error.message
            });
        }
    }
}

module.exports = new EspacioController();
