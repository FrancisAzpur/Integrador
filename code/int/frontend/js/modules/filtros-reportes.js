// ============================================================
// FUNCIONES PARA FILTROS DE REPORTES
// Archivo: filtros-reportes.js
// ============================================================

/**
 * Alterna entre los 3 tipos de filtros de fecha:
 * 1. Rango de Fechas (tradicional)
 * 2. Mes Específico  
 * 3. Rango de Meses
 */
function cambiarTipoFiltroFecha() {
    const tipo = document.getElementById('tipo-filtro-fecha').value;
    
    // Ocultar todos los filtros
    document.getElementById('filtro-rango-fechas').style.display = 'none';
    document.getElementById('filtro-mes-especifico').style.display = 'none';
    document.getElementById('filtro-rango-meses').style.display = 'none';
    
    // Mostrar el filtro seleccionado
    if (tipo === 'rango-fechas') {
        document.getElementById('filtro-rango-fechas').style.display = 'flex';
        
        // Establecer fechas por defecto (mes actual)
        const hoy = new Date();
        const primerDia = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        document.getElementById('periodo-inicio').value = primerDia.toISOString().split('T')[0];
        document.getElementById('periodo-fin').value = hoy.toISOString().split('T')[0];
        
    } else if (tipo === 'mes-especifico') {
        document.getElementById('filtro-mes-especifico').style.display = 'flex';
        
        // Establecer mes actual por defecto
        const hoy = new Date();
        document.getElementById('mes-especifico').value = hoy.getMonth() + 1;
        document.getElementById('anio-especifico').value = hoy.getFullYear();
        
    } else if (tipo === 'rango-meses') {
        document.getElementById('filtro-rango-meses').style.display = 'flex';
        
        // Establecer valores por defecto (último año: mes actual hace 1 año → mes actual)
        const hoy = new Date();
        const mesActual = hoy.getMonth() + 1;
        const anioActual = hoy.getFullYear();
        
        document.getElementById('mes-inicio-rango').value = mesActual;
        document.getElementById('anio-inicio-rango').value = anioActual - 1;
        document.getElementById('mes-fin-rango').value = mesActual;
        document.getElementById('anio-fin-rango').value = anioActual;
    }
    
    console.log('✅ Tipo de filtro cambiado a:', tipo);
}

/**
 * Reinicia todos los filtros a sus valores por defecto
 */
function limpiarFiltros() {
    // Resetear tipo de filtro
    document.getElementById('tipo-filtro-fecha').value = 'rango-fechas';
    
    // Limpiar fechas
    const hoy = new Date();
    const primerDia = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    document.getElementById('periodo-inicio').value = primerDia.toISOString().split('T')[0];
    document.getElementById('periodo-fin').value = hoy.toISOString().split('T')[0];
    
    // Limpiar mes específico
    document.getElementById('mes-especifico').value = hoy.getMonth() + 1;
    document.getElementById('anio-especifico').value = hoy.getFullYear();
    
    // Limpiar rango de meses
    document.getElementById('mes-inicio-rango').value = hoy.getMonth() + 1;
    document.getElementById('anio-inicio-rango').value = hoy.getFullYear() - 1;
    document.getElementById('mes-fin-rango').value = hoy.getMonth() + 1;
    document.getElementById('anio-fin-rango').value = hoy.getFullYear();
    
    // Limpiar filtros adicionales
    if (document.getElementById('tipo-vehiculo')) {
        document.getElementById('tipo-vehiculo').value = '';
    }
    if (document.getElementById('operario-filtro')) {
        document.getElementById('operario-filtro').value = '';
    }
    
    // Mostrar filtro por defecto
    cambiarTipoFiltroFecha();
    
    if (typeof mostrarNotificacionElegante === 'function') {
        mostrarNotificacionElegante('✅ Filtros reiniciados', 'info');
    }
    
    console.log('✅ Filtros limpiados correctamente');
}

/**
 * Obtiene los parámetros de filtro según el tipo seleccionado
 * @returns {Object} Objeto con los parámetros de fecha para el backend
 */
function obtenerParametrosFiltroFecha() {
    const tipoFiltro = document.getElementById('tipo-filtro-fecha').value;
    let queryParams = {};

    if (tipoFiltro === 'rango-fechas') {
        // OPCIÓN 1: Filtro tradicional por fechaInicio/fechaFin
        const fechaInicio = document.getElementById('periodo-inicio').value;
        const fechaFin = document.getElementById('periodo-fin').value;

        if (!fechaInicio || !fechaFin) {
            throw new Error('Debe seleccionar fecha de inicio y fin');
        }

        if (fechaInicio > fechaFin) {
            throw new Error('La fecha de inicio no puede ser mayor que la fecha fin');
        }

        queryParams = { fechaInicio, fechaFin };
        console.log('📅 Filtro por rango de fechas:', queryParams);

    } else if (tipoFiltro === 'mes-especifico') {
        // OPCIÓN 2: Filtro por mes específico
        const mes = document.getElementById('mes-especifico').value;
        const anio = document.getElementById('anio-especifico').value;

        if (!mes || !anio) {
            throw new Error('Debe seleccionar mes y año');
        }

        queryParams = { mes, anio };
        console.log('📅 Filtro por mes específico:', queryParams);

    } else if (tipoFiltro === 'rango-meses') {
        // OPCIÓN 3: Filtro por rango de meses
        const mesInicio = document.getElementById('mes-inicio-rango').value;
        const anioInicio = document.getElementById('anio-inicio-rango').value;
        const mesFin = document.getElementById('mes-fin-rango').value;
        const anioFin = document.getElementById('anio-fin-rango').value;

        if (!mesInicio || !anioInicio || !mesFin || !anioFin) {
            throw new Error('Debe completar todos los campos de rango de meses');
        }

        // Validar que el rango sea lógico
        const fechaInicioRango = new Date(anioInicio, mesInicio - 1);
        const fechaFinRango = new Date(anioFin, mesFin - 1);
        
        if (fechaInicioRango > fechaFinRango) {
            throw new Error('El mes de inicio no puede ser posterior al mes fin');
        }

        queryParams = { mesInicio, anioInicio, mesFin, anioFin };
        console.log('📅 Filtro por rango de meses:', queryParams);
    }

    return queryParams;
}

/**
 * Obtiene el nombre descriptivo del período seleccionado
 * @returns {string} Descripción del período (para mostrar en reportes)
 */
function obtenerDescripcionPeriodo() {
    const tipoFiltro = document.getElementById('tipo-filtro-fecha').value;
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

    if (tipoFiltro === 'rango-fechas') {
        const fechaInicio = document.getElementById('periodo-inicio').value;
        const fechaFin = document.getElementById('periodo-fin').value;
        return `Del ${fechaInicio} al ${fechaFin}`;

    } else if (tipoFiltro === 'mes-especifico') {
        const mes = document.getElementById('mes-especifico').value;
        const anio = document.getElementById('anio-especifico').value;
        return `${meses[mes - 1]} ${anio}`;

    } else if (tipoFiltro === 'rango-meses') {
        const mesInicio = document.getElementById('mes-inicio-rango').value;
        const anioInicio = document.getElementById('anio-inicio-rango').value;
        const mesFin = document.getElementById('mes-fin-rango').value;
        const anioFin = document.getElementById('anio-fin-rango').value;
        return `${meses[mesInicio - 1]} ${anioInicio} - ${meses[mesFin - 1]} ${anioFin}`;
    }

    return 'Período no especificado';
}

// Inicialización automática cuando se carga el DOM
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializarFiltros);
} else {
    inicializarFiltros();
}

function inicializarFiltros() {
    if (document.getElementById('tipo-filtro-fecha')) {
        cambiarTipoFiltroFecha();
        console.log('✅ Sistema de filtrado por mes cargado correctamente');
    }
}
