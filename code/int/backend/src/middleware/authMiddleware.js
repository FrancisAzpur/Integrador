// ============================================================
// authMiddleware.js - MIDDLEWARE DE AUTENTICACIÓN JWT
// backend/src/middleware/authMiddleware.js
// ============================================================

const jwtUtils = require('../utils/jwtUtils');

const authMiddleware = (req, res, next) => {
    try {
        // Obtener token del header Authorization
        const token = req.headers.authorization?.split(' ')[1]; // "Bearer TOKEN"

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Token no proporcionado'
            });
        }

        // Verificar y decodificar el token
        const decoded = jwtUtils.verificarToken(token);

        // Agregar información del usuario a la request
        req.usuario = decoded;

        // Continuar con la siguiente función
        next();

    } catch (error) {
        console.error('❌ Error en authMiddleware:', error.message);
        res.status(401).json({
            success: false,
            message: 'Token inválido o expirado'
        });
    }
};

module.exports = authMiddleware;
