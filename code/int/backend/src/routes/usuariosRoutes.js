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

// GET /api/usuarios - Obtener todos los usuarios (solo admin)
router.get('/', 
    authMiddleware,           // 1. Verificar JWT
    roleMiddleware(1),        // 2. Verificar que sea Admin (rolId=1)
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
    roleMiddleware(1),        // Solo Admin puede crear usuarios
    usuarioController.crearUsuario
);

// PUT /api/usuarios/:id - Actualizar usuario (solo admin)
router.put('/:id', 
    authMiddleware, 
    roleMiddleware(1),        // Solo Admin puede actualizar
    usuarioController.actualizarUsuario
);

// DELETE /api/usuarios/:id - Eliminar usuario (solo admin)
router.delete('/:id', 
    authMiddleware, 
    roleMiddleware(1),        // Solo Admin puede eliminar
    usuarioController.eliminarUsuario
);

console.log('✅ Rutas de usuarios configuradas');

module.exports = router;
