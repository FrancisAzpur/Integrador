const express = require('express');
const router = express.Router();
const authController = require('../controllers/AuthController');
const authMiddleware = require('../middleware/authMiddleware');

console.log('🛣️ Configurando rutas de autenticación...');

// Logins
router.post('/login/admin', authController.loginAdmin);
router.post('/login/operario', authController.loginOperario);
router.post('/login', authController.login);

// Refresh token (sin middleware porque usa refresh token en cookie/ body)
router.post('/refresh', authController.refreshToken);

// Logout (revoca refresh token)
router.post('/logout', authController.logout);

console.log('✅ Rutas de autenticación configuradas');

// Ruta para validar el token actual y devolver datos del usuario
router.get('/self', authMiddleware, (req, res) => {
    return res.json({ success: true, usuario: req.usuario });
});

module.exports = router;
