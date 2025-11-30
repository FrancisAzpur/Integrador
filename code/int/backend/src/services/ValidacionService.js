// ============================================================
// ValidacionService.js - SERVICIO DE VALIDACIONES (Backend)
// Migrado desde frontend/js/validacionPassword.js
// ============================================================

class ValidacionService {
    
    /**
     * Valida una contraseña según los requisitos de seguridad
     * @param {string} password - La contraseña a validar
     * @returns {Object} - Objeto con resultado de validación
     */
    validarPassword(password) {
        if (!password) {
            return {
                valido: false,
                fortaleza: 0,
                mensajes: ['La contraseña no puede estar vacía'],
                validaciones: {
                    longitud: false,
                    mayuscula: false,
                    minuscula: false,
                    especial: false,
                    numero: false
                }
            };
        }

        const validaciones = {
            longitud: password.length >= 8,
            mayuscula: /[A-Z]/.test(password),
            minuscula: /[a-z]/.test(password),
            especial: /[@#$%&]/.test(password),
            numero: /[1-9]/.test(password)
        };
        
        const mensajes = [];
        
        if (!validaciones.longitud) {
            mensajes.push('❌ Debe tener al menos 8 caracteres');
        } else {
            mensajes.push('✅ Longitud correcta (8+ caracteres)');
        }
        
        if (!validaciones.mayuscula) {
            mensajes.push('❌ Debe contener al menos una letra MAYÚSCULA');
        } else {
            mensajes.push('✅ Contiene letra MAYÚSCULA');
        }
        
        if (!validaciones.minuscula) {
            mensajes.push('❌ Debe contener al menos una letra minúscula');
        } else {
            mensajes.push('✅ Contiene letra minúscula');
        }
        
        if (!validaciones.especial) {
            mensajes.push('❌ Debe contener un carácter especial (@, #, $, %, &)');
        } else {
            mensajes.push('✅ Contiene carácter especial');
        }

        if (!validaciones.numero) {
            mensajes.push('❌ Debe contener al menos un número (1-9)');
        } else {
            mensajes.push('✅ Contiene número');
        }
        
        // Calcular fortaleza (0-100)
        const cumple = Object.values(validaciones).filter(v => v).length;
        const fortaleza = (cumple / 5) * 100;
        
        return {
            valido: cumple === 5,
            fortaleza: fortaleza,
            mensajes: mensajes,
            validaciones: validaciones
        };
    }

    /**
     * Valida datos de cliente
     * @param {Object} cliente - Datos del cliente
     * @returns {Object} - Resultado de validación
     */
    validarCliente(cliente) {
        const errores = [];

        // Validar DNI (8 dígitos)
        if (!cliente.dni || !/^\d{8}$/.test(cliente.dni)) {
            errores.push('DNI debe tener exactamente 8 dígitos');
        }

        // Validar teléfono (9 dígitos)
        if (!cliente.telefono || !/^\d{9}$/.test(cliente.telefono)) {
            errores.push('Teléfono debe tener exactamente 9 dígitos');
        }

        // Validar nombre
        if (!cliente.nombre || cliente.nombre.trim().length < 2) {
            errores.push('Nombre debe tener al menos 2 caracteres');
        }

        // Validar apellidos
        if (!cliente.primerApellido || cliente.primerApellido.trim().length < 2) {
            errores.push('Primer apellido debe tener al menos 2 caracteres');
        }

        return {
            valido: errores.length === 0,
            errores
        };
    }

    /**
     * Valida datos de vehículo
     * @param {Object} vehiculo - Datos del vehículo
     * @returns {Object} - Resultado de validación
     */
    validarVehiculo(vehiculo) {
        const errores = [];

        // Validar placa (formato peruano: ABC-123 o AB-1234)
        if (!vehiculo.placa || !/^[A-Z0-9]{2,3}-\d{3,4}$/i.test(vehiculo.placa)) {
            errores.push('Placa debe tener formato válido (ej: ABC-123 o AB-1234)');
        }

        // Validar tipo de vehículo
        if (!vehiculo.tipoVehiculoId) {
            errores.push('Debe seleccionar un tipo de vehículo');
        }

        return {
            valido: errores.length === 0,
            errores
        };
    }

    /**
     * Valida rango de fechas para reportes
     * @param {string} fechaInicio - Fecha de inicio
     * @param {string} fechaFin - Fecha de fin
     * @returns {Object} - Resultado de validación
     */
    validarRangoFechas(fechaInicio, fechaFin) {
        const errores = [];

        if (!fechaInicio) {
            errores.push('Fecha de inicio es requerida');
        }

        if (!fechaFin) {
            errores.push('Fecha de fin es requerida');
        }

        if (fechaInicio && fechaFin) {
            const inicio = new Date(fechaInicio);
            const fin = new Date(fechaFin);

            if (isNaN(inicio.getTime())) {
                errores.push('Fecha de inicio no es válida');
            }

            if (isNaN(fin.getTime())) {
                errores.push('Fecha de fin no es válida');
            }

            if (inicio > fin) {
                errores.push('Fecha de inicio no puede ser mayor que fecha de fin');
            }

            // Validar que no exceda 1 año
            const unAñoEnMs = 365 * 24 * 60 * 60 * 1000;
            if ((fin - inicio) > unAñoEnMs) {
                errores.push('El rango de fechas no puede exceder 1 año');
            }
        }

        return {
            valido: errores.length === 0,
            errores
        };
    }

    /**
     * Valida email
     * @param {string} email - Email a validar
     * @returns {Object} - Resultado de validación
     */
    validarEmail(email) {
        const errores = [];

        if (!email) {
            errores.push('Email es requerido');
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errores.push('Email no tiene formato válido');
        }

        return {
            valido: errores.length === 0,
            errores
        };
    }

    /**
     * Sanitiza entrada de texto para prevenir inyección
     * @param {string} texto - Texto a sanitizar
     * @returns {string} - Texto sanitizado
     */
    sanitizarTexto(texto) {
        if (!texto) return '';
        
        return texto
            .trim()
            .replace(/[<>]/g, '') // Eliminar < y >
            .replace(/[\x00-\x1F\x7F]/g, ''); // Eliminar caracteres de control
    }

    /**
     * Valida datos de usuario
     * @param {Object} usuario - Datos del usuario
     * @param {boolean} esActualizacion - Si es actualización (password opcional)
     * @returns {Object} - Resultado de validación
     */
    validarUsuario(usuario, esActualizacion = false) {
        const errores = [];

        // Validar username
        if (!usuario.username || usuario.username.trim().length < 4) {
            errores.push('Username debe tener al menos 4 caracteres');
        } else if (!/^[a-zA-Z0-9_]+$/.test(usuario.username)) {
            errores.push('Username solo puede contener letras, números y guion bajo');
        }

        // Validar nombre
        if (!usuario.nombre || usuario.nombre.trim().length < 2) {
            errores.push('Nombre debe tener al menos 2 caracteres');
        }

        // Validar apellidos
        if (!usuario.primerApellido || usuario.primerApellido.trim().length < 2) {
            errores.push('Primer apellido debe tener al menos 2 caracteres');
        }

        // Validar contraseña (solo si no es actualización o si se proporciona)
        if (!esActualizacion || usuario.contrasena) {
            if (!usuario.contrasena) {
                errores.push('Contraseña es requerida');
            } else {
                const validacionPassword = this.validarPassword(usuario.contrasena);
                if (!validacionPassword.valido) {
                    errores.push(...validacionPassword.mensajes.filter(m => m.startsWith('❌')));
                }
            }
        }

        // Validar rol
        if (!usuario.rolId) {
            errores.push('Rol es requerido');
        }

        return {
            valido: errores.length === 0,
            errores
        };
    }
}

module.exports = ValidacionService;
