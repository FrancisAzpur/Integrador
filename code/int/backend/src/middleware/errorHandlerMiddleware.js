// ============================================================
// errorHandlerMiddleware.js - MANEJO CENTRALIZADO DE ERRORES
// ============================================================

const logger = require('./loggingMiddleware');

/**
 * Middleware centralizado para manejo de errores
 * Captura todos los errores de la aplicación y envía respuestas consistentes
 */
const errorHandler = (err, req, res, next) => {
    // Log del error (detallado para desarrollo, resumido para producción)
    logger.error('Error capturado:', {
        message: err.message,
        stack: err.stack,
        url: req.originalUrl,
        method: req.method,
        ip: req.ip,
        userId: req.usuario?.id || 'no-auth'
    });

    // Determinar código de estado
    const statusCode = err.statusCode || err.status || 500;
    
    // Determinar mensaje de error
    let message = err.message || 'Error interno del servidor';
    
    // Personalizar mensajes según el tipo de error
    if (err.name === 'ValidationError') {
        message = 'Error de validación de datos';
    } else if (err.name === 'UnauthorizedError' || err.name === 'JsonWebTokenError') {
        message = 'Token de autenticación inválido';
    } else if (err.code === 'ER_DUP_ENTRY') {
        message = 'El registro ya existe en la base de datos';
    } else if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        message = 'Referencia a un registro inexistente';
    } else if (err.code === 'ECONNREFUSED') {
        message = 'Error de conexión a la base de datos';
    }

    // Estructura de respuesta de error
    const errorResponse = {
        success: false,
        error: {
            message,
            statusCode,
            ...(process.env.NODE_ENV === 'development' && {
                stack: err.stack,
                details: err.details || null
            })
        }
    };

    // Enviar respuesta
    res.status(statusCode).json(errorResponse);
};

/**
 * Middleware para capturar rutas no encontradas (404)
 */
const notFoundHandler = (req, res, next) => {
    const error = new Error(`Ruta no encontrada: ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
};

/**
 * Wrapper asíncrono para evitar try/catch en cada controller
 * Uso: asyncHandler(async (req, res) => { ... })
 */
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

module.exports = {
    errorHandler,
    notFoundHandler,
    asyncHandler
};
