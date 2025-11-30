// ==========================================
// MÓDULO DE VALIDACIÓN DE CONTRASEÑAS
// ==========================================
// Este módulo se encarga de validar contraseñas según requisitos de seguridad
// Reutilizable en todo el proyecto

/**
 * Valida una contraseña según los requisitos establecidos
 * @param {string} password - La contraseña a validar
 * @returns {Object} - Objeto con resultado de validación
 */
function validarPassword(password) {
    const validaciones = {
        longitud: password.length >= 8,
        mayuscula: /[A-Z]/.test(password),
        minuscula: /[a-z]/.test(password),
        especial: /[@#$%&]/.test(password),
        numero: /[1-9]/.test(password)
    };
    
    const mensajes = [];
    
    if (!validaciones.longitud) {
        mensajes.push('❌ Mínimo 8 caracteres');
    } else {
        mensajes.push('✅ Mínimo 8 caracteres');
    }
    
    if (!validaciones.mayuscula) {
        mensajes.push('❌ Al menos 1 mayúscula (A-Z)');
    } else {
        mensajes.push('✅ Al menos 1 mayúscula');
    }
    
    if (!validaciones.minuscula) {
        mensajes.push('❌ Al menos 1 minúscula (a-z)');
    } else {
        mensajes.push('✅ Al menos 1 minúscula');
    }
    
    if (!validaciones.especial) {
        mensajes.push('❌ Símbolo especial (@, #, $, %, &)');
    } else {
        mensajes.push('✅ Símbolo especial');
    }
    if(!validaciones.numero){
        mensajes.push('❌ Al menos 1 número (1-9)');
    }else{
        mensajes.push('✅ Al menos 1 número');
    }
    
    // Calcular fortaleza (0-100)
    const cumple = Object.values(validaciones).filter(v => v).length;
    const fortaleza = (cumple / 4) * 100;
    
    return {
        valido: cumple === 4,
        fortaleza: fortaleza,
        mensajes: mensajes,
        validaciones: validaciones
    };
}

/**
 * Actualiza visualmente el indicador de fortaleza de contraseña
 * @param {string} password - La contraseña a validar
 * @param {string} barId - ID del elemento barra de progreso
 * @param {string} textId - ID del elemento de texto
 * @param {string} feedbackId - ID del elemento de retroalimentación
 */
function actualizarIndicadorFortaleza(password, barId, textId, feedbackId) {
    const resultado = validarPassword(password);
    
    const strengthBar = document.getElementById(barId);
    const strengthText = document.getElementById(textId);
    const feedback = document.getElementById(feedbackId);
    
    if (!strengthBar || !strengthText || !feedback) {
        console.error('❌ No se encontraron los elementos de indicador de fortaleza');
        return;
    }
    
    // Actualizar barra de progreso
    strengthBar.style.width = `${resultado.fortaleza}%`;
    
    // Actualizar clase y texto según fortaleza
    if (resultado.fortaleza === 0) {
        strengthBar.className = 'password-strength-bar';
        strengthText.textContent = '';
    } else if (resultado.fortaleza < 50) {
        strengthBar.className = 'password-strength-bar weak';
        strengthText.textContent = 'Débil';
    } else if (resultado.fortaleza < 100) {
        strengthBar.className = 'password-strength-bar medium';
        strengthText.textContent = 'Media';
    } else {
        strengthBar.className = 'password-strength-bar strong';
        strengthText.textContent = 'Fuerte';
    }
    
    // Actualizar mensajes de retroalimentación
    feedback.innerHTML = resultado.mensajes.join('<br>');
}

/**
 * Muestra una alerta personalizada sobre requisitos de contraseña
 * @param {string} mensaje - Mensaje principal
 * @returns {boolean} - Siempre retorna false para cancelar acciones
 */
function mostrarAlertaPassword(mensaje) {
    alert(`${mensaje}\n\n📋 REQUISITOS DE CONTRASEÑA:\n` +
          `✓ Mínimo 8 caracteres\n` +
          `✓ Al menos 1 letra mayúscula (A-Z)\n` +
          `✓ Al menos 1 letra minúscula (a-z)\n` +
          `✓ Al menos 1 símbolo especial: @, #, $, %, &\n\n` +
          `Ejemplo válido: Hola123@`);
    return false;
}

// Exportar funciones (si usas módulos ES6)
// export { validarPassword, actualizarIndicadorFortaleza, mostrarAlertaPassword };
