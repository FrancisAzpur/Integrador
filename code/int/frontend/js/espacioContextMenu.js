// ============================================================
// espacioContextMenu.js - MENÚ CONTEXTUAL (CLICK DERECHO)
// Gestión del menú contextual para espacios
// ============================================================

let menuContextualActivo = null;

// ==========================================
// MOSTRAR MENÚ CONTEXTUAL
// ==========================================
function mostrarMenuContextual(event, espacio) {
    // Eliminar menú anterior si existe
    cerrarMenuContextual();
    
    // Crear menú contextual
    const menu = document.createElement('div');
    menu.id = 'context-menu-espacio';
    menu.className = 'context-menu';
    
    const estaOcupado = espacio.estado === 'ocupado';
    
    menu.innerHTML = `
        <div class="context-menu-header">
            <strong>${espacio.codigoEspacio}</strong>
            <span class="badge ${estaOcupado ? 'bg-danger' : 'bg-success'}">
                ${estaOcupado ? 'Ocupado' : 'Disponible'}
            </span>
        </div>
        <div class="context-menu-divider"></div>
        <ul class="context-menu-list">
            ${estaOcupado ? `
                <li class="context-menu-item" data-action="ver-info">
                    <i class="fas fa-info-circle"></i> Ver Información
                </li>
                <li class="context-menu-item" data-action="liberar">
                    <i class="fas fa-unlock"></i> Liberar Espacio
                </li>
                <li class="context-menu-divider"></li>
            ` : ''}
            <li class="context-menu-item ${!estaOcupado ? 'disabled' : ''}" data-action="editar">
                <i class="fas fa-edit"></i> Editar
            </li>
            <li class="context-menu-item" data-action="cancelar">
                <i class="fas fa-times"></i> Cancelar
            </li>
        </ul>
    `;
    
    // Posicionar menú en la posición del click
    menu.style.left = event.pageX + 'px';
    menu.style.top = event.pageY + 'px';
    
    document.body.appendChild(menu);
    menuContextualActivo = menu;
    
    // Event listeners para las opciones
    configurarOpcionesMenu(menu, espacio);
    
    // Cerrar menú al hacer click fuera
    setTimeout(() => {
        document.addEventListener('click', cerrarMenuContextual);
    }, 100);
}

// ==========================================
// CONFIGURAR OPCIONES DEL MENÚ
// ==========================================
function configurarOpcionesMenu(menu, espacio) {
    const items = menu.querySelectorAll('.context-menu-item:not(.disabled)');
    
    items.forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            const action = item.dataset.action;
            
            switch (action) {
                case 'ver-info':
                    mostrarModalInformacion(espacio);
                    break;
                case 'liberar':
                    liberarEspacio(espacio);
                    break;
                case 'editar':
                    editarEspacio(espacio);
                    break;
                case 'cancelar':
                    cerrarMenuContextual();
                    break;
            }
            
            cerrarMenuContextual();
        });
    });
}

// ==========================================
// LIBERAR UN ESPACIO ESPECÍFICO
// ==========================================
async function liberarEspacio(espacio) {
    if (!confirm(`¿Liberar el espacio ${espacio.codigoEspacio}?`)) return;
    
    try {
        const response = await fetch(`${API_URL}/espacios/${espacio.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: 'disponible' })
        });

        if (!response.ok) throw new Error('Error al liberar espacio');

        mostrarAlerta(`✅ Espacio ${espacio.codigoEspacio} liberado`, 'success');
        cargarEspaciosDesdeAPI();
        
    } catch (error) {
        console.error('❌ Error:', error);
        mostrarAlerta('❌ Error al liberar el espacio', 'error');
    }
}

// ==========================================
// EDITAR ESPACIO (PLACEHOLDER)
// ==========================================
function editarEspacio(espacio) {
    // Implementar lógica de edición aquí
    mostrarAlerta(`Editando espacio ${espacio.codigoEspacio}`, 'info');
}

// ==========================================
// CERRAR MENÚ CONTEXTUAL
// ==========================================
function cerrarMenuContextual() {
    if (menuContextualActivo) {
        menuContextualActivo.remove();
        menuContextualActivo = null;
        document.removeEventListener('click', cerrarMenuContextual);
    }
}
