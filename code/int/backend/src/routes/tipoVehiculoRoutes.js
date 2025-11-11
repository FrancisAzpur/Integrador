// ============================================================
// tipoVehiculoRoutes.js - Rutas de Tipos de Vehículo
// backend/src/routes/tipoVehiculoRoutes.js
// ============================================================

const express = require('express');
const router = express.Router();
const TipoVehiculoDAO = require('../daos/TipoVehiculoDAO');
const tipoVehiculoDAO = new TipoVehiculoDAO();

// GET - Obtener todos los tipos de vehículo
router.get('/', async (req, res) => {
    try {
        const tipos = await tipoVehiculoDAO.obtenerTodos();
        res.status(200).json({
            success: true,
            data: tipos,
            total: tipos.length
        });
    } catch (error) {
        console.error('❌ Error al obtener tipos de vehículo:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener tipos de vehículo',
            error: error.message
        });
    }
});

module.exports = router;
