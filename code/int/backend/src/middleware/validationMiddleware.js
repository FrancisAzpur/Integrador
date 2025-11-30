// ============================================================
// validationMiddleware.js - VALIDACIÓN DE DATOS CON EXPRESS-VALIDATOR
// ============================================================

const { body, param, query, validationResult } = require('express-validator');

/**
 * Middleware para verificar resultados de validación
 */
const validate = (req, res, next) => {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: {
                message: 'Error de validación',
                statusCode: 400,
                details: errors.array().map(err => ({
                    field: err.path,
                    message: err.msg,
                    value: err.value
                }))
            }
        });
    }
    
    next();
};

/**
 * Validaciones comunes para reutilizar
 */
const validations = {
    // Validación de login
    login: [
        body('usuario')
            .trim()
            .notEmpty().withMessage('Usuario es requerido')
            .isLength({ min: 3, max: 50 }).withMessage('Usuario debe tener entre 3 y 50 caracteres'),
        body('contrasena')
            .notEmpty().withMessage('Contraseña es requerida')
            .isLength({ min: 6 }).withMessage('Contraseña debe tener al menos 6 caracteres'),
        validate
    ],

    // Validación de creación de usuario
    createUser: [
        body('username')
            .trim()
            .notEmpty().withMessage('Usuario es requerido')
            .isLength({ min: 3, max: 50 }).withMessage('Usuario debe tener entre 3 y 50 caracteres')
            .matches(/^[a-zA-Z0-9_-]+$/).withMessage('Usuario solo puede contener letras, números, guiones y guiones bajos'),
        body('password')
            .notEmpty().withMessage('Contraseña es requerida')
            .isLength({ min: 8 }).withMessage('Contraseña debe tener al menos 8 caracteres')
            .matches(/[A-Z]/).withMessage('Contraseña debe contener al menos una mayúscula')
            .matches(/[a-z]/).withMessage('Contraseña debe contener al menos una minúscula')
            .matches(/[0-9]/).withMessage('Contraseña debe contener al menos un número')
            .matches(/[!@#$%^&*]/).withMessage('Contraseña debe contener al menos un carácter especial'),
        body('nombre')
            .trim()
            .notEmpty().withMessage('Nombre es requerido')
            .isLength({ max: 100 }).withMessage('Nombre no puede exceder 100 caracteres'),
        body('correo')
            .optional()
            .isEmail().withMessage('Correo electrónico inválido')
            .normalizeEmail(),
        body('rolId')
            .isInt({ min: 1, max: 2 }).withMessage('Rol debe ser 1 (Admin) o 2 (Operario)'),
        validate
    ],

    // Validación de ID en parámetros
    idParam: [
        param('id')
            .isInt({ min: 1 }).withMessage('ID debe ser un número entero positivo'),
        validate
    ],

    // Validación de registro de vehículo
    registroEntrada: [
        body('placa')
            .trim()
            .notEmpty().withMessage('Placa es requerida')
            .isLength({ min: 6, max: 10 }).withMessage('Placa debe tener entre 6 y 10 caracteres')
            .toUpperCase(),
        body('tipoVehiculoId')
            .isInt({ min: 1 }).withMessage('Tipo de vehículo inválido'),
        body('espacioId')
            .isInt({ min: 1 }).withMessage('Espacio inválido'),
        body('clienteDni')
            .optional()
            .isLength({ min: 8, max: 12 }).withMessage('DNI debe tener entre 8 y 12 caracteres'),
        validate
    ],

    // Validación de registro de salida
    registroSalida: [
        body('registroId')
            .isInt({ min: 1 }).withMessage('Registro ID inválido'),
        validate
    ],

    // Validación de tarifa
    createTarifa: [
        body('tipoVehiculoId')
            .isInt({ min: 1 }).withMessage('Tipo de vehículo inválido'),
        body('precioHora')
            .isFloat({ min: 0 }).withMessage('Precio por hora debe ser un número positivo'),
        body('fechaInicio')
            .optional()
            .isISO8601().withMessage('Fecha de inicio inválida')
            .toDate(),
        validate
    ],

    // Validación de reportes por fecha
    reportePorFechas: [
        query('fechaInicio')
            .optional()
            .isISO8601().withMessage('Fecha de inicio inválida')
            .toDate(),
        query('fechaFin')
            .optional()
            .isISO8601().withMessage('Fecha de fin inválida')
            .toDate(),
        query('tipoVehiculo')
            .optional()
            .isInt({ min: 1 }).withMessage('Tipo de vehículo inválido'),
        validate
    ],

    // Validación de cliente
    createCliente: [
        body('dni')
            .trim()
            .notEmpty().withMessage('DNI es requerido')
            .isLength({ min: 8, max: 12 }).withMessage('DNI debe tener entre 8 y 12 caracteres'),
        body('nombre')
            .trim()
            .notEmpty().withMessage('Nombre es requerido')
            .isLength({ max: 100 }).withMessage('Nombre no puede exceder 100 caracteres'),
        body('telefono')
            .optional()
            .isLength({ min: 9, max: 15 }).withMessage('Teléfono debe tener entre 9 y 15 dígitos'),
        body('correo')
            .optional()
            .isEmail().withMessage('Correo electrónico inválido')
            .normalizeEmail(),
        validate
    ],

    // Validación de espacio
    updateEspacio: [
        body('estado')
            .optional()
            .isIn(['libre', 'ocupado', 'reservado', 'mantenimiento']).withMessage('Estado inválido'),
        body('tipoVehiculoId')
            .optional()
            .isInt({ min: 1 }).withMessage('Tipo de vehículo inválido'),
        validate
    ]
};

module.exports = {
    validate,
    validations
};
