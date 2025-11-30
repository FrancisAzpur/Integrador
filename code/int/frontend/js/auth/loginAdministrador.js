// ============================================================
// loginAdministrador.js - LOGIN CON CAMPOS CORRECTOS
// frontend/assets/js/loginAdministrador.js
// ============================================================

import { mostrarAlerta } from '../modules/utils.js';

const API_BASE_URL = 'http://localhost:3000/api';
console.log('🔄 loginAdministrador.js cargado');

document.addEventListener('DOMContentLoaded', function () {
    console.log('✅ DOM cargado, JS activo');

    const loginForm = document.getElementById('admin-login-form');
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('contrasena');
    const usuarioInput = document.getElementById('usuario');

    if (usuarioInput) usuarioInput.focus();

    // Toggle password
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', function () {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        });
    }

    // Validaciones
    if (usuarioInput) {
        usuarioInput.addEventListener('input', function (e) {
            this.classList.toggle('is-invalid', e.target.value.length < 3);
            this.classList.toggle('is-valid', e.target.value.length >= 3);
        });
    }

    if (passwordInput) {
        passwordInput.addEventListener('input', function (e) {
            this.classList.toggle('is-invalid', e.target.value.length < 6);
            this.classList.toggle('is-valid', e.target.value.length >= 6);
        });
    }

    // FORM SUBMIT
    if (loginForm) {
        loginForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const usuario = usuarioInput.value.trim();
            const contrasena = passwordInput.value;
            const submitBtn = this.querySelector('button[type="submit"]');

            if (!usuario || usuario.length < 3) {
                return mostrarAlerta('El usuario debe tener al menos 3 caracteres', 'warning');
            }

            if (!contrasena || contrasena.length < 6) {
                return mostrarAlerta('La contraseña debe tener al menos 6 caracteres', 'warning');
            }

            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Verificando...';
            submitBtn.disabled = true;

            try {
                console.log('📤 Enviando credenciales:', { usuario, contrasena });

                const response = await fetch(`${API_BASE_URL}/auth/login/admin`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        usuario: usuario,      // ✅ CORREGIDO
                        contrasena: contrasena  // ✅ CORREGIDO
                    })
                });

                console.log('📡 Respuesta HTTP:', response.status);

                const data = await response.json();
                console.log('📦 Datos recibidos:', data);

                if (data.success) {
                    // ✅ Usar sessionStorage en lugar de localStorage
                    sessionStorage.setItem('token', data.token);
                    if (data.refreshToken) {
                        sessionStorage.setItem('refreshToken', data.refreshToken);
                    }
                    sessionStorage.setItem('usuarioData', JSON.stringify(data.usuario));

                    mostrarAlerta('¡Acceso concedido! Redirigiendo...', 'success');

                    setTimeout(() => {
                        window.location.href = 'administrador.html';
                    }, 1000);
                } else {
                    mostrarAlerta(data.message || 'Credenciales incorrectas', 'danger');
                    passwordInput.value = '';
                    passwordInput.classList.remove('is-valid');
                }

            } catch (error) {
                console.error('💥 Error de conexión:', error);
                mostrarAlerta('Error de conexión con el servidor', 'danger');
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // Verificar sesión existente
    const token = sessionStorage.getItem('token');
    const usuarioData = sessionStorage.getItem('usuarioData');

    if (token && usuarioData) {
        try {
            const userData = JSON.parse(usuarioData);
            if (userData.rolId === 1) {
                console.log('🔐 Sesión activa, redirigiendo...');
                window.location.href = 'administrador.html';
            }
        } catch (e) {
            console.error('Error al parsear usuario:', e);
        }
    }

    // Auto refresh si falta < 10 minutos
    setInterval(async () => {
        const tokenActual = sessionStorage.getItem('token');
        const refresh = sessionStorage.getItem('refreshToken');
        if (!tokenActual || !refresh) return;
        try {
            const payloadBase64 = tokenActual.split('.')[1];
            if (!payloadBase64) return;
            const payload = JSON.parse(atob(payloadBase64));
            const expMs = payload.exp * 1000;
            const faltaMs = expMs - Date.now();
            const diezMin = 10 * 60 * 1000;
            if (faltaMs < diezMin && faltaMs > 0) {
                console.log('🔄 Intentando refresh de token (faltan menos de 10 min)');
                const r = await fetch(`${API_BASE_URL}/auth/refresh`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refreshToken: refresh })
                });
                const d = await r.json();
                if (d.success && d.token) {
                    sessionStorage.setItem('token', d.token);
                    if (d.refreshToken) sessionStorage.setItem('refreshToken', d.refreshToken);
                    console.log('✅ Token access refrescado');
                } else if (!d.success) {
                    console.warn('⚠️ Falló refresh, se mantendrá el actual');
                }
            }
        } catch (err) {
            console.error('Error en auto-refresh:', err.message);
        }
    }, 120000); // cada 2 minutos
});

// Usamos mostrarAlerta importada desde utils.js para unificar comportamiento

console.log('✅ loginAdministrador.js listo');
