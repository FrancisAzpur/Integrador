// ============================================================
// operario.js - PANEL DE OPERARIO CON LOGOUT
// frontend/assets/js/operario.js
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    verificarAutenticacion();
    mostrarNombreUsuario();
    configurarLogout();
});

// ==========================================
// VERIFICAR AUTENTICACIÓN
// ==========================================
function verificarAutenticacion() {
    const token = sessionStorage.getItem('token');
    const usuarioData = sessionStorage.getItem('usuarioData');

    if (!token || !usuarioData) {
        console.log('❌ No hay sesión activa, redirigiendo al login...');
        window.location.href = 'loginOperario.html';
        return;
    }

    try {
        const usuario = JSON.parse(usuarioData);
        
        // Verificar que sea operario (rolId = 2)
        if (usuario.rolId !== 2) {
            console.log('❌ Usuario no autorizado. rolId:', usuario.rolId);
            alert('Acceso denegado. Solo operarios pueden acceder.');
            sessionStorage.clear();
            window.location.href = 'loginOperario.html';
        }
    } catch (error) {
        console.error('❌ Error al parsear usuario:', error);
        sessionStorage.clear();
        window.location.href = 'loginOperario.html';
    }
}

// ==========================================
// MOSTRAR NOMBRE DEL USUARIO
// ==========================================
function mostrarNombreUsuario() {
    const usuarioData = sessionStorage.getItem('usuarioData');
    
    if (usuarioData) {
        try {
            const usuario = JSON.parse(usuarioData);
            const welcomeElement = document.getElementById('welcome-admin');
            
            if (welcomeElement) {
                welcomeElement.textContent = usuario.nombreCompleto || usuario.username;
            }
        } catch (error) {
            console.error('❌ Error al mostrar nombre:', error);
        }
    }
}

// ==========================================
// 🚪 CONFIGURAR LOGOUT CON CONFIRMACIÓN
// ==========================================
function configurarLogout() {
    const logoutBtn = document.getElementById('logout-btn');
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            mostrarModalConfirmacion();
        });
    }
}

// ==========================================
// MODAL DE CONFIRMACIÓN ELEGANTE
// ==========================================
function mostrarModalConfirmacion() {
    // Crear overlay
    const overlay = document.createElement('div');
    overlay.id = 'logout-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.6);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        animation: fadeIn 0.3s ease-out;
    `;

    // Crear modal
    const modal = document.createElement('div');
    modal.style.cssText = `
        background: white;
        padding: 2rem;
        border-radius: 20px;
        box-shadow: 0 15px 50px rgba(0, 0, 0, 0.3);
        max-width: 400px;
        width: 90%;
        text-align: center;
        animation: slideDown 0.3s ease-out;
    `;

    modal.innerHTML = `
        <div style="
            width: 70px;
            height: 70px;
            background: linear-gradient(135deg, #ffc107 0%, #ff9800 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 1.5rem;
            box-shadow: 0 5px 15px rgba(255, 193, 7, 0.3);
        ">
            <i class="fas fa-sign-out-alt" style="font-size: 2rem; color: white;"></i>
        </div>
        
        <h3 style="
            color: #0D1B2A;
            font-weight: 700;
            margin-bottom: 0.8rem;
            font-size: 1.5rem;
        ">¿Cerrar Sesión?</h3>
        
        <p style="
            color: #6c757d;
            margin-bottom: 2rem;
            font-size: 1rem;
        ">¿Estás seguro que deseas salir?</p>
        
        <div style="
            display: flex;
            gap: 1rem;
            justify-content: center;
        ">
            <button id="btn-confirmar-logout" style="
                background: linear-gradient(135deg, #dc3545 0%, #bb2d3b 100%);
                color: white;
                border: none;
                padding: 0.8rem 2rem;
                border-radius: 10px;
                font-weight: 600;
                cursor: pointer;
                transition: transform 0.2s ease, box-shadow 0.2s ease;
                box-shadow: 0 4px 15px rgba(220, 53, 69, 0.3);
            ">
                Sí, cerrar sesión
            </button>
            
            <button id="btn-cancelar-logout" style="
                background: white;
                color: #6c757d;
                border: 2px solid #dee2e6;
                padding: 0.8rem 2rem;
                border-radius: 10px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
            ">
                Cancelar
            </button>
        </div>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // Efectos hover
    const btnConfirmar = modal.querySelector('#btn-confirmar-logout');
    const btnCancelar = modal.querySelector('#btn-cancelar-logout');

    btnConfirmar.addEventListener('mouseenter', () => {
        btnConfirmar.style.transform = 'translateY(-2px)';
        btnConfirmar.style.boxShadow = '0 6px 20px rgba(220, 53, 69, 0.4)';
    });
    btnConfirmar.addEventListener('mouseleave', () => {
        btnConfirmar.style.transform = 'translateY(0)';
        btnConfirmar.style.boxShadow = '0 4px 15px rgba(220, 53, 69, 0.3)';
    });

    btnCancelar.addEventListener('mouseenter', () => {
        btnCancelar.style.background = '#f8f9fa';
        btnCancelar.style.borderColor = '#adb5bd';
    });
    btnCancelar.addEventListener('mouseleave', () => {
        btnCancelar.style.background = 'white';
        btnCancelar.style.borderColor = '#dee2e6';
    });

    // Eventos de botones
    btnConfirmar.addEventListener('click', () => {
        cerrarSesion();
    });

    btnCancelar.addEventListener('click', () => {
        cerrarModal(overlay);
    });

    // Cerrar al hacer clic fuera del modal
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            cerrarModal(overlay);
        }
    });
}

// ==========================================
// CERRAR MODAL
// ==========================================
function cerrarModal(overlay) {
    overlay.style.animation = 'fadeOut 0.3s ease-out';
    setTimeout(() => overlay.remove(), 300);
}

// ==========================================
// CERRAR SESIÓN
// ==========================================
function cerrarSesion() {
    console.log('🚪 Cerrando sesión...');
    
    // Limpiar localStorage
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuarioData');
    sessionStorage.clear();

    // Mostrar toast de despedida
    mostrarToast('Sesión cerrada exitosamente', 'info');

    // Redirigir al login después de 1 segundo
    setTimeout(() => {
        window.location.href = 'loginOperario.html';
    }, 1000);
}

// ==========================================
// TOAST PARA CONFIRMACIÓN
// ==========================================
function mostrarToast(mensaje, tipo) {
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

    const toast = document.createElement('div');
    const bgColor = tipo === 'info' ? 
        'linear-gradient(135deg, #0dcaf0 0%, #0aa2c0 100%)' : 
        'linear-gradient(135deg, #198754 0%, #1e7e34 100%)';
    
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
        animation: slideIn 0.4s ease-out;
    `;
    
    toast.innerHTML = `
        <i class="fas fa-check-circle" style="font-size: 1.5rem;"></i>
        <span>${mensaje}</span>
    `;
    
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.4s ease-out';
        setTimeout(() => toast.remove(), 400);
    }, 2500);
}

// ==========================================
// AGREGAR ANIMACIONES CSS
// ==========================================
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateY(-50px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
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
`;
document.head.appendChild(style);
