// ============================================================
// reporteSelector.js - SELECTOR DE TIPOS DE REPORTES
// ============================================================

const TIPOS_REPORTES = {
    INGRESOS_GENERALES: {
        id: 'ingresos-generales',
        titulo: 'Reporte de Ingresos Generales',
        descripcion: 'Control de ventas, alquileres e ingresos del estacionamiento',
        icono: 'fa-dollar-sign',
        badge: 'Principal',
        requiereRango: true,
        modulo: 'ingresosGenerales'
    },
    POR_FECHAS: {
        id: 'por-fechas',
        titulo: 'Reporte por Fechas',
        descripcion: 'Análisis de entradas y salidas en períodos específicos',
        icono: 'fa-calendar-alt',
        badge: 'Temporal',
        requiereRango: true,
        modulo: 'porFechas'
    },
    ESTADISTICOS: {
        id: 'estadisticos',
        titulo: 'Indicadores Estadísticos',
        descripcion: 'KPIs avanzados, promedios, tasas de ocupación y tendencias',
        icono: 'fa-chart-line',
        badge: 'Analítico',
        requiereRango: true,
        modulo: 'estadisticos'
    },
    MAXIMOS_MINIMOS: {
        id: 'maximos-minimos',
        titulo: 'Máximos y Mínimos',
        descripcion: 'Valores extremos de ingresos, ocupación y tiempos',
        icono: 'fa-chart-bar',
        badge: 'Comparativo',
        requiereRango: true,
        modulo: 'maximosMinimos'
    },
    REGISTROS_ELIMINADOS: {
        id: 'registros-eliminados',
        titulo: 'Registros Eliminados',
        descripcion: 'Auditoría de registros eliminados o modificados',
        icono: 'fa-trash-restore',
        badge: 'Auditoría',
        requiereRango: false,
        modulo: 'registrosEliminados'
    },
    UTILIDAD_STOCK: {
        id: 'utilidad-stock',
        titulo: 'Utilidad y Disponibilidad',
        descripcion: 'Ingresos totales, ocupación actual y métricas de rendimiento del estacionamiento',
        icono: 'fa-boxes',
        badge: 'Operativo',
        requiereRango: true,
        modulo: 'utilidadStock'
    }
};

class ReporteSelector {
    constructor() {
        this.tipoSeleccionado = null;
        this.onSeleccion = null;
    }

    mostrar(onSeleccion) {
        this.onSeleccion = onSeleccion;
        this.crearInterfaz();
    }

    crearInterfaz() {
        // Crear overlay
        const overlay = document.createElement('div');
        overlay.className = 'reporte-selector-overlay';
        overlay.id = 'reporte-selector-overlay';

        // Crear contenedor
        const container = document.createElement('div');
        container.className = 'reporte-selector-container';

        // Header
        const header = document.createElement('div');
        header.className = 'selector-header';
        header.innerHTML = `
            <h2><i class="fas fa-clipboard-list me-2"></i>Seleccione el Tipo de Reporte</h2>
            <p>Elija el tipo de análisis que desea generar</p>
        `;

        // Grid de reportes
        const grid = document.createElement('div');
        grid.className = 'reportes-grid';

        Object.values(TIPOS_REPORTES).forEach(reporte => {
            const card = this.crearTarjetaReporte(reporte);
            grid.appendChild(card);
        });

        // Acciones
        const actions = document.createElement('div');
        actions.className = 'selector-actions';
        actions.innerHTML = `
            <button class="btn-selector btn-continuar" id="btn-continuar-reporte" disabled>
                <i class="fas fa-arrow-right me-2"></i>
                Continuar
            </button>
            <button class="btn-selector btn-cancelar" id="btn-cancelar-selector">
                <i class="fas fa-times me-2"></i>
                Cancelar
            </button>
        `;

        // Ensamblar
        container.appendChild(header);
        container.appendChild(grid);
        container.appendChild(actions);
        overlay.appendChild(container);
        document.body.appendChild(overlay);

        // Event listeners
        this.configurarEventos();
    }

    crearTarjetaReporte(reporte) {
        const card = document.createElement('div');
        card.className = 'reporte-card';
        card.dataset.reporteId = reporte.id;
        card.innerHTML = `
            <div class="reporte-badge">${reporte.badge}</div>
            <div class="reporte-icon-container">
                <i class="fas ${reporte.icono} reporte-icon"></i>
            </div>
            <div class="reporte-content">
                <h3 class="reporte-title">${reporte.titulo}</h3>
                <p class="reporte-description">${reporte.descripcion}</p>
            </div>
        `;

        card.addEventListener('click', () => this.seleccionarReporte(reporte.id));
        return card;
    }

    seleccionarReporte(reporteId) {
        // Remover selección previa
        document.querySelectorAll('.reporte-card').forEach(card => {
            card.classList.remove('selected');
        });

        // Seleccionar nuevo
        const card = document.querySelector(`[data-reporte-id="${reporteId}"]`);
        if (card) {
            card.classList.add('selected');
            this.tipoSeleccionado = reporteId;
            document.getElementById('btn-continuar-reporte').disabled = false;

            // Efecto de sonido visual
            this.mostrarFeedback(card);
        }
    }

    mostrarFeedback(card) {
        // Crear efecto de ripple
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 215, 0, 0.6);
            width: 20px;
            height: 20px;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) scale(0);
            animation: ripple 0.6s ease-out;
            pointer-events: none;
        `;
        card.appendChild(ripple);

        setTimeout(() => ripple.remove(), 600);
    }

    configurarEventos() {
        // Botón continuar
        document.getElementById('btn-continuar-reporte').addEventListener('click', () => {
            if (this.tipoSeleccionado && this.onSeleccion) {
                const tipoReporte = Object.values(TIPOS_REPORTES).find(r => r.id === this.tipoSeleccionado);
                this.cerrar();
                this.onSeleccion(tipoReporte);
            }
        });

        // Botón cancelar
        document.getElementById('btn-cancelar-selector').addEventListener('click', () => {
            this.cerrar();
        });

        // Cerrar con ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.cerrar();
            }
        });

        // Cerrar al hacer click fuera
        document.getElementById('reporte-selector-overlay').addEventListener('click', (e) => {
            if (e.target.id === 'reporte-selector-overlay') {
                this.cerrar();
            }
        });
    }

    cerrar() {
        const overlay = document.getElementById('reporte-selector-overlay');
        if (overlay) {
            overlay.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => overlay.remove(), 300);
        }
    }
}

// Agregar animación de ripple
if (!document.getElementById('ripple-animation-style')) {
    const style = document.createElement('style');
    style.id = 'ripple-animation-style';
    style.textContent = `
        @keyframes ripple {
            to {
                transform: translate(-50%, -50%) scale(20);
                opacity: 0;
            }
        }
        
        @keyframes fadeOut {
            from {
                opacity: 1;
            }
            to {
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// Exportar para uso global
window.ReporteSelector = ReporteSelector;
window.TIPOS_REPORTES = TIPOS_REPORTES;
