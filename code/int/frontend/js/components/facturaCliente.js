// ============================================================
// facturaCliente.js - FACTURAS DE CLIENTES
// frontend/js/facturaCliente.js
// ============================================================

console.log('✅ facturaCliente.js cargado');

const API_BASE = 'http://localhost:3000';
let todasLasFacturas = [];
let facturasFiltradas = [];
let facturaSeleccionada = null;

const FACTURA_PDF_INLINE_STYLES = `
    @page {
        size: A4;
        margin: 0;
    }

    .factura-pdf {
        width: 210mm;
        min-height: 297mm;
        background: #ffffff;
        color: #1f2a37;
        font-family: 'Segoe UI', Arial, sans-serif;
        padding: 25mm 22mm;
        box-sizing: border-box;
        position: relative;
    }

    .factura-pdf__watermark {
        position: absolute;
        top: 40mm;
        right: 25mm;
        font-size: 70px;
        color: rgba(13, 110, 253, 0.05);
        font-weight: 700;
        letter-spacing: 4px;
        transform: rotate(-20deg);
    }

    .factura-pdf__header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        border-bottom: 2px solid #0d6efd;
        padding-bottom: 10mm;
        margin-bottom: 10mm;
    }

    .factura-pdf__branding {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    .factura-pdf__branding h1 {
        font-size: 26px;
        margin: 0;
        color: #0d6efd;
        letter-spacing: 1px;
    }

    .factura-pdf__branding span {
        font-size: 12px;
        color: #6b7280;
    }

    .factura-pdf__meta {
        text-align: right;
    }

    .factura-pdf__meta-title {
        font-size: 12px;
        color: #6b7280;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 4px;
    }

    .factura-pdf__meta-value {
        font-size: 16px;
        font-weight: 600;
        color: #111827;
    }

    .factura-pdf__summary {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10mm;
        margin-bottom: 12mm;
    }

    .factura-pdf__summary-card {
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        padding: 12px 16px;
        background: linear-gradient(145deg, #f8fafc, #ffffff);
        box-shadow: 0 8px 18px rgba(15, 23, 42, 0.06);
    }

    .factura-pdf__summary-label {
        font-size: 11px;
        text-transform: uppercase;
        color: #6b7280;
        letter-spacing: 1.5px;
        margin-bottom: 4px;
    }

    .factura-pdf__summary-value {
        font-size: 20px;
        font-weight: 700;
        color: #111827;
    }

    .factura-pdf__summary-value--accent {
        color: #16a34a;
    }

    .factura-pdf__table {
        margin-top: 10mm;
    }

    .factura-pdf__table table {
        width: 100%;
        border-collapse: collapse;
        font-size: 10.5px;
        border-radius: 12px;
        overflow: hidden;
    }

    .factura-pdf__table thead {
        background: #0d6efd;
        color: #ffffff;
    }

    .factura-pdf__table th {
        text-align: left;
        padding: 10px 8px;
        font-weight: 600;
        letter-spacing: 0.5px;
    }

    .factura-pdf__table td {
        padding: 9px 8px;
        border-bottom: 1px solid #e5e7eb;
        color: #1f2937;
    }

    .factura-pdf__table td small {
        display: block;
        color: #6b7280;
        margin-top: 2px;
        font-size: 9px;
    }

    .factura-pdf__table tbody tr:nth-child(odd) {
        background: #f8fafc;
    }

    .factura-pdf__table tbody tr:last-child td {
        border-bottom: none;
    }

    .factura-pdf__footer {
        margin-top: 12mm;
        padding-top: 8mm;
        border-top: 1px solid #e5e7eb;
        font-size: 10px;
        color: #6b7280;
        text-align: center;
    }

    .factura-pdf__badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: rgba(13, 110, 253, 0.08);
        color: #0d6efd;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 600;
    }

    .factura-pdf__table .placa {
        font-weight: 700;
        color: #0d6efd;
    }

    .factura-pdf__table .monto {
        font-weight: 600;
        color: #16a34a;
    }

    .factura-pdf__table .tiempo {
        font-weight: 600;
        color: #d97706;
    }

    .factura-pdf__notes {
        margin-top: 8mm;
        font-size: 10px;
        color: #6b7280;
        line-height: 1.4;
    }

    .factura-pdf__notes strong {
        color: #0f172a;
    }
`;

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Inicializando facturas de clientes...');
    cargarFacturas();
    configurarFiltrosFechas();
});

// Configurar fechas por defecto (último mes)
function configurarFiltrosFechas() {
    const hoy = new Date();
    const primerDiaMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    
    document.getElementById('filtroFechaInicio').value = primerDiaMes.toISOString().split('T')[0];
    document.getElementById('filtroFechaFin').value = hoy.toISOString().split('T')[0];
}

// Cargar facturas desde el backend
async function cargarFacturas() {
    try {
        const token = sessionStorage.getItem('token');
        const response = await fetch(`${API_BASE}/api/registros`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Error al cargar facturas');
        }

        const data = await response.json();
        
        // Filtrar solo registros cobrados (con fechaHoraSalida)
        todasLasFacturas = data.data.filter(r => r.fechaHoraSalida !== null);
        facturasFiltradas = [...todasLasFacturas];
        
        console.log(`✅ Facturas cargadas: ${todasLasFacturas.length}`);
        
        mostrarFacturas();
        actualizarEstadisticas();
        
    } catch (error) {
        console.error('❌ Error al cargar facturas:', error);
        mostrarError('No se pudieron cargar las facturas. Verifique la conexión.');
    }
}

// Mostrar facturas en la tabla
function mostrarFacturas() {
    const tbody = document.getElementById('cuerpoTabla');
    
    if (facturasFiltradas.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="12" class="text-center py-4">
                    <i class="fas fa-inbox fa-3x text-muted mb-3"></i>
                    <p class="text-muted">No se encontraron facturas</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = facturasFiltradas.map(factura => {
        const cliente = factura.clienteCompleto || factura.nombreCliente || 'N/A';
        const dni = factura.dniCliente || 'N/A';
        const placa = factura.placaFormateada || factura.placa || 'N/A';
        const espacio = factura.numeroEspacio || factura.codigoEspacio || 'N/A';
        const operarioEntrada = factura.nombreOperarioEntrada || 'Sin asignar';
        const operarioSalida = factura.nombreOperarioSalida || 'Sin asignar';
        const entrada = formatearFechaHora(factura.fechaHoraEntrada);
        const salida = formatearFechaHora(factura.fechaHoraSalida);
        const tiempo = calcularTiempo(factura.fechaHoraEntrada, factura.fechaHoraSalida);
        const monto = factura.montoTotal ? parseFloat(factura.montoTotal).toFixed(2) : '0.00';
        
        return `
            <tr>
                <td><strong>#${factura.id}</strong></td>
                <td>${cliente}</td>
                <td>${dni}</td>
                <td><span class="badge bg-secondary">${placa}</span></td>
                <td><span class="badge bg-info">${espacio}</span></td>
                <td><span class="badge bg-success">${operarioEntrada}</span></td>
                <td><span class="badge bg-primary">${operarioSalida}</span></td>
                <td><small>${entrada}</small></td>
                <td><small>${salida}</small></td>
                <td><span class="badge bg-warning text-dark">${tiempo}</span></td>
                <td><strong class="text-success">S/ ${monto}</strong></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="verDetalle(${factura.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

// Calcular tiempo entre entrada y salida
function calcularTiempo(entrada, salida) {
    if (!entrada || !salida) return 'N/A';

    const fechaEntrada = new Date(entrada);
    const fechaSalida = new Date(salida);
    const diferencia = fechaSalida - fechaEntrada;

    if (Number.isNaN(diferencia) || diferencia <= 0) {
        return '0m';
    }

    const HORA_MS = 1000 * 60 * 60;
    const MINUTO_MS = 1000 * 60;
    const SEGUNDO_MS = 1000;

    const horas = Math.floor(diferencia / HORA_MS);
    const minutos = Math.floor((diferencia % HORA_MS) / MINUTO_MS);
    const segundos = Math.floor((diferencia % MINUTO_MS) / SEGUNDO_MS);

    if (horas === 0 && minutos === 0) {
        return `${segundos}s`;
    }

    if (horas === 0) {
        return `${minutos}m`;
    }

    return `${horas}h ${minutos}m`;
}

// Formatear fecha y hora
function formatearFechaHora(fecha) {
    if (!fecha) return 'N/A';
    
    const f = new Date(fecha);
    return f.toLocaleString('es-PE', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Actualizar estadísticas
function actualizarEstadisticas() {
    const totalFacturas = facturasFiltradas.length;
    const totalRecaudado = facturasFiltradas.reduce((sum, f) => sum + (parseFloat(f.montoTotal) || 0), 0);
    const clientesUnicos = new Set(facturasFiltradas.map(f => f.dniCliente).filter(dni => dni)).size;
    const promedio = totalFacturas > 0 ? totalRecaudado / totalFacturas : 0;
    
    document.getElementById('totalFacturas').textContent = totalFacturas;
    document.getElementById('totalRecaudado').textContent = `S/ ${totalRecaudado.toFixed(2)}`;
    document.getElementById('totalClientes').textContent = clientesUnicos;
    document.getElementById('promedioCliente').textContent = `S/ ${promedio.toFixed(2)}`;
}

// Aplicar filtros
function aplicarFiltros() {
    const fechaInicio = document.getElementById('filtroFechaInicio').value;
    const fechaFin = document.getElementById('filtroFechaFin').value;
    const clienteBuscar = document.getElementById('filtroCliente').value.toLowerCase();
    
    facturasFiltradas = todasLasFacturas.filter(factura => {
        // Filtro por fecha
        if (fechaInicio && factura.fechaHoraSalida) {
            const fechaSalida = new Date(factura.fechaHoraSalida).toISOString().split('T')[0];
            if (fechaSalida < fechaInicio) return false;
        }
        
        if (fechaFin && factura.fechaHoraSalida) {
            const fechaSalida = new Date(factura.fechaHoraSalida).toISOString().split('T')[0];
            if (fechaSalida > fechaFin) return false;
        }
        
        // Filtro por cliente
        if (clienteBuscar) {
            const cliente = (factura.clienteCompleto || factura.nombreCliente || '').toLowerCase();
            const dni = (factura.dniCliente || '').toLowerCase();
            if (!cliente.includes(clienteBuscar) && !dni.includes(clienteBuscar)) {
                return false;
            }
        }
        
        return true;
    });
    
    mostrarFacturas();
    actualizarEstadisticas();
    mostrarNotificacion(`Se encontraron ${facturasFiltradas.length} facturas`, 'info');
}

// Limpiar filtros
function limpiarFiltros() {
    configurarFiltrosFechas();
    document.getElementById('filtroCliente').value = '';
    facturasFiltradas = [...todasLasFacturas];
    mostrarFacturas();
    actualizarEstadisticas();
    mostrarNotificacion('Filtros limpiados', 'info');
}

// Ver detalle de factura
function verDetalle(id) {
    facturaSeleccionada = todasLasFacturas.find(f => f.id === id);
    if (!facturaSeleccionada) return;
    
    document.getElementById('detalleId').textContent = id;
    
    const contenido = `
        <div class="row">
            <div class="col-md-6">
                <h6 class="text-primary"><i class="fas fa-user me-2"></i>Datos del Cliente</h6>
                <table class="table table-sm">
                    <tr><td><strong>Nombre:</strong></td><td>${facturaSeleccionada.clienteCompleto || 'N/A'}</td></tr>
                    <tr><td><strong>DNI:</strong></td><td>${facturaSeleccionada.dniCliente || 'N/A'}</td></tr>
                    <tr><td><strong>Teléfono:</strong></td><td>${facturaSeleccionada.telefonoCliente || 'N/A'}</td></tr>
                </table>
            </div>
            <div class="col-md-6">
                <h6 class="text-primary"><i class="fas fa-car me-2"></i>Datos del Vehículo</h6>
                <table class="table table-sm">
                    <tr><td><strong>Placa:</strong></td><td>${facturaSeleccionada.placaFormateada || facturaSeleccionada.placa || 'N/A'}</td></tr>
                    <tr><td><strong>Tipo:</strong></td><td>${facturaSeleccionada.nombreTipoVehiculo || 'N/A'}</td></tr>
                    <tr><td><strong>Espacio:</strong></td><td>${facturaSeleccionada.numeroEspacio || facturaSeleccionada.codigoEspacio || 'N/A'}</td></tr>
                </table>
            </div>
        </div>
        <hr>
        <div class="row">
            <div class="col-md-6">
                <h6 class="text-primary"><i class="fas fa-clock me-2"></i>Datos de Tiempo</h6>
                <table class="table table-sm">
                    <tr><td><strong>Entrada:</strong></td><td>${formatearFechaHora(facturaSeleccionada.fechaHoraEntrada)}</td></tr>
                    <tr><td><strong>Salida:</strong></td><td>${formatearFechaHora(facturaSeleccionada.fechaHoraSalida)}</td></tr>
                    <tr><td><strong>Tiempo Total:</strong></td><td>${calcularTiempo(facturaSeleccionada.fechaHoraEntrada, facturaSeleccionada.fechaHoraSalida)}</td></tr>
                </table>
            </div>
            <div class="col-md-6">
                <h6 class="text-primary"><i class="fas fa-user-tie me-2"></i>Operarios</h6>
                <table class="table table-sm">
                    <tr><td><strong>Entrada:</strong></td><td>${facturaSeleccionada.nombreOperarioEntrada || 'N/A'}</td></tr>
                    <tr><td><strong>Salida:</strong></td><td>${facturaSeleccionada.nombreOperarioSalida || 'N/A'}</td></tr>
                </table>
            </div>
        </div>
        <hr>
        <div class="text-center">
            <h4 class="text-success"><i class="fas fa-money-bill-wave me-2"></i>Monto Total: S/ ${(parseFloat(facturaSeleccionada.montoTotal) || 0).toFixed(2)}</h4>
        </div>
    `;
    
    document.getElementById('detalleContenido').innerHTML = contenido;
    
    const modal = new bootstrap.Modal(document.getElementById('modalDetalle'));
    modal.show();
}

// Imprimir factura
function imprimirFactura() {
    window.print();
}

// Exportar a PDF con estilo tipo factura
async function exportarPDF() {
    let plantilla = null;
    try {
        if (facturasFiltradas.length === 0) {
            mostrarNotificacion('No hay facturas para exportar', 'info');
            return;
        }

        if (typeof window.html2pdf === 'undefined') {
            mostrarNotificacion('Biblioteca para exportar PDF no disponible', 'error');
            return;
        }

        console.log(`📄 Preparando exportación de ${facturasFiltradas.length} registros`);
        plantilla = construirPlantillaFactura(facturasFiltradas);
        document.body.appendChild(plantilla);

        const nombreArchivo = `facturas_${new Date().toISOString().split('T')[0]}.pdf`;
        const opciones = {
            margin: [10, 10, 10, 10],
            filename: nombreArchivo,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak: { mode: ['css', 'legacy'] }
        };

        const contenido = plantilla.querySelector('.factura-pdf');
        if (!contenido) {
            throw new Error('No se pudo construir el contenido de la factura');
        }

        await esperarSiguienteFrame();
        await window.html2pdf().set(opciones).from(contenido).save();
        mostrarNotificacion('Factura exportada correctamente', 'success');
    } catch (error) {
        console.error('❌ Error al exportar PDF:', error);
        mostrarNotificacion('No se pudo exportar el PDF', 'error');
    } finally {
        if (plantilla) {
            plantilla.remove();
        }
    }
}

function esperarSiguienteFrame() {
    return new Promise(resolve => requestAnimationFrame(() => resolve()));
}

function construirPlantillaFactura(facturas) {
    const wrapper = document.createElement('div');
    wrapper.style.position = 'fixed';
    wrapper.style.top = '0';
    wrapper.style.left = '0';
    wrapper.style.right = '0';
    wrapper.style.margin = '0 auto';
    wrapper.style.pointerEvents = 'none';
    wrapper.style.zIndex = '9999';
    wrapper.style.background = '#fff';
    wrapper.style.padding = '0';
    wrapper.style.width = '100%';
    wrapper.style.display = 'flex';
    wrapper.style.justifyContent = 'center';

    const fechaGeneracion = new Date();
    const folio = fechaGeneracion.getTime().toString().slice(-6);
    const totalFacturas = facturas.length;
    const totalRecaudado = facturas.reduce((sum, f) => sum + (parseFloat(f.montoTotal) || 0), 0);
    const clientesUnicos = new Set(facturas.map(f => f.dniCliente).filter(Boolean)).size;

    const resumenHtml = `
        <div class="factura-pdf__summary">
            <div class="factura-pdf__summary-card">
                <div class="factura-pdf__summary-label">Facturas emitidas</div>
                <div class="factura-pdf__summary-value">${totalFacturas}</div>
            </div>
            <div class="factura-pdf__summary-card">
                <div class="factura-pdf__summary-label">Total recaudado</div>
                <div class="factura-pdf__summary-value factura-pdf__summary-value--accent">${formatearMoneda(totalRecaudado)}</div>
            </div>
            <div class="factura-pdf__summary-card">
                <div class="factura-pdf__summary-label">Clientes únicos</div>
                <div class="factura-pdf__summary-value">${clientesUnicos}</div>
            </div>
        </div>
    `;

    const filasHtml = facturas.map((factura, index) => {
        const cliente = sanitizarTexto(factura.clienteCompleto || factura.nombreCliente || 'Cliente sin nombre');
        const dni = sanitizarTexto(factura.dniCliente || '---');
        const placa = sanitizarTexto(factura.placaFormateada || factura.placa || '---');
        const entrada = sanitizarTexto(formatearFechaHora(factura.fechaHoraEntrada));
        const salida = sanitizarTexto(formatearFechaHora(factura.fechaHoraSalida));
        const tiempo = sanitizarTexto(calcularTiempo(factura.fechaHoraEntrada, factura.fechaHoraSalida));
        const monto = formatearMoneda(parseFloat(factura.montoTotal) || 0);

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${cliente}<br><small>DNI: ${dni}</small></td>
                <td class="placa">${placa}</td>
                <td>${entrada}</td>
                <td>${salida}</td>
                <td class="tiempo">${tiempo}</td>
                <td class="monto">${monto}</td>
            </tr>
        `;
    }).join('');

    wrapper.innerHTML = `
        <style>${FACTURA_PDF_INLINE_STYLES}</style>
        <div class="factura-pdf">
            <span class="factura-pdf__watermark">Factura</span>
            <section class="factura-pdf__header">
                <div class="factura-pdf__branding">
                    <h1>Los Portales</h1>
                    <span>Centro de Operaciones · Estacionamientos</span>
                    <span class="factura-pdf__badge">Factura consolidada</span>
                </div>
                <div class="factura-pdf__meta">
                    <div class="factura-pdf__meta-title">Folio electrónico</div>
                    <div class="factura-pdf__meta-value">LP-${folio}</div>
                    <div class="factura-pdf__meta-title" style="margin-top:6px;">Emitido</div>
                    <div class="factura-pdf__meta-value">${fechaGeneracion.toLocaleString('es-PE', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                    })}</div>
                </div>
            </section>
            ${resumenHtml}
            <section class="factura-pdf__table">
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Cliente</th>
                            <th>Placa</th>
                            <th>Entrada</th>
                            <th>Salida</th>
                            <th>Tiempo</th>
                            <th>Monto</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filasHtml}
                    </tbody>
                </table>
            </section>
            <section class="factura-pdf__notes">
                <p><strong>Notas:</strong> Este documento consolida las operaciones cerradas dentro del período filtrado. Todos los importes expresados en Soles (PEN). Documento generado automáticamente por el sistema Los Portales.</p>
            </section>
            <footer class="factura-pdf__footer">
                © ${fechaGeneracion.getFullYear()} Los Portales · Sistema de Estacionamientos · Documento no tributario.
            </footer>
        </div>
    `;

    return wrapper;
}

function formatearMoneda(valor) {
    return `S/ ${Number(valor || 0).toFixed(2)}`;
}

function sanitizarTexto(valor) {
    if (valor === null || valor === undefined) return '';
    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Mostrar error
function mostrarError(mensaje) {
    const tbody = document.getElementById('cuerpoTabla');
    tbody.innerHTML = `
        <tr>
            <td colspan="12" class="text-center py-4">
                <i class="fas fa-exclamation-triangle fa-3x text-danger mb-3"></i>
                <p class="text-danger">${mensaje}</p>
            </td>
        </tr>
    `;
}

// Mostrar notificaciones
function mostrarNotificacion(mensaje, tipo) {
    const tipos = {
        'success': { color: 'success', icono: 'check-circle' },
        'error': { color: 'danger', icono: 'exclamation-circle' },
        'info': { color: 'info', icono: 'info-circle' }
    };
    
    const config = tipos[tipo] || tipos.info;
    
    const notificacion = document.createElement('div');
    notificacion.className = `alert alert-${config.color} alert-dismissible fade show position-fixed`;
    notificacion.style.cssText = `
        top: 20px;
        right: 20px;
        z-index: 1060;
        min-width: 300px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.2);
    `;
    notificacion.innerHTML = `
        <i class="fas fa-${config.icono} me-2"></i>${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
        if (notificacion.parentNode) {
            notificacion.remove();
        }
    }, 4000);
}

console.log('✅ facturaCliente.js listo');
