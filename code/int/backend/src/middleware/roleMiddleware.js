// ============================================================
// roleMiddleware.js - MIDDLEWARE DE AUTORIZACIÓN POR ROL
// backend/src/middleware/roleMiddleware.js
// ============================================================

/**
 * Middleware que verifica si el usuario tiene el rol permitido
 * @param {Number} rolIdPermitido - ID del rol permitido (1=Admin, 2=Operario)
 */
const roleMiddleware = (rolIdPermitido) => {
    return (req, res, next) => {
        try {
            // Verificar si el usuario está autenticado
            if (!req.usuario) {
                return res.status(401).json({
                    success: false,
                    message: 'No autenticado'
                });
            }

            // Verificar si tiene el rol correcto
            if (req.usuario.rolId !== rolIdPermitido) {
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
