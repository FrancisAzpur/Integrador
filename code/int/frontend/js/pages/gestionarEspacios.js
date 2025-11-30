// ============================================================
// gestionarEspacios.js - ARCHIVO PRINCIPAL
// Gestión de espacios de estacionamiento
// ============================================================

const API_URL = 'http://localhost:3000/api';
let espaciosData = [];

// ==========================================
// 1. INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Iniciando Gestión de Espacios...');
    
    // Cargar espacios desde la API
    cargarEspaciosDesdeAPI();
    
    // Configurar botones
    inicializarBotones();
});

// ==========================================
// 2. CARGAR ESPACIOS DESDE LA API
// ==========================================
async function cargarEspaciosDesdeAPI() {
    try {
        console.log('📡 Cargando espacios desde la API...');
        
        const response = await fetch(`${API_URL}/espacios`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        espaciosData = data.data || data;
        
        console.log(`✅ ${espaciosData.length} espacios cargados`);
        
        renderizarEspacios(espaciosData);
        actualizarContadores(espaciosData);
        
    } catch (error) {
        console.error('❌ Error al cargar espacios:', error);
        mostrarAlerta('⚠️ No se pudieron cargar los espacios', 'warning');
        generarEspaciosVacios();
    }
}

// ==========================================
// 3. RENDERIZAR ESPACIOS EN EL GRID
// ==========================================
function renderizarEspacios(espacios) {
    const container = document.getElementById('estacionamiento');
    container.innerHTML = '';

    // Generar 3 columnas: Espacios | Pasillo | Espacios
    for (let columna = 1; columna <= 3; columna++) {
        const columnaDiv = document.createElement('div');
        columnaDiv.classList.add('columna');

        if (columna === 2) {
            // Columna central = Pasillo
            for (let i = 1; i <= 10; i++) {
                const pasillo = document.createElement('div');
                pasillo.classList.add('pasillo');
                pasillo.innerHTML = '<i class="fas fa-road"></i>';
                columnaDiv.appendChild(pasillo);
            }
        } else {
            // Columnas de espacios
            const inicio = columna === 1 ? 1 : 11;
            const fin = columna === 1 ? 10 : 20;

            for (let i = inicio; i <= fin; i++) {
                const codigoEspacio = `E${String(i).padStart(2, '0')}`; // E01, E02, ...
                
                // Buscar el espacio en los datos de la BD
                const espacioBD = espacios.find(e => e.codigoEspacio === codigoEspacio);
                
                const espacioDiv = crearEspacioElement(espacioBD || { codigoEspacio, estado: 'disponible' });
                columnaDiv.appendChild(espacioDiv);
            }
        }

        container.appendChild(columnaDiv);
    }
}
// ==========================================
// 4. CREAR ELEMENTO DE ESPACIO 
// ==========================================
function crearEspacioElement(espacio) {
    const div = document.createElement('div');
    div.classList.add('espacio');
    div.dataset.id = espacio.id || '';
    div.dataset.codigo = espacio.codigoEspacio;
    
    // ✅ CORRECCIÓN: Tu BD usa 'estado', no 'estadoEspacio'
    const estado = espacio.estado || 'disponible';
    div.dataset.estado = estado;
    
    // ✅ Aplicar clase según estado (disponible = libre visualmente)
    const estaOcupado = estado === 'ocupado' || estado === 'Ocupado';
    div.classList.add(estaOcupado ? 'ocupado' : 'libre');
    
    div.innerHTML = `
        <span class="icono">${estaOcupado ? '🚗' : '🅿️'}</span>
        <span class="texto">${espacio.codigoEspacio}</span>
    `;
    
    // Click izquierdo: Ver información (solo si está ocupado)
    if (estaOcupado) {
        div.addEventListener('click', () => mostrarModalInformacion(espacio));
        div.style.cursor = 'pointer';
        div.title = 'Click para ver información del vehículo';
    }
    
    // Click derecho: Menú contextual
    div.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        mostrarMenuContextual(e, espacio);
    });
    
    return div;
}

// ==========================================
// 5. ACTUALIZAR CONTADORES
// ==========================================
function actualizarContadores(espacios) {
    const libres = espacios.filter(e => e.estado === 'disponible' || e.estado === 'libre').length;
    const ocupados = espacios.filter(e => e.estado === 'ocupado' || e.estado === 'Ocupado').length;
    
    const contador = document.getElementById('contador');
    if (contador) {
        contador.textContent = `🅿️ Libres: ${libres} | 🚗 Ocupados: ${ocupados}`;
    }
}

// ==========================================
// 6. GUARDAR CAMBIOS
// ==========================================
async function guardarCambios() {
    try {
        const espaciosActualizados = [];

        document.querySelectorAll('.espacio').forEach((div) => {
            const id = div.dataset.id;
            const codigo = div.dataset.codigo;
            const estado = div.dataset.estado;

            if (id) {
                espaciosActualizados.push({ id, codigoEspacio: codigo, estado });
            }
        });

        console.log('💾 Guardando cambios...', espaciosActualizados);

        const response = await fetch(`${API_URL}/espacios/actualizar-masivo`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ espacios: espaciosActualizados })
        });

        if (!response.ok) throw new Error('Error al guardar');

        mostrarAlerta('✅ Cambios guardados correctamente', 'success');
        cargarEspaciosDesdeAPI(); // Recargar datos
        
    } catch (error) {
        console.error('❌ Error al guardar:', error);
        mostrarAlerta('❌ Error al guardar los cambios', 'error');
    }
}

// ==========================================
// 7. LIBERAR TODOS LOS ESPACIOS
// ==========================================
async function liberarTodosEspacios() {
    if (!confirm('¿Estás seguro de liberar TODOS los espacios?')) return;
    
    try {
        const response = await fetch(`${API_URL}/espacios/liberar-todos`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) throw new Error('Error al liberar');

        mostrarAlerta('✅ Todos los espacios han sido liberados', 'success');
        cargarEspaciosDesdeAPI();
        
    } catch (error) {
        console.error('❌ Error:', error);
        mostrarAlerta('❌ Error al liberar los espacios', 'error');
    }
}

// ==========================================
// 8. GENERAR ESPACIOS VACÍOS (FALLBACK)
// ==========================================
function generarEspaciosVacios() {
    const espaciosVacios = [];
    for (let i = 1; i <= 20; i++) {
        espaciosVacios.push({
            codigoEspacio: `E${String(i).padStart(2, '0')}`,
            estado: 'disponible'
        });
    }
    renderizarEspacios(espaciosVacios);
    actualizarContadores(espaciosVacios);
}

// ==========================================
// 9. MOSTRAR ALERTAS
// ==========================================
function mostrarAlertaLocal(mensaje, tipo = 'info') {
    // Usar la alerta global si existe, sino fallback local
    const alertaGlobal = window._mostrarAlertaGlobal;
    if (alertaGlobal && typeof alertaGlobal === 'function') {
        alertaGlobal(mensaje, tipo, '#alerta-contenedor', 4000);
    } else {
        // Fallback minimal si por alguna razón utils no cargó
        const contenedor = document.getElementById('alerta-contenedor');
        if (!contenedor) return;
        const claseBootstrap = {
            'success': 'alert-success',
            'error': 'alert-danger',
            'warning': 'alert-warning',
            'info': 'alert-info'
        }[tipo] || 'alert-info';
        contenedor.innerHTML = `
            <div class="alert ${claseBootstrap} alert-dismissible fade show">
                ${mensaje}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        setTimeout(() => contenedor.innerHTML = '', 4000);
    }
}

// Alias para compatibilidad
function mostrarAlerta(mensaje, tipo = 'info') {
    mostrarAlertaLocal(mensaje, tipo);
}

// ==========================================
// 10. INICIALIZAR BOTONES
// ==========================================
function inicializarBotones() {
    const btnGuardar = document.getElementById('btnGuardar');
    const btnLimpiar = document.getElementById('btnLimpiar');
    
    if (btnGuardar) btnGuardar.addEventListener('click', guardarCambios);
    if (btnLimpiar) btnLimpiar.addEventListener('click', liberarTodosEspacios);
}
