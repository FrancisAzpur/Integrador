// ============================================================
// reportesPendientes.js - Lógica de Gestión de Reportes Pendientes
// frontend/js/pages/reportesPendientes.js
// ============================================================

/**
 * Cargar reportes pendientes al iniciar la página
 */
document.addEventListener('DOMContentLoaded', function() {
    // Esperar un poco para que el token esté disponible
    setTimeout(() => {
        cargarReportesPendientes();
        cargarEstadisticasReportes();
    }, 500);
});

/**
 * Cargar la lista de reportes pendientes desde el backend
 */
async function cargarReportesPendientes() {
    const tbody = document.getElementById('tabla-reportes-pendientes-body');
    
    if (!tbody) return;
    
    // Mostrar loading
    tbody.innerHTML = `
        <tr>
            <td colspan="6" class="text-center text-muted py-4">
                <i class="fas fa-spinner fa-spin me-2"></i>Cargando reportes pendientes...
            </td>
        </tr>
    `;

    try {
        const response = await ReportePendienteService.obtenerReportesPendientes();
        
        if (response.success && response.data.length > 0) {
            tbody.innerHTML = response.data.map((reporte, index) => `
                <tr data-reporte-id="${reporte.id}">
                    <td class="text-center">${index + 1}</td>
                    <td>
                        <span class="badge bg-primary">
                            ${ReportePendienteService.obtenerNombreTipo(reporte.tipoReporte)}
                        </span>
                    </td>
                    <td>${ReportePendienteService.formatearFecha(reporte.fechaGeneracion)}</td>
                    <td>
                        ${formatearPeriodo(reporte.periodoInicio, reporte.periodoFin)}
                    </td>
                    <td>${reporte.generadoPor || 'N/A'}</td>
                    <td class="text-center">
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-info" onclick="verDetalleReporte(${reporte.id})" title="Ver Detalle">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-outline-danger" onclick="mostrarModalEliminar(${reporte.id})" title="Eliminar">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted py-4">
                        <i class="fas fa-info-circle me-2"></i>No hay reportes pendientes
                    </td>
                </tr>
            `;
        }
    } catch (error) {
        console.error('Error al cargar reportes pendientes:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger py-4">
                    <i class="fas fa-exclamation-circle me-2"></i>Error al cargar reportes: ${error.message}
                </td>
            </tr>
        `;
    }
}

/**
 * Cargar estadísticas de reportes
 */
async function cargarEstadisticasReportes() {
    try {
        const response = await ReportePendienteService.obtenerEstadisticas();
        
        if (response.success && response.data) {
            const stats = response.data;
            document.getElementById('total-reportes-activos').textContent = stats.reportesActivos || 0;
            document.getElementById('total-reportes-eliminados').textContent = stats.reportesEliminados || 0;
            document.getElementById('tipos-reportes-distintos').textContent = stats.tiposDistintos || 0;
        }
    } catch (error) {
        console.error('Error al cargar estadísticas:', error);
    }
}

/**
 * Formatear período de fechas
 */
function formatearPeriodo(inicio, fin) {
    if (!inicio && !fin) return 'N/A';
    
    const formatoCorto = (fecha) => {
        if (!fecha) return '-';
        return new Date(fecha).toLocaleDateString('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };
    
    return `${formatoCorto(inicio)} - ${formatoCorto(fin)}`;
}

/**
 * Ver detalle de un reporte
 */
async function verDetalleReporte(id) {
    try {
        const response = await ReportePendienteService.obtenerReportePorId(id);
        
        if (response.success && response.data) {
            const reporte = response.data;
            
            // Crear modal de detalle dinámicamente
            const modalHtml = `
                <div class="modal fade" id="modalDetalleReporte" tabindex="-1" aria-hidden="true">
                    <div class="modal-dialog modal-lg">
                        <div class="modal-content">
                            <div class="modal-header bg-info text-white">
                                <h5 class="modal-title">
                                    <i class="fas fa-file-alt me-2"></i>Detalle del Reporte #${reporte.id}
                                </h5>
                                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
                            </div>
                            <div class="modal-body">
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <strong>Tipo de Reporte:</strong><br>
                                        <span class="badge bg-primary">${ReportePendienteService.obtenerNombreTipo(reporte.tipoReporte)}</span>
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <strong>Estado:</strong><br>
                                        ${reporte.estadoReporte === 1 
                                            ? '<span class="badge bg-success">Activo</span>' 
                                            : '<span class="badge bg-danger">Eliminado</span>'}
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <strong>Fecha de Generación:</strong><br>
                                        ${ReportePendienteService.formatearFecha(reporte.fechaGeneracion)}
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <strong>Generado Por:</strong><br>
                                        ${reporte.generadoPor || 'N/A'}
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <strong>Período Inicio:</strong><br>
                                        ${reporte.periodoInicio ? new Date(reporte.periodoInicio).toLocaleDateString('es-PE') : 'N/A'}
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <strong>Período Fin:</strong><br>
                                        ${reporte.periodoFin ? new Date(reporte.periodoFin).toLocaleDateString('es-PE') : 'N/A'}
                                    </div>
                                </div>
                                ${reporte.datos ? `
                                    <hr>
                                    <h6>Datos del Reporte:</h6>
                                    <pre class="bg-light p-3 rounded" style="max-height: 300px; overflow-y: auto; font-size: 12px;">${
                                        typeof reporte.datos === 'string' 
                                            ? JSON.stringify(JSON.parse(reporte.datos), null, 2)
                                            : JSON.stringify(reporte.datos, null, 2)
                                    }</pre>
                                ` : ''}
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // Remover modal anterior si existe
            const existingModal = document.getElementById('modalDetalleReporte');
            if (existingModal) {
                existingModal.remove();
            }
            
            // Agregar y mostrar el modal
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            const modal = new bootstrap.Modal(document.getElementById('modalDetalleReporte'));
            modal.show();
            
            // Limpiar modal al cerrar
            document.getElementById('modalDetalleReporte').addEventListener('hidden.bs.modal', function() {
                this.remove();
            });
        }
    } catch (error) {
        console.error('Error al ver detalle:', error);
        alert('Error al cargar detalle del reporte: ' + error.message);
    }
}

/**
 * Mostrar modal de confirmación para eliminar
 */
function mostrarModalEliminar(id) {
    document.getElementById('reporte-a-eliminar-id').value = id;
    const modal = new bootstrap.Modal(document.getElementById('modalConfirmarEliminar'));
    modal.show();
}

/**
 * Confirmar eliminación lógica del reporte (Soft Delete)
 */
async function confirmarEliminarReporte() {
    const id = document.getElementById('reporte-a-eliminar-id').value;
    
    if (!id) return;
    
    try {
        const response = await ReportePendienteService.eliminarReporte(id);
        
        if (response.success) {
            // Cerrar modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('modalConfirmarEliminar'));
            modal.hide();
            
            // Mostrar mensaje de éxito
            mostrarNotificacion('success', 'Reporte eliminado correctamente (Soft Delete)');
            
            // Recargar lista y estadísticas
            cargarReportesPendientes();
            cargarEstadisticasReportes();
        } else {
            mostrarNotificacion('error', response.message || 'Error al eliminar reporte');
        }
    } catch (error) {
        console.error('Error al eliminar reporte:', error);
        mostrarNotificacion('error', 'Error al eliminar reporte: ' + error.message);
    }
}

/**
 * Ver reportes eliminados
 */
async function verReportesEliminados() {
    const tbody = document.getElementById('tabla-reportes-eliminados-body');
    
    // Mostrar loading
    tbody.innerHTML = `
        <tr>
            <td colspan="6" class="text-center text-muted py-3">
                <i class="fas fa-spinner fa-spin me-2"></i>Cargando...
            </td>
        </tr>
    `;
    
    // Mostrar modal
    const modal = new bootstrap.Modal(document.getElementById('modalReportesEliminados'));
    modal.show();

    try {
        const response = await ReportePendienteService.obtenerReportesEliminados();
        
        if (response.success && response.data.length > 0) {
            tbody.innerHTML = response.data.map((reporte, index) => `
                <tr>
                    <td>${index + 1}</td>
                    <td>
                        <span class="badge bg-secondary">
                            ${ReportePendienteService.obtenerNombreTipo(reporte.tipoReporte)}
                        </span>
                    </td>
                    <td>${ReportePendienteService.formatearFecha(reporte.fechaGeneracion)}</td>
                    <td>${ReportePendienteService.formatearFecha(reporte.fechaEliminacion)}</td>
                    <td>${reporte.eliminadoPorNombre || 'N/A'}</td>
                    <td>
                        <button class="btn btn-success btn-sm" onclick="restaurarReporte(${reporte.id})" title="Restaurar">
                            <i class="fas fa-undo me-1"></i>Restaurar
                        </button>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted py-3">
                        <i class="fas fa-check-circle me-2"></i>No hay reportes eliminados
                    </td>
                </tr>
            `;
        }
    } catch (error) {
        console.error('Error al cargar reportes eliminados:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger py-3">
                    <i class="fas fa-exclamation-circle me-2"></i>Error: ${error.message}
                </td>
            </tr>
        `;
    }
}

/**
 * Restaurar un reporte eliminado
 */
async function restaurarReporte(id) {
    try {
        const response = await ReportePendienteService.restaurarReporte(id);
        
        if (response.success) {
            mostrarNotificacion('success', 'Reporte restaurado correctamente');
            
            // Recargar ambas listas
            verReportesEliminados();
            cargarReportesPendientes();
            cargarEstadisticasReportes();
        } else {
            mostrarNotificacion('error', response.message || 'Error al restaurar reporte');
        }
    } catch (error) {
        console.error('Error al restaurar reporte:', error);
        mostrarNotificacion('error', 'Error al restaurar reporte: ' + error.message);
    }
}

/**
 * Mostrar notificación temporal
 */
function mostrarNotificacion(tipo, mensaje) {
    // Crear notificación
    const bgClass = tipo === 'success' ? 'bg-success' : 'bg-danger';
    const icono = tipo === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    
    const notificacion = document.createElement('div');
    notificacion.className = `toast align-items-center text-white ${bgClass} border-0 position-fixed`;
    notificacion.style.cssText = 'top: 20px; right: 20px; z-index: 9999;';
    notificacion.setAttribute('role', 'alert');
    notificacion.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                <i class="fas ${icono} me-2"></i>${mensaje}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button>
        </div>
    `;
    
    document.body.appendChild(notificacion);
    
    const toast = new bootstrap.Toast(notificacion, { delay: 3000 });
    toast.show();
    
    // Limpiar después de cerrar
    notificacion.addEventListener('hidden.bs.toast', () => {
        notificacion.remove();
    });
}
