// ============================================================
// tarifaRoutes.js - Rutas de Tarifas
// backend/src/routes/tarifaRoutes.js
// ============================================================

const express = require('express');
const router = express.Router();
const TarifaController = require('../controllers/TarifaController');

const tarifaController = new TarifaController();

// ==========================================
// RUTAS DE TARIFAS
// ==========================================

// GET - Obtener todas las tarifas
router.get('/', tarifaController.obtenerTarifas);

// POST - Calcular costo de estacionamiento (DEBE IR ANTES de /:id)
router.post('/calcular', tarifaController.calcularCosto);

// GET - Obtener tarifa actual por tipo de vehículo (DEBE IR ANTES de /:id)
router.get('/actual/:tipoVehiculoId', tarifaController.obtenerTarifaActual);

// GET - Obtener tarifas por tipo de vehículo (DEBE IR ANTES de /:id)
router.get('/tipo/:tipoVehiculoId', tarifaController.obtenerPorTipoVehiculo);

// GET - Obtener tarifa por ID
router.get('/:id', tarifaController.obtenerTarifaPorId);

// POST - Crear nueva tarifa
router.post('/', tarifaController.crearTarifa);

// PUT - Actualizar tarifa
router.put('/:id', tarifaController.actualizarTarifa);

// DELETE - Eliminar tarifa
router.delete('/:id', tarifaController.eliminarTarifa);

module.exports = router;
