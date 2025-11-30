// ============================================================
// usuariosRoutes.js - RUTAS CON MIDDLEWARE
// backend/src/routes/usuariosRoutes.js
// ============================================================

const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/UsuarioController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

console.log('🛣️ Configurando rutas de usuarios...');

// ==========================================
// RUTAS PROTEGIDAS CON AUTENTICACIÓN
// ==========================================

// GET /api/usuarios - Obtener todos los usuarios (solo autenticado)
router.get('/', 
    authMiddleware,           // 1. Verificar JWT
    usuarioController.obtenerUsuarios
);

// GET /api/usuarios/:id - Obtener usuario por ID (autenticado)
router.get('/:id', 
    authMiddleware,           // Solo necesita estar autenticado
    usuarioController.obtenerUsuarioPorId
);

// POST /api/usuarios - Crear nuevo usuario (solo admin)
router.post('/', 
    authMiddleware, 
    roleMiddleware(['Administrador']),        // Solo Admin puede crear usuarios
    usuarioController.crearUsuario
);

// POST /api/usuarios/validar-password - Validar contraseña (autenticado)
// ⚠️ IMPORTANTE: Esta ruta DEBE estar ANTES de las rutas con parámetros /:id
router.post('/validar-password', 
    authMiddleware,           // Solo necesita estar autenticado
    usuarioController.validarPassword
);

// GET /api/usuarios/:id - Obtener usuario por ID (autenticado)
router.get('/:id', 
    authMiddleware,           // Solo necesita estar autenticado
    usuarioController.obtenerUsuarioPorId
);

// GET /api/usuarios/:id - Obtener usuario por ID (autenticado)
router.get('/:id', 
    authMiddleware,           // Solo necesita estar autenticado
    usuarioController.obtenerUsuarioPorId
);

// PUT /api/usuarios/:id - Actualizar usuario (solo admin)
router.put('/:id', 
    authMiddleware, 
    roleMiddleware(['Administrador']),        // Solo Admin puede actualizar
    usuarioController.actualizarUsuario
);

// ⚠️ IMPORTANTE: Rutas específicas ANTES de rutas genéricas
// DELETE /api/usuarios/:id/eliminar-fisico - Eliminar físicamente usuario (hard delete - solo admin)
router.delete('/:id/eliminar-fisico', 
    authMiddleware, 
    roleMiddleware(['Administrador']),        // Solo Admin puede eliminar físicamente
    usuarioController.eliminarUsuarioFisico
);

// DELETE /api/usuarios/:id - Desactivar usuario (soft delete - solo admin)
router.delete('/:id', 
    authMiddleware, 
    roleMiddleware(['Administrador']),        // Solo Admin puede eliminar
    usuarioController.eliminarUsuario
);

console.log('✅ Rutas de usuarios configuradas');

module.exports = router;
