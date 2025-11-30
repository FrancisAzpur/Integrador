// ============================================================
// errorUtils.js - CLASES DE ERRORES PERSONALIZADAS
// ============================================================

/**
 * Clase base para errores personalizados de la aplicación
 */
class AppError extends Error {
    constructor(message, statusCode = 500, details = null) {
        super(message);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.details = details;
        this.isOperational = true; // Distingue errores operacionales de bugs
        
        Error.captureStackTrace(this, this.constructor);
    }
}

/**
 * Error 400 - Bad Request
 */
class BadRequestError extends AppError {
    constructor(message = 'Solicitud incorrecta', details = null) {
        super(message, 400, details);
    }
}

/**
 * Error 401 - Unauthorized
 */
class UnauthorizedError extends AppError {
    constructor(message = 'No autorizado. Token inválido o expirado') {
        super(message, 401);
    }
}

/**
 * Error 403 - Forbidden
 */
class ForbiddenError extends AppError {
    constructor(message = 'No tiene permisos para acceder a este recurso') {
        super(message, 403);
    }
}

/**
 * Error 404 - Not Found
 */
class NotFoundError extends AppError {
    constructor(resource = 'Recurso') {
        super(`${resource} no encontrado`, 404);
    }
}

/**
 * Error 409 - Conflict
 */
class ConflictError extends AppError {
    constructor(message = 'El recurso ya existe') {
        super(message, 409);
    }
}

/**
 * Error 422 - Unprocessable Entity (Validation Error)
 */
class ValidationError extends AppError {
    constructor(message = 'Error de validación', validationErrors = []) {
        super(message, 422, validationErrors);
    }
}

/**
 * Error 500 - Internal Server Error
 */
class InternalServerError extends AppError {
    constructor(message = 'Error interno del servidor') {
        super(message, 500);
    }
}

/**
 * Error de base de datos
 */
class DatabaseError extends AppError {
    constructor(message = 'Error en la base de datos', originalError = null) {
        super(message, 500);
        this.originalError = originalError;
        
        // Personalizar mensaje según el error de MySQL
        if (originalError) {
            if (originalError.code === 'ER_DUP_ENTRY') {
                this.message = 'El registro ya existe en la base de datos';
                this.statusCode = 409;
            } else if (originalError.code === 'ER_NO_REFERENCED_ROW_2') {
                this.message = 'Referencia a un registro inexistente';
                this.statusCode = 400;
            } else if (originalError.code === 'ECONNREFUSED') {
                this.message = 'No se pudo conectar a la base de datos';
            }
        }
    }
}

/**
 * Error de autenticación (credenciales incorrectas)
 */
class AuthenticationError extends UnauthorizedError {
    constructor(message = 'Credenciales incorrectas') {
        super(message);
    }
}

/**
 * Error de token JWT
 */
class TokenError extends UnauthorizedError {
    constructor(message = 'Token inválido o expirado') {
        super(message);
    }
}

/**
 * Error de negocio (reglas de negocio violadas)
 */
class BusinessError extends AppError {
    constructor(message, statusCode = 400) {
        super(message, statusCode);
    }
}

/**
 * Verifica si un error es operacional (manejable)
 * @param {Error} error - Error a verificar
 * @returns {boolean}
 */
const isOperationalError = (error) => {
    if (error instanceof AppError) {
        return error.isOperational;
    }
    return false;
};

/**
 * Formatea un error de MySQL a un mensaje legible
 * @param {Error} error - Error de MySQL
 * @returns {string} Mensaje formateado
 */
const formatMySQLError = (error) => {
    const errorMap = {
        'ER_DUP_ENTRY': 'El registro ya existe',
        'ER_NO_REFERENCED_ROW_2': 'Referencia a registro inexistente',
        'ER_NO_DEFAULT_FOR_FIELD': 'Falta un campo requerido',
        'ER_DATA_TOO_LONG': 'Los datos exceden el tamaño máximo permitido',
        'ER_BAD_NULL_ERROR': 'Un campo requerido no puede ser nulo',
        'ER_TRUNCATED_WRONG_VALUE': 'Valor inválido para el campo',
        'ECONNREFUSED': 'No se pudo conectar a la base de datos',
        'PROTOCOL_CONNECTION_LOST': 'Conexión perdida con la base de datos'
    };
    
    return errorMap[error.code] || 'Error en la base de datos';
};

/**
 * Crea un error apropiado según el código de error de MySQL
 * @param {Error} mysqlError - Error original de MySQL
 * @returns {AppError} Error personalizado
 */
const createErrorFromMySQL = (mysqlError) => {
    const message = formatMySQLError(mysqlError);
    
    if (mysqlError.code === 'ER_DUP_ENTRY') {
        return new ConflictError(message);
    } else if (mysqlError.code === 'ER_NO_REFERENCED_ROW_2') {
        return new BadRequestError(message);
    } else {
        return new DatabaseError(message, mysqlError);
    }
};

/**
 * Wrapper para funciones async que transforma errores de MySQL
 * @param {Function} fn - Función async
 */
const catchMySQLErrors = (fn) => {
    return async (...args) => {
        try {
            return await fn(...args);
        } catch (error) {
            if (error.code && error.code.startsWith('ER_')) {
                throw createErrorFromMySQL(error);
            }
            throw error;
        }
    };
};

module.exports = {
    // Clases de error
    AppError,
    BadRequestError,
    UnauthorizedError,
    ForbiddenError,
    NotFoundError,
    ConflictError,
    ValidationError,
    InternalServerError,
    DatabaseError,
    AuthenticationError,
    TokenError,
    BusinessError,
    
    // Utilidades
    isOperationalError,
    formatMySQLError,
    createErrorFromMySQL,
    catchMySQLErrors
};
