// ==========================================
// mostrarBD.js - CON TOKEN JWT
// frontend/assets/js/mostrarBD.js
// ==========================================

const API_BASE_URL = 'http://localhost:3000/api';
let dataActual = [];
let currentView = 'operarios';

// ==========================================
// OBTENER TOKEN (FUNCIÓN AUXILIAR)
// ==========================================
function obtenerToken() {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Sesión expirada. Redirigiendo al login...');
        window.location.href = 'loginAdministrador.html';
        return null;
    }
    return token;
}

// ==========================================
// FUNCIONES PARA OPERARIOS CON TOKEN
// ==========================================
async function cargarOperarios() {
    try {
        mostrarCargando();
        console.log('🔄 Cargando operarios...');

        const token = obtenerToken();
        if (!token) return;

        const response = await fetch(`${API_BASE_URL}/usuarios`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`  // ✅ TOKEN JWT
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('📦 Respuesta operarios:', result);

        if (result.success && Array.isArray(result.data)) {
            dataActual = result.data.filter(user => user.rolId === 2);
            console.log('✅ Operarios filtrados:', dataActual);
            mostrarOperarios();
        } else {
            mostrarError('La respuesta del servidor no contiene datos válidos');
        }

    } catch (error) {
        console.error('❌ Error al cargar operarios:', error);
        mostrarError(`Error al cargar operarios: ${error.message}`);
    }
}

function mostrarOperarios() {
    const thead = document.querySelector('#data-table thead');
    const tbody = document.querySelector('#data-table tbody');

    thead.innerHTML = `
        <tr>
            <th>ID</th>
            <th>Usuario</th>
            <th>Nombre Completo</th>
            <th>Rol</th>
            <th>Contraseña</th>
            <th>Acciones</th>
        </tr>
    `;

    if (dataActual.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="empty-state">No hay operarios registrados</td></tr>`;
        return;
    }

    tbody.innerHTML = dataActual.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${user.username}</td>
            <td>${user.nombreCompleto}</td>
            <td>Operario</td>
            <td>
                <div class="password-container">
                    <span class="password-hidden" id="password-${user.id}">••••••••</span>
                    <button class="btn-toggle-password" onclick="togglePassword(${user.id}, '${user.password}')">👁️</button>
                </div>
            </td>
            <td class="actions-cell">
                <button class="btn-edit-password" onclick="abrirModalEditarPassword(${user.id}, '${user.username}')">
                    ✏️ Editar Contraseña
                </button>
            </td>
        </tr>
    `).join('');
}

// ==========================================
// FUNCIONES PARA CLIENTES CON TOKEN
// ==========================================
async function cargarClientes() {
    try {
        mostrarCargando();
        console.log('🔄 Cargando clientes...');

        const token = obtenerToken();
        if (!token) return;

        const response = await fetch(`${API_BASE_URL}/clientes`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`  // ✅ TOKEN JWT
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('📦 Respuesta clientes:', result);

        if (result.success && Array.isArray(result.data)) {
            dataActual = result.data;
            console.log('✅ Clientes cargados:', dataActual);
            mostrarClientes();
        } else {
            mostrarError('La respuesta del servidor no contiene datos válidos');
        }

    } catch (error) {
        console.error('❌ Error al cargar clientes:', error);
        mostrarError(`Error al cargar clientes: ${error.message}`);
    }
}

function mostrarClientes() {
    const thead = document.querySelector('#data-table thead');
    const tbody = document.querySelector('#data-table tbody');

    thead.innerHTML = `
        <tr>
            <th>ID</th>
            <th>DNI</th>
            <th>Nombre</th>
            <th>Primer Apellido</th>
            <th>Segundo Apellido</th>
            <th>Teléfono</th>
        </tr>
    `;

    if (dataActual.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="empty-state">No hay clientes registrados</td></tr>`;
        return;
    }

    tbody.innerHTML = dataActual.map(cliente => `
        <tr>
            <td>${cliente.id}</td>
            <td>${cliente.dni}</td>
            <td>${cliente.nombre}</td>
            <td>${cliente.primerApellido}</td>
            <td>${cliente.segundoApellido}</td>
            <td>${cliente.telefono || 'N/A'}</td>
        </tr>
    `).join('');
}

// ==========================================
// FUNCIONES PARA VEHÍCULOS CON TOKEN
// ==========================================
async function cargarVehiculos() {
    try {
        mostrarCargando();
        console.log('🔄 Cargando vehículos...');

        const token = obtenerToken();
        if (!token) return;

        const response = await fetch(`${API_BASE_URL}/vehiculos`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`  // ✅ TOKEN JWT
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('📦 Respuesta vehículos:', result);

        if (result.success && Array.isArray(result.data)) {
            dataActual = result.data;
            console.log('✅ Vehículos cargados:', dataActual);
            mostrarVehiculos();
        } else {
            mostrarError('La respuesta del servidor no contiene datos válidos');
        }

    } catch (error) {
        console.error('❌ Error al cargar vehículos:', error);
        mostrarError(`Error al cargar vehículos: ${error.message}`);
    }
}

function mostrarVehiculos() {
    const thead = document.querySelector('#data-table thead');
    const tbody = document.querySelector('#data-table tbody');

    thead.innerHTML = `
        <tr>
            <th>ID</th>
            <th>Placa</th>
            <th>Tipo Vehículo</th>
            <th>ID Cliente</th>
        </tr>
    `;

    if (dataActual.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="empty-state">No hay vehículos registrados</td></tr>`;
        return;
    }

    tbody.innerHTML = dataActual.map(vehiculo => {
        const placaFormateada = vehiculo.placa ? 
            `${vehiculo.placa.substring(0,3)}-${vehiculo.placa.substring(3,6)}` : 'N/A';
        const tipoTexto = vehiculo.tipoVehiculoId === 1 ? 'Automóvil' : 'Camioneta';

        return `
            <tr>
                <td>${vehiculo.id}</td>
                <td><strong>${placaFormateada}</strong></td>
                <td>${tipoTexto}</td>
                <td>${vehiculo.clienteId || 'N/A'}</td>
            </tr>
        `;
    }).join('');
}

// ==========================================
// FUNCIONES PARA REGISTROS CON TOKEN
// ==========================================
async function cargarRegistros() {
    try {
        mostrarCargando();
        console.log('🔄 Cargando registros...');

        const token = obtenerToken();
        if (!token) return;

        const response = await fetch(`${API_BASE_URL}/registros`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`  // ✅ TOKEN JWT
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('📦 Respuesta registros:', result);

        if (result.success && Array.isArray(result.data)) {
            dataActual = result.data;
            console.log('✅ Registros cargados:', dataActual);
            mostrarRegistros();
        } else {
            mostrarError('La respuesta del servidor no contiene datos válidos');
        }

    } catch (error) {
        console.error('❌ Error al cargar registros:', error);
        mostrarError(`Error al cargar registros: ${error.message}`);
    }
}

function mostrarRegistros() {
    const thead = document.querySelector('#data-table thead');
    const tbody = document.querySelector('#data-table tbody');

    thead.innerHTML = `
        <tr>
            <th>ID</th>
            <th>Vehículo ID</th>
            <th>Espacio ID</th>
            <th>Hora Entrada</th>
            <th>Hora Salida</th>
            <th>Estado</th>
            <th>Monto</th>
        </tr>
    `;

    if (dataActual.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="empty-state">No hay registros disponibles</td></tr>`;
        return;
    }

    tbody.innerHTML = dataActual.map(registro => {
        const entrada = new Date(registro.horaEntrada).toLocaleString('es-PE');
        const salida = registro.horaSalida ? 
            new Date(registro.horaSalida).toLocaleString('es-PE') : 'Activo';
        const estado = registro.estado || 'N/A';
        const estadoClass = estado === 'Estacionado' ? 'status-active' : 'status-completed';

        return `
            <tr>
                <td>${registro.id}</td>
                <td>${registro.vehiculoId}</td>
                <td>${registro.espacioId}</td>
                <td>${entrada}</td>
                <td>${salida}</td>
                <td><span class="${estadoClass}">${estado}</span></td>
                <td>S/. ${registro.montoTotal || 0.00}</td>
            </tr>
        `;
    }).join('');
}

// ==========================================
// FUNCIONES PARA ESPACIOS CON TOKEN
// ==========================================
async function cargarEspacios() {
    try {
        mostrarCargando();
        console.log('🔄 Cargando espacios...');

        const token = obtenerToken();
        if (!token) return;

        const response = await fetch(`${API_BASE_URL}/espacios`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`  // ✅ TOKEN JWT
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('📦 Respuesta espacios:', result);

        if (result.success && Array.isArray(result.data)) {
            dataActual = result.data;
            console.log('✅ Espacios cargados:', dataActual);
            mostrarEspacios();
        } else {
            mostrarError('La respuesta del servidor no contiene datos válidos');
        }

    } catch (error) {
        console.error('❌ Error al cargar espacios:', error);
        mostrarError(`Error al cargar espacios: ${error.message}`);
    }
}

function mostrarEspacios() {
    const thead = document.querySelector('#data-table thead');
    const tbody = document.querySelector('#data-table tbody');

    thead.innerHTML = `
        <tr>
            <th>ID</th>
            <th>Código</th>
            <th>Tipo Vehículo</th>
            <th>Estado</th>
        </tr>
    `;

    if (dataActual.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="empty-state">No hay espacios disponibles</td></tr>`;
        return;
    }

    tbody.innerHTML = dataActual.map(espacio => {
        const estadoClass = espacio.estado === 'disponible' ? 'status-available' : 'status-occupied';

        return `
            <tr>
                <td>${espacio.id}</td>
                <td><strong>${espacio.codigoEspacio}</strong></td>
                <td>${espacio.tipoVehiculoId || 'Sin asignar'}</td>
                <td><span class="${estadoClass}">${espacio.estado}</span></td>
            </tr>
        `;
    }).join('');
}

// ==========================================
// GESTIÓN DE CONTRASEÑAS
// ==========================================
function togglePassword(userId, password) {
    const passwordElement = document.getElementById(`password-${userId}`);
    
    if (passwordElement.classList.contains('password-visible')) {
        passwordElement.textContent = '••••••••';
        passwordElement.classList.remove('password-visible');
    } else {
        passwordElement.textContent = password;
        passwordElement.classList.add('password-visible');
    }
}

function abrirModalEditarPassword(userId, username) {
    const modal = document.getElementById('modal-editar-password');
    document.getElementById('modal-usuario-id').value = userId;
    document.getElementById('modal-usuario-nombre').textContent = username;
    document.getElementById('nueva-password').value = '';
    document.getElementById('confirmar-password').value = '';
    document.getElementById('password-strength').style.width = '0%';
    document.getElementById('password-strength-text').textContent = '';
    document.getElementById('password-feedback').innerHTML = '';
    modal.classList.add('show');
}

function cerrarModalEditarPassword() {
    const modal = document.getElementById('modal-editar-password');
    modal.classList.remove('show');
}

function validarPassword(password) {
    const validaciones = {
        longitud: password.length >= 8,
        mayuscula: /[A-Z]/.test(password),
        minuscula: /[a-z]/.test(password),
        especial: /[@#$%&]/.test(password)
    };

    const mensajes = [];
    if (!validaciones.longitud) mensajes.push('❌ Mínimo 8 caracteres');
    else mensajes.push('✅ Mínimo 8 caracteres');

    if (!validaciones.mayuscula) mensajes.push('❌ Al menos 1 mayúscula');
    else mensajes.push('✅ Al menos 1 mayúscula');

    if (!validaciones.minuscula) mensajes.push('❌ Al menos 1 minúscula');
    else mensajes.push('✅ Al menos 1 minúscula');

    if (!validaciones.especial) mensajes.push('❌ Símbolo especial (@, #, $, %, &)');
    else mensajes.push('✅ Símbolo especial (@, #, $, %, &)');

    const cumple = Object.values(validaciones).filter(v => v).length;
    const fortaleza = (cumple / 4) * 100;

    return { valido: cumple === 4, fortaleza, mensajes };
}

function actualizarFortalezaPassword() {
    const password = document.getElementById('nueva-password').value;
    const resultado = validarPassword(password);
    const strengthBar = document.getElementById('password-strength');
    const strengthText = document.getElementById('password-strength-text');
    const feedback = document.getElementById('password-feedback');

    strengthBar.style.width = `${resultado.fortaleza}%`;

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

    feedback.innerHTML = resultado.mensajes.join('<br>');
}

async function guardarNuevaPassword() {
    const userId = document.getElementById('modal-usuario-id').value;
    const nuevaPassword = document.getElementById('nueva-password').value;
    const confirmarPassword = document.getElementById('confirmar-password').value;
    const validacion = validarPassword(nuevaPassword);

    if (!validacion.valido) {
        alert('La contraseña no cumple con los requisitos de seguridad');
        return;
    }

    if (nuevaPassword !== confirmarPassword) {
        alert('Las contraseñas no coinciden');
        return;
    }

    const token = obtenerToken();
    if (!token) return;

    try {
        const usuario = dataActual.find(u => u.id == userId);
        
        const response = await fetch(`${API_BASE_URL}/usuarios/${userId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`  // ✅ TOKEN JWT
            },
            body: JSON.stringify({
                username: usuario.username,
                password: nuevaPassword,
                nombreCompleto: usuario.nombreCompleto,
                rolId: usuario.rolId
            })
        });

        const result = await response.json();

        if (result.success) {
            mostrarNotificacion('Contraseña actualizada exitosamente', 'success');
            cerrarModalEditarPassword();
            cargarOperarios();
        } else {
            mostrarNotificacion(`Error: ${result.message}`, 'error');
        }

    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion(`Error al actualizar contraseña: ${error.message}`, 'error');
    }
}

function mostrarNotificacion(mensaje, tipo) {
    const notificacion = document.createElement('div');
    notificacion.className = `notificacion ${tipo}`;
    notificacion.textContent = mensaje;
    document.body.appendChild(notificacion);

    setTimeout(() => notificacion.classList.add('show'), 100);

    setTimeout(() => {
        notificacion.classList.remove('show');
        setTimeout(() => notificacion.remove(), 300);
    }, 3000);
}

// ==========================================
// NAVEGACIÓN Y UTILIDADES
// ==========================================
function cambiarVista(vista) {
    currentView = vista;

    document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn-${vista}`).classList.add('active');

    const funciones = {
        operarios: cargarOperarios,
        clientes: cargarClientes,
        vehiculos: cargarVehiculos,
        registros: cargarRegistros,
        espacios: cargarEspacios
    };

    if (funciones[vista]) {
        funciones[vista]();
    }
}

function mostrarCargando() {
    const tbody = document.querySelector('#data-table tbody');
    tbody.innerHTML = '<tr><td colspan="10" class="loading">⏳ Cargando datos...</td></tr>';
}

function mostrarError(mensaje) {
    const tbody = document.querySelector('#data-table tbody');
    tbody.innerHTML = `<tr><td colspan="10" class="empty-state">❌ ${mensaje}</td></tr>`;
}

// ==========================================
// INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ mostrarBD.js cargado correctamente');
    console.log('API Base URL:', API_BASE_URL);
    
    cambiarVista('operarios');

    // Event listeners para el modal
    document.getElementById('nueva-password').addEventListener('input', actualizarFortalezaPassword);

    // Cerrar modal al hacer clic fuera
    document.getElementById('modal-editar-password').addEventListener('click', (e) => {
        if (e.target.id === 'modal-editar-password') {
            cerrarModalEditarPassword();
        }
    });
});

console.log('✅ mostrarBD.js completamente cargado');
