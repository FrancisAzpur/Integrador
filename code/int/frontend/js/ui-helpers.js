// ============================================================
// ui-helpers.js - Funciones de ayuda para la interfaz
// ============================================================

/**
 * Función para mostrar/ocultar contraseña
 */
function togglePasswordVisibility(inputId = 'password') {
    const passwordInput = document.getElementById(inputId);
    const toggleButton = document.querySelector('.btn-toggle-password');
    
    if (!passwordInput) {
        console.error('❌ Campo de contraseña no encontrado');
        return;
    }
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        if (toggleButton) toggleButton.textContent = '🙈';
    } else {
        passwordInput.type = 'password';
        if (toggleButton) toggleButton.textContent = '👁️';
    }
}

/**
 * Función para limpiar formulario
 */
function limpiarFormulario(formId = 'form-crear-operario') {
    const form = document.getElementById(formId);
    if (form) {
        form.reset();
        form.classList.remove('was-validated');
        
        // Limpiar indicadores de contraseña
        const strengthBar = document.getElementById('password-strength');
        const strengthText = document.getElementById('password-strength-text');
        const feedback = document.getElementById('password-feedback');
        
        if (strengthBar) strengthBar.style.width = '0%';
        if (strengthText) strengthText.textContent = '';
        if (feedback) feedback.textContent = '';
        
        console.log('✅ Formulario limpiado');
    }
}

/**
 * Botón volver (backup si no funciona el href)
 */
function volverAtras() {
    window.history.back();
}
