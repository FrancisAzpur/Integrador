// ============================================================
// facturaCliente.js - CONFIGURACIÓN DE TARIFAS
// frontend/assets/js/facturaCliente.js
// ============================================================

console.log('✅ facturaCliente.js cargado');

// Datos iniciales de tarifas
let tarifasActuales = {
    1: {
        id: 1,
        precio: 5.00,
        fecha: '2025-11-01',
        descripcion: 'Tarifa para automóviles'
    },
    2: {
        id: 2,
        precio: 7.00,
        fecha: '2025-11-01',
        descripcion: 'Tarifa para camionetas'
    }
};

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Inicializando configuración de tarifas...');
    cargarTarifasActuales();
    configurarEventos();
    
    const hoy = new Date().toISOString().split('T')[0];
    document.getElementById('modalFechaInicio').min = hoy;
});

// Cargar tarifas actuales
function cargarTarifasActuales() {
    document.getElementById('precio-auto').textContent = tarifasActuales[1].precio.toFixed(2);
    document.getElementById('fecha-auto').textContent = formatearFecha(tarifasActuales[1].fecha);
    
    document.getElementById('precio-camioneta').textContent = tarifasActuales[2].precio.toFixed(2);
    document.getElementById('fecha-camioneta').textContent = formatearFecha(tarifasActuales[2].fecha);
    
    console.log('✅ Tarifas cargadas');
}

// Configurar eventos
function configurarEventos() {
    const modal = document.getElementById('modalTarifa');
    modal.addEventListener('show.bs.modal', function(event) {
        const button = event.relatedTarget;
        const tipoVehiculoId = button.getAttribute('data-tipo');
        cargarDatosModal(tipoVehiculoId);
    });

    document.getElementById('formTarifa').addEventListener('submit', function(event) {
        event.preventDefault();
        guardarTarifa();
    });
    
    console.log('✅ Eventos configurados');
}

// Cargar datos en el modal
function cargarDatosModal(tipoVehiculoId) {
    const tarifa = tarifasActuales[tipoVehiculoId];
    const tipoNombre = tipoVehiculoId === '1' ? 'Automóvil' : 'Camioneta';
    
    document.getElementById('tarifaId').value = tarifa.id;
    document.getElementById('tipoVehiculoId').value = tipoVehiculoId;
    document.getElementById('modalTipoVehiculo').value = tipoNombre;
    document.getElementById('modalTarifaPorHora').value = tarifa.precio;
    document.getElementById('modalFechaInicio').value = tarifa.fecha;
    document.getElementById('modalDescripcion').value = tarifa.descripcion;
    
    document.getElementById('modalTarifaLabel').innerHTML = 
        `<i class="fas fa-cog me-2"></i>Configurar Tarifa - ${tipoNombre}`;
}

// Formatear fecha
function formatearFecha(fecha) {
    const opciones = { year: 'numeric', month: 'long' };
    return new Date(fecha).toLocaleDateString('es-ES', opciones);
}

// Guardar tarifa
async function guardarTarifa() {
    const tarifaId = document.getElementById('tarifaId').value;
    const tipoVehiculoId = document.getElementById('tipoVehiculoId').value;
    const nuevaTarifa = parseFloat(document.getElementById('modalTarifaPorHora').value);
    const fechaInicio = document.getElementById('modalFechaInicio').value;
    const descripcion = document.getElementById('modalDescripcion').value;

    if (!nuevaTarifa || nuevaTarifa <= 0) {
        mostrarNotificacion('Por favor ingrese una tarifa válida', 'error');
        return;
    }

    if (!fechaInicio) {
        mostrarNotificacion('Por favor seleccione una fecha de inicio', 'error');
        return;
    }

    try {
        const btnGuardar = document.querySelector('#formTarifa button[type="submit"]');
        const originalText = btnGuardar.innerHTML;
        btnGuardar.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Guardando...';
        btnGuardar.disabled = true;

        // CONEXIÓN CON BACKEND
        const resultado = await actualizarTarifaEnBD({
            id: tarifaId,
            tipoVehiculoId: tipoVehiculoId,
            tarifaPorHora: nuevaTarifa,
            fechaInicio: fechaInicio,
            descripcion: descripcion
        });

        // Simulación (REMOVER en producción)
        setTimeout(() => {
            tarifasActuales[tipoVehiculoId] = {
                id: tarifaId,
                precio: nuevaTarifa,
                fecha: fechaInicio,
                descripcion: descripcion
            };

            cargarTarifasActuales();
            
            const modal = bootstrap.Modal.getInstance(document.getElementById('modalTarifa'));
            modal.hide();
            
            mostrarNotificacion('Tarifa actualizada exitosamente', 'success');
            
            btnGuardar.innerHTML = originalText;
            btnGuardar.disabled = false;
        }, 1000);

    } catch (error) {
        console.error('❌ Error al guardar:', error);
        mostrarNotificacion('Error al guardar la tarifa', 'error');
    }
}

// Conectar con Backend
async function actualizarTarifaEnBD(datosTarifa) {
    // AQUÍ VAS A CONECTAR CON TU BACKEND
    // Ejemplo con Fetch API:
    /*
    const response = await fetch('http://localhost:3000/api/tarifas/actualizar', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(datosTarifa)
    });
    
    if (!response.ok) {
        throw new Error('Error en la respuesta del servidor');
    }
    
    return await response.json();
    */

    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ success: true, message: 'Tarifa actualizada' });
        }, 500);
    });
}

// Mostrar notificaciones
function mostrarNotificacion(mensaje, tipo) {
    const notificacion = document.createElement('div');
    notificacion.className = `alert alert-${tipo === 'success' ? 'success' : 'danger'} alert-dismissible fade show position-fixed`;
    notificacion.style.cssText = `
        top: 20px;
        right: 20px;
        z-index: 1050;
        min-width: 300px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.15);
    `;
    notificacion.innerHTML = `
        <strong>${tipo === 'success' ? 'Éxito' : 'Error'}:</strong> ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
        if (notificacion.parentNode) {
            notificacion.parentNode.removeChild(notificacion);
        }
    }, 5000);
}

console.log('✅ facturaCliente.js listo');
