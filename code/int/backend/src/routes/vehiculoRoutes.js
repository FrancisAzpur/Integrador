// ============================================================
// vehiculoRoutes.js - Rutas de Vehículos (REFACTORIZADO)
// backend/src/routes/vehiculoRoutes.js
// ============================================================

const express = require('express');
const router = express.Router();
const VehiculoController = require('../controllers/VehiculoController');

const vehiculoController = new VehiculoController();

// ==========================================
// RUTAS DE VEHÍCULOS
// ==========================================

// GET - Obtener todos los vehículos
router.get('/', vehiculoController.obtenerVehiculos);

// GET - Buscar vehículo por placa (DEBE IR ANTES de /:id)
router.get('/placa/:placa', vehiculoController.buscarPorPlaca);

// GET - Obtener vehículos por cliente (DEBE IR ANTES de /:id)
router.get('/cliente/:clienteId', vehiculoController.obtenerPorCliente);

// GET - Obtener vehículo por ID
router.get('/:id', vehiculoController.obtenerVehiculoPorId);

// POST - Crear nuevo vehículo
router.post('/', vehiculoController.crearVehiculo);

// PUT - Actualizar vehículo
router.put('/:id', vehiculoController.actualizarVehiculo);

// DELETE - Eliminar vehículo
router.delete('/:id', vehiculoController.eliminarVehiculo);

module.exports = router;
