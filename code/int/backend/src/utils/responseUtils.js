// ============================================================
// responseUtils.js - UTILIDADES PARA RESPUESTAS HTTP ESTANDARIZADAS
// ============================================================

/**
 * Respuesta exitosa estándar
 * @param {Object} res - Objeto response de Express
 * @param {*} data - Datos a enviar
 * @param {string} message - Mensaje opcional
 * @param {number} statusCode - Código HTTP (default: 200)
 */
const success = (res, data = null, message = 'Operación exitosa', statusCode = 200) => {
    const response = {
        success: true,
        message,
        data
    };
    
    return res.status(statusCode).json(response);
};

/**
 * Respuesta exitosa para creación de recursos
 * @param {Object} res - Objeto response de Express
 * @param {*} data - Datos del recurso creado
 * @param {string} message - Mensaje opcional
 */
const created = (res, data = null, message = 'Recurso creado exitosamente') => {
    return success(res, data, message, 201);
};

/**
 * Respuesta exitosa sin contenido
 * @param {Object} res - Objeto response de Express
 */
const noContent = (res) => {
    return res.status(204).send();
};

/**
 * Respuesta de error estándar
 * @param {Object} res - Objeto response de Express
 * @param {string} message - Mensaje de error
 * @param {number} statusCode - Código HTTP (default: 400)
 * @param {*} details - Detalles adicionales del error
 */
const error = (res, message = 'Error en la operación', statusCode = 400, details = null) => {
    const response = {
        success: false,
        error: {
            message,
            statusCode
        }
    };
    
    if (details) {
        response.error.details = details;
    }
    
    return res.status(statusCode).json(response);
};

/**
 * Respuesta de error 404 - No encontrado
 * @param {Object} res - Objeto response de Express
 * @param {string} resource - Nombre del recurso no encontrado
 */
const notFound = (res, resource = 'Recurso') => {
    return error(res, `${resource} no encontrado`, 404);
};

/**
 * Respuesta de error 401 - No autorizado
 * @param {Object} res - Objeto response de Express
 * @param {string} message - Mensaje personalizado
 */
const unauthorized = (res, message = 'No autorizado. Token inválido o expirado') => {
    return error(res, message, 401);
};

/**
 * Respuesta de error 403 - Prohibido
 * @param {Object} res - Objeto response de Express
 * @param {string} message - Mensaje personalizado
 */
const forbidden = (res, message = 'No tiene permisos para acceder a este recurso') => {
    return error(res, message, 403);
};

/**
 * Respuesta de error 409 - Conflicto
 * @param {Object} res - Objeto response de Express
 * @param {string} message - Mensaje personalizado
 */
const conflict = (res, message = 'El recurso ya existe') => {
    return error(res, message, 409);
};

/**
 * Respuesta de error 422 - Entidad no procesable (errores de validación)
 * @param {Object} res - Objeto response de Express
 * @param {Array} validationErrors - Array de errores de validación
 */
const validationError = (res, validationErrors = []) => {
    return error(res, 'Error de validación', 422, validationErrors);
};

/**
 * Respuesta de error 500 - Error interno del servidor
 * @param {Object} res - Objeto response de Express
 * @param {string} message - Mensaje personalizado
 */
const serverError = (res, message = 'Error interno del servidor') => {
    return error(res, message, 500);
};

/**
 * Respuesta paginada
 * @param {Object} res - Objeto response de Express
 * @param {Array} data - Datos paginados
 * @param {number} page - Página actual
 * @param {number} limit - Límite por página
 * @param {number} total - Total de registros
 */
const paginated = (res, data, page, limit, total) => {
    const totalPages = Math.ceil(total / limit);
    
    const response = {
        success: true,
        data,
        pagination: {
            currentPage: page,
            totalPages,
            limit,
            totalRecords: total,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
        }
    };
    
    return res.status(200).json(response);
};

/**
 * Respuesta con información adicional en headers
 * @param {Object} res - Objeto response de Express
 * @param {*} data - Datos a enviar
 * @param {Object} headers - Headers adicionales
 */
const successWithHeaders = (res, data, headers = {}) => {
    Object.keys(headers).forEach(key => {
        res.setHeader(key, headers[key]);
    });
    
    return success(res, data);
};

/**
 * Wrapper para manejar respuestas asíncronas con try/catch
 * @param {Function} handler - Función async del controller
 */
const asyncResponse = (handler) => {
    return async (req, res, next) => {
        try {
            await handler(req, res, next);
        } catch (err) {
            next(err);
        }
    };
};

module.exports = {
    // Respuestas exitosas
    success,
    created,
    noContent,
    paginated,
    successWithHeaders,
    
    // Respuestas de error
    error,
    notFound,
    unauthorized,
    forbidden,
    conflict,
    validationError,
    serverError,
    
    // Utilidades
    asyncResponse
};
