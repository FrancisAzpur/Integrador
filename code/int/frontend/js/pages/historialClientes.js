// ============================================================
// historialClientes.js - Historial completo de registros
// ============================================================

const API_BASE_URL = 'http://localhost:3000/api';
let todosLosRegistros = [];
let registrosFiltrados = [];
let paginaActual = 1;
const registrosPorPagina = 20;

// ==========================================
// INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ historialClientes.js cargado');
    verificarAutenticacion();
    cargarHistorial();
    configurarEventos();
});

// ==========================================
// VERIFICAR AUTENTICACIÓN
// ==========================================
function verificarAutenticacion() {
    const token = sessionStorage.getItem('token');
    if (!token) {
        alert('⚠️ Sesión expirada. Por favor, inicie sesión nuevamente.');
        window.location.href = 'loginOperario.html';
        return;
    }
}

// ==========================================
// CONFIGURAR EVENTOS
// ==========================================
function configurarEventos() {
    // Botones de filtro
    document.getElementById('btn-aplicar-filtros').addEventListener('click', aplicarFiltros);
    document.getElementById('btn-limpiar-filtros').addEventListener('click', limpiarFiltros);
    document.getElementById('btn-exportar-excel').addEventListener('click', exportarExcel);

    // Filtros en tiempo real
    document.getElementById('filtro-placa').addEventListener('input', aplicarFiltros);
    document.getElementById('filtro-cliente').addEventListener('input', aplicarFiltros);
}

// ==========================================
// CARGAR HISTORIAL COMPLETO
// ==========================================
async function cargarHistorial() {
    try {
        mostrarCargando();
        const token = sessionStorage.getItem('token');

        const response = await fetch(`${API_BASE_URL}/registros`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const data = await response.json();
        console.log('📦 Historial recibido:', data);

        if (data.success && Array.isArray(data.data)) {
            todosLosRegistros = data.data;
            registrosFiltrados = [...todosLosRegistros];
            actualizarEstadisticas();
            mostrarRegistros();
        } else {
            mostrarError('No se pudieron cargar los registros');
        }

    } catch (error) {
        console.error('❌ Error al cargar historial:', error);
        mostrarError('Error al cargar el historial: ' + error.message);
    }
}

// ==========================================
// MOSTRAR REGISTROS EN LA TABLA
// ==========================================
function mostrarRegistros() {
    const tbody = document.getElementById('tbody-historial');
    
    if (registrosFiltrados.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="12" class="text-center text-muted py-4">
                    <i class="fas fa-inbox fa-2x mb-2 d-block"></i>
                    No hay registros para mostrar
                </td>
            </tr>
        `;
        return;
    }

    // Calcular índices de paginación
    const inicio = (paginaActual - 1) * registrosPorPagina;
    const fin = inicio + registrosPorPagina;
    const registrosPagina = registrosFiltrados.slice(inicio, fin);

    tbody.innerHTML = registrosPagina.map((registro, index) => {
        const numeroFila = inicio + index + 1;
        
        // Formatear fechas
        const fechaEntrada = registro.fechaHoraEntrada 
            ? new Date(registro.fechaHoraEntrada).toLocaleString('es-PE', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
              })
            : '-';
            
        const fechaSalida = registro.fechaHoraSalida 
            ? new Date(registro.fechaHoraSalida).toLocaleString('es-PE', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
              })
            : '<span class="badge bg-warning">En estacionamiento</span>';
        
        const tiempo = calcularTiempo(registro.fechaHoraEntrada, registro.fechaHoraSalida);
        const monto = registro.montoTotal ? `S/ ${parseFloat(registro.montoTotal).toFixed(2)}` : '-';
        const estado = registro.fechaHoraSalida 
            ? '<span class="badge bg-success">Cobrado</span>'
            : '<span class="badge bg-warning">Activo</span>';

        // Usar los campos correctos de la API
        const placa = registro.placaFormateada || registro.placa || '-';
        const cliente = registro.clienteCompleto || registro.nombreCliente || '-';
        const dni = registro.dniCliente || '-';
        const tipoVehiculo = registro.nombreTipoVehiculo || '-';
        const espacio = registro.numeroEspacio ? `Espacio ${registro.numeroEspacio}` : (registro.codigoEspacio || '-');

        return `
            <tr>
                <td>${numeroFila}</td>
                <td><strong>${placa}</strong></td>
                <td>${cliente}</td>
                <td>${dni}</td>
                <td>${tipoVehiculo}</td>
                <td>${espacio}</td>
                <td>${fechaEntrada}</td>
                <td>${fechaSalida}</td>
                <td>${tiempo}</td>
                <td>${monto}</td>
                <td>${estado}</td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="verDetalle(${registro.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    generarPaginacion();
}

// ==========================================
// CALCULAR TIEMPO TRANSCURRIDO
// ==========================================
function calcularTiempo(fechaEntrada, fechaSalida) {
    const inicio = new Date(fechaEntrada);
    const fin = fechaSalida ? new Date(fechaSalida) : new Date();
    
    const diffMs = fin - inicio;
    const diffHoras = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutos = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHoras === 0) {
        return `${diffMinutos}m`;
    }
    return `${diffHoras}h ${diffMinutos}m`;
}

// ==========================================
// ACTUALIZAR ESTADÍSTICAS
// ==========================================
function actualizarEstadisticas() {
    const totalRegistros = todosLosRegistros.length;
    const cobrados = todosLosRegistros.filter(r => r.fechaHoraSalida).length;
    const activos = totalRegistros - cobrados;
    const totalIngresos = todosLosRegistros
        .filter(r => r.montoTotal)
        .reduce((sum, r) => sum + parseFloat(r.montoTotal), 0);

    document.getElementById('total-registros').textContent = totalRegistros;
    document.getElementById('total-cobrados').textContent = cobrados;
    document.getElementById('total-activos').textContent = activos;
    document.getElementById('total-ingresos').textContent = `S/ ${totalIngresos.toFixed(2)}`;
}

// ==========================================
// APLICAR FILTROS
// ==========================================
function aplicarFiltros() {
    const placaFiltro = document.getElementById('filtro-placa').value.trim().toUpperCase();
    const clienteFiltro = document.getElementById('filtro-cliente').value.trim().toLowerCase();
    const fechaInicio = document.getElementById('filtro-fecha-inicio').value;
    const fechaFin = document.getElementById('filtro-fecha-fin').value;
    const estadoFiltro = document.getElementById('filtro-estado').value;

    registrosFiltrados = todosLosRegistros.filter(registro => {
        // Filtro por placa
        if (placaFiltro && registro.placa && !registro.placa.toUpperCase().includes(placaFiltro)) {
            return false;
        }

        // Filtro por cliente
        if (clienteFiltro) {
            const nombreCompleto = (registro.clienteCompleto || registro.nombreCliente || '').toLowerCase();
            if (!nombreCompleto.includes(clienteFiltro)) {
                return false;
            }
        }

        // Filtro por fecha
        if (fechaInicio && registro.fechaHoraEntrada) {
            const fechaRegistro = new Date(registro.fechaHoraEntrada).toISOString().split('T')[0];
            if (fechaRegistro < fechaInicio) return false;
        }
        if (fechaFin && registro.fechaHoraEntrada) {
            const fechaRegistro = new Date(registro.fechaHoraEntrada).toISOString().split('T')[0];
            if (fechaRegistro > fechaFin) return false;
        }

        // Filtro por estado
        if (estadoFiltro === 'activo' && registro.fechaHoraSalida) {
            return false;
        }
        if (estadoFiltro === 'cobrado' && !registro.fechaHoraSalida) {
            return false;
        }

        return true;
    });

    paginaActual = 1;
    mostrarRegistros();
}

// ==========================================
// LIMPIAR FILTROS
// ==========================================
function limpiarFiltros() {
    document.getElementById('filtro-placa').value = '';
    document.getElementById('filtro-cliente').value = '';
    document.getElementById('filtro-fecha-inicio').value = '';
    document.getElementById('filtro-fecha-fin').value = '';
    document.getElementById('filtro-estado').value = '';
    
    registrosFiltrados = [...todosLosRegistros];
    paginaActual = 1;
    mostrarRegistros();
}

// ==========================================
// GENERAR PAGINACIÓN
// ==========================================
function generarPaginacion() {
    const totalPaginas = Math.ceil(registrosFiltrados.length / registrosPorPagina);
    const paginacion = document.getElementById('paginacion');

    if (totalPaginas <= 1) {
        paginacion.innerHTML = '';
        return;
    }

    let html = '';

    // Botón anterior
    html += `
        <li class="page-item ${paginaActual === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="cambiarPagina(${paginaActual - 1}); return false;">
                <i class="fas fa-chevron-left"></i>
            </a>
        </li>
    `;

    // Números de página
    for (let i = 1; i <= totalPaginas; i++) {
        if (i === 1 || i === totalPaginas || (i >= paginaActual - 2 && i <= paginaActual + 2)) {
            html += `
                <li class="page-item ${i === paginaActual ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="cambiarPagina(${i}); return false;">${i}</a>
                </li>
            `;
        } else if (i === paginaActual - 3 || i === paginaActual + 3) {
            html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
        }
    }

    // Botón siguiente
    html += `
        <li class="page-item ${paginaActual === totalPaginas ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="cambiarPagina(${paginaActual + 1}); return false;">
                <i class="fas fa-chevron-right"></i>
            </a>
        </li>
    `;

    paginacion.innerHTML = html;
}

// ==========================================
// CAMBIAR PÁGINA
// ==========================================
function cambiarPagina(pagina) {
    const totalPaginas = Math.ceil(registrosFiltrados.length / registrosPorPagina);
    if (pagina < 1 || pagina > totalPaginas) return;
    
    paginaActual = pagina;
    mostrarRegistros();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================
// VER DETALLE DE REGISTRO
// ==========================================
function verDetalle(registroId) {
    const registro = todosLosRegistros.find(r => r.id === registroId);
    if (!registro) return;

    const modalBody = document.getElementById('modal-detalle-body');
    const fechaEntrada = registro.fechaHoraEntrada
        ? new Date(registro.fechaHoraEntrada).toLocaleString('es-PE', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          })
        : '-';
    const fechaSalida = registro.fechaHoraSalida 
        ? new Date(registro.fechaHoraSalida).toLocaleString('es-PE', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          })
        : 'Aún en estacionamiento';

    const placa = registro.placaFormateada || registro.placa || '-';
    const cliente = registro.clienteCompleto || registro.nombreCliente || '-';
    const dni = registro.dniCliente || '-';
    const telefono = registro.telefonoCliente || 'N/A';
    const tipoVehiculo = registro.nombreTipoVehiculo || '-';
    const espacio = registro.numeroEspacio ? `Espacio ${registro.numeroEspacio}` : (registro.codigoEspacio || '-');
    const operarioEntrada = registro.nombreOperarioEntrada || 'N/A';
    const operarioSalida = registro.nombreOperarioSalida || 'Pendiente';
    const monto = registro.montoTotal ? 'S/ ' + parseFloat(registro.montoTotal).toFixed(2) : 'Pendiente';

    modalBody.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <h6 class="text-primary">Información del Vehículo</h6>
                <table class="table table-sm">
                    <tr><th>Placa:</th><td>${placa}</td></tr>
                    <tr><th>Tipo:</th><td>${tipoVehiculo}</td></tr>
                    <tr><th>Espacio:</th><td>${espacio}</td></tr>
                </table>
            </div>
            <div class="col-md-6">
                <h6 class="text-primary">Información del Cliente</h6>
                <table class="table table-sm">
                    <tr><th>Nombre:</th><td>${cliente}</td></tr>
                    <tr><th>DNI:</th><td>${dni}</td></tr>
                    <tr><th>Teléfono:</th><td>${telefono}</td></tr>
                </table>
            </div>
        </div>
        <div class="row mt-3">
            <div class="col-12">
                <h6 class="text-primary">Detalles del Registro</h6>
                <table class="table table-sm">
                    <tr><th>Fecha Entrada:</th><td>${fechaEntrada}</td></tr>
                    <tr><th>Fecha Salida:</th><td>${fechaSalida}</td></tr>
                    <tr><th>Tiempo Total:</th><td>${calcularTiempo(registro.fechaHoraEntrada, registro.fechaHoraSalida)}</td></tr>
                    <tr><th>Monto Total:</th><td class="fw-bold text-success">${monto}</td></tr>
                    <tr><th>Operario Entrada:</th><td>${operarioEntrada}</td></tr>
                    <tr><th>Operario Salida:</th><td>${operarioSalida}</td></tr>
                </table>
            </div>
        </div>
    `;

    const modal = new bootstrap.Modal(document.getElementById('modalDetalle'));
    modal.show();
}

// ==========================================
// EXPORTAR A EXCEL
// ==========================================
function exportarExcel() {
    // Crear contenido CSV
    let csv = 'Placa,Cliente,DNI,Tipo Vehículo,Espacio,Fecha Entrada,Fecha Salida,Tiempo,Monto,Estado\n';
    
    registrosFiltrados.forEach(registro => {
        const fechaEntrada = registro.fechaHoraEntrada
            ? new Date(registro.fechaHoraEntrada).toLocaleString('es-PE')
            : '-';
        const fechaSalida = registro.fechaHoraSalida 
            ? new Date(registro.fechaHoraSalida).toLocaleString('es-PE')
            : 'En estacionamiento';
        const tiempo = calcularTiempo(registro.fechaHoraEntrada, registro.fechaHoraSalida);
        const monto = registro.montoTotal ? parseFloat(registro.montoTotal).toFixed(2) : '0.00';
        const estado = registro.fechaHoraSalida ? 'Cobrado' : 'Activo';
        
        const placa = registro.placaFormateada || registro.placa || '-';
        const cliente = (registro.clienteCompleto || registro.nombreCliente || '-').replace(',', ' ');
        const dni = registro.dniCliente || '-';
        const tipoVehiculo = registro.nombreTipoVehiculo || '-';
        const espacio = registro.numeroEspacio || registro.codigoEspacio || '-';

        csv += `${placa},${cliente},${dni},${tipoVehiculo},${espacio},${fechaEntrada},${fechaSalida},${tiempo},${monto},${estado}\n`;
    });

    // Descargar archivo
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `historial_clientes_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================
function mostrarCargando() {
    const tbody = document.getElementById('tbody-historial');
    tbody.innerHTML = `
        <tr>
            <td colspan="12" class="text-center py-4">
                <div class="spinner-border text-primary mb-2" role="status">
                    <span class="visually-hidden">Cargando...</span>
                </div>
                <div>Cargando historial...</div>
            </td>
        </tr>
    `;
}

function mostrarError(mensaje) {
    const tbody = document.getElementById('tbody-historial');
    tbody.innerHTML = `
        <tr>
            <td colspan="12" class="text-center text-danger py-4">
                <i class="fas fa-exclamation-triangle fa-2x mb-2 d-block"></i>
                ${mensaje}
            </td>
        </tr>
    `;
}
