// ============================================================
// clienteRoutes.js - Rutas de Clientes (REFACTORIZADO)
// backend/src/routes/clienteRoutes.js
// ============================================================

const express = require('express');
const router = express.Router();
const ClienteController = require('../controllers/ClienteController');

const clienteController = new ClienteController();

// ==========================================
// RUTAS DE CLIENTES
// ==========================================

// GET - Obtener todos los clientes
router.get('/', clienteController.obtenerClientes);

// GET - Obtener cliente por ID
router.get('/:id', clienteController.obtenerClientePorId);

// POST - Crear nuevo cliente
router.post('/', clienteController.crearCliente);

// PUT - Actualizar cliente
router.put('/:id', clienteController.actualizarCliente);

// DELETE - Eliminar cliente
router.delete('/:id', clienteController.eliminarCliente);

module.exports = router;
