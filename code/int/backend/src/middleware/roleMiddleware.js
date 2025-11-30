// ============================================================
// roleMiddleware.js - MIDDLEWARE DE AUTORIZACIÓN POR ROL
// backend/src/middleware/roleMiddleware.js
// ============================================================

/**
 * Middleware que verifica si el usuario tiene el rol permitido
 * @param {Array|String} rolesPermitidos - Array de nombres de roles permitidos o nombre único
 */
const roleMiddleware = (rolesPermitidos) => {
    return (req, res, next) => {
        try {
            // Verificar si el usuario está autenticado
            if (!req.usuario) {
                return res.status(401).json({
                    success: false,
                    message: 'No autenticado'
                });
            }

            // Convertir a array si es un string
            const roles = Array.isArray(rolesPermitidos) ? rolesPermitidos : [rolesPermitidos];

            // Verificar si tiene el rol correcto por nombre
            if (!roles.includes(req.usuario.nombreRol)) {
                return res.status(403).json({
                    success: false,
                    message: 'Acceso denegado: No tienes permisos para realizar esta acción'
                });
            }

            // Si todo está bien, continuar
            next();

        } catch (error) {
            console.error('❌ Error en roleMiddleware:', error);
            res.status(500).json({
                success: false,
                message: 'Error de autorización'
            });
        }
    };
};

module.exports = roleMiddleware;
