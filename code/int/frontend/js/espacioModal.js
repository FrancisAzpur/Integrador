// ============================================================
// espacioModal.js - MODAL DE INFORMACIÓN CON ANIMACIÓN
// ============================================================

// ==========================================
// MOSTRAR MODAL DE INFORMACIÓN
// ==========================================
function mostrarModalInformacion(espacio) {
    console.log('📋 Mostrando información del espacio:', espacio);
    
    // ✅ VALIDACIÓN CORREGIDA: Verificar si el espacio está ocupado
    if (espacio.estado !== 'ocupado' && espacio.estado !== 'Ocupado') {
        mostrarAlerta('⚠️ Este espacio está disponible', 'warning');
        return;
    }
    
    // Verificar si hay ID de vehículo
    if (!espacio.vehiculoActualId && !espacio.tipoVehiculoId) {
        mostrarAlerta('⚠️ No hay información del vehículo disponible', 'warning');
        return;
    }
    
    // Crear modal con animación
    const modalHTML = crearModalHTML(espacio);
    
    // Eliminar modal anterior si existe
    const modalAnterior = document.getElementById('modalInfoVehiculo');
    if (modalAnterior) modalAnterior.remove();
    
    // Agregar modal al DOM
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Mostrar modal con Bootstrap
    const modalElement = document.getElementById('modalInfoVehiculo');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
    
    // Iniciar animación del carro
    iniciarAnimacionCarro();
    
    // Limpiar modal al cerrar
    modalElement.addEventListener('hidden.bs.modal', () => {
        modalElement.remove();
    });
}
// ==========================================
// CREAR HTML DEL MODAL CON ANIMACIÓN
// ==========================================
function crearModalHTML(espacio) {
    // Formatear fecha
    const fechaIngreso = espacio.fechaHoraIngreso 
        ? new Date(espacio.fechaHoraIngreso).toLocaleString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
        : 'No disponible';
    
    // Calcular tiempo transcurrido
    const tiempoTranscurrido = espacio.fechaHoraIngreso 
        ? calcularTiempoTranscurrido(espacio.fechaHoraIngreso)
        : 'N/A';
    
    // Determinar color del badge según tiempo
    const badgeColor = getTiempoColor(espacio.fechaHoraIngreso);
    
    // ✅ Formatear nombre completo del cliente
    const nombreCompleto = espacio.clienteNombre && espacio.clienteApellido
        ? `${espacio.clienteNombre} ${espacio.clienteApellido}`
        : 'No disponible';
    
    return `
        <div class="modal fade" id="modalInfoVehiculo" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered modal-lg">
                <div class="modal-content modal-animated">
                    
                    <!-- FONDO ANIMADO CON CARRO -->
                    <div class="modal-background">
                        <div class="road-animation">
                            <div class="road-lines"></div>
                            <div class="car-container">
                                <svg class="animated-car" viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg">
                                    <!-- Cuerpo del carro -->
                                    <rect x="50" y="40" width="100" height="30" fill="#3498db" rx="5"/>
                                    <rect x="60" y="20" width="60" height="20" fill="#5dade2" rx="3"/>
                                    <!-- Ventanas -->
                                    <rect x="65" y="23" width="25" height="15" fill="#ecf0f1" opacity="0.7"/>
                                    <rect x="95" y="23" width="20" height="15" fill="#ecf0f1" opacity="0.7"/>
                                    <!-- Ruedas -->
                                    <circle cx="70" cy="70" r="10" fill="#2c3e50"/>
                                    <circle cx="130" cy="70" r="10" fill="#2c3e50"/>
                                    <circle cx="70" cy="70" r="6" fill="#95a5a6"/>
                                    <circle cx="130" cy="70" r="6" fill="#95a5a6"/>
                                    <!-- Luces -->
                                    <circle cx="55" cy="50" r="3" fill="#f1c40f"/>
                                    <circle cx="145" cy="50" r="3" fill="#e74c3c"/>
                                </svg>
                            </div>
                        </div>
                    </div>

                    <!-- Header del Modal -->
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="fas fa-car me-2"></i>
                            Información del Espacio <strong>${espacio.codigoEspacio}</strong>
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    
                    <!-- Body del Modal -->
                    <div class="modal-body">
                        <div class="container-fluid">
                            <div class="row g-3">
                                
                                <!-- Información del Vehículo -->
                                <div class="col-md-6">
                                    <div class="info-card">
                                        <div class="info-card-header">
                                            <i class="fas fa-car-side"></i> Vehículo
                                        </div>
                                        <div class="info-card-body">
                                            <div class="info-row">
                                                <span class="info-label">Placa:</span>
                                                <span class="info-value"><strong>${espacio.placaVehiculo || 'No registrado'}</strong></span>
                                            </div>
                                            <div class="info-row">
                                                <span class="info-label">Tipo:</span>
                                                <span class="info-value">
                                                    <span class="badge bg-info">
                                                        ${espacio.tipoVehiculo || 'No especificado'}
                                                    </span>
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- Información del Cliente -->
                                <div class="col-md-6">
                                    <div class="info-card">
                                        <div class="info-card-header">
                                            <i class="fas fa-user"></i> Cliente
                                        </div>
                                        <div class="info-card-body">
                                            <div class="info-row">
                                                <span class="info-label">Nombre:</span>
                                                <span class="info-value">${nombreCompleto}</span>
                                            </div>
                                            <div class="info-row">
                                                <span class="info-label">DNI:</span>
                                                <span class="info-value">${espacio.clienteDNI || 'No registrado'}</span>
                                            </div>
                                            <div class="info-row">
                                                <span class="info-label">Teléfono:</span>
                                                <span class="info-value">${espacio.clienteTelefono || 'No disponible'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- Información del Registro -->
                                <div class="col-12">
                                    <div class="info-card">
                                        <div class="info-card-header">
                                            <i class="fas fa-clock"></i> Registro de Estacionamiento
                                        </div>
                                        <div class="info-card-body">
                                            <div class="row">
                                                <div class="col-md-6">
                                                    <div class="info-row">
                                                        <span class="info-label">Ingreso:</span>
                                                        <span class="info-value">${fechaIngreso}</span>
                                                    </div>
                                                </div>
                                                <div class="col-md-6">
                                                    <div class="info-row">
                                                        <span class="info-label">Tiempo:</span>
                                                        <span class="info-value">
                                                            <span class="badge ${badgeColor} pulse-animation">
                                                                ${tiempoTranscurrido}
                                                            </span>
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                            </div>
                        </div>
                    </div>
                    
                    <!-- Footer del Modal -->
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            <i class="fas fa-times me-2"></i>Cerrar
                        </button>
                        <button type="button" class="btn btn-danger" onclick="liberarEspacioDesdeModal(${espacio.id}, '${espacio.codigoEspacio}')">
                            <i class="fas fa-unlock me-2"></i>Liberar Espacio
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ==========================================
// CALCULAR TIEMPO TRANSCURRIDO
// ==========================================
function calcularTiempoTranscurrido(fechaIngreso) {
    const ahora = new Date();
    const ingreso = new Date(fechaIngreso);
    const diff = ahora - ingreso;
    
    const dias = Math.floor(diff / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (dias > 0) {
        return `${dias}d ${horas}h ${minutos}m`;
    }
    return `${horas}h ${minutos}m`;
}

// ==========================================
// OBTENER COLOR SEGÚN TIEMPO
// ==========================================
function getTiempoColor(fechaIngreso) {
    if (!fechaIngreso) return 'bg-secondary';
    
    const diff = new Date() - new Date(fechaIngreso);
    const horas = diff / (1000 * 60 * 60);
    
    if (horas < 1) return 'bg-success';
    if (horas < 3) return 'bg-warning';
    return 'bg-danger';
}

// ==========================================
// ANIMACIÓN DEL CARRO
// ==========================================
function iniciarAnimacionCarro() {
    const car = document.querySelector('.animated-car');
    if (car) {
        car.style.animation = 'drive 3s ease-in-out infinite';
    }
}

// ==========================================
// LIBERAR ESPACIO DESDE EL MODAL
// ==========================================
async function liberarEspacioDesdeModal(espacioId, codigoEspacio) {
    const modal = bootstrap.Modal.getInstance(document.getElementById('modalInfoVehiculo'));
    modal.hide();
    
    await liberarEspacio({ id: espacioId, codigoEspacio });
}
