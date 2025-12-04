// ==========================================
// mostrarBD.js - CON TOKEN JWT
// frontend/assets/js/mostrarBD.js
// ==========================================

const API_BASE_URL = 'http://localhost:3000/api';
let dataActual = [];
let currentView = 'operarios';
let accionPendiente = null; // Para almacenar la acción a ejecutar tras confirmación

// ==========================================
// OBTENER TOKEN (FUNCIÓN AUXILIAR)
// ==========================================
function obtenerToken() {
    const token = sessionStorage.getItem('token');
    if (!token) {
        console.error('❌ Token no encontrado en sessionStorage');
        mostrarError('Sesión expirada. Redirigiendo al login...');
        setTimeout(() => {
            window.location.href = 'loginAdministrador.html';
        }, 2000);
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
            dataActual = result.data; // Mostrar todos los usuarios (operarios y administradores)
            console.log('✅ Usuarios cargados:', dataActual);
            mostrarOperarios();
        } else {
            mostrarError('La respuesta del servidor no contiene datos válidos');
        }

    } catch (error) {
        console.error('❌ Error al cargar operarios:', error);
        
        // Mensajes de error más específicos
        let mensajeError = 'Error al cargar operarios';
        if (error.message === 'Failed to fetch') {
            mensajeError = '⚠️ No se pudo conectar al servidor. Verifique que el backend esté ejecutándose en http://localhost:3000';
        } else if (error.message.includes('HTTP error')) {
            mensajeError = `Error del servidor: ${error.message}`;
        } else {
            mensajeError = `Error: ${error.message}`;
        }
        
        mostrarError(mensajeError);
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
        tbody.innerHTML = `<tr><td colspan="6" class="empty-state">No hay usuarios registrados</td></tr>`;
        return;
    }

    tbody.innerHTML = dataActual.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${user.username}</td>
            <td>${user.nombreCompleto}</td>
            <td>${user.rolId === 1 ? 'Administrador' : 'Operario'}</td>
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
        
        let mensajeError = 'Error al cargar clientes';
        if (error.message === 'Failed to fetch') {
            mensajeError = '⚠️ No se pudo conectar al servidor. Verifique que el backend esté ejecutándose en http://localhost:3000';
        } else if (error.message.includes('HTTP error')) {
            mensajeError = `Error del servidor: ${error.message}`;
        } else {
            mensajeError = `Error: ${error.message}`;
        }
        
        mostrarError(mensajeError);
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
        
        let mensajeError = 'Error al cargar vehículos';
        if (error.message === 'Failed to fetch') {
            mensajeError = '⚠️ No se pudo conectar al servidor. Verifique que el backend esté ejecutándose en http://localhost:3000';
        } else if (error.message.includes('HTTP error')) {
            mensajeError = `Error del servidor: ${error.message}`;
        } else {
            mensajeError = `Error: ${error.message}`;
        }
        
        mostrarError(mensajeError);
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

        const response = await fetch(`${API_BASE_URL}/registros/todos/completos`, {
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
            console.log('🔍 Primer registro - Operarios:', {
                operarioEntrada: dataActual[0]?.operarioEntrada,
                operarioSalida: dataActual[0]?.operarioSalida,
                empleadoEntrada: dataActual[0]?.empleadoEntrada,
                empleadoSalida: dataActual[0]?.empleadoSalida
            });
            mostrarRegistros();
        } else {
            mostrarError('La respuesta del servidor no contiene datos válidos');
        }

    } catch (error) {
        console.error('❌ Error al cargar registros:', error);
        
        let mensajeError = 'Error al cargar registros';
        if (error.message === 'Failed to fetch') {
            mensajeError = '⚠️ No se pudo conectar al servidor. Verifique que el backend esté ejecutándose en http://localhost:3000';
        } else if (error.message.includes('HTTP error')) {
            mensajeError = `Error del servidor: ${error.message}`;
        } else {
            mensajeError = `Error: ${error.message}`;
        }
        
        mostrarError(mensajeError);
    }
}

function mostrarRegistros() {
    const thead = document.querySelector('#data-table thead');
    const tbody = document.querySelector('#data-table tbody');

    thead.innerHTML = `
        <tr>
            <th>ID</th>
            <th>Cliente</th>
            <th>Vehículo</th>
            <th>Espacio</th>
            <th>Hora Entrada</th>
            <th>Hora Salida</th>
            <th>Operario Entrada</th>
            <th>Operario Salida</th>
            <th>Estado</th>
            <th>Monto</th>
        </tr>
    `;

    if (dataActual.length === 0) {
        tbody.innerHTML = `<tr><td colspan="10" class="empty-state">No hay registros disponibles</td></tr>`;
        return;
    }

    tbody.innerHTML = dataActual.map(registro => {
        // Formatear hora de entrada
        let entrada = 'Sin registro';
        if (registro.horaEntrada) {
            try {
                const fechaEntrada = new Date(registro.horaEntrada);
                if (!isNaN(fechaEntrada.getTime())) {
                    entrada = fechaEntrada.toLocaleString('es-PE', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false
                    });
                }
            } catch (e) {
                entrada = 'Formato inválido';
            }
        }
        
        // Formatear hora de salida
        let salida = '<span class="status-active">En Estacionamiento</span>';
        if (registro.horaSalida) {
            try {
                const fechaSalida = new Date(registro.horaSalida);
                if (!isNaN(fechaSalida.getTime())) {
                    salida = fechaSalida.toLocaleString('es-PE', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false
                    });
                }
            } catch (e) {
                salida = 'Formato inválido';
            }
        }
        
        // Determinar estado y clase CSS
        const estado = registro.estado || 'N/A';
        const estadoClass = estado === 'Estacionado' ? 'status-active' : 'status-completed';
        const estadoTexto = estado === 'Estacionado' ? 'Estacionado' : 
                           estado === 'Pagado' ? 'Pagado' : 
                           estado === 'Finalizado' ? 'Finalizado' : estado;

        // Información de cliente
        const clienteNombre = registro.clienteNombre || registro.cliente || 'Sin cliente';
        const clienteDni = registro.clienteDni || '';
        const clienteInfo = clienteDni ? `${clienteNombre} (${clienteDni})` : clienteNombre;

        // Información de vehículo
        const vehiculoPlaca = registro.vehiculoPlaca || registro.placa || 'N/A';
        const vehiculoTipo = registro.tipoVehiculo || registro.vehiculoTipo || '';
        const vehiculoInfo = vehiculoTipo ? `${vehiculoPlaca} - ${vehiculoTipo}` : vehiculoPlaca;

        // Información de operarios
        const operarioEntrada = registro.operarioEntrada || registro.empleadoEntrada || 'No registrado';
        const operarioSalida = registro.operarioSalida || registro.empleadoSalida || 
                              (registro.horaSalida ? 'No registrado' : '-');

        // Espacio
        const espacio = registro.codigoEspacio || registro.espacio || `Espacio ${registro.espacioId}`;

        return `
            <tr>
                <td>${registro.id}</td>
                <td><strong>${clienteInfo}</strong></td>
                <td>${vehiculoInfo}</td>
                <td><strong>${espacio}</strong></td>
                <td>${entrada}</td>
                <td>${salida}</td>
                <td><small>${operarioEntrada}</small></td>
                <td><small>${operarioSalida}</small></td>
                <td><span class="${estadoClass}">${estadoTexto}</span></td>
                <td><strong>S/. ${(parseFloat(registro.montoTotal) || 0).toFixed(2)}</strong></td>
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
        
        let mensajeError = 'Error al cargar espacios';
        if (error.message === 'Failed to fetch') {
            mensajeError = '⚠️ No se pudo conectar al servidor. Verifique que el backend esté ejecutándose en http://localhost:3000';
        } else if (error.message.includes('HTTP error')) {
            mensajeError = `Error del servidor: ${error.message}`;
        } else {
            mensajeError = `Error: ${error.message}`;
        }
        
        mostrarError(mensajeError);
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
        
        // Prioridad: Tipo del vehículo actual (si está ocupado) > Tipo asignado al espacio > Fallback
        let tipoVehiculoTexto = espacio.tipoVehiculo || espacio.nombreTipoVehiculo;
        
        if (!tipoVehiculoTexto) {
            if (espacio.tipoVehiculoId === 1) tipoVehiculoTexto = 'Automóvil';
            else if (espacio.tipoVehiculoId === 2) tipoVehiculoTexto = 'Camioneta';
            else tipoVehiculoTexto = 'Sin asignar';
        }

        return `
            <tr>
                <td>${espacio.id}</td>
                <td><strong>${espacio.codigoEspacio}</strong></td>
                <td>${tipoVehiculoTexto}</td>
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
        alert('⚠️ La contraseña no cumple con los requisitos de seguridad');
        return;
    }

    if (nuevaPassword !== confirmarPassword) {
        alert('❌ Las contraseñas no coinciden');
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
// MODALES DE CONFIRMACIÓN Y ALERTA (SIMPLIFICADOS)
// ==========================================

/**
 * Muestra un modal de confirmación
 */
function mostrarModalConfirmacion(opciones) {
    console.log('🔔 mostrarModalConfirmacion ejecutada con opciones:', opciones);
    
    const modal = document.getElementById('modal-confirmar-accion');
    console.log('🔔 Modal encontrado:', modal);
    
    if (!modal) {
        console.error('❌ No se encontró el modal modal-confirmar-accion');
        return;
    }
    
    const header = document.getElementById('header-confirmar-accion');
    const titulo = document.getElementById('titulo-confirmar-accion');
    const icono = document.getElementById('icono-confirmar-accion');
    const mensaje = document.getElementById('mensaje-confirmar-accion');
    const detalles = document.getElementById('detalles-confirmar-accion');
    const btnConfirmar = document.getElementById('btn-ejecutar-accion');

    // Configurar según tipo
    const tipoConfig = {
        danger: { icono: '🗑️', color: '#dc3545' },
        warning: { icono: '⚠️', color: '#ffc107' },
        success: { icono: '✅', color: '#28a745' },
        restore: { icono: '♻️', color: '#17a2b8' },
        info: { icono: 'ℹ️', color: '#17a2b8' }
    };
    
    const config = tipoConfig[opciones.tipo] || tipoConfig.info;

    // Aplicar configuración
    titulo.textContent = opciones.titulo || '⚠️ Confirmar Acción';
    icono.textContent = config.icono;
    mensaje.textContent = opciones.mensaje || '¿Está seguro?';
    header.style.background = `linear-gradient(135deg, ${config.color} 0%, ${config.color}dd 100%)`;
    btnConfirmar.textContent = opciones.textoConfirmar || '✅ Confirmar';
    btnConfirmar.style.background = config.color;

    // Configurar detalles
    if (opciones.detalles && opciones.detalles.length > 0) {
        detalles.style.display = 'block';
        detalles.innerHTML = opciones.detalles.map(d => 
            `<p><strong>${d.etiqueta}:</strong> ${d.valor}</p>`
        ).join('');
    } else {
        detalles.style.display = 'none';
    }

    // Guardar la acción a ejecutar
    accionPendiente = opciones.onConfirm;

    // Mostrar modal (igual que el de contraseña)
    console.log('🔔 Añadiendo clase show al modal...');
    modal.classList.add('show');
    console.log('🔔 Clases del modal ahora:', modal.className);
}

function cerrarModalConfirmar() {
    const modal = document.getElementById('modal-confirmar-accion');
    modal.classList.remove('show');
    accionPendiente = null;
}

function ejecutarAccionModal() {
    if (accionPendiente && typeof accionPendiente === 'function') {
        accionPendiente();
    }
    cerrarModalConfirmar();
}

/**
 * Muestra un modal de alerta/notificación
 */
function mostrarModalAlerta(mensaje, tipo = 'info') {
    const modal = document.getElementById('modal-alerta');
    const header = document.getElementById('header-alerta');
    const titulo = document.getElementById('titulo-alerta');
    const icono = document.getElementById('icono-alerta');
    const mensajeEl = document.getElementById('mensaje-alerta');

    const tipoConfig = {
        success: { icono: '✅', titulo: '¡Éxito!', color: '#28a745' },
        error: { icono: '❌', titulo: 'Error', color: '#dc3545' },
        warning: { icono: '⚠️', titulo: 'Advertencia', color: '#ffc107' },
        info: { icono: 'ℹ️', titulo: 'Información', color: '#17a2b8' }
    };

    const config = tipoConfig[tipo] || tipoConfig.info;

    titulo.textContent = config.titulo;
    icono.textContent = config.icono;
    mensajeEl.textContent = mensaje;
    header.style.background = `linear-gradient(135deg, ${config.color} 0%, ${config.color}dd 100%)`;

    modal.classList.add('show');
}

function cerrarModalAlertaUI() {
    const modal = document.getElementById('modal-alerta');
    modal.classList.remove('show');
}

// Cerrar modales con tecla Escape
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        cerrarModalConfirmar();
        cerrarModalAlertaUI();
    }
});

// Cerrar modales al hacer clic fuera
document.addEventListener('click', function(e) {
    if (e.target.id === 'modal-confirmar-accion') {
        cerrarModalConfirmar();
    }
    if (e.target.id === 'modal-alerta') {
        cerrarModalAlertaUI();
    }
});

// ==========================================
// NAVEGACIÓN Y UTILIDADES
// ==========================================
function cambiarVista(vista) {
    currentView = vista;

    document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn-${vista}`).classList.add('active');

    // Mostrar/ocultar filtros de gestión de registros
    const filtrosGestion = document.getElementById('filtros-gestion-registros');
    if (filtrosGestion) {
        filtrosGestion.style.display = vista === 'gestion-registros' ? 'block' : 'none';
    }

    const funciones = {
        operarios: cargarOperarios,
        clientes: cargarClientes,
        vehiculos: cargarVehiculos,
        registros: cargarRegistros,
        espacios: cargarEspacios,
        'gestion-registros': cargarGestionRegistros
    };

    if (funciones[vista]) {
        funciones[vista]();
    }
}

// ==========================================
// GESTIÓN DE REGISTROS (SOFT DELETE)
// ==========================================
async function cargarGestionRegistros() {
    const estadoFiltro = document.getElementById('filtro-registro-estado')?.value || 'activo';
    await cargarRegistrosPorEstado(estadoFiltro);
    await cargarEstadisticasRegistros();
}

async function filtrarRegistrosPorEstado() {
    const estadoFiltro = document.getElementById('filtro-registro-estado').value;
    await cargarRegistrosPorEstado(estadoFiltro);
}

async function cargarRegistrosPorEstado(estado) {
    try {
        mostrarCargando();
        console.log(`🔄 Cargando registros con estado: ${estado}`);

        const token = obtenerToken();
        if (!token) return;

        const response = await fetch(`${API_BASE_URL}/registros/filtro/estado/${estado}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('📦 Respuesta registros filtrados:', result);

        if (result.success && Array.isArray(result.data)) {
            dataActual = result.data;
            mostrarGestionRegistros();
        } else {
            mostrarError('No se encontraron registros');
        }
    } catch (error) {
        console.error('❌ Error al cargar registros:', error);
        mostrarError('Error al cargar registros: ' + error.message);
    }
}

async function cargarEstadisticasRegistros() {
    try {
        const token = obtenerToken();
        if (!token) return;

        const response = await fetch(`${API_BASE_URL}/registros/estadisticas/estado`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) return;

        const result = await response.json();
        if (result.success) {
            document.getElementById('count-activos').textContent = result.data.activos || 0;
            document.getElementById('count-inactivos').textContent = result.data.inactivos || 0;
            document.getElementById('count-total').textContent = result.data.total || 0;
        }
    } catch (error) {
        console.error('❌ Error al cargar estadísticas:', error);
    }
}

function mostrarGestionRegistros() {
    const thead = document.querySelector('#data-table thead');
    const tbody = document.querySelector('#data-table tbody');

    thead.innerHTML = `
        <tr>
            <th>ID</th>
            <th>Placa</th>
            <th>Cliente</th>
            <th>Espacio</th>
            <th>Entrada</th>
            <th>Salida</th>
            <th>Monto</th>
            <th>Estado Reg.</th>
            <th>Registro Estado</th>
            <th>Acciones</th>
        </tr>
    `;

    if (dataActual.length === 0) {
        tbody.innerHTML = `<tr><td colspan="10" class="empty-state">No hay registros disponibles</td></tr>`;
        return;
    }

    tbody.innerHTML = dataActual.map(registro => {
        // Formatear fechas
        const entrada = registro.horaEntrada ? new Date(registro.horaEntrada).toLocaleString('es-PE', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        }) : '-';
        
        const salida = registro.horaSalida ? new Date(registro.horaSalida).toLocaleString('es-PE', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        }) : '<span style="color:#28a745">En estacionamiento</span>';

        // Estado del registro (activo/inactivo)
        const registroEstado = registro.registro_estado || 'activo';
        const estadoBadge = registroEstado === 'activo' 
            ? '<span style="background:#28a745;color:white;padding:3px 10px;border-radius:15px;font-size:0.85em;">✅ Activo</span>'
            : '<span style="background:#dc3545;color:white;padding:3px 10px;border-radius:15px;font-size:0.85em;">🗑️ Inactivo</span>';

        // Botón de acción (activar/desactivar) - usando data attributes para evitar problemas con caracteres especiales
        const placaDisplay = (registro.placaFormateada || registro.placa || 'Sin placa').replace(/'/g, "\\'");
        const botonAccion = registroEstado === 'activo'
            ? `<button class="btn-action-delete" data-id="${registro.id}" data-placa="${placaDisplay}" onclick="event.stopPropagation(); desactivarRegistro(this.dataset.id, this.dataset.placa)" style="background:#dc3545;color:white;border:none;padding:5px 12px;border-radius:5px;cursor:pointer;font-size:0.85em;">🗑️ Desactivar</button>`
            : `<button class="btn-action-restore" data-id="${registro.id}" data-placa="${placaDisplay}" onclick="event.stopPropagation(); activarRegistro(this.dataset.id, this.dataset.placa)" style="background:#28a745;color:white;border:none;padding:5px 12px;border-radius:5px;cursor:pointer;font-size:0.85em;">♻️ Restaurar</button>`;

        // Cliente info
        const clienteInfo = registro.clienteNombre 
            ? `${registro.clienteNombre} ${registro.clienteApellido || ''}`
            : 'Sin cliente';

        return `
            <tr style="${registroEstado === 'inactivo' ? 'background-color: #fff5f5; opacity: 0.8;' : ''}">
                <td><strong>${registro.id}</strong></td>
                <td>${registro.placaFormateada || registro.placa || '-'}</td>
                <td>${clienteInfo}</td>
                <td><strong>${registro.codigoEspacio || '-'}</strong></td>
                <td style="font-size:0.85em;">${entrada}</td>
                <td style="font-size:0.85em;">${salida}</td>
                <td><strong>S/ ${(parseFloat(registro.montoTotal) || 0).toFixed(2)}</strong></td>
                <td>${registro.estado || '-'}</td>
                <td>${estadoBadge}</td>
                <td>${botonAccion}</td>
            </tr>
        `;
    }).join('');
}

async function desactivarRegistro(id, placa = '') {
    // Convertir id a número si viene como string
    id = parseInt(id);
    
    // Buscar la placa si no se proporciona
    if (!placa && dataActual) {
        const registro = dataActual.find(r => r.id === id);
        placa = registro?.placaFormateada || registro?.placa || 'Sin placa';
    }
    
    // Mostrar confirmación nativa del navegador
    const confirmado = confirm(`🗑️ DESACTIVAR REGISTRO\n\n¿Está seguro que desea desactivar este registro?\n\n📋 ID: ${id}\n🚗 Placa: ${placa}\n\n⚠️ El registro podrá ser restaurado posteriormente.`);
    
    if (!confirmado) {
        return;
    }
    
    await ejecutarDesactivarRegistro(id);
}

async function ejecutarDesactivarRegistro(id) {
    try {
        const token = obtenerToken();
        if (!token) {
            console.error('❌ No hay token');
            return;
        }

        console.log('📤 Enviando petición PUT a:', `${API_BASE_URL}/registros/desactivar/${id}`);
        
        const response = await fetch(`${API_BASE_URL}/registros/desactivar/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        const result = await response.json();
        console.log('📥 Respuesta:', result);

        if (result.success) {
            alert('✅ Registro desactivado correctamente');
            await cargarGestionRegistros();
        } else {
            alert('❌ Error: ' + result.message);
        }
    } catch (error) {
        console.error('❌ Error:', error);
        alert('❌ Error al desactivar registro');
    }
}

async function activarRegistro(id, placa = '') {
    // Convertir id a número si viene como string
    id = parseInt(id);
    
    // Buscar la placa si no se proporciona
    if (!placa && dataActual) {
        const registro = dataActual.find(r => r.id === id);
        placa = registro?.placaFormateada || registro?.placa || 'Sin placa';
    }
    
    // Mostrar confirmación nativa del navegador
    const confirmado = confirm(`♻️ RESTAURAR REGISTRO\n\n¿Está seguro que desea restaurar este registro?\n\n📋 ID: ${id}\n🚗 Placa: ${placa}`);
    
    if (!confirmado) {
        return;
    }
    
    await ejecutarActivarRegistro(id);
}

async function ejecutarActivarRegistro(id) {
    try {
        const token = obtenerToken();
        if (!token) {
            console.error('❌ No hay token');
            return;
        }

        console.log('📤 Enviando petición PUT a:', `${API_BASE_URL}/registros/activar/${id}`);
        
        const response = await fetch(`${API_BASE_URL}/registros/activar/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        const result = await response.json();
        console.log('📥 Respuesta:', result);

        if (result.success) {
            alert('✅ Registro restaurado correctamente');
            await cargarGestionRegistros();
        } else {
            alert('❌ Error: ' + result.message);
        }
    } catch (error) {
        console.error('❌ Error:', error);
        alert('❌ Error al restaurar registro');
    }
}

// ==========================================
// MODAL DE CONFIRMACIÓN PERSONALIZADO
// ==========================================
function mostrarModalConfirmacion(titulo, mensaje, detalles, textoBoton, claseBoton = 'btn-primary') {
    return new Promise((resolve) => {
        // Eliminar modal existente si hay
        const modalExistente = document.getElementById('modal-confirmacion-registro');
        if (modalExistente) modalExistente.remove();
        
        // Crear modal
        const modalHTML = `
            <div id="modal-confirmacion-registro" class="modal-overlay" style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.6);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                animation: fadeIn 0.2s ease;
            ">
                <div class="modal-container" style="
                    background: white;
                    border-radius: 15px;
                    padding: 0;
                    max-width: 450px;
                    width: 90%;
                    box-shadow: 0 20px 60px rgba(0,0,0,0.3);
                    animation: slideIn 0.3s ease;
                    overflow: hidden;
                ">
                    <div class="modal-header" style="
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        padding: 20px 25px;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                    ">
                        <h3 style="margin: 0; font-size: 1.3rem;">${titulo}</h3>
                        <button id="btn-cerrar-modal-conf" style="
                            background: rgba(255,255,255,0.2);
                            border: none;
                            color: white;
                            width: 35px;
                            height: 35px;
                            border-radius: 50%;
                            font-size: 1.2rem;
                            cursor: pointer;
                            transition: background 0.2s;
                        ">×</button>
                    </div>
                    
                    <div class="modal-body" style="padding: 25px;">
                        <p style="font-size: 1.1rem; color: #333; margin-bottom: 15px;">${mensaje}</p>
                        <div style="
                            background: #f8f9fa;
                            padding: 15px;
                            border-radius: 10px;
                            border-left: 4px solid #667eea;
                            font-size: 1rem;
                            line-height: 1.6;
                        ">
                            ${detalles}
                        </div>
                        <p style="color: #6c757d; font-size: 0.9rem; margin-top: 15px;">
                            <i>⚠️ El registro no será eliminado permanentemente y podrá ser restaurado.</i>
                        </p>
                    </div>
                    
                    <div class="modal-footer" style="
                        padding: 15px 25px;
                        background: #f8f9fa;
                        display: flex;
                        justify-content: flex-end;
                        gap: 10px;
                    ">
                        <button id="btn-cancelar-conf" style="
                            padding: 10px 25px;
                            border: 1px solid #ddd;
                            background: white;
                            color: #666;
                            border-radius: 8px;
                            cursor: pointer;
                            font-size: 0.95rem;
                            transition: all 0.2s;
                        ">Cancelar</button>
                        <button id="btn-confirmar-conf" class="${claseBoton}" style="
                            padding: 10px 25px;
                            border: none;
                            background: ${claseBoton === 'btn-danger' ? '#dc3545' : '#28a745'};
                            color: white;
                            border-radius: 8px;
                            cursor: pointer;
                            font-size: 0.95rem;
                            font-weight: 600;
                            transition: all 0.2s;
                        ">${textoBoton}</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Event listeners
        document.getElementById('btn-cerrar-modal-conf').onclick = () => {
            document.getElementById('modal-confirmacion-registro').remove();
            resolve(false);
        };
        
        document.getElementById('btn-cancelar-conf').onclick = () => {
            document.getElementById('modal-confirmacion-registro').remove();
            resolve(false);
        };
        
        document.getElementById('btn-confirmar-conf').onclick = () => {
            document.getElementById('modal-confirmacion-registro').remove();
            resolve(true);
        };
        
        // Cerrar con ESC
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                document.getElementById('modal-confirmacion-registro')?.remove();
                document.removeEventListener('keydown', handleEsc);
                resolve(false);
            }
        };
        document.addEventListener('keydown', handleEsc);
    });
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
    
    // ✅ VERIFICAR AUTENTICACIÓN AL CARGAR LA PÁGINA
    const token = sessionStorage.getItem('token');
    if (!token) {
        console.warn('⚠️ No hay token de sesión. Redirigiendo al login...');
        alert('⚠️ Debe iniciar sesión primero para acceder a esta página.');
        window.location.href = 'loginAdministrador.html';
        return;
    }
    
    console.log('✅ Token encontrado, cargando datos...');
    cambiarVista('operarios');

    // Event listeners para el modal
    const nuevaPasswordInput = document.getElementById('nueva-password');
    if (nuevaPasswordInput) {
        nuevaPasswordInput.addEventListener('input', actualizarFortalezaPassword);
    }

    // Cerrar modal al hacer clic fuera
    const modal = document.getElementById('modal-editar-password');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target.id === 'modal-editar-password') {
                cerrarModalEditarPassword();
            }
        });
    }
});

console.log('✅ mostrarBD.js completamente cargado');
