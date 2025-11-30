// ============================================================
// corsMiddleware.js - CONFIGURACIÓN CORS CENTRALIZADA
// ============================================================

const cors = require('cors');

/**
 * Configuración de CORS según el entorno
 */
const getCorsOptions = () => {
    const environment = process.env.NODE_ENV || 'development';
    
    // Configuración para desarrollo
    if (environment === 'development') {
        return {
            origin: '*', // Permitir todos los orígenes en desarrollo
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
            exposedHeaders: ['X-Total-Count', 'X-Page-Number'],
            maxAge: 86400 // 24 horas
        };
    }
    
    // Configuración para producción
    const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map(o => o.trim());
    
    return {
        origin: (origin, callback) => {
            // Permitir peticiones sin origin (como Postman, apps móviles)
            if (!origin) {
                return callback(null, true);
            }
            
            // Verificar si el origin está en la lista permitida
            if (allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                callback(new Error('No permitido por CORS'));
            }
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        exposedHeaders: ['X-Total-Count', 'X-Page-Number'],
        maxAge: 86400 // 24 horas
    };
};

/**
 * Middleware CORS configurado
 */
const corsMiddleware = cors(getCorsOptions());

/**
 * Middleware para preflight requests
 */
const handlePreflight = (req, res, next) => {
    if (req.method === 'OPTIONS') {
        res.status(204).end();
    } else {
        next();
    }
};

module.exports = {
    corsMiddleware,
    handlePreflight,
    getCorsOptions
};
