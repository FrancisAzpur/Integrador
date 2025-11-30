// ==========================================
// GESTIÓN DE OPERARIOS - VERSIÓN MEJORADA CON TOKEN
// ==========================================
const API_BASE_URL = 'http://localhost:3000/api';
let usuarios = [];
let usuarioEditando = null;

// ==========================================
// INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ gestionarOperario.js cargado');
    cargarOperarios();
    
    const formulario = document.getElementById('form-crear-operario');
    if (formulario) {
        formulario.addEventListener('submit', manejarSubmitFormulario);
    }
    
    const inputPassword = document.getElementById('password');
    if (inputPassword) {
        inputPassword.addEventListener('input', () => {
            actualizarIndicadorFortaleza(
                inputPassword.value,
                'password-strength',
                'password-strength-text',
                'password-feedback'
            );
        });
    }
});

// ==========================================
// CARGAR OPERARIOS CON TOKEN JWT
// ==========================================
async function cargarOperarios() {
    try {
        mostrarCargando();
        console.log('🔄 Cargando operarios...');

        // ✅ OBTENER TOKEN DEL SESSIONSTORAGE
        const token = sessionStorage.getItem('token');
        
        if (!token) {
            mostrarNotificacionElegante('No hay sesión activa. Por favor, inicie sesión.', 'error');
            setTimeout(() => {
                window.location.href = 'loginAdministrador.html';
            }, 2000);
            return;
        }

        // ✅ ENVIAR TOKEN EN EL HEADER
        const response = await fetch(`${API_BASE_URL}/usuarios`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`  // ✅ TOKEN JWT
            }
        });

        console.log('📡 Respuesta HTTP:', response.status);

        if (response.status === 401) {
            mostrarNotificacionElegante('Sesión expirada. Redirigiendo al login...', 'error');
            sessionStorage.clear();
            setTimeout(() => {
                window.location.href = 'loginAdministrador.html';
            }, 2000);
            return;
        }

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('📦 Respuesta del servidor:', result);

        if (result.success && Array.isArray(result.data)) {
            usuarios = result.data.filter(user => user.rolId === 2);
            console.log(`✅ ${usuarios.length} operarios cargados`);
            actualizarTabla();
        } else {
            mostrarError('La respuesta del servidor no contiene datos válidos');
        }

    } catch (error) {
        console.error('❌ Error al cargar operarios:', error);
        mostrarError(`Error al cargar operarios: ${error.message}`);
    }
}

// ==========================================
// ACTUALIZAR TABLA (TU CÓDIGO ORIGINAL)
// ==========================================
function actualizarTabla() {
    const tbody = document.getElementById('tabla-operarios-body');
    
    if (!tbody) {
        console.error('❌ No se encontró el elemento tabla-operarios-body');
        return;
    }
    
    if (usuarios.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px; color: #6c757d;">
                    📭 No hay operarios registrados
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = usuarios.map(usuario => {
        console.log(`Usuario ${usuario.username} - activo:`, usuario.activo, typeof usuario.activo);
        
        const activoNum = Number(usuario.activo);
        const estaActivo = activoNum === 1;
        
        const estadoBadge = estaActivo 
            ? '<span class="badge-activo"><i class="icon-check"></i> SÍ</span>' 
            : '<span class="badge-inactivo"><i class="icon-x"></i> NO</span>';
        
        const claseFilaInactiva = !estaActivo ? 'fila-inactiva' : '';
        
        return `
            <tr class="${claseFilaInactiva}">
                <td>${usuario.id}</td>
                <td>${usuario.username}</td>
                <td>${usuario.nombreCompleto}</td>
                <td>Operario</td>
                <td class="text-center">${estadoBadge}</td>
                <td class="text-center">
                    ${estaActivo ? `
                        <button 
                            class="btn-accion btn-editar" 
                            onclick="editarOperario(${usuario.id})" 
                            title="Editar operario"
                        >
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z"/>
                            </svg>
                            Editar
                        </button>
                        <button 
                            class="btn-accion btn-desactivar" 
                            onclick="desactivarOperario(${usuario.id})" 
                            title="Desactivar operario (soft delete)"
                        >
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                                <path d="M5 8a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5A.5.5 0 0 1 5 8z"/>
                            </svg>
                            Desactivar
                        </button>
                        <button 
                            class="btn-accion btn-eliminar" 
                            onclick="eliminarOperarioFisico(${usuario.id}, '${usuario.username}')" 
                            title="Eliminar permanentemente (hard delete)"
                        >
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M11 1.5v1h3.5a.5.5 0 0 1 0 1h-.538l-.853 10.66A2 2 0 0 1 11.115 16h-6.23a2 2 0 0 1-1.994-1.84L2.038 3.5H1.5a.5.5 0 0 1 0-1H5v-1A1.5 1.5 0 0 1 6.5 0h3A1.5 1.5 0 0 1 11 1.5zM4.5 5.029l.5 8.5a.5.5 0 1 0 .998-.06l-.5-8.5a.5.5 0 1 0-.998.06zm6.53-.528a.5.5 0 0 0-.528.47l-.5 8.5a.5.5 0 0 0 .998.058l.5-8.5a.5.5 0 0 0-.47-.528zM8 4.5a.5.5 0 0 0-.5.5v8.5a.5.5 0 0 0 1 0V5a.5.5 0 0 0-.5-.5z"/>
                            </svg>
                            Eliminar
                        </button>
                    ` : `
                        <button 
                            class="btn-accion btn-activar" 
                            onclick="activarOperario(${usuario.id})" 
                            title="Reactivar operario"
                        >
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/>
                            </svg>
                            Activar
                        </button>
                        <span class="btn-accion btn-disabled" title="Usuario inactivo">
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3z" opacity="0.5"/>
                            </svg>
                            Editar
                        </span>
                    `}
                </td>
            </tr>
        `;
    }).join('');
}

// ==========================================
// MANEJAR SUBMIT FORMULARIO CON TOKEN
// ==========================================
async function manejarSubmitFormulario(e) {
    e.preventDefault();

    const token = sessionStorage.getItem('token');  // ✅ AGREGAR TOKEN
    if (!token) {
        mostrarNotificacion('❌ No hay sesión activa', 'error');
        return;
    }

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const nombreCompleto = document.getElementById('nombreCompleto').value.trim();

    if (!username || !password || !nombreCompleto) {
        mostrarNotificacionElegante('Todos los campos son obligatorios', 'warning');
        return;
    }

    try {
        let response;
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`  // ✅ AGREGAR TOKEN
        };

        if (usuarioEditando) {
            response = await fetch(`${API_BASE_URL}/usuarios/${usuarioEditando.id}`, {
                method: 'PUT',
                headers: headers,
                body: JSON.stringify({
                    username,
                    password,
                    nombreCompleto,
                    rolId: 2,
                    activo: 1
                })
            });
        } else {
            response = await fetch(`${API_BASE_URL}/usuarios`, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify({
                    username,
                    password,
                    nombreCompleto,
                    rolId: 2
                })
            });
        }

        const result = await response.json();

        if (result.success) {
            mostrarNotificacionElegante(
                usuarioEditando ? 'Operario actualizado correctamente' : 'Usuario creado correctamente',
                'success'
            );
            limpiarFormulario();
            cargarOperarios();
        } else {
            mostrarNotificacionElegante('Error: ' + result.message, 'error');
        }
    } catch (error) {
        console.error('❌ Error:', error);
        mostrarNotificacionElegante('Error al procesar la solicitud', 'error');
    }
}

// ==========================================
// EDITAR OPERARIO (TU CÓDIGO ORIGINAL)
// ==========================================
function editarOperario(id) {
    const usuario = usuarios.find(u => u.id === id);
    
    if (!usuario) {
        mostrarNotificacion('❌ Usuario no encontrado', 'error');
        return;
    }
    
    if (usuario.activo !== 1) {
        mostrarNotificacion('⚠️ No se puede editar un usuario inactivo', 'warning');
        return;
    }
    
    usuarioEditando = usuario;
    
    document.getElementById('username').value = usuario.username;
    document.getElementById('nombreCompleto').value = usuario.nombreCompleto;
    document.getElementById('password').value = '';
    
    const btnSubmit = document.querySelector('#form-crear-operario button[type="submit"]');
    if (btnSubmit) {
        btnSubmit.textContent = '💾 Actualizar Operario';
    }
    
    document.getElementById('form-crear-operario').scrollIntoView({ behavior: 'smooth' });
    mostrarNotificacion('📝 Editando operario', 'info');
}

// ==========================================
// DESACTIVAR OPERARIO CON TOKEN
// ==========================================
async function desactivarOperario(id) {
    const usuario = usuarios.find(u => u.id === id);
    
    if (!usuario) {
        mostrarNotificacion('❌ Usuario no encontrado', 'error');
        return;
    }

    const token = sessionStorage.getItem('token');  // ✅ AGREGAR TOKEN
    if (!token) {
        mostrarNotificacion('❌ No hay sesión activa', 'error');
        return;
    }
    
    if (!confirm(`¿Estás seguro de desactivar al operario "${usuario.nombreCompleto}"?\n\nEl operario quedará marcado como inactivo pero no se eliminará de la base de datos.`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/usuarios/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`  // ✅ AGREGAR TOKEN
            }
        });
        
        const result = await response.json();
        
        if (result.success) {
            mostrarNotificacion('✅ Operario desactivado exitosamente', 'success');
            cargarOperarios();
        } else {
            mostrarNotificacion('❌ Error: ' + result.message, 'error');
        }
    } catch (error) {
        console.error('❌ Error:', error);
        mostrarNotificacion('❌ Error al desactivar operario', 'error');
    }
}

// ==========================================
// ELIMINAR OPERARIO FÍSICAMENTE (HARD DELETE) 🔥
// ==========================================
async function eliminarOperarioFisico(id, username) {
    const token = sessionStorage.getItem('token');
    if (!token) {
        mostrarNotificacion('❌ No hay sesión activa', 'error');
        return;
    }

    // ⚠️ CONFIRMACIÓN DOBLE para evitar eliminaciones accidentales
    const confirmar1 = confirm(
        `⚠️ ADVERTENCIA: ELIMINACIÓN PERMANENTE\n\n` +
        `¿Estás seguro de ELIMINAR PERMANENTEMENTE al operario "${username}"?\n\n` +
        `Esta acción NO SE PUEDE DESHACER.\n` +
        `El usuario será borrado completamente de la base de datos.\n\n` +
        `Si solo quieres desactivarlo temporalmente, usa el botón "Desactivar".`
    );

    if (!confirmar1) {
        return;
    }

    // Segunda confirmación
    const confirmar2 = confirm(
        `🚨 ÚLTIMA CONFIRMACIÓN\n\n` +
        `Escribe el nombre de usuario para confirmar:\n` +
        `Usuario: ${username}\n\n` +
        `¿Confirmas la ELIMINACIÓN PERMANENTE?`
    );

    if (!confirmar2) {
        mostrarNotificacion('❌ Eliminación cancelada', 'warning');
        return;
    }

    try {
        console.log(`🗑️ Eliminando operario ID: ${id}`);

        const response = await fetch(`${API_BASE_URL}/usuarios/${id}/eliminar-fisico`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (response.ok && result.success) {
            mostrarNotificacion(`✅ Operario "${username}" eliminado permanentemente`, 'success');
            cargarOperarios(); // Recargar la tabla
        } else {
            mostrarNotificacion(`❌ Error: ${result.message || 'No se pudo eliminar'}`, 'error');
        }
    } catch (error) {
        console.error('❌ Error al eliminar operario:', error);
        mostrarNotificacion('❌ Error al eliminar operario: ' + error.message, 'error');
    }
}

// ==========================================
// ACTIVAR OPERARIO CON TOKEN
// ==========================================
async function activarOperario(id) {
    const usuario = usuarios.find(u => u.id === id);
    
    if (!usuario) {
        mostrarNotificacion('❌ Usuario no encontrado', 'error');
        return;
    }

    const token = sessionStorage.getItem('token');  // ✅ AGREGAR TOKEN
    if (!token) {
        mostrarNotificacion('❌ No hay sesión activa', 'error');
        return;
    }
    
    if (!confirm(`¿Deseas reactivar al operario "${usuario.nombreCompleto}"?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/usuarios/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`  // ✅ AGREGAR TOKEN
            },
            body: JSON.stringify({
                username: usuario.username,
                password: usuario.password,
                nombreCompleto: usuario.nombreCompleto,
                rolId: usuario.rolId,
                activo: 1
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            mostrarNotificacion('✅ Operario reactivado exitosamente', 'success');
            cargarOperarios();
        } else {
            mostrarNotificacion('❌ Error: ' + result.message, 'error');
        }
    } catch (error) {
        console.error('❌ Error:', error);
        mostrarNotificacion('❌ Error al activar operario', 'error');
    }
}

// ==========================================
// UTILIDADES (TU CÓDIGO ORIGINAL)
// ==========================================
function limpiarFormulario() {
    document.getElementById('form-crear-operario').reset();
    usuarioEditando = null;
    
    const btnSubmit = document.querySelector('#form-crear-operario button[type="submit"]');
    if (btnSubmit) {
        btnSubmit.textContent = '➕ Registrar Operario';
    }
    
    const strengthBar = document.getElementById('password-strength');
    const strengthText = document.getElementById('password-strength-text');
    const feedback = document.getElementById('password-feedback');
    
    if (strengthBar) strengthBar.style.width = '0%';
    if (strengthText) strengthText.textContent = '';
    if (feedback) feedback.innerHTML = '';
}

function mostrarCargando() {
    const tbody = document.getElementById('tabla-operarios-body');
    if (tbody) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px; color: #17a2b8;">
                    <div class="spinner"></div>
                    <p style="margin-top: 10px;">⏳ Cargando operarios...</p>
                </td>
            </tr>
        `;
    }
}

function mostrarError(mensaje) {
    // Mostrar notificación elegante
    mostrarNotificacionElegante(mensaje, 'error');
    
    // También actualizar la tabla si existe
    const tbody = document.getElementById('tabla-operarios-body');
    if (tbody) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px; color: #dc3545;">
                    ⚠️ ${mensaje}
                </td>
            </tr>
        `;
    }
}

function mostrarNotificacion(mensaje, tipo = 'info') {
    // Remover emoji del mensaje si existe
    const mensajeSinEmoji = mensaje.replace(/^[❌✅⚠️ℹ️📝]\s*/, '');
    
    // Mapear tipos antiguos a nuevos
    const tipoMap = {
        'error': 'error',
        'success': 'success', 
        'warning': 'warning',
        'info': 'info'
    };
    
    mostrarNotificacionElegante(mensajeSinEmoji, tipoMap[tipo] || 'info');
}

// Animación de carga
const style = document.createElement('style');
style.textContent = `
    .spinner {
        display: inline-block;
        width: 30px;
        height: 30px;
        border: 3px solid #f3f3f3;
        border-radius: 50%;
        border-top: 3px solid #17a2b8;
        animation: spin 1s linear infinite;
    }
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);

// ==========================================
// NOTIFICACIÓN FLOTANTE ELEGANTE
// ==========================================
function mostrarNotificacionElegante(mensaje, tipo = 'info') {
    // Crear o obtener contenedor de notificaciones
    let container = document.getElementById('notificaciones-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'notificaciones-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 10px;
        `;
        document.body.appendChild(container);
    }

    // Configuración de colores e iconos según tipo
    const configs = {
        success: {
            bg: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
            icon: '✅',
            shadowColor: 'rgba(40, 167, 69, 0.4)'
        },
        error: {
            bg: 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)',
            icon: '❌',
            shadowColor: 'rgba(220, 53, 69, 0.4)'
        },
        warning: {
            bg: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)',
            icon: '⚠️',
            shadowColor: 'rgba(255, 193, 7, 0.4)'
        },
        info: {
            bg: 'linear-gradient(135deg, #17a2b8 0%, #138496 100%)',
            icon: 'ℹ️',
            shadowColor: 'rgba(23, 162, 184, 0.4)'
        }
    };

    const config = configs[tipo] || configs.info;

    // Crear notificación
    const notificacion = document.createElement('div');
    notificacion.style.cssText = `
        background: ${config.bg};
        color: white;
        padding: 1.2rem 1.8rem;
        border-radius: 12px;
        box-shadow: 0 8px 25px ${config.shadowColor};
        display: flex;
        align-items: center;
        gap: 1rem;
        min-width: 300px;
        max-width: 450px;
        font-weight: 600;
        font-size: 1rem;
        animation: slideInRight 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        cursor: pointer;
        transition: transform 0.2s ease, box-shadow 0.2s ease;
    `;

    notificacion.innerHTML = `
        <span style="font-size: 1.8rem; flex-shrink: 0;">${config.icon}</span>
        <span style="flex: 1;">${mensaje}</span>
        <button style="
            background: rgba(255, 255, 255, 0.2);
            border: none;
            color: white;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.2rem;
            transition: background 0.2s ease;
        " onclick="this.parentElement.remove()">×</button>
    `;

    // Efecto hover
    notificacion.addEventListener('mouseenter', () => {
        notificacion.style.transform = 'translateX(-5px)';
        notificacion.style.boxShadow = `0 12px 35px ${config.shadowColor}`;
    });

    notificacion.addEventListener('mouseleave', () => {
        notificacion.style.transform = 'translateX(0)';
        notificacion.style.boxShadow = `0 8px 25px ${config.shadowColor}`;
    });

    // Agregar al contenedor
    container.appendChild(notificacion);

    // Auto-eliminar después de 4 segundos
    setTimeout(() => {
        if (notificacion.parentElement) {
            notificacion.style.animation = 'slideOutRight 0.4s ease-out';
            setTimeout(() => notificacion.remove(), 400);
        }
    }, 4000);
}

// Agregar animaciones CSS para notificaciones
if (!document.getElementById('notificaciones-styles')) {
    const styleNotif = document.createElement('style');
    styleNotif.id = 'notificaciones-styles';
    styleNotif.textContent = `
        @keyframes slideInRight {
            from {
                opacity: 0;
                transform: translateX(400px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
        
        @keyframes slideOutRight {
            from {
                opacity: 1;
                transform: translateX(0);
            }
            to {
                opacity: 0;
                transform: translateX(400px);
            }
        }
    `;
    document.head.appendChild(styleNotif);
}

// // ==========================================
// // BOTÓN VOLVER - AL FINAL DEL ARCHIVO
// // ==========================================
// document.addEventListener('DOMContentLoaded', () => {
//     console.log('🔍 Inicializando botón Volver...');
    
//     // Buscar el botón por su ID
//     const btnVolver = document.getElementById('btn-volver');
    
//     if (btnVolver) {
//         console.log('✅ Botón Volver encontrado');
        
//         // Añadir evento de click
//         btnVolver.addEventListener('click', function(e) {
//             e.preventDefault(); // Evitar comportamiento por defecto del enlace
            
//             console.log('🔙 Retrocediendo a la página anterior...');
            
//             // Retroceder en el historial del navegador
//             window.history.back();
            
//             // O si prefieres ir a una página específica, descomenta:
//             // window.location.href = 'administrador.html';
//         });
        
//         // Añadir cursor pointer visualmente
//         btnVolver.style.cursor = 'pointer';
//     } else {
//         console.error('❌ No se encontró el botón con id="btn-volver"');
//     }
// });

