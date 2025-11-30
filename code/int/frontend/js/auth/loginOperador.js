// ============================================================
// loginOperador.js - LOGIN CON TOAST FLOTANTE
// frontend/assets/js/loginOperador.js
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    sessionStorage.removeItem('usuarioData');
    console.log('🔄 Storage limpiado');
});

// TOGGLE PASSWORD ojito
const togglePassword = document.getElementById('togglePassword');
if (togglePassword) {
    togglePassword.addEventListener('click', function() {
        const passwordField = document.getElementById('contrasena');
        const icon = this.querySelector('i');
        
        if (passwordField.type === 'password') {
            passwordField.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            passwordField.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    });
}

// LOGIN FORM SUBMISSION
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const usuario = document.getElementById('usuario').value.trim();
        const contrasena = document.getElementById('contrasena').value;

        if (!usuario || !contrasena) {
            mostrarToast('Por favor, complete todos los campos', 'error');
            return;
        }

        try {
            const response = await fetch('http://localhost:3000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ usuario, contrasena })
            });

            const data = await response.json();

            if (data.success) {
                // ✅ Usar sessionStorage en lugar de localStorage
                sessionStorage.setItem('token', data.token);
                if (data.refreshToken) {
                    sessionStorage.setItem('refreshToken', data.refreshToken);
                }
                sessionStorage.setItem('usuarioData', JSON.stringify(data.usuario));

                mostrarToast('¡Bienvenido!', 'success');

                setTimeout(() => {
                    if (data.usuario.rolId === 2) {
                        window.location.href = 'operario.html';
                    } else if (data.usuario.rolId === 1) {
                        window.location.href = 'administrador.html';
                    } else {
                        window.location.href = '../index.html';
                    }
                }, 1500);

            } else {
                mostrarToast(data.message || 'Usuario o contraseña incorrectos', 'error');
            }

        } catch (error) {
            mostrarToast('Error de conexión con el servidor', 'error');
        }
    });
}

// Auto refresh periódico similar al admin
setInterval(async () => {
    const token = sessionStorage.getItem('token');
    const refresh = sessionStorage.getItem('refreshToken');
    if (!token || !refresh) return;
    try {
        const payloadBase64 = token.split('.')[1];
        if (!payloadBase64) return;
        const payload = JSON.parse(atob(payloadBase64));
        const faltaMs = payload.exp * 1000 - Date.now();
        if (faltaMs < 10 * 60 * 1000 && faltaMs > 0) {
            const resp = await fetch('http://localhost:3000/api/auth/refresh', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken: refresh })
            });
            const data = await resp.json();
            if (data.success && data.token) {
                sessionStorage.setItem('token', data.token);
                if (data.refreshToken) sessionStorage.setItem('refreshToken', data.refreshToken);
                console.log('🔄 Token refrescado (operario)');
            }
        }
    } catch (e) {
        console.error('Refresh auto falló:', e.message);
    }
}, 120000);

// ==========================================
// ✨ TOAST FLOTANTE (Mensaje Moderno)
// ==========================================
function mostrarToast(mensaje, tipo) {
    // Crear contenedor si no existe
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
        `;
        document.body.appendChild(container);
    }

    // Crear toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${tipo}`;
    
    const icon = tipo === 'success' ? '✓' : '✕';
    const bgColor = tipo === 'success' ? 
        'linear-gradient(135deg, #198754 0%, #1e7e34 100%)' : 
        'linear-gradient(135deg, #dc3545 0%, #bb2d3b 100%)';
    
    toast.style.cssText = `
        background: ${bgColor};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
        margin-bottom: 10px;
        display: flex;
        align-items: center;
        gap: 0.8rem;
        font-weight: 600;
        font-size: 1rem;
        min-width: 250px;
        animation: slideIn 0.4s ease-out, fadeOut 0.4s ease-out 2.5s;
        opacity: 1;
    `;
    
    toast.innerHTML = `
        <span style="
            font-size: 1.5rem;
            font-weight: 800;
            width: 30px;
            height: 30px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
        ">${icon}</span>
        <span>${mensaje}</span>
    `;
    
    container.appendChild(toast);

    // Eliminar después de 3 segundos
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.4s ease-out';
        setTimeout(() => toast.remove(), 400);
    }, 2500);
}

// Agregar animaciones CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(-20px);
        }
    }
`;
document.head.appendChild(style);
