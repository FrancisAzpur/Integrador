// ============================================================
// espacioRoutes.js - Rutas de Espacios
// backend/src/routes/espacioRoutes.js
// ============================================================

const express = require('express');
const router = express.Router();
const espacioController = require('../controllers/EspacioController');

// ==========================================
// RUTAS DE ESPACIOS
// ==========================================

// Obtener todos los espacios
router.get('/', espacioController.obtenerEspacios);

// Obtener espacios libres
router.get('/libres', espacioController.obtenerEspaciosLibres);

// ⚠️ IMPORTANTE: Las rutas específicas DEBEN ir ANTES de las rutas con parámetros dinámicos

// Liberar todos los espacios (DEBE IR PRIMERO)
router.put('/liberar-todos', espacioController.liberarTodos);

// Actualizar múltiples espacios (DEBE IR PRIMERO)
router.put('/actualizar-masivo', espacioController.actualizarMasivo);

// Actualizar estado de un espacio individual (DEBE IR AL FINAL)
router.put('/:id', espacioController.actualizarEspacio);

module.exports = router;
