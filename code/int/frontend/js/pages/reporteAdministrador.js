// ============================================================
// reporteAdministrador.js - SISTEMA DE REPORTES COMPLETO
// ============================================================

// Definir API_BASE_URL globalmente si no existe
if (typeof API_BASE_URL === 'undefined') {
    var API_BASE_URL = 'http://localhost:3000/api';
}
window.API_BASE_URL = API_BASE_URL;
let datosReporteGlobal = null;
let datosReporteProcesados = null; // Buffer con los datos ya interpretados para reutilizar en exportaciones
let chartInstances = {}; // Para almacenar instancias de gráficos
let tipoReporteActual = null; // Para rastrear el tipo de reporte seleccionado

// ==========================================
// INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ Sistema de reportes cargado');
    
    // Verificar autenticación
    const token = sessionStorage.getItem('token');
    if (!token) {
        mostrarNotificacionElegante('Sesión expirada. Por favor, inicie sesión.', 'error');
        setTimeout(() => {
            window.location.href = 'loginAdministrador.html';
        }, 2000);
        return;
    }

    // ✅ Iniciar auto-refresh de token
    iniciarAutoRefreshToken();

    // Establecer fecha por defecto (últimos 2 meses para capturar más registros)
    const hoy = new Date();
    const hace60Dias = new Date();
    hace60Dias.setDate(hoy.getDate() - 60);
    
    document.getElementById('periodo-fin').valueAsDate = hoy;
    document.getElementById('periodo-inicio').valueAsDate = hace60Dias;

    // Inicializar filtros por defecto
    if (document.getElementById('tipo-filtro-fecha')) {
        cambiarTipoFiltroFecha();
    }

    // Cargar lista de operarios
    cargarOperarios();
});

// ==========================================
// AUTO-REFRESH DE TOKEN
// ==========================================
function iniciarAutoRefreshToken() {
    // Verificar cada 2 minutos si el token está por expirar
    setInterval(async () => {
        const tokenActual = sessionStorage.getItem('token');
        const refreshToken = sessionStorage.getItem('refreshToken');
        
        if (!tokenActual || !refreshToken) {
            console.warn('⚠️ No hay token o refreshToken disponible');
            return;
        }

        try {
            // Decodificar token para verificar expiración
            const payloadBase64 = tokenActual.split('.')[1];
            if (!payloadBase64) return;
            
            const payload = JSON.parse(atob(payloadBase64));
            const expMs = payload.exp * 1000;
            const faltaMs = expMs - Date.now();
            const diezMin = 10 * 60 * 1000; // 10 minutos

            // Si faltan menos de 10 minutos, renovar token
            if (faltaMs < diezMin && faltaMs > 0) {
                console.log('🔄 Token próximo a expirar. Renovando...');
                
                const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refreshToken })
                });

                const data = await response.json();
                
                if (data.success && data.token) {
                    sessionStorage.setItem('token', data.token);
                    if (data.refreshToken) {
                        sessionStorage.setItem('refreshToken', data.refreshToken);
                    }
                    console.log('✅ Token renovado exitosamente');
                } else {
                    console.warn('⚠️ No se pudo renovar el token:', data.message);
                }
            }
        } catch (error) {
            console.error('❌ Error en auto-refresh de token:', error);
        }
    }, 120000); // Cada 2 minutos
}

// ==========================================
// FUNCIÓN PRINCIPAL: MOSTRAR SELECTOR DE REPORTE
// ==========================================
function mostrarSelectorReporte() {
    console.log('🎯 Iniciando selector de tipo de reporte...');
    
    if (!window.ReporteSelector) {
        console.error('❌ ReporteSelector no está cargado');
        mostrarNotificacionElegante('Error: Sistema de selección no disponible', 'error');
        return;
    }

    const selector = new ReporteSelector();
    
    selector.mostrar((tipoReporte) => {
        console.log('✅ Reporte seleccionado:', tipoReporte);
        
        // Obtener el nombre completo del módulo correspondiente
        const moduloInfo = ReporteModulos[tipoReporte.modulo];
        tipoReporteActual = {
            ...tipoReporte,
            nombre: moduloInfo?.nombre || tipoReporte.titulo
        };
        console.log('✅ Tipo reporte con nombre completo:', tipoReporteActual);
        
        // Mostrar/ocultar filtro de Estado del Registro según el tipo de reporte
        const filtroEstadoContainer = document.getElementById('filtro-estado-registro-container');
        if (filtroEstadoContainer) {
            // Solo mostrar para "Registros Eliminados"
            if (tipoReporte.id === 'registrosEliminados' || tipoReporte.modulo === 'registrosEliminados') {
                filtroEstadoContainer.style.display = 'block';
                // Seleccionar "inactivo" por defecto para este reporte
                document.getElementById('estado-registro-filtro').value = 'inactivo';
            } else {
                filtroEstadoContainer.style.display = 'none';
                // Resetear a vacío (todos) para otros reportes
                document.getElementById('estado-registro-filtro').value = '';
            }
        }
        
        // Ocultar sección de selección de tipo
        document.getElementById('tipo-reporte-container').style.display = 'none';
        
        // Mostrar badge con tipo seleccionado
        const badge = document.getElementById('tipo-seleccionado-badge');
        const nombreTipo = document.getElementById('nombre-tipo-seleccionado');
        if (badge && nombreTipo) {
            nombreTipo.textContent = tipoReporte.titulo;
            badge.style.display = 'block';
        }
        
        // Mostrar sección de filtros
        document.getElementById('filtros-container').style.display = 'block';
        
        // Mostrar notificación de selección
        mostrarNotificacionElegante(
            `Tipo de reporte seleccionado: ${tipoReporte.titulo}. Ahora configure los filtros.`,
            'success'
        );
        
        // Scroll hacia los filtros
        document.getElementById('filtros-container').scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });
    });
}

// ==========================================
// FUNCIÓN: CAMBIAR TIPO DE REPORTE
// ==========================================
function cambiarTipoReporte() {
    // Resetear estado
    tipoReporteActual = null;
    
    // Ocultar sección de filtros
    document.getElementById('filtros-container').style.display = 'none';
    
    // Ocultar filtro de estado del registro
    const filtroEstadoContainer = document.getElementById('filtro-estado-registro-container');
    if (filtroEstadoContainer) {
        filtroEstadoContainer.style.display = 'none';
        document.getElementById('estado-registro-filtro').value = '';
    }
    
    // Ocultar resultados si existen
    const kpiContainer = document.getElementById('kpi-container');
    if (kpiContainer) {
        kpiContainer.style.display = 'none';
    }
    
    // Mostrar sección de selección de tipo
    document.getElementById('tipo-reporte-container').style.display = 'block';
    
    // Deshabilitar botones de exportación e impresión
    document.getElementById('btn-pdf').disabled = true;
    document.getElementById('btn-excel').disabled = true;
    document.getElementById('btn-imprimir').disabled = true;
    
    // Scroll hacia arriba
    document.getElementById('tipo-reporte-container').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
    });
    
    mostrarNotificacionElegante('Puede seleccionar un nuevo tipo de reporte', 'info');
}

// ==========================================
// FUNCIÓN MEJORADA: GENERAR REPORTE
// ==========================================
async function generarReporte() {
    try {
        mostrarSpinner(true);

        // Reiniciar buffer de datos procesados para evitar fugas entre reportes
        datosReporteProcesados = null;

        // Validar que se haya seleccionado un tipo de reporte
        if (!tipoReporteActual) {
            mostrarNotificacionElegante('⚠️ Primero debe seleccionar un tipo de reporte', 'warning');
            mostrarSpinner(false);
            return;
        }

        // ===== OBTENER PARÁMETROS DE FECHA USANDO LA FUNCIÓN MODULARIZADA =====
        let queryParams = {};
        
        try {
            queryParams = obtenerParametrosFiltroFecha();
        } catch (error) {
            mostrarNotificacionElegante(`⚠️ ${error.message}`, 'warning');
            mostrarSpinner(false);
            return;
        }

        // Agregar filtros adicionales opcionales
        const tipoVehiculo = document.getElementById('tipo-vehiculo')?.value;
        const operario = document.getElementById('operario-filtro')?.value;
        const estadoRegistro = document.getElementById('estado-registro-filtro')?.value;
        
        if (tipoVehiculo) queryParams.tipoVehiculo = tipoVehiculo;
        if (operario) queryParams.operario = operario;
        if (estadoRegistro) queryParams.estadoRegistro = estadoRegistro;

        // Construir URL con query params
        const moduloNombre = tipoReporteActual.modulo;

        if (!moduloNombre) {
            throw new Error('No se encontró configuración para el tipo de reporte seleccionado');
        }

        // Agregar timestamp para evitar caché del navegador
        queryParams._t = Date.now();
        
        // Mapear nombres de módulos (camelCase) a rutas del backend (kebab-case)
        const moduloMap = {
            'ingresosGenerales': 'ingresos-generales',
            'porFechas': 'por-fechas',
            'estadisticos': 'estadisticos',
            'maximosMinimos': 'maximos-minimos',
            'registrosEliminados': 'registros-eliminados',
            'utilidadStock': 'utilidad-stock'
        };
        
        const rutaBackend = moduloMap[moduloNombre] || moduloNombre;
        
        const queryString = new URLSearchParams(queryParams).toString();
        const url = `${API_BASE_URL}/reportes/${rutaBackend}?${queryString}`;

        console.log('🔗 URL de petición:', url);
        console.log('📋 Parámetros:', queryParams);

        // Hacer la petición al backend
        const token = sessionStorage.getItem('token');
        
        if (!token) {
            mostrarNotificacionElegante('⚠️ Sesión expirada. Por favor, inicie sesión nuevamente', 'warning');
            setTimeout(() => {
                window.location.href = 'loginAdministrador.html';
            }, 2000);
            mostrarSpinner(false);
            return;
        }

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        // Manejar respuesta 401 (Unauthorized)
        if (response.status === 401) {
            mostrarNotificacionElegante('🔒 Sesión expirada. Redirigiendo al login...', 'warning');
            sessionStorage.clear();
            setTimeout(() => {
                window.location.href = 'loginAdministrador.html';
            }, 2000);
            mostrarSpinner(false);
            return;
        }

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error al generar reporte');
        }

        const resultado = await response.json();
        console.log('✅ Reporte generado:', resultado);

        // Validar que hay datos
        if (!resultado.data) {
            throw new Error('El servidor no devolvió datos válidos');
        }

        // Guardar datos globalmente (objeto completo para poder acceder a data, resumen, etc.)
        datosReporteGlobal = resultado;
        
        // Agregar información del tipo de reporte
        datosReporteGlobal.tipoReporte = tipoReporteActual;
        
        console.log('📊 Tipo de reporte actual:', tipoReporteActual);
        console.log('📊 Estructura completa de datosReporteGlobal:', datosReporteGlobal);

        // Obtener módulo de reporte y mostrar resultados
        const moduloReporte = window.ReporteModulos?.[tipoReporteActual.modulo];
        
        if (moduloReporte) {
            mostrarResultadosReporte(resultado, moduloReporte);
        } else {
            // Fallback si no hay módulo específico
            console.warn('⚠️ Módulo de reporte no encontrado, mostrando datos crudos');
            mostrarResultadosReporte(resultado, null);
        }
        
        // Mostrar título del tipo de reporte seleccionado
        const tituloElement = document.getElementById('titulo-tipo-reporte');
        const nombreElement = document.getElementById('nombre-tipo-reporte');
        if (tituloElement && nombreElement && tipoReporteActual) {
            nombreElement.textContent = tipoReporteActual.nombre;
            tituloElement.style.display = 'block';
        }

        // Habilitar botones de exportación e impresión
        document.getElementById('btn-pdf').disabled = false;
        document.getElementById('btn-excel').disabled = false;
        document.getElementById('btn-imprimir').disabled = false;

        mostrarNotificacionElegante('✅ Reporte generado exitosamente', 'success');

        // Scroll automático hacia los resultados
        document.getElementById('kpi-container').scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });

    } catch (error) {
        console.error('❌ Error al generar reporte:', error);
        mostrarNotificacionElegante(`❌ Error: ${error.message}`, 'error');
    } finally {
        mostrarSpinner(false);
    }
}

// ==========================================
// MOSTRAR RESULTADOS DEL REPORTE
// ==========================================
function mostrarResultadosReporte(datos, moduloReporte) {
    console.log('📊 Mostrando resultados del reporte...');
    
    // ✅ VALIDACIONES ROBUSTAS
    // 1. Validar que datos exista
    if (!datos) {
        console.error('❌ Error: datos es null o undefined');
        mostrarNotificacionElegante('❌ Error: No se recibieron datos del servidor', 'error');
        return;
    }

    // 2. Validar estructura de datos
    if (typeof datos !== 'object') {
        console.error('❌ Error: datos no es un objeto', typeof datos);
        mostrarNotificacionElegante('❌ Error: Formato de datos inválido', 'error');
        return;
    }

    // 3. Validar que exista datos.data o datos directamente tenga la info
    const datosReporte = datos.data || datos;
    if (!datosReporte) {
        console.error('❌ Error: datos.data es null o undefined');
        mostrarNotificacionElegante('❌ Error: Datos del reporte vacíos', 'error');
        return;
    }

    // 4. Validar que moduloReporte sea válido
    if (!moduloReporte || typeof moduloReporte.procesarDatos !== 'function') {
        console.error('❌ Error: moduloReporte inválido o sin método procesarDatos');
        mostrarNotificacionElegante('❌ Error: Módulo de reporte no configurado correctamente', 'error');
        return;
    }

    // 5. Validar que datos tenga estructura mínima (resumen o registros)
    if (!datosReporte.resumen && !datosReporte.registros && !datosReporte.kpisCalculados) {
        console.error('❌ Error: datos no tiene estructura esperada', datosReporte);
        mostrarNotificacionElegante('❌ Error: Estructura de datos del reporte inválida', 'error');
        return;
    }

    console.log('✅ Validaciones pasadas, procesando datos...');
    
    try {
        // 🆕 DETECCIÓN DE TIPO DE REPORTE ESPECIAL
        const esReporteMaximosMinimos = datosReporteGlobal?.tipoReporte?.id === 'maximos-minimos';
        const esReporteRegistrosEliminados = datosReporteGlobal?.tipoReporte?.modulo === 'registrosEliminados';
        
        // Mostrar/ocultar secciones según tipo de reporte
        const seccionKpis = document.getElementById('seccion-kpis');
        const seccionGraficos = document.getElementById('seccion-graficos');
        
        if (esReporteRegistrosEliminados) {
            // Ocultar KPIs y gráficos para registros eliminados
            console.log('🗑️ Reporte de Registros Eliminados: ocultando KPIs y gráficos');
            if (seccionKpis) seccionKpis.style.display = 'none';
            if (seccionGraficos) seccionGraficos.style.display = 'none';
        } else {
            // Mostrar para otros reportes
            if (seccionKpis) seccionKpis.style.display = 'block';
            if (seccionGraficos) seccionGraficos.style.display = 'block';
        }
        
        if (esReporteMaximosMinimos) {
            console.log('🎯 Renderizando reporte de Máximos y Mínimos con diseño especializado');
            mostrarReporteMaximosMinimos(datosReporte);
            return; // Salir, ya que este reporte tiene su propio flujo
        }
        
        // Procesar datos según el módulo
        const datosProcesados = moduloReporte.procesarDatos(datosReporte);
        
        // Validar que el procesamiento fue exitoso
        if (!datosProcesados) {
            console.error('❌ Error: procesarDatos retornó null o undefined');
            mostrarNotificacionElegante('❌ Error al procesar datos del reporte', 'error');
            return;
        }

        // Guardar una copia reutilizable para exportaciones (sin mutar el original)
        datosReporteProcesados = {
            ...datosProcesados,
            tipoReporte: datosReporteGlobal?.tipoReporte || tipoReporteActual,
            fuenteRaw: datosReporte
        };
        
        // Mostrar KPIs dinámicos (solo si no es reporte de registros eliminados)
        if (datosProcesados.kpisCalculados && !esReporteRegistrosEliminados) {
            mostrarKPIsDinamicos(datosProcesados.kpisCalculados);
        }
        
        // Mostrar tabla de operarios (solo para reportes estadísticos)
        if (datosProcesados.operarios && datosProcesados.operarios.length > 0) {
            mostrarTablaOperarios(datosProcesados.operarios);
        }
        
        // Mostrar tabla de detalles
        if (datosProcesados.detalles || datosReporte.data) {
            mostrarTabla(datosProcesados.detalles || datosReporte.data);
        }
        
        // Generar gráficos según configuración del módulo (solo si no es reporte de registros eliminados)
        if (datosProcesados.graficos && Array.isArray(datosProcesados.graficos) && !esReporteRegistrosEliminados) {
            generarGraficos(datosReporte, datosProcesados.graficos);
        }
        
        // Scroll hacia resultados
        const kpiContainer = document.getElementById('kpi-container');
        if (kpiContainer) {
            kpiContainer.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start' 
            });
        }
        
        console.log('✅ Resultados mostrados correctamente');
    } catch (error) {
        console.error('❌ Error al mostrar resultados:', error);
        mostrarNotificacionElegante(`❌ Error al mostrar resultados: ${error.message}`, 'error');
    }
}

// ==========================================
// MOSTRAR KPIs DINÁMICOS
// ==========================================
function mostrarKPIsDinamicos(kpis) {
    const container = document.getElementById('kpi-cards-container');
    if (!container) {
        console.error('❌ Contenedor de KPIs no encontrado');
        return;
    }
    
    // Limpiar KPIs anteriores
    container.innerHTML = '';
    
    // Generar cada KPI dinámicamente
    kpis.forEach(kpi => {
        const kpiCard = document.createElement('div');
        kpiCard.className = `kpi-card ${kpi.clase}`;
        kpiCard.innerHTML = `
            <div class="kpi-icon">
                <i class="fas ${kpi.icono}"></i>
            </div>
            <div class="kpi-value">${kpi.valor}</div>
            <div class="kpi-label">${kpi.label}</div>
        `;
        container.appendChild(kpiCard);
    });
    
    console.log(`✅ ${kpis.length} KPIs generados dinámicamente`);
}

// ==========================================
// MOSTRAR TABLA DE OPERARIOS
// ==========================================
function mostrarTablaOperarios(operarios) {
    const section = document.getElementById('tabla-operarios-section');
    const tbody = document.getElementById('tabla-operarios-body');
    
    if (!section || !tbody) {
        console.error('❌ Sección o tabla de operarios no encontrada');
        return;
    }
    
    // Mostrar la sección
    section.style.display = 'block';
    
    if (!operarios || operarios.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    <i class="fas fa-users-slash fa-2x mb-2 d-block"></i>
                    No hay datos de operarios disponibles
                </td>
            </tr>
        `;
        return;
    }
    
    // Agrupar por operario de entrada único
    const operariosMap = new Map();
    operarios.forEach(op => {
        const key = op.operarioEntradaId;
        if (!operariosMap.has(key)) {
            operariosMap.set(key, {
                operarioEntradaId: op.operarioEntradaId,
                operarioEntrada: op.operarioEntrada,
                totalEntradasRegistradas: 0,
                operarioSalidaId: op.operarioSalidaId,
                operarioSalida: op.operarioSalida,
                totalSalidasRegistradas: 0
            });
        }
        const operario = operariosMap.get(key);
        operario.totalEntradasRegistradas += parseInt(op.totalEntradasRegistradas) || 0;
        operario.totalSalidasRegistradas += parseInt(op.totalSalidasRegistradas) || 0;
    });
    
    // Convertir a array y ordenar por total de entradas
    const operariosArray = Array.from(operariosMap.values())
        .sort((a, b) => b.totalEntradasRegistradas - a.totalEntradasRegistradas);
    
    tbody.innerHTML = operariosArray.map((op, index) => {
        return `
            <tr>
                <td><strong>${index + 1}</strong></td>
                <td><i class="fas fa-user-check text-success me-2"></i>${op.operarioEntrada || '-'}</td>
                <td><span class="badge bg-primary">${op.totalEntradasRegistradas}</span></td>
                <td><i class="fas fa-user-times text-danger me-2"></i>${op.operarioSalida || '-'}</td>
                <td><span class="badge bg-secondary">${op.totalSalidasRegistradas}</span></td>
            </tr>
        `;
    }).join('');
    
    console.log(`✅ Tabla de operarios generada con ${operariosArray.length} registros`);
}

// ==========================================
// CARGAR OPERARIOS DESDE LA BD
// ==========================================
async function cargarOperarios() {
    try {
        const token = sessionStorage.getItem('token');
        if (!token) return;

        const response = await fetch(`${API_BASE_URL}/usuarios`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const resultado = await response.json();
        console.log('👥 Operarios cargados:', resultado);

        const selectOperario = document.getElementById('operario-filtro');
        
        if (resultado.success && resultado.data && resultado.data.length > 0) {
            // Filtrar solo usuarios con rolId = 2 (operarios)
            const operarios = resultado.data.filter(u => u.rolId === 2 && u.activo === 1);
            
            // Agregar opción "Todos"
            selectOperario.innerHTML = '<option value="">Todos los operarios</option>';
            
            // Agregar cada operario
            operarios.forEach(operario => {
                const option = document.createElement('option');
                option.value = operario.id;
                option.textContent = `${operario.nombreCompleto} (${operario.username})`;
                selectOperario.appendChild(option);
            });

            console.log(`✅ ${operarios.length} operarios cargados en el combobox`);
        }
    } catch (error) {
        console.error('❌ Error al cargar operarios:', error);
        // No mostramos notificación para no molestar al usuario
    }
}

// ==========================================
// FILTROS RÁPIDOS DE FECHA
// ==========================================
function aplicarFiltroRapido() {
    const filtro = document.getElementById('filtro-rapido').value;
    const hoy = new Date();
    let inicio, fin;

    switch(filtro) {
        case 'hoy':
            inicio = fin = hoy;
            break;
        case 'ayer':
            const ayer = new Date();
            ayer.setDate(hoy.getDate() - 1);
            inicio = fin = ayer;
            break;
        case 'semana':
            inicio = new Date();
            inicio.setDate(hoy.getDate() - hoy.getDay());
            fin = hoy;
            break;
        case 'mes':
            inicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
            fin = hoy;
            break;
        case 'trimestre':
            const mesInicio = Math.floor(hoy.getMonth() / 3) * 3;
            inicio = new Date(hoy.getFullYear(), mesInicio, 1);
            fin = hoy;
            break;
        default:
            return;
    }

    document.getElementById('periodo-inicio').valueAsDate = inicio;
    document.getElementById('periodo-fin').valueAsDate = fin;
}

// ==========================================
// GENERAR REPORTE PRINCIPAL
// ==========================================
// ==========================================
// FILTROS ADICIONALES (Frontend)
// ==========================================
function aplicarFiltrosAdicionales(datos) {
    // Validar que datos sea un array
    if (!Array.isArray(datos)) {
        console.warn('⚠️ aplicarFiltrosAdicionales: datos no es un array, retornando array vacío');
        return [];
    }
    
    let resultado = [...datos];

    // ✅ FILTRO CRÍTICO: Solo registros con entrada Y salida confirmadas
    // Excluir vehículos que aún están en el estacionamiento (sin horaSalida)
    console.log('🔍 [FILTRO] Total registros antes de filtrar:', resultado.length);
    
    resultado = resultado.filter(r => {
        // Verificar que tenga hora de entrada válida
        const tieneEntrada = r.horaEntrada && r.horaEntrada !== null && r.horaEntrada !== '';
        
        // Verificar que tenga hora de salida válida (NO nula, NO vacía, NO undefined)
        const tieneSalida = r.horaSalida && r.horaSalida !== null && r.horaSalida !== '';
        
        // Solo incluir si tiene AMBAS fechas
        const esServicioCompleto = tieneEntrada && tieneSalida;
        
        if (!esServicioCompleto) {
            console.log('❌ [FILTRO] Registro excluido (servicio incompleto):', {
                id: r.id,
                placa: r.placa,
                horaEntrada: r.horaEntrada,
                horaSalida: r.horaSalida,
                estado: r.estado
            });
        }
        
        return esServicioCompleto;
    });
    
    console.log('✅ [FILTRO] Registros con entrada Y salida confirmadas:', resultado.length);
    console.log('📊 [FILTRO] Registros excluidos (aún en estacionamiento):', datos.length - resultado.length);

    // Filtro por estado (si existe el elemento)
    const estadoElement = document.getElementById('estado-registro');
    if (estadoElement) {
        const estado = estadoElement.value;
        if (estado) {
            resultado = resultado.filter(r => r.estado === estado);
            console.log('🔍 [FILTRO] Después de filtrar por estado:', resultado.length);
        }
    }

    // Filtro por operario (ahora por ID)
    const operarioElement = document.getElementById('operario-filtro');
    if (operarioElement) {
        const operarioId = operarioElement.value;
        if (operarioId) {
            // Convertir a número para comparación
            const idBuscado = parseInt(operarioId);
            resultado = resultado.filter(r => {
                // Buscar en operario de entrada o salida
                const operarioEntradaMatch = r.operario_entrada_id === idBuscado;
                const operarioSalidaMatch = r.operario_salida_id === idBuscado;
                return operarioEntradaMatch || operarioSalidaMatch;
            });
            console.log('🔍 [FILTRO] Después de filtrar por operario:', resultado.length);
        }
    }

    return resultado;
}

// ==========================================
// MOSTRAR INFO DEL OPERARIO SELECCIONADO
// ==========================================
function mostrarInfoOperarioSeleccionado() {
    const selectOperario = document.getElementById('filtro-operario');
    const operarioId = selectOperario.value;
    
    if (operarioId) {
        const nombreOperario = selectOperario.options[selectOperario.selectedIndex].text;
        mostrarNotificacionElegante(`Mostrando datos de: ${nombreOperario}`, 'info');
    }
}

// ==========================================
// MOSTRAR KPIs (TARJETAS DE INDICADORES)
// ==========================================
function mostrarKPIs(resumen) {
    // KPIs básicos del backend
    document.getElementById('kpi-total-registros').textContent = 
        resumen.total_registros || 0;
    
    document.getElementById('kpi-ingresos').textContent = 
        `S/ ${(resumen.total_recaudado || 0).toFixed(2)}`;
    
    document.getElementById('kpi-tiempo').textContent = 
        `${(resumen.total_horas_estacionamiento || 0).toFixed(1)}h`;
    
    document.getElementById('kpi-promedio').textContent = 
        `S/ ${(resumen.promedio_tarifa || 0).toFixed(2)}`;

    // Calcular KPIs adicionales con los datos filtrados
    let registrosParaKPI = [];
    if (Array.isArray(datosReporteGlobal.data)) {
        registrosParaKPI = datosReporteGlobal.data;
    } else if (datosReporteGlobal.data && datosReporteGlobal.data.registros) {
        registrosParaKPI = datosReporteGlobal.data.registros;
    } else if (datosReporteGlobal.data && datosReporteGlobal.data.data) {
        registrosParaKPI = datosReporteGlobal.data.data;
    }
    const datosFiltrados = aplicarFiltrosAdicionales(registrosParaKPI);
    calcularKPIsAvanzados(datosFiltrados, resumen);

    // Actualizar fechas del reporte
    const ahora = new Date();
    document.getElementById('fecha-reporte-actual').textContent = 
        ahora.toLocaleDateString('es-PE', { 
            day: '2-digit', 
            month: 'long', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    
    const fechaInicio = document.getElementById('periodo-inicio').value;
    const fechaFin = document.getElementById('periodo-fin').value;
    document.getElementById('periodo-reporte').textContent = 
        `${formatearFecha(fechaInicio)} - ${formatearFecha(fechaFin)}`;
}

// ==========================================
// CALCULAR KPIs AVANZADOS
// ==========================================
function calcularKPIsAvanzados(datos, resumen) {
    if (!datos || datos.length === 0) {
        document.getElementById('kpi-ocupacion').textContent = '0%';
        document.getElementById('kpi-ticket-promedio').textContent = 'S/ 0.00';
        document.getElementById('kpi-estadia-promedio').textContent = '0 min';
        document.getElementById('kpi-ingreso-diario').textContent = 'S/ 0.00';
        document.getElementById('kpi-promedio-mensual').textContent = '0';
        return;
    }

    // 1. TASA DE OCUPACIÓN
    // Supongamos que tenemos 50 espacios totales (puedes ajustar esto)
    const espaciosTotales = 50;
    const espaciosUtilizados = new Set(datos.map(d => d.espacio)).size;
    const tasaOcupacion = (espaciosUtilizados / espaciosTotales) * 100;
    document.getElementById('kpi-ocupacion').textContent = `${tasaOcupacion.toFixed(1)}%`;

    // 2. TICKET PROMEDIO (monto promedio por vehículo)
    const ticketPromedio = datos.reduce((sum, reg) => sum + (Number(reg.total) || 0), 0) / datos.length;
    document.getElementById('kpi-ticket-promedio').textContent = `S/ ${ticketPromedio.toFixed(2)}`;

    // 3. ESTADÍA PROMEDIO EN MINUTOS
    let totalMinutos = 0;
    datos.forEach(reg => {
        const horas = Number(reg.tiempo_total?.horas || 0);
        const minutos = Number(reg.tiempo_total?.minutos || 0);
        totalMinutos += (horas * 60) + minutos;
    });
    const estadiaPromedio = totalMinutos / datos.length;
    
    if (estadiaPromedio >= 60) {
        const horas = Math.floor(estadiaPromedio / 60);
        const mins = Math.round(estadiaPromedio % 60);
        document.getElementById('kpi-estadia-promedio').textContent = `${horas}h ${mins}m`;
    } else {
        document.getElementById('kpi-estadia-promedio').textContent = `${Math.round(estadiaPromedio)} min`;
    }

    // 4. INGRESO DIARIO PROMEDIO
    const fechasUnicas = new Set(datos.map(reg => {
        if (reg.horaEntrada) {
            return new Date(reg.horaEntrada).toLocaleDateString();
        }
        return null;
    }).filter(f => f !== null));
    
    const diasUnicos = fechasUnicas.size || 1;
    const ingresoDiarioPromedio = (resumen.total_recaudado || 0) / diasUnicos;
    document.getElementById('kpi-ingreso-diario').textContent = `S/ ${ingresoDiarioPromedio.toFixed(2)}`;

    // 5. PROMEDIO DIARIO DE VEHÍCULOS (Antes Promedio Mensual)
    // Calculamos cuántos vehículos por día basado en el período
    const fechaInicio = new Date(document.getElementById('periodo-inicio').value);
    const fechaFin = new Date(document.getElementById('periodo-fin').value);
    const diasPeriodo = Math.max(1, Math.ceil((fechaFin - fechaInicio) / (1000 * 60 * 60 * 24)) + 1);
    
    // Redondear hacia arriba para mostrar al menos 1 si hay vehículos (solicitud de usuario)
    const promedioDiarioVehiculos = Math.ceil(datos.length / diasPeriodo);
    
    const kpiPromedioElement = document.getElementById('kpi-promedio-mensual');
    if (kpiPromedioElement) {
        kpiPromedioElement.textContent = `${promedioDiarioVehiculos} / día`;
        
        // Intentar actualizar el título de la tarjeta si es accesible
        // Asumimos estructura: .card-body > h5.card-title (Label) ... .kpi-value (Value)
        // O similar. Buscaremos un elemento hermano anterior que parezca un título
        let parent = kpiPromedioElement.parentElement;
        while (parent && !parent.classList.contains('card-body') && !parent.classList.contains('kpi-card')) {
            parent = parent.parentElement;
        }
        
        if (parent) {
            // Buscar cualquier elemento que contenga "MENSUAL"
            const labels = parent.querySelectorAll('h5, .card-title, .kpi-label, span, div');
            labels.forEach(el => {
                if (el.textContent.includes('MENSUAL') || el.textContent.includes('Mensual')) {
                    el.textContent = el.textContent.replace('MENSUAL', 'DIARIO').replace('Mensual', 'Diario');
                }
                // También actualizar subtítulo si existe "por mes"
                if (el.textContent.includes('por mes')) {
                    el.textContent = el.textContent.replace('por mes', 'por día');
                }
            });
        }
    }
}

// ==========================================
// MOSTRAR GRÁFICOS
// ==========================================
function mostrarGraficos(datos) {
    // Destruir gráficos anteriores
    Object.values(chartInstances).forEach(chart => {
        if (chart) chart.destroy();
    });
    chartInstances = {};

    if (!datos || datos.length === 0) {
        console.warn('⚠️ No hay datos para generar gráficos');
        return;
    }

    // 1. Gráfico de Tipo de Vehículo (Pie/Doughnut)
    generarGraficoTipoVehiculo(datos);

    // 2. Gráfico de Ingresos por Día (Bar)
    generarGraficoIngresosPorDia(datos);

    // 3. Gráfico de Registros por Operario (Bar Horizontal)
    generarGraficoOperarios(datos);

    // 4. Gráfico de Ocupación por Hora (Line)
    generarGraficoOcupacionHora(datos);
}

// Gráfico 1: Distribución por Tipo de Vehículo
function generarGraficoTipoVehiculo(datos) {
    const conteo = {};
    datos.forEach(registro => {
        const tipo = registro.tipo_vehiculo || 'Sin especificar';
        conteo[tipo] = (conteo[tipo] || 0) + 1;
    });

    const ctx = document.getElementById('chart-tipo-vehiculo').getContext('2d');
    chartInstances.tipoVehiculo = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(conteo),
            datasets: [{
                data: Object.values(conteo),
                backgroundColor: [
                    '#667eea',
                    '#764ba2',
                    '#f093fb',
                    '#4facfe',
                    '#43e97b'
                ],
                borderWidth: 3,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: { size: 12 }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Gráfico 2: Ingresos por Día
function generarGraficoIngresosPorDia(datos) {
    const ingresosPorDia = {};
    
    datos.forEach(registro => {
        if (registro.horaEntrada) {
            const fecha = registro.horaEntrada.split('T')[0];
            const monto = parseFloat(registro.total) || 0;
            ingresosPorDia[fecha] = (ingresosPorDia[fecha] || 0) + monto;
        }
    });

    // Ordenar fechas
    const fechasOrdenadas = Object.keys(ingresosPorDia).sort();
    const ingresosOrdenados = fechasOrdenadas.map(fecha => ingresosPorDia[fecha]);

    const ctx = document.getElementById('chart-ingresos-dia').getContext('2d');
    chartInstances.ingresosDia = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: fechasOrdenadas.map(f => formatearFechaCorta(f)),
            datasets: [{
                label: 'Ingresos (S/)',
                data: ingresosOrdenados,
                backgroundColor: 'rgba(102, 126, 234, 0.8)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: value => `S/ ${value.toFixed(0)}`
                    }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: context => `Ingresos: S/ ${context.parsed.y.toFixed(2)}`
                    }
                }
            }
        }
    });
}

// Gráfico 3: Registros por Operario
function generarGraficoOperarios(datos) {
    const registrosPorOperario = {};
    
    datos.forEach(registro => {
        const operario = registro.operario_entrada || 'Sin asignar';
        registrosPorOperario[operario] = (registrosPorOperario[operario] || 0) + 1;
    });

    // Ordenar por cantidad (top 10)
    const operariosOrdenados = Object.entries(registrosPorOperario)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    const ctx = document.getElementById('chart-operarios').getContext('2d');
    chartInstances.operarios = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: operariosOrdenados.map(o => o[0]),
            datasets: [{
                label: 'Registros',
                data: operariosOrdenados.map(o => o[1]),
                backgroundColor: 'rgba(249, 112, 134, 0.8)',
                borderColor: 'rgba(249, 112, 134, 1)',
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { beginAtZero: true }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

// Gráfico 4: Ocupación por Hora del Día
function generarGraficoOcupacionHora(datos) {
    let ocupacionPorHora;
    
    // Verificar si datos ya viene procesado desde módulo estadístico
    if (datos && datos.ocupacionPorHora && Array.isArray(datos.ocupacionPorHora)) {
        ocupacionPorHora = datos.ocupacionPorHora;
    } else if (Array.isArray(datos)) {
        // Si es un array de registros, calcular ocupación
        ocupacionPorHora = Array(24).fill(0);
        datos.forEach(registro => {
            if (registro.horaEntrada) {
                const hora = new Date(registro.horaEntrada).getHours();
                ocupacionPorHora[hora]++;
            }
        });
    } else {
        console.warn('Datos inválidos para gráfico de ocupación por hora');
        return;
    }

    const ctx = document.getElementById('chart-ocupacion-hora')?.getContext('2d');
    if (!ctx) return;
    
    if (chartInstances.ocupacionHora) {
        chartInstances.ocupacionHora.destroy();
    }
    
    chartInstances.ocupacionHora = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Array.from({length: 24}, (_, i) => `${i}:00`),
            datasets: [{
                label: 'Registros',
                data: ocupacionPorHora,
                backgroundColor: 'rgba(79, 172, 254, 0.2)',
                borderColor: 'rgba(79, 172, 254, 1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { 
                    beginAtZero: true,
                    ticks: { stepSize: 1 }
                }
            },
            plugins: {
                legend: { display: false },
                title: { display: true, text: 'Ocupación por Hora del Día' }
            }
        }
    });
}

// ==========================================
// MOSTRAR TABLA DE DATOS
// ==========================================
function mostrarTabla(datos) {
    const tbody = document.getElementById('tabla-datos-body');
    
    if (!datos || datos.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="15" class="text-center text-muted py-4">
                    <i class="fas fa-inbox fa-3x mb-3 d-block"></i>
                    No se encontraron registros para el período seleccionado
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = datos.map((registro, index) => {
        const fecha = registro.horaEntrada ? new Date(registro.horaEntrada).toLocaleDateString('es-PE') : '-';
        const horaEntrada = registro.horaEntrada ? new Date(registro.horaEntrada).toLocaleTimeString('es-PE', {hour: '2-digit', minute: '2-digit'}) : '-';
        const horaSalida = registro.horaSalida ? new Date(registro.horaSalida).toLocaleTimeString('es-PE', {hour: '2-digit', minute: '2-digit'}) : '-';
        
        // Detectar si el vehículo cruzó de mes (entró en un mes y salió en otro)
        let cruzaMesIndicador = '';
        if (registro.cruzaMes === 1 || registro.cruzaMes === true) {
            const fechaSalida = new Date(registro.horaSalida).toLocaleDateString('es-PE');
            cruzaMesIndicador = `<span class="badge bg-warning text-dark ms-1" title="Este vehículo salió en otro mes (${fechaSalida})" style="font-size: 0.65rem; cursor: help;">
                <i class="fas fa-calendar-alt"></i> Salió: ${fechaSalida}
            </span>`;
        } else if (registro.horaEntrada && registro.horaSalida) {
            // Verificar manualmente si cruza mes
            const entradaDate = new Date(registro.horaEntrada);
            const salidaDate = new Date(registro.horaSalida);
            if (entradaDate.getMonth() !== salidaDate.getMonth() || entradaDate.getFullYear() !== salidaDate.getFullYear()) {
                const fechaSalida = salidaDate.toLocaleDateString('es-PE');
                cruzaMesIndicador = `<span class="badge bg-warning text-dark ms-1" title="Este vehículo salió en otro mes (${fechaSalida})" style="font-size: 0.65rem; cursor: help;">
                    <i class="fas fa-calendar-alt"></i> Salió: ${fechaSalida}
                </span>`;
            }
        }
        
        const estadoBadge = registro.estado === 'Pagado' 
            ? '<span class="badge-estado badge-pagado">Pagado</span>'
            : '<span class="badge-estado badge-estacionado">Estacionado</span>';
        
        // Obtener nombre del cliente con múltiples fallbacks (para registros eliminados y normales)
        let nombreCliente = '-';
        if (registro.cliente_completo && registro.cliente_completo !== 'Sin cliente') {
            nombreCliente = registro.cliente_completo;
        } else if (registro.clienteNombre) {
            nombreCliente = `${registro.clienteNombre} ${registro.clienteApellido || ''}`.trim();
        } else if (registro.nombre_completo) {
            nombreCliente = registro.nombre_completo;
        }
        
        // Obtener DNI del cliente
        const dniCliente = registro.clienteDni || registro.dni || '-';
        
        // Obtener tipo de vehículo
        const tipoVehiculo = registro.tipoVehiculo || registro.tipo_vehiculo || '-';
        
        // Obtener espacio
        const espacio = registro.codigoEspacio || registro.espacio || registro.espacioNumero || registro.numeroEspacio || '-';

        // Normalizar importes numéricos antes de aplicar toFixed
        const tarifaValue = Number(registro.tarifa ?? registro.tarifaPorHora ?? registro.tarifaHora ?? 0) || 0;
        const montoValue = Number(registro.montoTotal ?? registro.total ?? registro.monto ?? 0) || 0;

        return `
            <tr>
                <td><strong>${index + 1}</strong></td>
                <td>${fecha}</td>
                <td>${nombreCliente}</td>
                <td>${dniCliente}</td>
                <td><strong>${registro.placa || registro.placaFormateada || '-'}</strong></td>
                <td>${tipoVehiculo}</td>
                <td>${espacio}</td>
                <td>${horaEntrada}</td>
                <td>${horaSalida}${cruzaMesIndicador}</td>
                <td>${registro.tiempo_formateado || '-'}</td>
                <td>S/ ${tarifaValue.toFixed(2)}</td>
                <td><strong>S/ ${montoValue.toFixed(2)}</strong></td>
                <td>${estadoBadge}</td>
                <td><small>${registro.operarioEntrada || registro.operario_entrada || '-'}</small></td>
                <td><small>${registro.operarioSalida || registro.operario_salida || '-'}</small></td>
            </tr>
        `;
    }).join('');
}

// ==========================================
// MOSTRAR REPORTE DE MÁXIMOS Y MÍNIMOS (ESPECIALIZADO)
// ==========================================
function mostrarReporteMaximosMinimos(datos) {
    console.log('📊 Generando reporte especializado de Máximos y Mínimos...');
    console.log('🔍 Datos recibidos:', datos);
    
    const resumen = datos.resumen || {};
    const kpisCalculados = datos.kpisCalculados || [];
    
    // 1. Mostrar KPIs principales
    if (kpisCalculados.length > 0) {
        mostrarKPIsDinamicos(kpisCalculados);
    }
    
    // 2. Ocultar tabla de operarios (no aplica para este reporte)
    const tablaOperariosSection = document.getElementById('tabla-operarios-section');
    if (tablaOperariosSection) {
        tablaOperariosSection.style.display = 'none';
    }
    
    // 3. Crear tabla comparativa de máximos y mínimos
    const tbody = document.getElementById('tabla-datos-body');
    if (!tbody) {
        console.error('❌ No se encontró el tbody de la tabla');
        return;
    }
    
    // Construir HTML con tarjetas comparativas
    tbody.innerHTML = `
        <tr>
            <td colspan="15" class="p-0">
                <div class="container-fluid py-4">
                    <!-- Sección: Ingresos Individuales -->
                    <div class="row mb-4">
                        <div class="col-12">
                            <h5 class="text-center mb-4">
                                <i class="fas fa-money-bill-wave me-2"></i>
                                Ingresos por Registro Individual
                            </h5>
                        </div>
                        <div class="col-md-6">
                            <div class="card border-success shadow-sm h-100">
                                <div class="card-header bg-success text-white">
                                    <h6 class="mb-0">
                                        <i class="fas fa-arrow-up me-2"></i>
                                        Máximo Ingreso
                                    </h6>
                                </div>
                                <div class="card-body text-center">
                                    <h2 class="text-success mb-0">
                                        S/ ${(resumen.maxIngreso || 0).toFixed(2)}
                                    </h2>
                                    <p class="text-muted small mb-0 mt-2">
                                        Mayor monto cobrado en un solo registro
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="card border-danger shadow-sm h-100">
                                <div class="card-header bg-danger text-white">
                                    <h6 class="mb-0">
                                        <i class="fas fa-arrow-down me-2"></i>
                                        Mínimo Ingreso
                                    </h6>
                                </div>
                                <div class="card-body text-center">
                                    <h2 class="text-danger mb-0">
                                        S/ ${(resumen.minIngreso || 0).toFixed(2)}
                                    </h2>
                                    <p class="text-muted small mb-0 mt-2">
                                        Menor monto cobrado en un solo registro
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Sección: Días con Mayor y Menor Ingreso -->
                    <div class="row mb-4">
                        <div class="col-12">
                            <h5 class="text-center mb-4">
                                <i class="fas fa-calendar-alt me-2"></i>
                                Días con Mayor y Menor Ingreso Total
                            </h5>
                        </div>
                        <div class="col-md-6">
                            <div class="card border-primary shadow-sm h-100">
                                <div class="card-header bg-primary text-white">
                                    <h6 class="mb-0">
                                        <i class="fas fa-calendar-check me-2"></i>
                                        Día con Mayor Ingreso
                                    </h6>
                                </div>
                                <div class="card-body">
                                    <div class="text-center mb-3">
                                        <h3 class="text-primary mb-1">
                                            ${resumen.maxDia || 'N/A'}
                                        </h3>
                                        <h4 class="text-success">
                                            S/ ${(resumen.maxDiaIngreso || 0).toFixed(2)}
                                        </h4>
                                    </div>
                                    <p class="text-muted small text-center mb-0">
                                        Fecha con mayor recaudación del período
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="card border-warning shadow-sm h-100">
                                <div class="card-header bg-warning text-dark">
                                    <h6 class="mb-0">
                                        <i class="fas fa-calendar-times me-2"></i>
                                        Día con Menor Ingreso
                                    </h6>
                                </div>
                                <div class="card-body">
                                    <div class="text-center mb-3">
                                        <h3 class="text-warning mb-1">
                                            ${resumen.minDia || 'N/A'}
                                        </h3>
                                        <h4 class="text-muted">
                                            S/ ${(resumen.minDiaIngreso || 0).toFixed(2)}
                                        </h4>
                                    </div>
                                    <p class="text-muted small text-center mb-0">
                                        Fecha con menor recaudación del período
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Sección: Operario con Mayor Desempeño -->
                    <div class="row mb-4">
                        <div class="col-12">
                            <h5 class="text-center mb-4">
                                <i class="fas fa-user-tie me-2"></i>
                                Operario con Mayor Desempeño
                            </h5>
                        </div>
                        <div class="col-md-8 offset-md-2">
                            <div class="card border-info shadow-sm">
                                <div class="card-header bg-info text-white">
                                    <h6 class="mb-0 text-center">
                                        <i class="fas fa-trophy me-2"></i>
                                        Top Operario del Período
                                    </h6>
                                </div>
                                <div class="card-body text-center">
                                    <h3 class="text-info mb-2">
                                        ${resumen.operarioTop || 'N/A'}
                                    </h3>
                                    <div class="d-flex justify-content-center align-items-center gap-3">
                                        <div class="badge bg-primary p-3">
                                            <i class="fas fa-clipboard-list me-1"></i>
                                            ${resumen.operarioTopRegistros || 0} registros procesados
                                        </div>
                                    </div>
                                    <p class="text-muted small mb-0 mt-3">
                                        Operario con mayor cantidad de registros procesados
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Nota informativa -->
                    <div class="row">
                        <div class="col-12">
                            <div class="alert alert-info">
                                <i class="fas fa-info-circle me-2"></i>
                                <strong>Nota:</strong> Este reporte muestra los valores extremos (máximos y mínimos) 
                                del período seleccionado, útil para identificar tendencias y puntos de mejora.
                            </div>
                        </div>
                    </div>
                </div>
            </td>
        </tr>
    `;
    
    // 4. Generar gráficos si hay datos
    if (datos.graficos) {
        generarGraficos(datos, ['ingresos-tiempo', 'tipo-vehiculo']);
    }
    
    // 5. Scroll hacia resultados
    const kpiContainer = document.getElementById('kpi-container');
    if (kpiContainer) {
        kpiContainer.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });
    }
    
    console.log('✅ Reporte de Máximos y Mínimos renderizado correctamente');
}


// ==========================================
// HELPER: FORMATEAR TIEMPO DE ESTADÍA
// ==========================================
function formatearTiempoEstadia(registro) {
    if (!registro.horaEntrada) return '-';
    
    const entrada = new Date(registro.horaEntrada);
    const salida = registro.horaSalida ? new Date(registro.horaSalida) : new Date();
    
    const diffMs = salida - entrada;
    const diffMinutos = Math.floor(diffMs / 60000);
    
    if (diffMinutos < 0) return '-';
    
    const horas = Math.floor(diffMinutos / 60);
    const minutos = diffMinutos % 60;
    
    if (horas >= 24) {
        const dias = Math.floor(horas / 24);
        const horasRestantes = horas % 24;
        return `${dias}d ${horasRestantes}h ${minutos}m`;
    } else if (horas > 0) {
        return `${horas}h ${minutos}m`;
    } else {
        return `${minutos}m`;
    }
}

// ==========================================
// GENERAR PDF ESPECIALIZADO PARA INGRESOS GENERALES
// Solo tabla de datos (sin KPIs), formato expandido
// ==========================================
function generarPDFIngresosGenerales(doc, datos, logoBase64) {
    console.log('📄 Generando PDF especializado para INGRESOS GENERALES');
    
    // Extraer registros
    let registros = [];
    if (Array.isArray(datos.data)) {
        registros = datos.data;
    } else if (datos.data && Array.isArray(datos.data.registros)) {
        registros = datos.data.registros;
    }
    
    const resumen = datos.resumen || datos.data?.resumen || {};
    
    // ============================================
    // ENCABEZADO EMPRESARIAL
    // ============================================
    doc.setFillColor(17, 68, 136);
    doc.rect(0, 0, 297, 40, 'F');
    
    // Logo
    if (logoBase64) {
        try {
            doc.addImage(logoBase64, 'JPEG', 12, 8, 22, 22);
        } catch (e) {
            doc.setFillColor(255, 215, 0);
            doc.circle(20, 18, 10, 'F');
            doc.setTextColor(17, 68, 136);
            doc.setFontSize(16);
            doc.setFont(undefined, 'bold');
            doc.text('P', 20, 22, { align: 'center' });
        }
    }
    
    // Nombre empresa
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont(undefined, 'bold');
    doc.text('ESTACIONAMIENTO LOS PORTALES S.A.C.', 42, 16);
    
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text('RUC: 20601234567 | Av. Los Portales 123, Lima - Perú', 42, 24);
    doc.text('Teléfono: (01) 555-1234 | Email: contacto@losportales.com.pe', 42, 31);
    
    // Título del reporte (derecha)
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('REPORTE DE INGRESOS GENERALES', 297 - 15, 15, { align: 'right' });
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.text(`Fecha de Generación: ${new Date().toLocaleDateString('es-PE')}`, 297 - 15, 23, { align: 'right' });
    const fechaInicio = document.getElementById('periodo-inicio')?.value || '';
    const fechaFin = document.getElementById('periodo-fin')?.value || '';
    doc.text(`Período: ${formatearFecha(fechaInicio)} - ${formatearFecha(fechaFin)}`, 297 - 15, 30, { align: 'right' });
    
    // ============================================
    // TABLA PRINCIPAL (EXPANDIDA)
    // ============================================
    let tableData = [];
    
    if (registros.length === 0) {
        tableData = [[{ content: 'No hay registros para el período seleccionado', colSpan: 10, styles: { halign: 'center', fontStyle: 'italic' } }]];
    } else {
        tableData = registros.map((reg, idx) => [
            idx + 1,
            reg.horaEntrada ? new Date(reg.horaEntrada).toLocaleDateString('es-PE') : '-',
            reg.nombre_completo || reg.nombreCliente || '-',
            reg.placa || '-',
            reg.tipo_vehiculo || reg.tipoVehiculo || '-',
            reg.espacio || reg.codigoEspacio || '-',
            reg.horaEntrada ? new Date(reg.horaEntrada).toLocaleTimeString('es-PE', {hour: '2-digit', minute: '2-digit'}) : '-',
            reg.horaSalida ? new Date(reg.horaSalida).toLocaleTimeString('es-PE', {hour: '2-digit', minute: '2-digit'}) : 'En curso',
            reg.estado || '-',
            `S/ ${parseFloat(reg.montoTotal || reg.total || 0).toFixed(2)}`
        ]);
    }
    
    doc.autoTable({
        startY: 48,
        head: [['#', 'Fecha', 'Cliente', 'Placa', 'Tipo Vehículo', 'Espacio', 'Entrada', 'Salida', 'Estado', 'Monto Total']],
        body: tableData,
        styles: { 
            fontSize: 8, 
            cellPadding: 2.5,
            lineColor: [200, 200, 200],
            lineWidth: 0.1
        },
        headStyles: { 
            fillColor: [17, 68, 136], 
            textColor: 255, 
            fontStyle: 'bold',
            halign: 'center',
            fontSize: 9
        },
        alternateRowStyles: { fillColor: [245, 247, 250] },
        margin: { left: 10, right: 10 },
        columnStyles: {
            0: { halign: 'center', cellWidth: 12 },
            1: { cellWidth: 25 },
            2: { cellWidth: 45 },
            3: { halign: 'center', fontStyle: 'bold', cellWidth: 25 },
            4: { cellWidth: 28 },
            5: { halign: 'center', cellWidth: 20 },
            6: { halign: 'center', cellWidth: 22 },
            7: { halign: 'center', cellWidth: 22 },
            8: { halign: 'center', cellWidth: 25 },
            9: { halign: 'right', fontStyle: 'bold', cellWidth: 28 }
        }
    });
    
    // ============================================
    // RESUMEN TOTAL AL FINAL
    // ============================================
    const finalY = doc.lastAutoTable.finalY + 8;
    
    doc.setFillColor(17, 68, 136);
    doc.rect(10, finalY, 277, 15, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    
    const totalRegistros = registros.length;
    const totalRecaudado = registros.reduce((sum, r) => sum + parseFloat(r.montoTotal || r.total || 0), 0);
    
    doc.text(`TOTAL REGISTROS: ${totalRegistros}`, 20, finalY + 10);
    doc.setFontSize(14);
    doc.text(`TOTAL INGRESOS: S/ ${totalRecaudado.toFixed(2)}`, 287, finalY + 10, { align: 'right' });
    
    // Pie de página
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(7);
        doc.setTextColor(150, 150, 150);
        doc.text(`Página ${i} de ${pageCount} | Sistema de Estacionamiento Los Portales`, 148.5, 203, { align: 'center' });
    }
    
    // Guardar archivo
    const fechaCreacion = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
    doc.save(`Reporte_Ingresos_Generales_(${fechaCreacion}).pdf`);
    
    mostrarNotificacionElegante('PDF de Ingresos Generales exportado', 'success');
}

// ==========================================
// GENERAR PDF ESPECIALIZADO PARA POR FECHAS
// Con cabecera de resumen y tabla detallada
// ==========================================
function generarPDFPorFechas(doc, datos, logoBase64) {
    console.log('📄 Generando PDF especializado para REPORTE POR FECHAS');
    
    // Extraer registros
    let registros = [];
    if (Array.isArray(datos.data)) {
        registros = datos.data;
    } else if (datos.data && Array.isArray(datos.data.registros)) {
        registros = datos.data.registros;
    }
    
    const resumen = datos.resumen || datos.data?.resumen || {};
    const graficos = datos.graficos || datos.data?.graficos || {};
    const fechaInicio = document.getElementById('periodo-inicio')?.value || '';
    const fechaFin = document.getElementById('periodo-fin')?.value || '';
    
    // Obtener usuario desde sessionStorage
    let usuarioGenerador = 'Administrador';
    try {
        const userStr = sessionStorage.getItem('user');
        if (userStr) {
            const user = JSON.parse(userStr);
            usuarioGenerador = user.nombreCompleto || user.username || 'Administrador';
        }
    } catch(e) {}
    
    // ============================================
    // AGRUPAR REGISTROS POR FECHA
    // ============================================
    const registrosPorFecha = {};
    registros.forEach(reg => {
        const fechaEntrada = reg.horaEntrada ? new Date(reg.horaEntrada).toLocaleDateString('es-PE') : 'Sin fecha';
        if (!registrosPorFecha[fechaEntrada]) {
            registrosPorFecha[fechaEntrada] = {
                fecha: fechaEntrada,
                entradas: 0,
                salidas: 0,
                enCurso: 0,
                ingresos: 0,
                automoviles: 0,
                camionetas: 0
            };
        }
        registrosPorFecha[fechaEntrada].entradas++;
        
        // Contar por tipo de vehículo
        const tipo = (reg.tipo_vehiculo || reg.tipoVehiculo || '').toLowerCase();
        if (tipo.includes('auto')) {
            registrosPorFecha[fechaEntrada].automoviles++;
        } else if (tipo.includes('camioneta') || tipo.includes('suv')) {
            registrosPorFecha[fechaEntrada].camionetas++;
        }
        
        // Contar salidas e ingresos
        if (reg.horaSalida) {
            registrosPorFecha[fechaEntrada].salidas++;
            registrosPorFecha[fechaEntrada].ingresos += parseFloat(reg.montoTotal || reg.total || 0);
        } else {
            registrosPorFecha[fechaEntrada].enCurso++;
        }
    });
    
    // Convertir a array y ordenar por fecha (más reciente primero)
    const fechasOrdenadas = Object.values(registrosPorFecha).sort((a, b) => {
        const dateA = new Date(a.fecha.split('/').reverse().join('-'));
        const dateB = new Date(b.fecha.split('/').reverse().join('-'));
        return dateB - dateA;
    });
    
    // Calcular totales
    const totalEntradas = resumen.totalEntradas || fechasOrdenadas.reduce((sum, f) => sum + f.entradas, 0);
    const totalSalidas = resumen.totalSalidas || fechasOrdenadas.reduce((sum, f) => sum + f.salidas, 0);
    const totalEnCurso = resumen.diferencia || fechasOrdenadas.reduce((sum, f) => sum + f.enCurso, 0);
    const totalIngresos = fechasOrdenadas.reduce((sum, f) => sum + f.ingresos, 0);
    const totalDias = fechasOrdenadas.length;
    
    // ============================================
    // ENCABEZADO EMPRESARIAL
    // ============================================
    doc.setFillColor(17, 68, 136);
    doc.rect(0, 0, 297, 38, 'F');
    
    // Logo (cuadrado)
    if (logoBase64) {
        try {
            doc.addImage(logoBase64, 'JPEG', 10, 7, 24, 24);
        } catch (e) {
            doc.setFillColor(255, 215, 0);
            doc.circle(22, 19, 11, 'F');
            doc.setTextColor(17, 68, 136);
            doc.setFontSize(16);
            doc.setFont(undefined, 'bold');
            doc.text('P', 22, 23, { align: 'center' });
        }
    }
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont(undefined, 'bold');
    doc.text('ESTACIONAMIENTO LOS PORTALES S.A.C.', 42, 15);
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.text('RUC: 20601234567', 42, 23);
    doc.text('Av. Los Portales 123, Lima - Perú | Tel: (01) 555-1234', 42, 29);
    
    // Título del reporte (derecha)
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('REPORTE DE CONTROL POR FECHAS', 297 - 12, 14, { align: 'right' });
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.text(`Período: ${formatearFecha(fechaInicio)} - ${formatearFecha(fechaFin)}`, 297 - 12, 22, { align: 'right' });
    doc.text(`Generado: ${new Date().toLocaleString('es-PE')}`, 297 - 12, 29, { align: 'right' });
    
    // ============================================
    // RESUMEN EJECUTIVO
    // ============================================
    let yPos = 45;
    
    // Título de sección
    doc.setFillColor(40, 167, 69);
    doc.rect(10, yPos, 277, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text('RESUMEN EJECUTIVO DEL PERÍODO', 148.5, yPos + 7, { align: 'center' });
    
    yPos += 14;
    
    // Contenedor de resumen
    doc.setFillColor(248, 249, 250);
    doc.rect(10, yPos, 277, 35, 'F');
    doc.setDrawColor(40, 167, 69);
    doc.setLineWidth(0.5);
    doc.rect(10, yPos, 277, 35);
    
    // Grid de KPIs (5 columnas)
    const kpiWidth = 55;
    const kpiY = yPos + 8;
    
    // KPI 1: Total Días
    doc.setFillColor(17, 68, 136);
    doc.roundedRect(15, kpiY, 50, 22, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont(undefined, 'bold');
    doc.text('DÍAS ANALIZADOS', 40, kpiY + 7, { align: 'center' });
    doc.setFontSize(14);
    doc.text(`${totalDias}`, 40, kpiY + 17, { align: 'center' });
    
    // KPI 2: Total Entradas
    doc.setFillColor(0, 123, 255);
    doc.roundedRect(70, kpiY, 50, 22, 2, 2, 'F');
    doc.setFontSize(9);
    doc.text('ENTRADAS', 95, kpiY + 7, { align: 'center' });
    doc.setFontSize(14);
    doc.text(`${totalEntradas}`, 95, kpiY + 17, { align: 'center' });
    
    // KPI 3: Total Salidas
    doc.setFillColor(40, 167, 69);
    doc.roundedRect(125, kpiY, 50, 22, 2, 2, 'F');
    doc.setFontSize(9);
    doc.text('SALIDAS', 150, kpiY + 7, { align: 'center' });
    doc.setFontSize(14);
    doc.text(`${totalSalidas}`, 150, kpiY + 17, { align: 'center' });
    
    // KPI 4: En Curso
    doc.setFillColor(255, 193, 7);
    doc.roundedRect(180, kpiY, 50, 22, 2, 2, 'F');
    doc.setTextColor(33, 37, 41);
    doc.setFontSize(9);
    doc.text('EN CURSO', 205, kpiY + 7, { align: 'center' });
    doc.setFontSize(14);
    doc.text(`${totalEnCurso}`, 205, kpiY + 17, { align: 'center' });
    
    // KPI 5: Total Ingresos
    doc.setFillColor(220, 53, 69);
    doc.roundedRect(235, kpiY, 47, 22, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text('INGRESOS', 258.5, kpiY + 7, { align: 'center' });
    doc.setFontSize(12);
    doc.text(`S/ ${totalIngresos.toFixed(0)}`, 258.5, kpiY + 17, { align: 'center' });
    
    // ============================================
    // TABLA DE CONTROL POR FECHAS
    // ============================================
    yPos += 42;
    
    doc.setTextColor(17, 68, 136);
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text('DETALLE DE ACTIVIDAD POR FECHA', 15, yPos);
    
    yPos += 4;
    
    // Preparar datos de la tabla
    const tablaDatos = fechasOrdenadas.map(f => [
        f.fecha,
        f.entradas,
        f.salidas,
        f.enCurso,
        f.automoviles,
        f.camionetas,
        `S/ ${f.ingresos.toFixed(2)}`
    ]);
    
    // Agregar fila de totales
    const totalAutos = fechasOrdenadas.reduce((sum, f) => sum + f.automoviles, 0);
    const totalCamionetas = fechasOrdenadas.reduce((sum, f) => sum + f.camionetas, 0);
    
    tablaDatos.push([
        'TOTALES',
        totalEntradas,
        totalSalidas,
        totalEnCurso,
        totalAutos,
        totalCamionetas,
        `S/ ${totalIngresos.toFixed(2)}`
    ]);
    
    doc.autoTable({
        startY: yPos,
        head: [['Fecha', 'Entradas', 'Salidas', 'En Curso', 'Automóviles', 'Camionetas', 'Ingresos']],
        body: tablaDatos,
        styles: { 
            fontSize: 9, 
            cellPadding: 3,
            lineColor: [200, 200, 200],
            lineWidth: 0.1
        },
        headStyles: { 
            fillColor: [17, 68, 136], 
            textColor: 255, 
            fontStyle: 'bold',
            halign: 'center',
            fontSize: 9
        },
        alternateRowStyles: { fillColor: [245, 247, 250] },
        margin: { left: 15, right: 15 },
        columnStyles: {
            0: { halign: 'center', cellWidth: 35, fontStyle: 'bold' },
            1: { halign: 'center', cellWidth: 30 },
            2: { halign: 'center', cellWidth: 30 },
            3: { halign: 'center', cellWidth: 30 },
            4: { halign: 'center', cellWidth: 35 },
            5: { halign: 'center', cellWidth: 35 },
            6: { halign: 'right', cellWidth: 40, fontStyle: 'bold' }
        },
        didParseCell: function(data) {
            // Resaltar la fila de totales
            if (data.row.index === tablaDatos.length - 1) {
                data.cell.styles.fillColor = [17, 68, 136];
                data.cell.styles.textColor = [255, 255, 255];
                data.cell.styles.fontStyle = 'bold';
            }
        }
    });
    
    // ============================================
    // ANÁLISIS ADICIONAL
    // ============================================
    const finalY = doc.lastAutoTable.finalY + 10;
    
    // Calcular promedios
    const promEntradas = totalDias > 0 ? (totalEntradas / totalDias).toFixed(1) : 0;
    const promSalidas = totalDias > 0 ? (totalSalidas / totalDias).toFixed(1) : 0;
    const promIngresos = totalDias > 0 ? (totalIngresos / totalDias).toFixed(2) : 0;
    
    // Encontrar día con más actividad
    const diaMaxEntradas = fechasOrdenadas.reduce((max, f) => f.entradas > max.entradas ? f : max, { entradas: 0, fecha: '-' });
    const diaMaxIngresos = fechasOrdenadas.reduce((max, f) => f.ingresos > max.ingresos ? f : max, { ingresos: 0, fecha: '-' });
    
    doc.setFillColor(248, 249, 250);
    doc.rect(15, finalY, 267, 28, 'F');
    doc.setDrawColor(17, 68, 136);
    doc.rect(15, finalY, 267, 28);
    
    doc.setTextColor(17, 68, 136);
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('ANÁLISIS DEL PERÍODO', 148.5, finalY + 6, { align: 'center' });
    
    doc.setFontSize(8);
    doc.setTextColor(60, 60, 60);
    doc.setFont(undefined, 'normal');
    
    // Fila 1
    doc.text(`Promedio diario de entradas: ${promEntradas} vehículos`, 25, finalY + 14);
    doc.text(`Promedio diario de ingresos: S/ ${promIngresos}`, 120, finalY + 14);
    doc.text(`Usuario: ${usuarioGenerador}`, 220, finalY + 14);
    
    // Fila 2
    doc.text(`Día con más entradas: ${diaMaxEntradas.fecha} (${diaMaxEntradas.entradas} veh.)`, 25, finalY + 22);
    doc.text(`Día con más ingresos: ${diaMaxIngresos.fecha} (S/ ${diaMaxIngresos.ingresos.toFixed(2)})`, 145, finalY + 22);
    
    // ============================================
    // PIE DE PÁGINA
    // ============================================
    const pieY = finalY + 35;
    
    doc.setFillColor(17, 68, 136);
    doc.rect(10, pieY, 277, 10, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.text('Generado automáticamente por el Sistema de Gestión de Estacionamiento Los Portales', 15, pieY + 6);
    doc.text('Página 1 de 1', 277, pieY + 6, { align: 'right' });
    
    // Guardar archivo
    const fechaCreacion = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
    doc.save(`Reporte_Control_Por_Fechas_(${fechaCreacion}).pdf`);
    
    mostrarNotificacionElegante('✅ PDF de Control Por Fechas exportado exitosamente', 'success');
}

// ==========================================
// GENERAR PDF ESPECIALIZADO PARA INDICADORES ESTADÍSTICOS
// ==========================================
function generarPDFIndicadoresEstadisticos(doc, datos, logoBase64) {
    console.log('📄 Generando PDF de Indicadores Estadísticos...');

    const resumen = datos.resumen || datos.data?.resumen || {};
    const registros = Array.isArray(datos.registros)
        ? datos.registros
        : Array.isArray(datos.data?.registros)
            ? datos.data.registros
            : Array.isArray(datos.data)
                ? datos.data
                : [];

    const fechaInicio = document.getElementById('periodo-inicio')?.value || '';
    const fechaFin = document.getElementById('periodo-fin')?.value || '';
    const fechaActual = new Date();

    const formatSoles = (valor) => `S/ ${(Number(valor) || 0).toFixed(2)}`;
    const formatEntero = (valor) => Number(valor || 0).toLocaleString('es-PE');
    const formatMinutos = (valor) => `${Math.round(Number(valor) || 0)} min`;

    const totalIngresos = Number(resumen.totalIngresos ?? resumen.total_recaudado ?? 0);
    const promedioMensual = Number(resumen.promedioMensual ?? resumen.promedioMensualVehiculos ?? 0);
    const promedioIngresoDiario = Number(resumen.promedioIngresoDiario ?? 0);
    const promedioEstadia = Number(resumen.promedioEstadiaMinutos ?? resumen.promedioEstadia ?? 0);
    const tasaOcupacion = Number(resumen.tasaOcupacion ?? resumen.tasa_ocupacion ?? 0);
    const totalRegistros = Number(resumen.cantidadRegistros ?? registros.length ?? 0);

    const paleta = [
        { fondo: [232, 244, 253], borde: [33, 150, 243] },
        { fondo: [232, 248, 245], borde: [15, 118, 110] },
        { fondo: [252, 244, 235], borde: [230, 126, 34] },
        { fondo: [243, 232, 252], borde: [142, 68, 173] },
        { fondo: [240, 248, 255], borde: [32, 99, 155] }
    ];

    // Recalcular promedio diario de vehículos para el PDF
    const fInicio = new Date(fechaInicio);
    const fFin = new Date(fechaFin);
    const diasPeriodo = Math.max(1, Math.ceil((fFin - fInicio) / (1000 * 60 * 60 * 24)) + 1);
    // Redondear hacia arriba para mostrar al menos 1 si hay vehículos (solicitud de usuario)
    const promedioDiarioVehiculos = Math.ceil(totalRegistros / diasPeriodo);

    const cards = [
        {
            titulo: 'Promedio diario de vehículos',
            valor: `${promedioDiarioVehiculos} / día`,
            detalle: 'Vehículos finalizados por día',
            colores: paleta[0]
        },
        {
            titulo: 'Promedio de ingresos diarios',
            valor: formatSoles(promedioIngresoDiario),
            detalle: 'Ingresos calculados por día',
            colores: paleta[1]
        },
        {
            titulo: 'Promedio de estadía',
            valor: formatMinutos(promedioEstadia),
            detalle: 'Minutos promedio por vehículo',
            colores: paleta[2]
        },
        {
            titulo: 'Tasa de ocupación',
            valor: `${(Number.isFinite(tasaOcupacion) ? tasaOcupacion : 0).toFixed(1)} %`,
            detalle: 'Uso promedio de espacios',
            colores: paleta[3]
        },
        {
            titulo: 'Cálculo de monto vehicular',
            valor: formatSoles(totalIngresos),
            detalle: 'Total recaudado en el período',
            colores: paleta[4]
        }
    ];

    // ============================================
    // ENCABEZADO EMPRESARIAL
    // ============================================
    doc.setFillColor(17, 68, 136);
    doc.rect(0, 0, 297, 45, 'F');

    if (logoBase64) {
        try {
            doc.addImage(logoBase64, 'JPEG', 12, 10, 25, 25);
        } catch (error) {
            console.warn('⚠️ Error al insertar logo en PDF estadístico:', error.message);
        }
    } else {
        doc.setFillColor(255, 215, 0);
        doc.circle(20, 22, 12, 'F');
        doc.setTextColor(17, 68, 136);
        doc.setFontSize(20);
        doc.setFont(undefined, 'bold');
        doc.text('P', 20, 26, { align: 'center' });
    }

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont(undefined, 'bold');
    doc.text('ESTACIONAMIENTO LOS PORTALES S.A.C.', 45, 18);

    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.text('RUC: 20601234567', 45, 25);
    doc.text('Av. Los Portales 123, Lima - Perú', 45, 30);
    doc.text('Teléfono: (01) 555-1234 | Email: contacto@losportales.com.pe', 45, 35);

    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('REPORTE DE INDICADORES ESTADÍSTICOS', 297 - 15, 18, { align: 'right' });
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.text(`Fecha: ${fechaActual.toLocaleDateString('es-PE')}`, 297 - 15, 24, { align: 'right' });
    if (fechaInicio && fechaFin) {
        doc.text(`Período: ${formatearFecha(fechaInicio)} - ${formatearFecha(fechaFin)}`, 297 - 15, 29, { align: 'right' });
    }

    // ============================================
    // TARJETAS RESUMEN (MINI TABLAS)
    // ============================================
    let yPos = 52;
    const cardsPerRow = 3;
    const cardWidth = 90;
    const cardHeight = 32;
    const cardGap = 6;

    cards.forEach((card, index) => {
        const row = Math.floor(index / cardsPerRow);
        const col = index % cardsPerRow;
        const x = 15 + col * (cardWidth + cardGap);
        const y = yPos + row * (cardHeight + cardGap);
        dibujarMiniTabla(doc, {
            x,
            y,
            width: cardWidth,
            height: cardHeight,
            titulo: card.titulo,
            valor: card.valor,
            detalle: card.detalle,
            colores: card.colores
        });
    });

    const filasCards = Math.ceil(cards.length / cardsPerRow);
    yPos += filasCards * (cardHeight + cardGap) + 10;

    // ============================================
    // TABLA: TICKET PROMEDIO POR TIPO
    // ============================================
    const ticketsPorTipo = obtenerTicketPromedioPorTipo(datos, registros);
    const ticketRows = ticketsPorTipo.slice(0, 6);
    const omitidos = Math.max(ticketsPorTipo.length - ticketRows.length, 0);

    doc.setFillColor(240, 248, 255);
    doc.rect(10, yPos, 277, 12, 'F');
    doc.setTextColor(17, 68, 136);
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text('Ticket promedio por tipo de vehículo', 148.5, yPos + 8, { align: 'center' });
    yPos += 16;

    if (ticketRows.length > 0) {
        doc.autoTable({
            startY: yPos,
            head: [['#', 'Tipo de vehículo', 'Tickets procesados', 'Ingreso total', 'Ticket promedio']],
            body: ticketRows.map((item, idx) => [
                idx + 1,
                item.tipo,
                `${formatEntero(item.count)} veh`,
                formatSoles(item.total),
                formatSoles(item.promedio)
            ]),
            styles: {
                fontSize: 8,
                cellPadding: 2.5,
                lineColor: [220, 230, 240],
                lineWidth: 0.1
            },
            headStyles: {
                fillColor: [199, 228, 255],
                textColor: [17, 68, 136],
                fontStyle: 'bold'
            },
            alternateRowStyles: { fillColor: [245, 249, 255] },
            margin: { left: 20, right: 20 },
            columnStyles: {
                0: { halign: 'center', cellWidth: 10 },
                1: { cellWidth: 70 },
                2: { halign: 'center', cellWidth: 40 },
                3: { halign: 'right', cellWidth: 50 },
                4: { halign: 'right', cellWidth: 50 }
            }
        });
        yPos = doc.lastAutoTable.finalY + 5;

        if (omitidos > 0) {
            doc.setFontSize(8);
            doc.setTextColor(100, 100, 100);
            doc.text(`+ ${omitidos} tipos adicionales no mostrados para mantener el diseño compacto`, 148.5, yPos + 3, { align: 'center' });
            yPos += 8;
        }
    } else {
        doc.setFontSize(9);
        doc.setTextColor(90, 90, 90);
        doc.text('No se encontraron registros finalizados para calcular el ticket promedio por tipo en el período seleccionado.', 148.5, yPos, { align: 'center' });
        yPos += 12;
    }

    // ============================================
    // RESUMEN FINAL
    // ============================================
    
    // Contar vehículos que cruzan meses
    const vehiculosCruzanMes = registros.filter(r => {
        if (r.cruzaMes === 1 || r.cruzaMes === true) return true;
        if (r.horaEntrada && r.horaSalida) {
            const entrada = new Date(r.horaEntrada);
            const salida = new Date(r.horaSalida);
            return entrada.getMonth() !== salida.getMonth() || entrada.getFullYear() !== salida.getFullYear();
        }
        return false;
    }).length;
    
    // Altura del recuadro depende si hay vehículos que cruzan mes
    const alturaResumen = 18;
    
    doc.setFillColor(248, 249, 250);
    doc.setDrawColor(200, 200, 200);
    doc.roundedRect(15, yPos, 267, alturaResumen, 3, 3, 'FD');
    doc.setFontSize(9);
    doc.setTextColor(60, 60, 60);
    doc.setFont(undefined, 'bold');
    doc.text('Resumen de cálculo', 25, yPos + 7);
    doc.setFont(undefined, 'normal');
    doc.text(`Registros analizados: ${formatEntero(totalRegistros)}`, 25, yPos + 13);
    doc.text(`Ticket promedio general: ${formatSoles(resumen.ticketPromedio ?? (totalRegistros ? totalIngresos / totalRegistros : 0))}`, 110, yPos + 13);
    doc.text(`Fecha de generación: ${fechaActual.toLocaleString('es-PE')}`, 215, yPos + 13);
    
    // Mostrar nota de vehículos que cruzan meses (Desactivado)
    /*
    if (vehiculosCruzanMes > 0) {
        doc.setFontSize(8);
        doc.setTextColor(180, 100, 0);
        doc.text(`⚠ ${vehiculosCruzanMes} vehículo(s) entraron en este período pero salieron en otro mes.`, 25, yPos + 21);
    }
    */

    yPos += alturaResumen + 10;

    // ============================================
    // PIE DE PÁGINA
    // ============================================
    doc.setFillColor(17, 68, 136);
    doc.rect(10, yPos, 277, 12, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont(undefined, 'bold');
    doc.text('Reporte estadístico generado automáticamente', 18, yPos + 8);
    doc.text(`Total ingresos del período: ${formatSoles(totalIngresos)}`, 287, yPos + 8, { align: 'right' });

    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(7);
        doc.setTextColor(150, 150, 150);
        doc.text(`Página ${i} de ${pageCount} | Sistema de Reportes Los Portales`, 148.5, 203, { align: 'center' });
    }

    const fechaArchivo = fechaActual.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
    doc.save(`Reporte_Indicadores_Estadisticos_(${fechaArchivo}).pdf`);
    mostrarNotificacionElegante('✅ PDF de Indicadores Estadísticos generado', 'success');
}

function dibujarMiniTabla(doc, opciones) {
    const { x, y, width, height, titulo, valor, detalle, colores } = opciones;
    doc.setFillColor(...colores.fondo);
    doc.setDrawColor(...colores.borde);
    doc.roundedRect(x, y, width, height, 3, 3, 'FD');

    doc.setFontSize(8);
    doc.setTextColor(...colores.borde);
    doc.setFont(undefined, 'bold');
    doc.text(titulo.toUpperCase(), x + width / 2, y + 7, { align: 'center' });

    doc.setFontSize(14);
    doc.setTextColor(33, 37, 41);
    doc.setFont(undefined, 'bold');
    doc.text(valor, x + width / 2, y + 18, { align: 'center' });

    if (detalle) {
        doc.setFontSize(7);
        doc.setTextColor(90, 90, 90);
        doc.setFont(undefined, 'normal');
        doc.text(detalle, x + width / 2, y + 26, { align: 'center' });
    }
}

function normalizarTicketPorTipo(fuente) {
    if (!fuente) return [];
    let elementos = [];
    if (Array.isArray(fuente)) {
        elementos = fuente;
    } else if (typeof fuente === 'object') {
        elementos = Object.keys(fuente).map((key) => ({ tipo: key, ...fuente[key] }));
    }

    return elementos.map((item, index) => {
        const total = Number(item.totalIngresos ?? item.total ?? item.ingresos ?? item.valor ?? 0) || 0;
        const cantidad = Number(item.cantidadRegistros ?? item.cantidad ?? item.registros ?? item.tickets ?? 0) || 0;
        let promedio = Number(item.ingresoPromedio ?? item.promedio ?? item.promedioTicket ?? 0);
        if ((!promedio || Number.isNaN(promedio)) && cantidad > 0) {
            promedio = total / cantidad;
        }
        return {
            tipo: item.tipoVehiculo || item.tipo || item.nombre || item.label || `Tipo ${index + 1}`,
            total,
            count: cantidad,
            promedio: promedio || 0
        };
    }).filter((item) => item.count > 0 || item.total > 0);
}

function obtenerTicketPromedioPorTipo(datos, registros) {
    const posiblesFuentes = [
        datos?.resumen?.ticketPorTipo,
        datos?.resumen?.porTipo,
        datos?.ticketPromedio?.porTipo,
        datos?.data?.resumen?.ticketPorTipo,
        datos?.data?.resumen?.porTipo,
        datos?.data?.resumenIngresos?.porTipo,
        datos?.resumenIngresos?.porTipo
    ];

    for (const fuente of posiblesFuentes) {
        const normalizados = normalizarTicketPorTipo(fuente);
        if (normalizados.length) {
            return normalizados.sort((a, b) => b.total - a.total);
        }
    }

    if (Array.isArray(registros) && registros.length) {
        const agregados = {};
        registros.forEach((reg) => {
            const tipo = (reg.tipoVehiculo || reg.tipo_vehiculo || reg.nombreTipo || reg.tipo || 'Sin tipo').trim() || 'Sin tipo';
            const monto = Number(reg.montoTotal ?? reg.total ?? 0);
            if (!Number.isFinite(monto)) return;
            if (!agregados[tipo]) {
                agregados[tipo] = { total: 0, count: 0 };
            }
            agregados[tipo].total += monto;
            agregados[tipo].count += 1;
        });

        return Object.entries(agregados)
            .map(([tipo, info]) => ({ tipo, total: info.total, count: info.count, promedio: info.count ? info.total / info.count : 0 }))
            .filter((item) => item.count > 0)
            .sort((a, b) => b.total - a.total);
    }

    return [];
}

// ==========================================
// GENERAR PDF ESPECIALIZADO PARA MÁXIMOS Y MÍNIMOS
// ==========================================
function generarPDFMaximosMinimos(doc, datos, logoBase64) {
    console.log('📄 Generando PDF de Máximos y Mínimos...');
    
    const resumen = datos.data?.resumen || datos.resumen || {};
    
    console.log('🔍 DEBUG PDF - Resumen completo:', resumen);
    console.log('🔍 DEBUG PDF - maxDia:', resumen.maxDia);
    console.log('🔍 DEBUG PDF - minDia:', resumen.minDia);
    console.log('🔍 DEBUG PDF - maxIngreso:', resumen.maxIngreso);
    console.log('🔍 DEBUG PDF - minIngreso:', resumen.minIngreso);
    console.log('🔍 DEBUG PDF - operarioTop:', resumen.operarioTop);
    console.log('🔍 DEBUG PDF - operarioTopRegistros:', resumen.operarioTopRegistros);
    
    // ============================================
    // ENCABEZADO
    // ============================================
    doc.setFillColor(17, 68, 136);
    doc.rect(0, 0, 297, 45, 'F');
    
    // Logo
    if (logoBase64) {
        try {
            doc.addImage(logoBase64, 'JPEG', 12, 10, 25, 25);
        } catch (error) {
            console.warn('⚠️ Error al insertar logo:', error.message);
            doc.setFillColor(255, 215, 0);
            doc.circle(20, 22, 12, 'F');
            doc.setTextColor(17, 68, 136);
            doc.setFontSize(20);
            doc.setFont(undefined, 'bold');
            doc.text('P', 20, 26, { align: 'center' });
        }
    } else {
        doc.setFillColor(255, 215, 0);
        doc.circle(20, 22, 12, 'F');
        doc.setTextColor(17, 68, 136);
        doc.setFontSize(20);
        doc.setFont(undefined, 'bold');
        doc.text('P', 20, 26, { align: 'center' });
    }
    
    // Información de la empresa
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont(undefined, 'bold');
    doc.text('ESTACIONAMIENTO LOS PORTALES S.A.C.', 45, 18);
    
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.text('RUC: 20601234567', 45, 25);
    doc.text('Av. Los Portales 123, Lima - Perú', 45, 30);
    doc.text('Teléfono: (01) 555-1234 | Email: contacto@losportales.com.pe', 45, 35);
    
    // Información del reporte (derecha)
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('REPORTE DE MÁXIMOS Y MÍNIMOS', 297 - 15, 18, { align: 'right' });
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.text(`Fecha: ${new Date().toLocaleDateString('es-PE')}`, 297 - 15, 24, { align: 'right' });
    const fechaInicio = document.getElementById('periodo-inicio')?.value || '';
    const fechaFin = document.getElementById('periodo-fin')?.value || '';
    if (fechaInicio && fechaFin) {
        doc.text(`Período: ${formatearFecha(fechaInicio)} - ${formatearFecha(fechaFin)}`, 297 - 15, 29, { align: 'right' });
    }
    
    // ============================================
    // SECCIÓN 1: INGRESOS INDIVIDUALES
    // ============================================
    let yPos = 55;
    
    doc.setFillColor(240, 240, 240);
    doc.rect(10, yPos, 277, 10, 'F');
    doc.setTextColor(17, 68, 136);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('INGRESOS POR REGISTRO INDIVIDUAL', 148.5, yPos + 7, { align: 'center' });
    
    yPos += 15;
    
    // Tabla de ingresos individuales
    doc.autoTable({
        startY: yPos,
        head: [['Métrica', 'Valor']],
        body: [
            ['Máximo Ingreso (registro individual)', `S/ ${(resumen.maxIngreso || 0).toFixed(2)}`],
            ['Mínimo Ingreso (registro individual)', `S/ ${(resumen.minIngreso || 0).toFixed(2)}`]
        ],
        styles: { 
            fontSize: 10, 
            cellPadding: 4
        },
        headStyles: { 
            fillColor: [17, 68, 136], 
            textColor: 255, 
            fontStyle: 'bold',
            halign: 'center'
        },
        columnStyles: {
            0: { cellWidth: 160, halign: 'left' },
            1: { cellWidth: 107, halign: 'right', fontStyle: 'bold', fontSize: 11 }
        },
        margin: { left: 15, right: 15 }
    });
    
    yPos = doc.lastAutoTable.finalY + 15;
    
    // ============================================
    // SECCIÓN 2: DÍAS CON MAYOR Y MENOR INGRESO
    // ============================================
    doc.setFillColor(240, 240, 240);
    doc.rect(10, yPos, 277, 10, 'F');
    doc.setTextColor(17, 68, 136);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('DÍAS CON MAYOR Y MENOR INGRESO TOTAL', 148.5, yPos + 7, { align: 'center' });
    
    yPos += 15;
    
    // Tabla de días
    doc.autoTable({
        startY: yPos,
        head: [['Métrica', 'Fecha', 'Monto Total']],
        body: [
            ['Día con Mayor Ingreso', resumen.maxDia || 'N/A', `S/ ${(resumen.maxDiaIngreso || 0).toFixed(2)}`],
            ['Día con Menor Ingreso', resumen.minDia || 'N/A', `S/ ${(resumen.minDiaIngreso || 0).toFixed(2)}`]
        ],
        styles: { 
            fontSize: 10, 
            cellPadding: 4
        },
        headStyles: { 
            fillColor: [17, 68, 136], 
            textColor: 255, 
            fontStyle: 'bold',
            halign: 'center'
        },
        columnStyles: {
            0: { cellWidth: 120, halign: 'left' },
            1: { cellWidth: 80, halign: 'center', fontSize: 10 },
            2: { cellWidth: 67, halign: 'right', fontStyle: 'bold', fontSize: 11 }
        },
        margin: { left: 15, right: 15 }
    });
    
    yPos = doc.lastAutoTable.finalY + 15;
    
    // ============================================
    // SECCIÓN 3: OPERARIO CON MAYOR DESEMPEÑO
    // ============================================
    doc.setFillColor(240, 240, 240);
    doc.rect(10, yPos, 277, 10, 'F');
    doc.setTextColor(17, 68, 136);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('OPERARIO CON MAYOR DESEMPEÑO', 148.5, yPos + 7, { align: 'center' });
    
    yPos += 15;
    
    // Tabla de operario
    doc.autoTable({
        startY: yPos,
        head: [['Operario', 'Registros Procesados']],
        body: [
            [resumen.operarioTop || 'N/A', `${resumen.operarioTopRegistros || 0} registros`]
        ],
        styles: { 
            fontSize: 10, 
            cellPadding: 4
        },
        headStyles: { 
            fillColor: [17, 68, 136], 
            textColor: 255, 
            fontStyle: 'bold',
            halign: 'center'
        },
        columnStyles: {
            0: { cellWidth: 160, halign: 'left', fontSize: 11 },
            1: { cellWidth: 107, halign: 'right', fontStyle: 'bold', fontSize: 11 }
        },
        margin: { left: 15, right: 15 }
    });
    
    yPos = doc.lastAutoTable.finalY + 20;
    
    // ============================================
    // NOTA INFORMATIVA
    // ============================================
    doc.setFillColor(230, 247, 255);
    doc.setDrawColor(100, 180, 255);
    doc.roundedRect(15, yPos, 267, 20, 3, 3, 'FD');
    
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(9);
    doc.setFont(undefined, 'italic');
    const textoNota = 'Este reporte muestra los valores extremos (máximos y mínimos) del período seleccionado.';
    const textoNota2 = 'Es útil para identificar tendencias, puntos de mejora y patrones de comportamiento.';
    doc.text(textoNota, 148.5, yPos + 8, { align: 'center' });
    doc.text(textoNota2, 148.5, yPos + 14, { align: 'center' });
    
    // ============================================
    // PIE DE PÁGINA
    // ============================================
    yPos = 185; // Posición fija cerca del final de la página
    
    doc.setFillColor(17, 68, 136);
    doc.rect(10, yPos, 277, 10, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.text('Generado automáticamente por el Sistema de Gestión de Estacionamiento', 15, yPos + 6);
    doc.text(`Página 1 de 1`, 277, yPos + 6, { align: 'right' });
    
    // Guardar PDF con nombre descriptivo
    const fechaCreacion = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
    const nombreArchivo = `Reporte_Maximos_y_Minimos_(${fechaCreacion}).pdf`;
    doc.save(nombreArchivo);
    
    mostrarNotificacionElegante('✅ PDF de Máximos y Mínimos generado exitosamente', 'success');
    console.log('✅ PDF de Máximos y Mínimos generado:', nombreArchivo);
}

// ==========================================
// GENERAR PDF UTILIDAD Y DISPONIBILIDAD (MEJORADO)
// ==========================================
function generarPDFUtilidadDisponibilidad(doc, datos, logoBase64) {
    console.log('📄 Generando PDF de Utilidad y Disponibilidad...');
    console.log('🔍 DEBUG - Datos completos recibidos:', JSON.stringify(datos, null, 2).substring(0, 2000));
    
    const resumen = datos.data?.resumen || datos.resumen || {};
    
    // Buscar registros en TODAS las ubicaciones posibles
    let registros = [];
    if (Array.isArray(datos.data?.registros)) {
        registros = datos.data.registros;
        console.log('📦 Registros encontrados en: datos.data.registros');
    } else if (Array.isArray(datos.data?.data?.registros)) {
        registros = datos.data.data.registros;
        console.log('📦 Registros encontrados en: datos.data.data.registros');
    } else if (Array.isArray(datos.data?.data)) {
        registros = datos.data.data;
        console.log('📦 Registros encontrados en: datos.data.data');
    } else if (Array.isArray(datos.data)) {
        registros = datos.data;
        console.log('📦 Registros encontrados en: datos.data');
    } else if (Array.isArray(datos.registros)) {
        registros = datos.registros;
        console.log('📦 Registros encontrados en: datos.registros');
    }
    
    // Si no hay registros, usar datosReporteGlobal directamente
    if (registros.length === 0 && typeof datosReporteGlobal !== 'undefined') {
        if (Array.isArray(datosReporteGlobal.data?.registros)) {
            registros = datosReporteGlobal.data.registros;
            console.log('📦 Registros encontrados en: datosReporteGlobal.data.registros');
        } else if (Array.isArray(datosReporteGlobal.registros)) {
            registros = datosReporteGlobal.registros;
            console.log('📦 Registros encontrados en: datosReporteGlobal.registros');
        }
    }
    
    const analisisUtilidad = datos.data?.analisisUtilidad || datos.analisisUtilidad || {};
    
    console.log('🔍 DEBUG PDF Utilidad - Resumen:', resumen);
    console.log('🔍 DEBUG PDF Utilidad - Registros encontrados:', registros.length);
    if (registros.length > 0) {
        console.log('🔍 DEBUG - Primer registro ejemplo:', registros[0]);
        console.log('🔍 DEBUG - Campos de tipo de vehículo:', {
            tipoVehiculo: registros[0].tipoVehiculo,
            tipo_vehiculo: registros[0].tipo_vehiculo,
            nombreTipo: registros[0].nombreTipo
        });
    }
    
    // ============================================
    // CALCULAR MÉTRICAS
    // ============================================
    const fechaInicio = document.getElementById('periodo-inicio')?.value || '';
    const fechaFin = document.getElementById('periodo-fin')?.value || '';
    const fechaInicioDate = new Date(fechaInicio);
    const fechaFinDate = new Date(fechaFin);
    
    // Calcular días y meses del período
    const diasPeriodo = Math.ceil((fechaFinDate - fechaInicioDate) / (1000 * 60 * 60 * 24)) + 1;
    const mesesTranscurridos = diasPeriodo / 30.44;
    
    // Métricas calculadas - Preferir dato del backend (cantidadRegistros)
    const totalVehiculos = Number(resumen.cantidadRegistros) || registros.length || 0;
    const totalIngresos = Number(resumen.totalIngresos) || registros.reduce((sum, r) => sum + (parseFloat(r.montoTotal) || 0), 0);
    const promedioMensualVehiculos = mesesTranscurridos > 0 ? Math.round(totalVehiculos / mesesTranscurridos) : totalVehiculos;
    
    console.log('📊 Total vehículos (resumen.cantidadRegistros o registros.length):', totalVehiculos);
    console.log('📊 Total ingresos:', totalIngresos);
    
    // Calcular días únicos con registros
    const diasConRegistros = new Set(registros.map(r => {
        if (r.horaEntrada) return new Date(r.horaEntrada).toLocaleDateString();
        return null;
    }).filter(f => f !== null)).size || 1;
    
    const promedioIngresoDiario = diasConRegistros > 0 ? totalIngresos / diasConRegistros : 0;
    
    // Estadía promedio en minutos (Backend o Cálculo Frontend)
    let estadiaPromedioMin = Number(resumen.promedioEstadiaMinutos) || 0;
    
    if (estadiaPromedioMin === 0 && registros.length > 0) {
        console.log('⚠️ Calculando estadía promedio en frontend (fallback)...');
        let totalMinutos = 0;
        let count = 0;
        registros.forEach(r => {
            if (r.horaEntrada) {
                const entrada = new Date(r.horaEntrada);
                const salida = r.horaSalida ? new Date(r.horaSalida) : new Date();
                const diff = (salida - entrada) / (1000 * 60); // minutos
                if (diff >= 0) {
                    totalMinutos += diff;
                    count++;
                }
            }
        });
        if (count > 0) {
            estadiaPromedioMin = totalMinutos / count;
        }
    }

    const horasEstadia = Math.floor(estadiaPromedioMin / 60);
    const minutosEstadia = Math.round(estadiaPromedioMin % 60);
    
    console.log(`⏱️ Estadía promedio final: ${horasEstadia}h ${minutosEstadia}min (${estadiaPromedioMin.toFixed(1)} min)`);

    // Ticket promedio
    const ticketPromedio = Number(resumen.ticketPromedio) || (totalVehiculos > 0 ? totalIngresos / totalVehiculos : 0);
    
    // ✅ DESGLOSE POR TIPO DE VEHÍCULO - Preferir datos del backend
    let vehiculosPorTipo = {};
    let ingresosPorTipo = {};
    
    // Intentar usar datos calculados del backend primero (más precisos)
    const porTipoBackend = resumen.porTipoVehiculo || datos.data?.graficos?.porTipoVehiculo || datos.graficos?.porTipoVehiculo || null;
    
    if (porTipoBackend && Object.keys(porTipoBackend).length > 0) {
        console.log('✅ Usando desglose por tipo del BACKEND:', porTipoBackend);
        Object.keys(porTipoBackend).forEach(tipo => {
            const tipoNormalizado = tipo.charAt(0).toUpperCase() + tipo.slice(1).toLowerCase();
            vehiculosPorTipo[tipoNormalizado] = porTipoBackend[tipo].cantidad || 0;
            ingresosPorTipo[tipoNormalizado] = porTipoBackend[tipo].ingresos || 0;
        });
    } else {
        // Fallback: calcular desde registros
        console.log('⚠️ Calculando desglose desde registros del frontend...');
        registros.forEach(reg => {
            // Buscar tipo de vehículo en múltiples campos posibles
            const tipo = reg.tipoVehiculo || reg.tipo_vehiculo || reg.nombreTipo || reg.tipo || 'Sin tipo';
            // Normalizar nombre del tipo (primera letra mayúscula)
            const tipoNormalizado = tipo.charAt(0).toUpperCase() + tipo.slice(1).toLowerCase();
            const monto = Number(reg.montoTotal || reg.total || reg.monto || 0);
            
            if (!vehiculosPorTipo[tipoNormalizado]) {
                vehiculosPorTipo[tipoNormalizado] = 0;
                ingresosPorTipo[tipoNormalizado] = 0;
            }
            vehiculosPorTipo[tipoNormalizado]++;
            ingresosPorTipo[tipoNormalizado] += monto;
        });
    }
    
    console.log('📊 Desglose final por tipo de vehículo:', vehiculosPorTipo);
    console.log('📊 Ingresos finales por tipo:', ingresosPorTipo);
    
    // ✅ Tasa de ocupación y disponibilidad - DATOS REALES DEL BACKEND
    // El backend obtiene totalEspacios desde la tabla Espacios de la base de datos
    const CAPACIDAD_MAXIMA = Number(resumen.totalEspacios) || 20; // Usar valor real del backend
    const espaciosOcupadosBackend = Number(resumen.espaciosOcupados) || 0;
    const espaciosDisponiblesBackend = Number(resumen.espaciosDisponibles) || CAPACIDAD_MAXIMA;
    const tasaOcupacion = Number(resumen.tasaOcupacion) || 0;
    
    // CORRECCIÓN: Usar la ocupación real de la BD para el gráfico, no los registros filtrados por fecha
    const porcentajeOcupacionActual = CAPACIDAD_MAXIMA > 0 ? (espaciosOcupadosBackend / CAPACIDAD_MAXIMA) * 100 : 0;
    
    // Debug para verificar datos
    console.log('📊 [PDF Utilidad] Datos de disponibilidad:');
    console.log('   - Total espacios (BD):', CAPACIDAD_MAXIMA);
    console.log('   - Espacios ocupados (BD):', espaciosOcupadosBackend);
    console.log('   - Espacios disponibles (BD):', espaciosDisponiblesBackend);
    console.log('   - Tasa ocupación (BD):', tasaOcupacion);
    console.log('   - % Ocupación actual (Calculado):', porcentajeOcupacionActual.toFixed(1));
    
    // ============================================
    // ENCABEZADO EMPRESARIAL
    // ============================================
    doc.setFillColor(17, 68, 136);
    doc.rect(0, 0, 297, 40, 'F');
    
    // Logo (CUADRADO - no estirado)
    if (logoBase64) {
        try {
            // Dimensiones cuadradas para evitar estiramiento
            doc.addImage(logoBase64, 'JPEG', 10, 7, 26, 26);
        } catch (error) {
            console.warn('⚠️ Error al insertar logo:', error.message);
            doc.setFillColor(255, 215, 0);
            doc.circle(23, 20, 12, 'F');
            doc.setTextColor(17, 68, 136);
            doc.setFontSize(18);
            doc.setFont(undefined, 'bold');
            doc.text('P', 23, 24, { align: 'center' });
        }
    } else {
        doc.setFillColor(255, 215, 0);
        doc.circle(23, 20, 12, 'F');
        doc.setTextColor(17, 68, 136);
        doc.setFontSize(18);
        doc.setFont(undefined, 'bold');
        doc.text('P', 23, 24, { align: 'center' });
    }
    
    // Información de la empresa
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont(undefined, 'bold');
    doc.text('ESTACIONAMIENTO LOS PORTALES S.A.C.', 44, 15);
    
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.text('RUC: 20601234567', 44, 23);
    doc.text('Av. Los Portales 123, Lima - Perú', 44, 28);
    doc.text('Teléfono: (01) 555-1234 | Email: contacto@losportales.com.pe', 44, 33);
    
    // Información del reporte (derecha)
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text('REPORTE DE UTILIDAD Y DISPONIBILIDAD', 297 - 12, 15, { align: 'right' });
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.text(`Fecha: ${new Date().toLocaleDateString('es-PE')}`, 297 - 12, 23, { align: 'right' });
    if (fechaInicio && fechaFin) {
        doc.text(`Período: ${formatearFecha(fechaInicio)} - ${formatearFecha(fechaFin)}`, 297 - 12, 30, { align: 'right' });
    }
    
    // ============================================
    // SECCIÓN: UTILIDAD (INGRESOS)
    // ============================================
    let yPos = 48;
    
    // Título de sección UTILIDAD
    doc.setFillColor(40, 167, 69); // Verde
    doc.rect(10, yPos, 277, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('UTILIDAD - RESUMEN DE INGRESOS', 148.5, yPos + 7, { align: 'center' });
    
    yPos += 14;
    
    // Contenedor de utilidad
    doc.setFillColor(248, 249, 250);
    doc.rect(10, yPos, 277, 45, 'F');
    doc.setDrawColor(40, 167, 69);
    doc.setLineWidth(0.5);
    doc.rect(10, yPos, 277, 45);
    
    // Grid de métricas de utilidad (3 columnas)
    const colWidth = 90;
    
    // Columna 1: Total Ingresos
    doc.setFillColor(40, 167, 69);
    doc.roundedRect(15, yPos + 5, 85, 35, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('INGRESOS TOTALES', 57.5, yPos + 14, { align: 'center' });
    doc.setFontSize(18);
    doc.text(`S/ ${totalIngresos.toFixed(2)}`, 57.5, yPos + 28, { align: 'center' });
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.text(`${totalVehiculos} registros pagados`, 57.5, yPos + 36, { align: 'center' });
    
    // Columna 2: Ingreso Diario Promedio
    doc.setFillColor(23, 162, 184); // Cyan
    doc.roundedRect(105, yPos + 5, 85, 35, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('INGRESO DIARIO PROM.', 147.5, yPos + 14, { align: 'center' });
    doc.setFontSize(18);
    doc.text(`S/ ${promedioIngresoDiario.toFixed(2)}`, 147.5, yPos + 28, { align: 'center' });
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.text(`${diasConRegistros} días con registros`, 147.5, yPos + 36, { align: 'center' });
    
    // Columna 3: Ticket Promedio
    doc.setFillColor(255, 193, 7); // Amarillo
    doc.roundedRect(195, yPos + 5, 85, 35, 3, 3, 'F');
    doc.setTextColor(33, 37, 41);
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('TICKET PROMEDIO', 237.5, yPos + 14, { align: 'center' });
    doc.setFontSize(18);
    doc.text(`S/ ${ticketPromedio.toFixed(2)}`, 237.5, yPos + 28, { align: 'center' });
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.text(`Por vehículo atendido`, 237.5, yPos + 36, { align: 'center' });
    
    // ============================================
    // SECCIÓN: DISPONIBILIDAD
    // ============================================
    yPos += 52;
    
    // Título de sección DISPONIBILIDAD
    doc.setFillColor(0, 123, 255); // Azul
    doc.rect(10, yPos, 277, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('DISPONIBILIDAD - OCUPACIÓN DEL ESTACIONAMIENTO', 148.5, yPos + 7, { align: 'center' });
    
    yPos += 14;
    
    // Contenedor de disponibilidad (aumentado para que quepa la fórmula)
    doc.setFillColor(248, 249, 250);
    doc.rect(10, yPos, 277, 55, 'F');
    doc.setDrawColor(0, 123, 255);
    doc.setLineWidth(0.5);
    doc.rect(10, yPos, 277, 55);
    
    // Barra de progreso de ocupación
    const barraX = 20;
    const barraY = yPos + 10;
    const barraWidth = 200;
    const barraHeight = 20;
    
    // Fondo de la barra (gris claro)
    doc.setFillColor(220, 220, 220);
    doc.roundedRect(barraX, barraY, barraWidth, barraHeight, 3, 3, 'F');
    
    // Barra de ocupación (color según porcentaje)
    const ocupacionWidth = (porcentajeOcupacionActual / 100) * barraWidth;
    let colorBarra;
    if (porcentajeOcupacionActual < 50) {
        colorBarra = [40, 167, 69]; // Verde
    } else if (porcentajeOcupacionActual < 80) {
        colorBarra = [255, 193, 7]; // Amarillo
    } else {
        colorBarra = [220, 53, 69]; // Rojo
    }
    doc.setFillColor(...colorBarra);
    if (ocupacionWidth > 0) {
        doc.roundedRect(barraX, barraY, Math.max(ocupacionWidth, 6), barraHeight, 3, 3, 'F');
    }
    
    // Texto de porcentaje sobre la barra
    doc.setTextColor(33, 37, 41);
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text(`${porcentajeOcupacionActual.toFixed(1)}% OCUPADO`, barraX + barraWidth / 2, barraY + 13, { align: 'center' });
    
    // Indicadores a la derecha de la barra
    const indicadorX = barraX + barraWidth + 15;
    
    // Espacios ocupados (usando datos del backend)
    doc.setFillColor(220, 53, 69);
    doc.circle(indicadorX + 5, barraY + 5, 4, 'F');
    doc.setTextColor(33, 37, 41);
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text(`${espaciosOcupadosBackend}`, indicadorX + 12, barraY + 7);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(8);
    doc.text('Ocupados', indicadorX + 22, barraY + 7);
    
    // Espacios disponibles (usando datos del backend)
    doc.setFillColor(40, 167, 69);
    doc.circle(indicadorX + 5, barraY + 15, 4, 'F');
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text(`${espaciosDisponiblesBackend}`, indicadorX + 12, barraY + 17);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(8);
    doc.text('Disponibles', indicadorX + 22, barraY + 17);
    
    // Información adicional debajo de la barra (con más espacio)
    doc.setTextColor(100, 100, 100);
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.text(`Capacidad total: ${CAPACIDAD_MAXIMA} espacios  |  Ocupados: ${espaciosOcupadosBackend}  |  Disponibles: ${espaciosDisponiblesBackend}`, 
             148.5, barraY + 30, { align: 'center' });
    
    // Fórmula en una línea separada con más espacio
    doc.setFontSize(8);
    doc.text(`Fórmula: (Espacios Ocupados / Capacidad Total) × 100 = (${espaciosOcupadosBackend} / ${CAPACIDAD_MAXIMA}) × 100 = ${tasaOcupacion.toFixed(1)}%`, 
             148.5, barraY + 40, { align: 'center' });
    
    // ============================================
    // TABLA DE INGRESOS POR TIPO DE VEHÍCULO
    // ============================================
    yPos += 62;
    
    doc.setTextColor(17, 68, 136);
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text('DESGLOSE DE INGRESOS POR TIPO DE VEHÍCULO', 15, yPos);
    
    yPos += 4;
    
    // Calcular totales reales desde vehiculosPorTipo para la tabla
    const totalVehiculosTabla = Object.values(vehiculosPorTipo).reduce((sum, v) => sum + v, 0);
    const totalIngresosTabla = Object.values(ingresosPorTipo).reduce((sum, v) => sum + v, 0);
    const ticketPromedioTabla = totalVehiculosTabla > 0 ? totalIngresosTabla / totalVehiculosTabla : 0;
    
    console.log('📊 Tabla - Total vehículos:', totalVehiculosTabla);
    console.log('📊 Tabla - Total ingresos:', totalIngresosTabla);
    
    // Preparar datos de la tabla
    const tablaTipos = Object.keys(vehiculosPorTipo).map(tipo => {
        const cantidad = vehiculosPorTipo[tipo];
        const ingresos = ingresosPorTipo[tipo];
        const ticketProm = cantidad > 0 ? ingresos / cantidad : 0;
        const porcentaje = totalVehiculosTabla > 0 ? (cantidad / totalVehiculosTabla * 100).toFixed(1) : 0;
        return [tipo, cantidad, `S/ ${ingresos.toFixed(2)}`, `S/ ${ticketProm.toFixed(2)}`, `${porcentaje}%`];
    });
    
    // Agregar fila de totales (usando totales calculados de la tabla)
    tablaTipos.push(['TOTAL', totalVehiculosTabla, `S/ ${totalIngresosTabla.toFixed(2)}`, `S/ ${ticketPromedioTabla.toFixed(2)}`, '100%']);
    
    doc.autoTable({
        startY: yPos,
        head: [['Tipo de Vehículo', 'Cantidad', 'Ingresos', 'Ticket Promedio', '% del Total']],
        body: tablaTipos,
        styles: { 
            fontSize: 9, 
            cellPadding: 3
        },
        headStyles: { 
            fillColor: [17, 68, 136], 
            textColor: 255, 
            fontStyle: 'bold',
            halign: 'center'
        },
        columnStyles: {
            0: { cellWidth: 55, halign: 'left' },
            1: { cellWidth: 35, halign: 'center' },
            2: { cellWidth: 45, halign: 'right', fontStyle: 'bold' },
            3: { cellWidth: 45, halign: 'right' },
            4: { cellWidth: 35, halign: 'center' }
        },
        tableWidth: 'auto',
        margin: { left: 20, right: 20 },
        didParseCell: function(data) {
            // Resaltar la fila de totales
            if (data.row.index === tablaTipos.length - 1) {
                data.cell.styles.fillColor = [230, 247, 255];
                data.cell.styles.fontStyle = 'bold';
            }
        }
    });
    
    // ============================================
    // MÉTRICAS ADICIONALES
    // ============================================
    yPos = doc.lastAutoTable.finalY + 8;
    
    doc.setFillColor(248, 249, 250);
    doc.rect(10, yPos, 277, 28, 'F');
    doc.setDrawColor(17, 68, 136);
    doc.rect(10, yPos, 277, 28);
    
    doc.setTextColor(17, 68, 136);
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('MÉTRICAS ADICIONALES', 148.5, yPos + 6, { align: 'center' });
    
    // Grid de métricas (4 columnas)
    const metricasY = yPos + 14;
    const metricaWidth = 69;
    
    doc.setFontSize(8);
    doc.setTextColor(80, 80, 80);
    
    // Métrica 1: Promedio mensual vehículos
    doc.setFont(undefined, 'normal');
    doc.text('Prom. Mensual Vehículos:', 15, metricasY);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(17, 68, 136);
    doc.text(`${promedioMensualVehiculos}`, 15 + 48, metricasY);
    
    // Métrica 2: Estadía promedio
    doc.setFont(undefined, 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text('Estadía Promedio:', 15 + metricaWidth, metricasY);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(17, 68, 136);
    doc.text(`${horasEstadia}h ${minutosEstadia}min`, 15 + metricaWidth + 38, metricasY);
    
    // Métrica 3: Días del período
    doc.setFont(undefined, 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text('Días del Período:', 15 + (metricaWidth * 2), metricasY);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(17, 68, 136);
    doc.text(`${diasPeriodo}`, 15 + (metricaWidth * 2) + 36, metricasY);
    
    // Métrica 4: Tasa de ocupación histórica
    doc.setFont(undefined, 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text('Tasa Ocupación (período):', 15 + (metricaWidth * 3), metricasY);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(17, 68, 136);
    doc.text(`${tasaOcupacion.toFixed(1)}%`, 15 + (metricaWidth * 3) + 50, metricasY);
    
    // Segunda fila de métricas
    const metricasY2 = metricasY + 10;
    
    doc.setFont(undefined, 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text('Prom. Vehículos/Día:', 15, metricasY2);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(17, 68, 136);
    doc.text(`${(totalVehiculos / diasConRegistros).toFixed(1)}`, 15 + 44, metricasY2);
    
    doc.setFont(undefined, 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text('Meses Transcurridos:', 15 + metricaWidth, metricasY2);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(17, 68, 136);
    doc.text(`${mesesTranscurridos.toFixed(2)}`, 15 + metricaWidth + 42, metricasY2);
    
    // ============================================
    // PIE DE PÁGINA
    // ============================================
    const finalY = yPos + 34;
    
    doc.setFillColor(17, 68, 136);
    doc.rect(10, finalY, 277, 12, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.text('Generado automáticamente por el Sistema de Gestión de Estacionamiento Los Portales', 15, finalY + 8);
    doc.text(`Página 1 de 1`, 277, finalY + 8, { align: 'right' });
    
    // Guardar PDF
    const fechaCreacion = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
    const nombreArchivo = `Reporte_Utilidad_y_Disponibilidad_(${fechaCreacion}).pdf`;
    doc.save(nombreArchivo);
    
    mostrarNotificacionElegante('✅ PDF de Utilidad y Disponibilidad generado exitosamente', 'success');
    console.log('✅ PDF de Utilidad y Disponibilidad generado:', nombreArchivo);
}

// ==========================================
// 🗑️ GENERAR PDF ESPECIALIZADO PARA REGISTROS ELIMINADOS (CON RESUMEN)
// ==========================================
function generarPDFRegistrosEliminados(doc, datos, logoBase64) {
    console.log('📄 Generando PDF especializado para AUDITORÍA DE REGISTROS ELIMINADOS');
    
    // Extraer registros
    let registros = [];
    let usuariosEliminados = [];

    console.log('🔍 Datos recibidos para PDF:', datos);

    if (Array.isArray(datos.data)) {
        registros = datos.data;
    } else if (datos.data && Array.isArray(datos.data.registros)) {
        registros = datos.data.registros;
        // Extracción anidada
        if (Array.isArray(datos.data.usuariosEliminados)) {
            usuariosEliminados = datos.data.usuariosEliminados;
        }
    } else if (datos.data && Array.isArray(datos.data.detalles)) {
        registros = datos.data.detalles;
    }

    // Intento de extracción directa por si la estructura varía
    if (!usuariosEliminados.length && datos.data && datos.data.usuariosEliminados) {
        usuariosEliminados = datos.data.usuariosEliminados;
    }
    
    console.log('📋 Registros extraídos:', registros.length);
    console.log('👤 Usuarios eliminados extraídos:', usuariosEliminados.length);
    
    const fechaInicio = document.getElementById('periodo-inicio')?.value || '';
    const fechaFin = document.getElementById('periodo-fin')?.value || '';
    
    // ============================================
    // CALCULAR ESTADÍSTICAS
    // ============================================
    const totalRegistros = registros.length;
    const totalIngresos = registros.reduce((sum, r) => sum + parseFloat(r.montoTotal || r.total || 0), 0);
    
    // Contar por tipo de vehículo
    const automoviles = registros.filter(r => {
        const tipo = (r.tipo_vehiculo || r.tipoVehiculo || '').toLowerCase();
        return tipo === 'automovil' || tipo === 'automóvil' || tipo === 'auto';
    }).length;
    
    const camionetas = registros.filter(r => {
        const tipo = (r.tipo_vehiculo || r.tipoVehiculo || '').toLowerCase();
        return tipo === 'camioneta' || tipo === 'suv' || tipo === 'pickup';
    }).length;
    
    const otros = totalRegistros - automoviles - camionetas;
    
    console.log('📊 Estadísticas calculadas:', { totalRegistros, automoviles, camionetas, otros, totalIngresos });
    
    // ============================================
    // ENCABEZADO EMPRESARIAL
    // ============================================
    doc.setFillColor(17, 68, 136);
    doc.rect(0, 0, 297, 38, 'F');
    
    // Logo (CUADRADO - corregido)
    if (logoBase64) {
        try {
            // Usar dimensiones cuadradas para evitar estiramiento
            doc.addImage(logoBase64, 'JPEG', 10, 7, 24, 24);
        } catch (e) {
            doc.setFillColor(255, 215, 0);
            doc.circle(22, 19, 11, 'F');
            doc.setTextColor(17, 68, 136);
            doc.setFontSize(16);
            doc.setFont(undefined, 'bold');
            doc.text('P', 22, 23, { align: 'center' });
        }
    }
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont(undefined, 'bold');
    doc.text('ESTACIONAMIENTO LOS PORTALES S.A.C.', 42, 15);
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text('AUDITORÍA DE REGISTROS ELIMINADOS', 297 - 15, 12, { align: 'right' });
    
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.text('RUC: 20601234567', 42, 23);
    doc.text('Av. Los Portales 123, Lima - Perú', 42, 28);
    doc.text('Teléfono: (01) 555-1234 | Email: contacto@losportales.com.pe', 42, 33);
    
    doc.text(`Fecha: ${new Date().toLocaleDateString('es-PE')}`, 297 - 15, 21, { align: 'right' });
    doc.text(`Período: ${formatearFecha(fechaInicio)} - ${formatearFecha(fechaFin)}`, 297 - 15, 29, { align: 'right' });
    
    // ============================================
    // SECCIÓN DE RESUMEN ESTADÍSTICO
    // ============================================
    let yPos = 45;
    
    // Fondo del resumen
    doc.setFillColor(248, 249, 250);
    doc.rect(10, yPos, 277, 22, 'F');
    doc.setDrawColor(17, 68, 136);
    doc.setLineWidth(0.5);
    doc.rect(10, yPos, 277, 22);
    
    // Título del resumen
    doc.setTextColor(17, 68, 136);
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text('RESUMEN DE AUDITORÍA', 148.5, yPos + 6, { align: 'center' });
    
    // Grid de estadísticas (4 columnas)
    const colWidth = 69;
    const statsY = yPos + 14;
    
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(80, 80, 80);
    
    // Columna 1: Cantidad de Registros
    doc.text('Cantidad de Registros:', 20, statsY);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(17, 68, 136);
    doc.setFontSize(11);
    doc.text(String(totalRegistros), 20 + 48, statsY);
    
    // Columna 2: Automóviles Eliminados
    doc.setFont(undefined, 'normal');
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(9);
    doc.text('Automóviles Eliminados:', 20 + colWidth, statsY);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(17, 68, 136);
    doc.setFontSize(11);
    doc.text(String(automoviles), 20 + colWidth + 52, statsY);
    
    // Columna 3: Camionetas Eliminadas
    doc.setFont(undefined, 'normal');
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(9);
    doc.text('Camionetas Eliminadas:', 20 + (colWidth * 2), statsY);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(17, 68, 136);
    doc.setFontSize(11);
    doc.text(String(camionetas), 20 + (colWidth * 2) + 50, statsY);
    
    // Columna 4: Total General
    doc.setFont(undefined, 'normal');
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(9);
    doc.text('Total General:', 20 + (colWidth * 3), statsY);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(17, 68, 136);
    doc.setFontSize(11);
    doc.text(`S/ ${totalIngresos.toFixed(2)}`, 20 + (colWidth * 3) + 32, statsY);
    
    // ============================================
    // TABLA DE REGISTROS ELIMINADOS (FUENTES MÁS GRANDES)
    // ============================================
    yPos = yPos + 28;
    
    // Generar datos de la tabla - usando campos correctos del backend
    const tableData = registros.map((registro, index) => {
        // Obtener nombre del cliente con múltiples fallbacks
        let nombreCliente = '-';
        if (registro.cliente_completo && registro.cliente_completo !== 'Sin cliente') {
            nombreCliente = registro.cliente_completo;
        } else if (registro.clienteNombre) {
            nombreCliente = `${registro.clienteNombre} ${registro.clienteApellido || ''}`.trim();
        } else if (registro.nombre_completo) {
            nombreCliente = registro.nombre_completo;
        } else if (registro.nombreCliente) {
            nombreCliente = registro.nombreCliente;
        }
        
        // Obtener tipo de vehículo
        const tipoVehiculo = registro.tipoVehiculo || registro.tipo_vehiculo || '-';
        
        // Obtener espacio
        const espacio = registro.codigoEspacio || registro.espacioNumero || registro.espacio || registro.numeroEspacio || '-';
        
        // Obtener operarios
        const opEntrada = registro.operarioEntrada || registro.operario_entrada || '-';
        const opSalida = registro.operarioSalida || registro.operario_salida || '-';
        
        return [
            index + 1,
            registro.horaEntrada ? new Date(registro.horaEntrada).toLocaleDateString('es-PE') : '-',
            nombreCliente,
            registro.placa || registro.placaFormateada || '-',
            tipoVehiculo,
            espacio,
            registro.horaEntrada ? new Date(registro.horaEntrada).toLocaleTimeString('es-PE', {hour: '2-digit', minute: '2-digit'}) : '-',
            registro.horaSalida ? new Date(registro.horaSalida).toLocaleTimeString('es-PE', {hour: '2-digit', minute: '2-digit'}) : 'En curso',
            registro.tiempo_formateado || formatearTiempoEstadia(registro) || '-',
            opEntrada,
            opSalida,
            `S/ ${parseFloat(registro.montoTotal || registro.total || 0).toFixed(2)}`
        ];
    });
    
    doc.autoTable({
        startY: yPos,
        head: [['#', 'Fecha', 'Cliente', 'Placa', 'Tipo', 'Espacio', 'Entrada', 'Salida', 'Tiempo', 'Op. Entrada', 'Op. Salida', 'Total']],
        body: tableData,
        styles: { 
            fontSize: 8,  // Aumentado de 7 a 8
            cellPadding: 2.5,
            lineColor: [200, 200, 200],
            lineWidth: 0.1,
            overflow: 'linebreak'
        },
        headStyles: { 
            fillColor: [17, 68, 136], 
            textColor: 255, 
            fontStyle: 'bold',
            halign: 'center',
            fontSize: 8.5  // Aumentado de 7.5 a 8.5
        },
        alternateRowStyles: { fillColor: [245, 247, 250] },
        margin: { left: 10, right: 10 },
        tableWidth: 'auto',
        columnStyles: {
            0: { halign: 'center', cellWidth: 10 },      // #
            1: { cellWidth: 22 },                         // Fecha
            2: { cellWidth: 'auto' },                     // Cliente (auto-ajuste)
            3: { halign: 'center', fontStyle: 'bold', cellWidth: 20 },  // Placa
            4: { cellWidth: 22 },                         // Tipo
            5: { halign: 'center', cellWidth: 16 },       // Espacio
            6: { halign: 'center', cellWidth: 20 },       // Entrada
            7: { halign: 'center', cellWidth: 20 },       // Salida
            8: { halign: 'center', cellWidth: 18 },       // Tiempo
            9: { cellWidth: 'auto', fontSize: 7.5 },      // Op. Entrada (auto-ajuste)
            10: { cellWidth: 'auto', fontSize: 7.5 },     // Op. Salida (auto-ajuste)
            11: { halign: 'right', fontStyle: 'bold', cellWidth: 20 }  // Total
        }
    });
    
    // ============================================
    // PIE DE PÁGINA CON TOTAL
    // ============================================
    const finalY = doc.lastAutoTable.finalY + 8;
    
    doc.setFillColor(17, 68, 136);
    doc.rect(10, finalY, 277, 14, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('TOTAL GENERAL:', 15, finalY + 9);
    doc.setFontSize(16);
    doc.text(`S/ ${totalIngresos.toFixed(2)}`, 277, finalY + 10, { align: 'right' });

    // ============================================
    // TABLA DE USUARIOS ELIMINADOS (EXTRA)
    // ============================================
    console.log('Intentando renderizar tabla de usuarios eliminados. Cantidad:', usuariosEliminados.length);
    
    if (usuariosEliminados && usuariosEliminados.length > 0) {
        let yUsuarios = finalY + 25;
        
        // Verificar si cabe en la página
        if (yUsuarios + 40 > doc.internal.pageSize.height) {
            doc.addPage();
            yUsuarios = 20;
        }

        doc.setFontSize(12);
        doc.setTextColor(17, 68, 136);
        doc.setFont(undefined, 'bold');
        doc.text('USUARIOS / OPERARIOS ELIMINADOS (INACTIVOS)', 14, yUsuarios - 5);

        const usuariosData = usuariosEliminados.map((u, index) => [
            index + 1,
            u.nombreCompleto || '-',
            u.username || '-',
            u.rol || '-',
            u.fechaCreacion ? new Date(u.fechaCreacion).toLocaleDateString('es-PE') : '-',
            'Inactivo'
        ]);

        doc.autoTable({
            startY: yUsuarios,
            head: [['#', 'Nombre Completo', 'Usuario', 'Rol', 'Fecha Creación', 'Estado']],
            body: usuariosData,
            styles: { 
                fontSize: 9,
                cellPadding: 3,
                lineColor: [200, 200, 200],
                lineWidth: 0.1
            },
            headStyles: { 
                fillColor: [220, 53, 69], // Rojo
                textColor: 255, 
                fontStyle: 'bold',
                halign: 'center'
            },
            alternateRowStyles: { fillColor: [255, 245, 245] },
            margin: { left: 10, right: 10 },
            tableWidth: 'auto'
        });
        console.log('✅ Tabla de usuarios eliminados agregada al PDF');
    } else {
        console.warn('⚠️ No hay usuarios eliminados para mostrar en el PDF');
    }
    
    // Paginación
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(
            `Página ${i} de ${pageCount} | Generado automáticamente por Sistema de Estacionamiento Los Portales`,
            148.5,
            203,
            { align: 'center' }
        );
    }
    
    // Guardar PDF
    const fechaCreacion = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
    const nombreArchivo = `Auditoria_Registros_Eliminados_(${fechaCreacion}).pdf`;
    doc.save(nombreArchivo);
    
    mostrarNotificacionElegante('✅ PDF de Auditoría de Registros Eliminados generado exitosamente', 'success');
    console.log('✅ PDF de Registros Eliminados generado:', nombreArchivo);
}

// ==========================================
// HELPERS PARA EXPORTACIÓN PDF
// ==========================================
function seleccionarArrayParaPDF(candidatos = []) {
    for (const lista of candidatos) {
        if (Array.isArray(lista) && lista.length > 0) {
            return lista;
        }
    }

    for (const lista of candidatos) {
        if (Array.isArray(lista)) {
            return lista;
        }
    }

    return [];
}

function prepararDatosParaPDF() {
    const base = datosReporteGlobal || {};
    const payload = base.data || {};
    const procesado = datosReporteProcesados || {};

    const resumenFusionado = procesado.resumen || payload.resumen || base.resumen || {};
    const graficosFusionados = procesado.graficos || payload.graficos || base.graficos || {};

    const registrosFusionados = seleccionarArrayParaPDF([
        procesado.detalles,
        procesado.registros,
        payload.detalles,
        payload.registros,
        payload.data,
        base.detalles,
        base.registros
    ]);

    const detallesFusionados = seleccionarArrayParaPDF([
        procesado.detalles,
        payload.detalles,
        registrosFusionados
    ]);

    // Asegurar paso de usuariosEliminados
    const usuariosEliminados = payload.usuariosEliminados || base.usuariosEliminados || [];

    return {
        ...base,
        data: {
            ...payload,
            resumen: resumenFusionado,
            graficos: graficosFusionados,
            registros: registrosFusionados,
            detalles: detallesFusionados,
            usuariosEliminados: usuariosEliminados
        },
        resumen: resumenFusionado,
        registros: registrosFusionados,
        detalles: detallesFusionados,
        graficos: graficosFusionados,
        usuariosEliminados: usuariosEliminados,
        procesado,
        tipoReporte: base.tipoReporte || procesado.tipoReporte || tipoReporteActual
    };
}

// ==========================================
// EXPORTAR A PDF
// ==========================================
async function exportarPDF() {
    if (!datosReporteGlobal) {
        mostrarNotificacionElegante('No hay datos para exportar', 'warning');
        return;
    }

    try {
        const datosParaPDF = prepararDatosParaPDF();
        const tipoReporte = datosParaPDF.tipoReporte || datosReporteGlobal?.tipoReporte;
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('l', 'mm', 'a4'); // Landscape
        
        console.log('🔍 DEBUG datosParaPDF:', datosParaPDF);
        console.log('🔍 DEBUG datosParaPDF.data:', datosParaPDF.data);
        console.log('🔍 DEBUG datosParaPDF.resumen:', datosParaPDF.resumen);
        
        let registrosParaExportar = Array.isArray(datosParaPDF.detalles) ? datosParaPDF.detalles : [];
        if (!registrosParaExportar.length && Array.isArray(datosParaPDF.registros)) {
            registrosParaExportar = datosParaPDF.registros;
        }

        const totalRegistrosDisponibles = registrosParaExportar.length;
        console.log('📊 Registros disponibles para exportar:', totalRegistrosDisponibles);
        
        const LIMITE_REGISTROS_PDF = 1000;
        let registrosLimitados = registrosParaExportar;
        
        if (totalRegistrosDisponibles > LIMITE_REGISTROS_PDF) {
            const confirmar = confirm(
                `⚠️ ADVERTENCIA: El reporte tiene ${totalRegistrosDisponibles} registros.\n\n` +
                `Exportar más de ${LIMITE_REGISTROS_PDF} registros puede causar:\n` +
                `- Archivos PDF muy pesados (>50 MB)\n` +
                `- Bloqueo del navegador\n` +
                `- Errores de memoria\n\n` +
                `Se recomienda:\n` +
                `1. Usar filtros para reducir el rango de fechas\n` +
                `2. Exportar a Excel para grandes cantidades\n\n` +
                `¿Desea continuar exportando solo los primeros ${LIMITE_REGISTROS_PDF} registros?`
            );
            
            if (!confirmar) {
                mostrarNotificacionElegante('Exportación cancelada', 'info');
                return;
            }
            
            registrosLimitados = registrosParaExportar.slice(0, LIMITE_REGISTROS_PDF);
            mostrarNotificacionElegante(
                `⚠️ Se exportarán solo ${LIMITE_REGISTROS_PDF} de ${totalRegistrosDisponibles} registros`,
                'warning'
            );
        }
        
        const datosFiltrados = aplicarFiltrosAdicionales(registrosLimitados);
        console.log('📊 Registros filtrados para tabla:', datosFiltrados.length);
        
        let resumen = datosParaPDF.resumen || {};
        if (!Object.keys(resumen).length && datosParaPDF.data?.resumen) {
            resumen = datosParaPDF.data.resumen;
        }
        
        console.log('📊 Resumen consolidado para PDF:', resumen);
        
        if (totalRegistrosDisponibles === 0) {
            console.log('ℹ️ No hay registros individuales, el reporte contiene solo KPIs.');
        }

        let logoBase64 = null;
        try {
            logoBase64 = await cargarLogoComoBase64();
        } catch (error) {
            console.warn('⚠️ No se pudo cargar el logo:', error.message);
        }

        const esReporteIngresosGenerales = tipoReporte?.id === 'ingresos-generales' ||
                                           tipoReporte?.modulo === 'ingresosGenerales';
        
        if (esReporteIngresosGenerales) {
            console.log('📄 Generando PDF especializado para Ingresos Generales');
            generarPDFIngresosGenerales(doc, datosParaPDF, logoBase64);
            return;
        }

        const esReportePorFechas = tipoReporte?.id === 'por-fechas' ||
                                   tipoReporte?.modulo === 'porFechas';
        
        if (esReportePorFechas) {
            console.log('📄 Generando PDF especializado para Por Fechas');
            generarPDFPorFechas(doc, datosParaPDF, logoBase64);
            return;
        }

        const esReporteIndicadoresEstadisticos = tipoReporte?.id === 'estadisticos' ||
                                                 tipoReporte?.modulo === 'estadisticos';

        if (esReporteIndicadoresEstadisticos) {
            console.log('📄 Generando PDF especializado para Indicadores Estadísticos');
            generarPDFIndicadoresEstadisticos(doc, datosParaPDF, logoBase64);
            return;
        }

        const esReporteMaximosMinimos = tipoReporte?.id === 'maximos-minimos';
        
        if (esReporteMaximosMinimos) {
            console.log('📄 Generando PDF especializado para Máximos y Mínimos');
            generarPDFMaximosMinimos(doc, datosParaPDF, logoBase64);
            return;
        }

        const esReporteUtilidadStock = tipoReporte?.id === 'utilidad-stock' || 
                                        tipoReporte?.modulo === 'utilidadStock';
        
        if (esReporteUtilidadStock) {
            console.log('📄 Generando PDF especializado para Utilidad y Disponibilidad');
            generarPDFUtilidadDisponibilidad(doc, datosParaPDF, logoBase64);
            return;
        }

        const esReporteRegistrosEliminados = tipoReporte?.id === 'registros-eliminados' || 
                                              tipoReporte?.modulo === 'registrosEliminados';
        
        if (esReporteRegistrosEliminados) {
            console.log('📄 Generando PDF especializado para Registros Eliminados (sin KPIs)');
            generarPDFRegistrosEliminados(doc, datosParaPDF, logoBase64);
            return;
        }

        // ============================================
        // ENCABEZADO EMPRESARIAL ELEGANTE CON LOGO
        // ============================================
        
        // Título del tipo de reporte
        const tituloReporte = tipoReporte?.nombre || 'REPORTE DE INGRESOS';
        
        console.log('📄 Título del reporte:', tituloReporte);
        
        // Fondo del encabezado
        doc.setFillColor(17, 68, 136);
        doc.rect(0, 0, 297, 45, 'F');
        
        // Logo (si está disponible)
        if (logoBase64) {
            try {
                doc.addImage(logoBase64, 'JPEG', 12, 10, 25, 25);
            } catch (error) {
                console.warn('⚠️ Error al insertar logo en PDF:', error.message);
                // Fallback: círculo con P
                doc.setFillColor(255, 215, 0);
                doc.circle(20, 22, 12, 'F');
                doc.setTextColor(17, 68, 136);
                doc.setFontSize(20);
                doc.setFont(undefined, 'bold');
                doc.text('P', 20, 26, { align: 'center' });
            }
        } else {
            // Fallback: círculo con P si no hay logo
            doc.setFillColor(255, 215, 0);
            doc.circle(20, 22, 12, 'F');
            doc.setTextColor(17, 68, 136);
            doc.setFontSize(20);
            doc.setFont(undefined, 'bold');
            doc.text('P', 20, 26, { align: 'center' });
        }
        
        // Nombre de la empresa
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.setFont(undefined, 'bold');
        doc.text('ESTACIONAMIENTO LOS PORTALES S.A.C.', 45, 18);
        
        doc.setFontSize(9);
        doc.setFont(undefined, 'normal');
        doc.text('RUC: 20601234567', 45, 25);
        doc.text('Av. Los Portales 123, Lima - Perú', 45, 30);
        doc.text('Teléfono: (01) 555-1234 | Email: contacto@losportales.com.pe', 45, 35);
        
        // Información del reporte (derecha)
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        doc.text(tituloReporte.toUpperCase(), 297 - 15, 18, { align: 'right' });
        doc.setFontSize(8);
        doc.setFont(undefined, 'normal');
        doc.text(`Fecha: ${new Date().toLocaleDateString('es-PE')}`, 297 - 15, 24, { align: 'right' });
        const fechaInicio = document.getElementById('periodo-inicio').value;
        const fechaFin = document.getElementById('periodo-fin').value;
        doc.text(`Período: ${formatearFecha(fechaInicio)} - ${formatearFecha(fechaFin)}`, 297 - 15, 29, { align: 'right' });

        // ============================================
        // SECCIÓN DE KPIs
        // ============================================
        let yPos = 52;
        
        doc.setFillColor(248, 249, 250);
        doc.rect(10, yPos, 277, 35, 'F');
        
        doc.setTextColor(17, 68, 136);
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('INDICADORES CLAVE DE RENDIMIENTO', 148.5, yPos + 6, { align: 'center' });
        
        // ✅ DECLARAR TODAS LAS VARIABLES ANTES DEL BLOQUE CONDICIONAL
        let tasaOcupacion = 0;
        let ticketPromedio = 0;
        let estadiaPromedio = 0;
        let ingresoDiarioPromedio = 0;
        let promedioMensualVehiculos = 0;
        let totalRecaudado = 0;
        let totalRegistros = 0;
        
        // ✅ PRIORIDAD: Siempre intentar usar datos del backend primero
        console.log('🔍 [PDF] Verificando origen de datos...');
        console.log('   - Registros filtrados:', datosFiltrados.length);
        console.log('   - Resumen disponible:', !!resumen.totalIngresos);
        
        if (resumen && resumen.totalIngresos !== undefined && resumen.totalIngresos > 0) {
            // ✅ USAR DATOS DEL BACKEND (MÁS PRECISO)
            console.log('✅ [PDF] Usando datos calculados del backend');
            
            totalRecaudado = Number(resumen.totalIngresos) || 0;
            ticketPromedio = Number(resumen.ticketPromedio) || 0;
            estadiaPromedio = Number(resumen.promedioEstadiaMinutos) || 0;
            tasaOcupacion = Number(resumen.tasaOcupacion) || 0;
            ingresoDiarioPromedio = Number(resumen.promedioIngresoDiario) || 0;
            promedioMensualVehiculos = Number(resumen.promedioMensual) || 0;
            totalRegistros = Number(resumen.cantidadRegistros) || 0;
            
            console.log('📊 [PDF] KPIs extraídos del backend:');
            console.log('   totalRecaudado:', totalRecaudado);
            console.log('   ticketPromedio:', ticketPromedio);
            console.log('   estadiaPromedio:', estadiaPromedio, 'min');
            console.log('   tasaOcupacion:', tasaOcupacion, '%');
            console.log('   ingresoDiarioPromedio:', ingresoDiarioPromedio);
            console.log('   promedioMensualVehiculos:', promedioMensualVehiculos);
            console.log('   totalRegistros:', totalRegistros);
            
        } else if (datosFiltrados.length > 0) {
            // Fallback: Calcular desde registros individuales del frontend
            console.log('⚠️ [PDF] Calculando desde registros del frontend (fallback)');
            
            const espaciosTotales = 50;
            const espaciosUtilizados = new Set(datosFiltrados.map(d => d.espacio)).size;
            tasaOcupacion = (espaciosUtilizados / espaciosTotales) * 100;
            
            totalRecaudado = datosFiltrados.reduce((sum, reg) => sum + (Number(reg.total || reg.montoTotal) || 0), 0);
            totalRegistros = datosFiltrados.length;
            ticketPromedio = totalRegistros > 0 ? totalRecaudado / totalRegistros : 0;
            
            let totalMinutos = 0;
            datosFiltrados.forEach(reg => {
                if (reg.duracionMinutos) {
                    totalMinutos += Number(reg.duracionMinutos);
                } else {
                    const horas = Number(reg.tiempo_total?.horas || 0);
                    const minutos = Number(reg.tiempo_total?.minutos || 0);
                    totalMinutos += (horas * 60) + minutos;
                }
            });
            estadiaPromedio = totalRegistros > 0 ? totalMinutos / totalRegistros : 0;
            
            const fechasUnicas = new Set(datosFiltrados.map(reg => {
                if (reg.horaEntrada) return new Date(reg.horaEntrada).toLocaleDateString();
                return null;
            }).filter(f => f !== null));
            const diasUnicos = fechasUnicas.size || 1;
            ingresoDiarioPromedio = totalRecaudado / diasUnicos;
            
            const fechaInicioDate = new Date(fechaInicio);
            const fechaFinDate = new Date(fechaFin);
            const diasPeriodo = Math.ceil((fechaFinDate - fechaInicioDate) / (1000 * 60 * 60 * 24)) + 1;
            const mesesPeriodo = diasPeriodo / 30.44;
            promedioMensualVehiculos = Math.round(totalRegistros / (mesesPeriodo || 1));
            
            console.log('📊 [PDF] KPIs calculados del frontend:', {
                totalRecaudado,
                ticketPromedio,
                estadiaPromedio,
                tasaOcupacion,
                ingresoDiarioPromedio,
                promedioMensualVehiculos,
                totalRegistros
            });
        } else {
            console.error('❌ [PDF] No hay datos disponibles (ni backend ni frontend)');
        }
        
        // Asegurar que todos los valores sean números válidos
        totalRecaudado = Number(totalRecaudado) || 0;
        tasaOcupacion = Number(tasaOcupacion) || 0;
        ticketPromedio = Number(ticketPromedio) || 0;
        estadiaPromedio = Number(estadiaPromedio) || 0;
        ingresoDiarioPromedio = Number(ingresoDiarioPromedio) || 0;
        promedioMensualVehiculos = Number(promedioMensualVehiculos) || 0;
        totalRegistros = Number(totalRegistros) || 0;
        
        // Calcular horas totales desde estadía promedio y cantidad de registros
        const horasTotales = totalRegistros > 0 ? (totalRegistros * estadiaPromedio) / 60 : 0;
        const tarifaPromedio = ticketPromedio;
        
        console.log('📊 KPIs finales para PDF:', { 
            totalRegistros, 
            totalRecaudado, 
            horasTotales: horasTotales.toFixed(1),
            tarifaPromedio,
            tasaOcupacion,
            ticketPromedio,
            estadiaPromedio,
            ingresoDiarioPromedio,
            promedioMensualVehiculos
        });
        
        // Grid de KPIs (3x3)
        doc.setFontSize(8);
        doc.setFont(undefined, 'normal');
        const kpiStartY = yPos + 12;
        const colWidth = 92;
        
        const kpis = [
            { label: 'Total Registros', value: totalRegistros, col: 0 },
            { label: 'Ingresos Totales', value: `S/ ${Number(totalRecaudado || 0).toFixed(2)}`, col: 1 },
            { label: 'Horas Totales', value: `${Number(horasTotales || 0).toFixed(1)}h`, col: 2 },
            { label: 'Tarifa Promedio', value: `S/ ${Number(tarifaPromedio || 0).toFixed(2)}`, col: 0 },
            { label: 'Tasa Ocupación', value: `${Number(tasaOcupacion || 0).toFixed(1)}%`, col: 1 },
            { label: 'Ticket Promedio', value: `S/ ${Number(ticketPromedio || 0).toFixed(2)}`, col: 2 },
            { label: 'Estadía Promedio', value: `${Math.round(Number(estadiaPromedio || 0))} min`, col: 0 },
            { label: 'Ingreso Diario Prom.', value: `S/ ${Number(ingresoDiarioPromedio || 0).toFixed(2)}`, col: 1 },
            { label: 'Vehículos/Mes Prom.', value: Math.round(Number(promedioMensualVehiculos || 0)), col: 2 }
        ];
        
        doc.setTextColor(100, 100, 100);
        kpis.forEach((kpi, index) => {
            const row = Math.floor(index / 3);
            const xPos = 15 + (kpi.col * colWidth);
            const yKpi = kpiStartY + (row * 8);
            
            doc.text(`${kpi.label}:`, xPos, yKpi);
            doc.setFont(undefined, 'bold');
            doc.setTextColor(17, 68, 136);
            doc.text(String(kpi.value), xPos + 45, yKpi);
            doc.setFont(undefined, 'normal');
            doc.setTextColor(100, 100, 100);
        });

        // ============================================
        // TABLA DE DATOS
        // ============================================
        let tableData = [];
        
        if (datosFiltrados.length === 0) {
            // Si no hay registros individuales, mostrar solo mensaje informativo
            console.log('ℹ️ Generando PDF solo con resumen (sin tabla de registros)');
            tableData = [[
                { content: 'Este reporte contiene solo indicadores resumidos (KPIs). No incluye detalle de registros individuales.', colSpan: 12, styles: { halign: 'center', fontStyle: 'italic', textColor: [100, 100, 100] } }
            ]];
        } else {
            console.log('✅ Generando tabla con', datosFiltrados.length, 'registros');
            tableData = datosFiltrados.map((registro, index) => [
                index + 1,
                registro.horaEntrada ? new Date(registro.horaEntrada).toLocaleDateString('es-PE') : '-',
                registro.nombre_completo || registro.nombreCliente || '-',
                registro.placa || '-',
                registro.tipo_vehiculo || registro.tipoVehiculo || '-',
                registro.espacioNumero || registro.espacio || registro.numeroEspacio || registro.codigoEspacio || '-',
                registro.horaEntrada ? new Date(registro.horaEntrada).toLocaleTimeString('es-PE', {hour: '2-digit', minute: '2-digit'}) : '-',
                registro.horaSalida ? new Date(registro.horaSalida).toLocaleTimeString('es-PE', {hour: '2-digit', minute: '2-digit'}) : 'En curso',
                registro.tiempo_formateado || formatearTiempoEstadia(registro) || '-',
                registro.operarioEntrada || registro.operario_entrada || '-',
                registro.operarioSalida || registro.operario_salida || '-',
                `S/ ${parseFloat(registro.montoTotal || registro.total || 0).toFixed(2)}`
            ]);
        }

        doc.autoTable({
            startY: yPos + 38,
            head: [['#', 'Fecha', 'Cliente', 'Placa', 'Tipo', 'Espacio', 'Entrada', 'Salida', 'Tiempo', 'Op. Entrada', 'Op. Salida', 'Total']],
            body: tableData,
            styles: { 
                fontSize: 6.5, 
                cellPadding: 1.5,
                lineColor: [200, 200, 200],
                lineWidth: 0.1
            },
            headStyles: { 
                fillColor: [17, 68, 136], 
                textColor: 255, 
                fontStyle: 'bold',
                halign: 'center',
                fontSize: 7
            },
            alternateRowStyles: { fillColor: [245, 247, 250] },
            margin: { left: 10, right: 10 },
            columnStyles: {
                0: { halign: 'center', cellWidth: 8 },
                1: { cellWidth: 20 },
                2: { cellWidth: 28 },
                3: { halign: 'center', fontStyle: 'bold', cellWidth: 18 },
                4: { cellWidth: 18 },
                5: { halign: 'center', cellWidth: 15 },
                6: { halign: 'center', cellWidth: 16 },
                7: { halign: 'center', cellWidth: 16 },
                8: { halign: 'center', cellWidth: 16 },
                9: { cellWidth: 25, fontSize: 6 },
                10: { cellWidth: 25, fontSize: 6 },
                11: { halign: 'right', fontStyle: 'bold', cellWidth: 18 }
            }
        });

        // ============================================
        // PIE DE PÁGINA CON TOTALES
        // ============================================
        const finalY = doc.lastAutoTable.finalY + 10;
        
        doc.setFillColor(17, 68, 136);
        doc.rect(10, finalY, 277, 12, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(11);
        doc.setFont(undefined, 'bold');
        doc.text('TOTAL GENERAL:', 15, finalY + 8);
        doc.setFontSize(14);
        doc.text(`S/ ${Number(totalRecaudado || 0).toFixed(2)}`, 287, finalY + 8, { align: 'right' });
        
        // Pie de página
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(7);
            doc.setTextColor(150, 150, 150);
            doc.text(
                `Página ${i} de ${pageCount} | Generado automáticamente por Sistema de Estacionamiento Los Portales`,
                148.5,
                203,
                { align: 'center' }
            );
        }

        // Guardar con nombre descriptivo según tipo de reporte
        const fechaCreacion = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
        
        // Mapear tipo de reporte a nombre legible para el archivo
        const nombresReporte = {
            'ingresos-generales': 'Ingresos_Generales',
            'ingresosGenerales': 'Ingresos_Generales',
            'por-fechas': 'Por_Fechas',
            'porFechas': 'Por_Fechas',
            'estadisticos': 'Indicadores_Estadisticos',
            'maximos-minimos': 'Maximos_y_Minimos',
            'maximosMinimos': 'Maximos_y_Minimos',
            'registros-eliminados': 'Registros_Eliminados',
            'registrosEliminados': 'Registros_Eliminados',
            'utilidad-stock': 'Utilidad_y_Stock',
            'utilidadStock': 'Utilidad_y_Stock'
        };
        
        const tipoId = tipoReporte?.id || tipoReporte?.modulo || 'General';
        const nombreTipo = nombresReporte[tipoId] || 'General';
        const nombreArchivo = `Reporte_${nombreTipo}_(${fechaCreacion}).pdf`;
        doc.save(nombreArchivo);

        mostrarNotificacionElegante('PDF exportado exitosamente', 'success');
    } catch (error) {
        console.error('❌ Error al exportar PDF:', error);
        mostrarNotificacionElegante('Error al exportar PDF: ' + error.message, 'error');
    }
}

// ==========================================
// IMPRIMIR REPORTE
// ==========================================
function imprimirReporte() {
    if (!datosReporteGlobal) {
        mostrarNotificacionElegante('No hay datos para imprimir', 'warning');
        return;
    }

    try {
        // Ocultar elementos no imprimibles temporalmente
        const botonesAccion = document.querySelector('.actions-container');
        const header = document.querySelector('.custom-header');
        const filtrosContainer = document.getElementById('filtros-container');
        const tipoReporteContainer = document.getElementById('tipo-reporte-container');
        
        if (botonesAccion) botonesAccion.style.display = 'none';
        if (header) header.style.display = 'none';
        if (filtrosContainer) filtrosContainer.style.display = 'none';
        if (tipoReporteContainer) tipoReporteContainer.style.display = 'none';

        // Agregar estilos de impresión específicos
        const printStyles = document.createElement('style');
        printStyles.id = 'print-styles-temp';
        printStyles.textContent = `
            @media print {
                body {
                    background: white !important;
                    padding: 0;
                    margin: 0;
                }
                .report-card {
                    box-shadow: none !important;
                    page-break-inside: avoid;
                    margin-bottom: 20px;
                }
                .kpi-grid {
                    page-break-inside: avoid;
                }
                .chart-container {
                    page-break-inside: avoid;
                }
                table {
                    page-break-inside: auto;
                }
                tr {
                    page-break-inside: avoid;
                    page-break-after: auto;
                }
                thead {
                    display: table-header-group;
                }
                tfoot {
                    display: table-footer-group;
                }
                .no-print {
                    display: none !important;
                }
                @page {
                    size: A4 landscape;
                    margin: 1cm;
                }
            }
        `;
        document.head.appendChild(printStyles);

        // Mostrar notificación
        mostrarNotificacionElegante('Preparando impresión...', 'info');

        // Esperar un momento para que se apliquen los estilos
        setTimeout(() => {
            // Abrir ventana de impresión
            window.print();

            // Restaurar elementos después de la impresión
            setTimeout(() => {
                if (botonesAccion) botonesAccion.style.display = '';
                if (header) header.style.display = '';
                if (filtrosContainer) filtrosContainer.style.display = '';
                if (tipoReporteContainer) tipoReporteContainer.style.display = '';
                
                // Eliminar estilos temporales
                const tempStyles = document.getElementById('print-styles-temp');
                if (tempStyles) tempStyles.remove();
                
                mostrarNotificacionElegante('Impresión completada', 'success');
            }, 500);
        }, 300);

    } catch (error) {
        console.error('❌ Error al imprimir:', error);
        mostrarNotificacionElegante('Error al imprimir: ' + error.message, 'error');
        
        // Restaurar elementos en caso de error
        const botonesAccion = document.querySelector('.actions-container');
        const header = document.querySelector('.custom-header');
        if (botonesAccion) botonesAccion.style.display = '';
        if (header) header.style.display = '';
    }
}

// ==========================================
// EXPORTAR A EXCEL (CSV)
// ==========================================
function exportarExcel() {
    if (!datosReporteGlobal) {
        mostrarNotificacionElegante('No hay datos para exportar', 'warning');
        return;
    }

    try {
        // Extraer array de registros de la estructura de datos
        let registrosParaExportar = [];
        if (Array.isArray(datosReporteGlobal.data)) {
            registrosParaExportar = datosReporteGlobal.data;
        } else if (datosReporteGlobal.data && datosReporteGlobal.data.registros) {
            registrosParaExportar = datosReporteGlobal.data.registros;
        } else if (datosReporteGlobal.data && datosReporteGlobal.data.data) {
            registrosParaExportar = datosReporteGlobal.data.data;
        }
        
        const datosFiltrados = aplicarFiltrosAdicionales(registrosParaExportar);
        const resumen = datosReporteGlobal.resumen || datosReporteGlobal.data?.resumen || {};

        // Calcular KPIs avanzados (o usar del resumen del backend)
        let tasaOcupacion, ticketPromedio, estadiaPromedio, ingresoDiarioPromedio, promedioMensualVehiculos;
        
        if (datosFiltrados.length > 0) {
            const espaciosTotales = 50;
            const espaciosUtilizados = new Set(datosFiltrados.map(d => d.espacio)).size;
            tasaOcupacion = (espaciosUtilizados / espaciosTotales) * 100;
            
            ticketPromedio = datosFiltrados.reduce((sum, reg) => sum + (Number(reg.total) || 0), 0) / datosFiltrados.length;
            
            let totalMinutos = 0;
            datosFiltrados.forEach(reg => {
                const horas = Number(reg.tiempo_total?.horas || 0);
                const minutos = Number(reg.tiempo_total?.minutos || 0);
                totalMinutos += (horas * 60) + minutos;
            });
            estadiaPromedio = totalMinutos / datosFiltrados.length;
            
            const fechasUnicas = new Set(datosFiltrados.map(reg => {
                if (reg.horaEntrada) return new Date(reg.horaEntrada).toLocaleDateString();
                return null;
            }).filter(f => f !== null));
            const diasUnicos = fechasUnicas.size || 1;
            ingresoDiarioPromedio = (resumen.total_recaudado || resumen.totalIngresos || 0) / diasUnicos;
            
            const fechaInicio = document.getElementById('periodo-inicio').value;
            const fechaFin = document.getElementById('periodo-fin').value;
            const fechaInicioDate = new Date(fechaInicio);
            const fechaFinDate = new Date(fechaFin);
            const diasPeriodo = Math.ceil((fechaFinDate - fechaInicioDate) / (1000 * 60 * 60 * 24)) + 1;
            const mesesPeriodo = diasPeriodo / 30.44;
            promedioMensualVehiculos = Math.round(datosFiltrados.length / (mesesPeriodo || 1));
        } else {
            // Usar valores del resumen del backend
            console.log('🔍 [Excel] Extrayendo KPIs del resumen:', resumen);
            
            // Tasa de ocupación
            tasaOcupacion = resumen.ocupacion?.tasaOcupacion || 0;
            
            // Ticket promedio - calcular desde ticketPromedio por tipo
            if (resumen.ticketPromedio && typeof resumen.ticketPromedio === 'object') {
                const tipos = Object.keys(resumen.ticketPromedio);
                if (tipos.length > 0) {
                    const suma = tipos.reduce((sum, tipo) => {
                        const promedio = resumen.ticketPromedio[tipo]?.promedio || 0;
                        return sum + promedio;
                    }, 0);
                    ticketPromedio = suma / tipos.length;
                }
            }
            
            // Estadía promedio
            estadiaPromedio = resumen.estadia?.promedioMinutos || resumen.estadia?.promedioNormal || 0;
            
            // Ingreso diario promedio
            ingresoDiarioPromedio = resumen.promedioIngresoDiario || 0;
            
            // Promedio mensual de vehículos
            promedioMensualVehiculos = resumen.promedioMensual || 0;
            
            console.log('✅ [Excel] KPIs extraídos:', { tasaOcupacion, ticketPromedio, estadiaPromedio, ingresoDiarioPromedio, promedioMensualVehiculos });
        }
        
        // Asegurar que todos los valores sean números
        tasaOcupacion = Number(tasaOcupacion) || 0;
        ticketPromedio = Number(ticketPromedio) || 0;
        estadiaPromedio = Number(estadiaPromedio) || 0;
        ingresoDiarioPromedio = Number(ingresoDiarioPromedio) || 0;
        promedioMensualVehiculos = Number(promedioMensualVehiculos) || 0;

        // Título del tipo de reporte
        const tituloReporteExcel = datosReporteGlobal.tipoReporte ? datosReporteGlobal.tipoReporte.nombre : 'REPORTE DE INGRESOS';
        
        // Crear CSV con encabezado empresarial
        let csv = 'ESTACIONAMIENTO LOS PORTALES S.A.C.\n';
        csv += 'RUC: 20601234567\n';
        csv += 'Av. Los Portales 123; Lima - Perú\n';
        csv += 'Teléfono: (01) 555-1234 | Email: contacto@losportales.com.pe\n';
        csv += '\n';
        csv += tituloReporteExcel.toUpperCase() + '\n';
        csv += `Fecha de Emisión:,${new Date().toLocaleDateString('es-PE')}\n`;
        const fechaInicio = document.getElementById('periodo-inicio')?.value || '';
        const fechaFin = document.getElementById('periodo-fin')?.value || '';
        csv += `Período:,${formatearFecha(fechaInicio)} - ${formatearFecha(fechaFin)}\n`;
        csv += '\n';
        
        // Extraer valores del resumen con múltiples alternativas
        const totalRegistros = resumen.total_registros || resumen.totalRegistros || 0;
        const totalRecaudado = resumen.total_recaudado || resumen.totalIngresos || 0;
        const horasTotales = resumen.total_horas_estacionamiento || resumen.horasTotales || 0;
        const tarifaPromedio = resumen.promedio_tarifa || resumen.tarifaPromedio || 0;
        
        // KPIs
        csv += 'INDICADORES CLAVE DE RENDIMIENTO\n';
        csv += `Total Registros:,${totalRegistros}\n`;
        csv += `Ingresos Totales:,S/ ${Number(totalRecaudado || 0).toFixed(2)}\n`;
        csv += `Horas Totales:,${Number(horasTotales || 0).toFixed(1)}h\n`;
        csv += `Tarifa Promedio:,S/ ${Number(tarifaPromedio || 0).toFixed(2)}\n`;
        csv += `Tasa de Ocupación:,${Number(tasaOcupacion || 0).toFixed(1)}%\n`;
        csv += `Ticket Promedio:,S/ ${Number(ticketPromedio || 0).toFixed(2)}\n`;
        csv += `Estadía Promedio:,${Math.round(Number(estadiaPromedio || 0))} minutos\n`;
        csv += `Ingreso Diario Promedio:,S/ ${Number(ingresoDiarioPromedio || 0).toFixed(2)}\n`;
        csv += `Promedio Mensual Vehículos:,${Number(promedioMensualVehiculos || 0)}\n`;
        csv += '\n';

        // Tabla de datos
        csv += 'DETALLE DE REGISTROS\n';
        csv += 'N°,Fecha,Cliente,DNI,Placa,Tipo Vehículo,Espacio,Hora Entrada,Hora Salida,Tiempo,Tarifa,Total,Estado,Operario\n';

        datosFiltrados.forEach((registro, index) => {
            const fecha = registro.horaEntrada ? new Date(registro.horaEntrada).toLocaleDateString('es-PE') : '-';
            const horaEntrada = registro.horaEntrada ? new Date(registro.horaEntrada).toLocaleTimeString('es-PE') : '-';
            const horaSalida = registro.horaSalida ? new Date(registro.horaSalida).toLocaleTimeString('es-PE') : '-';

            csv += [
                index + 1,
                fecha,
                `"${registro.nombre_completo || '-'}"`,
                registro.dni || '-',
                registro.placa || '-',
                `"${registro.tipo_vehiculo || '-'}"`,
                registro.espacio || '-',
                horaEntrada,
                horaSalida,
                `"${registro.tiempo_formateado || '-'}"`,
                (registro.tarifa || 0).toFixed(2),
                (registro.total || 0).toFixed(2),
                registro.estado || '-',
                `"${registro.operario_entrada || '-'}"`
            ].join(',') + '\n';
        });

        // Totales finales
        csv += `\n,,,,,,,,,TOTAL GENERAL:,S/ ${Number(totalRecaudado || 0).toFixed(2)}\n`;

        // Descargar
        const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `Reporte_Estacionamiento_${fechaInicio}_${fechaFin}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        mostrarNotificacionElegante('Excel exportado exitosamente', 'success');
    } catch (error) {
        console.error('❌ Error al exportar Excel:', error);
        mostrarNotificacionElegante('Error al exportar Excel: ' + error.message, 'error');
    }
}

// ==========================================
// UTILIDADES
// ==========================================
function formatearFecha(fechaISO) {
    if (!fechaISO) return '-';
    const fecha = new Date(fechaISO);
    return fecha.toLocaleDateString('es-PE', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
    });
}

function formatearFechaCorta(fechaISO) {
    if (!fechaISO) return '-';
    const fecha = new Date(fechaISO);
    return fecha.toLocaleDateString('es-PE', { 
        day: '2-digit', 
        month: 'short'
    });
}

// ==========================================
// CARGAR LOGO COMO BASE64
// ==========================================
function cargarLogoComoBase64() {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        
        img.onload = function() {
            try {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                
                const dataURL = canvas.toDataURL('image/jpeg');
                resolve(dataURL);
            } catch (error) {
                reject(new Error('Error al convertir logo a base64: ' + error.message));
            }
        };
        
        img.onerror = function() {
            reject(new Error('No se pudo cargar el logo'));
        };
        
        // Ruta al logo
        img.src = '../assets/img/losportales.jpeg';
    });
}

// ==========================================
// SISTEMA DE NOTIFICACIONES ELEGANTES
// ==========================================
function mostrarNotificacionElegante(mensaje, tipo = 'info') {
    let container = document.getElementById('notificaciones-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'notificaciones-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 10px;
        `;
        document.body.appendChild(container);
    }

    const configs = {
        success: {
            bg: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
            icon: '✅',
            shadowColor: 'rgba(40, 167, 69, 0.4)'
        },
        error: {
            bg: 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)',
            icon: '❌',
            shadowColor: 'rgba(220, 53, 69, 0.4)'
        },
        warning: {
            bg: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)',
            icon: '⚠️',
            shadowColor: 'rgba(255, 193, 7, 0.4)'
        },
        info: {
            bg: 'linear-gradient(135deg, #17a2b8 0%, #138496 100%)',
            icon: 'ℹ️',
            shadowColor: 'rgba(23, 162, 184, 0.4)'
        }
    };

    const config = configs[tipo] || configs.info;
    const notificacion = document.createElement('div');
    notificacion.style.cssText = `
        background: ${config.bg};
        color: white;
        padding: 1.2rem 1.8rem;
        border-radius: 12px;
        box-shadow: 0 8px 25px ${config.shadowColor};
        display: flex;
        align-items: center;
        gap: 1rem;
        min-width: 300px;
        max-width: 450px;
        font-weight: 600;
        font-size: 1rem;
        animation: slideInRight 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        cursor: pointer;
        transition: transform 0.2s ease, box-shadow 0.2s ease;
    `;

    notificacion.innerHTML = `
        <span style="font-size: 1.8rem; flex-shrink: 0;">${config.icon}</span>
        <span style="flex: 1;">${mensaje}</span>
        <button style="
            background: rgba(255, 255, 255, 0.2);
            border: none;
            color: white;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.2rem;
            transition: background 0.2s ease;
        " onclick="this.parentElement.remove()">×</button>
    `;

    notificacion.addEventListener('mouseenter', () => {
        notificacion.style.transform = 'translateX(-5px)';
        notificacion.style.boxShadow = `0 12px 35px ${config.shadowColor}`;
    });

    notificacion.addEventListener('mouseleave', () => {
        notificacion.style.transform = 'translateX(0)';
        notificacion.style.boxShadow = `0 8px 25px ${config.shadowColor}`;
    });

    container.appendChild(notificacion);

    setTimeout(() => {
        if (notificacion.parentElement) {
            notificacion.style.animation = 'slideOutRight 0.4s ease-out';
            setTimeout(() => notificacion.remove(), 400);
        }
    }, 4000);
}

// Agregar animaciones CSS
if (!document.getElementById('notificaciones-styles')) {
    const style = document.createElement('style');
    style.id = 'notificaciones-styles';
    style.textContent = `
        @keyframes slideInRight {
            from {
                opacity: 0;
                transform: translateX(400px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
        
        @keyframes slideOutRight {
            from {
                opacity: 1;
                transform: translateX(0);
            }
            to {
                opacity: 0;
                transform: translateX(400px);
            }
        }
    `;
    document.head.appendChild(style);
}

// ==========================================
// FUNCIÓN AUXILIAR: MOSTRAR/OCULTAR SPINNER
// ==========================================
function mostrarSpinner(mostrar) {
    const spinner = document.getElementById('loading-spinner');
    const kpiContainer = document.getElementById('kpi-container');
    
    if (mostrar) {
        spinner.style.display = 'block';
        kpiContainer.style.display = 'none';
    } else {
        spinner.style.display = 'none';
    }
}

// ==========================================
// FUNCIÓN AUXILIAR: GENERAR GRÁFICOS DINÁMICOS
// ==========================================
function generarGraficos(datos, tiposGraficos) {
    console.log('📈 Generando gráficos:', tiposGraficos);
    
    // Validar que tiposGraficos sea un array
    if (!Array.isArray(tiposGraficos)) {
        console.warn('⚠️ No se especificaron tipos de gráficos o formato incorrecto');
        return;
    }
    
    tiposGraficos.forEach(tipo => {
        switch(tipo) {
            case 'tipoVehiculo':
                generarGraficoTipoVehiculo(datos.data);
                break;
            case 'ingresosDia':
                generarGraficoIngresosPorDia(datos.data);
                break;
            case 'operarios':
                generarGraficoOperarios(datos.data);
                break;
            case 'entradaSalida':
                if (datos.analisisFechas) {
                    crearGraficoEntradaSalida(datos.analisisFechas);
                }
                break;
            case 'tendenciaFechas':
                if (datos.analisisFechas) {
                    generarGraficoIngresosPorDia(datos.analisisFechas.comparativo);
                }
                break;
            case 'ocupacionHora':
                if (datos.estadisticas) {
                    generarGraficoOcupacionHora(datos.estadisticas.ocupacion);
                }
                break;
            case 'distribucionEstadia':
                if (datos.estadisticas) {
                    crearGraficoDistribucionEstadia(datos.estadisticas.estadia);
                }
                break;
            case 'tendencias':
                if (datos.estadisticas) {
                    crearGraficoTendencias(datos.estadisticas.tendencias);
                }
                break;
            case 'comparativoExtremos':
                if (datos.extremos) {
                    crearGraficoComparativoExtremos(datos.extremos);
                }
                break;
            case 'rankingOperarios':
                if (datos.extremos) {
                    crearGraficoRankingOperarios(datos.extremos.operarios);
                }
                break;
            case 'rentabilidadEspacios':
                if (datos.analisisUtilidad) {
                    crearGraficoRentabilidadEspacios(datos.analisisUtilidad.espacios);
                }
                break;
            case 'disponibilidad':
                if (datos.analisisUtilidad) {
                    crearGraficoDisponibilidad(datos.analisisUtilidad.disponibilidad);
                }
                break;
            case 'proyecciones':
                if (datos.analisisUtilidad) {
                    crearGraficoProyecciones(datos.analisisUtilidad.rentabilidad);
                }
                break;
        }
    });
}

// ==========================================
// GRÁFICOS ADICIONALES PARA NUEVOS MÓDULOS
// ==========================================

// Gráfico de Entrada/Salida
function crearGraficoEntradaSalida(analisisFechas) {
    const ctx = document.getElementById('chart-ingresos-tiempo')?.getContext('2d');
    if (!ctx) return;
    
    if (chartInstances['ingresos-tiempo']) {
        chartInstances['ingresos-tiempo'].destroy();
    }
    
    const fechas = analisisFechas.comparativo.map(c => c.fecha);
    const entradas = analisisFechas.comparativo.map(c => c.entradas);
    const salidas = analisisFechas.comparativo.map(c => c.salidas);
    
    chartInstances['ingresos-tiempo'] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: fechas,
            datasets: [
                {
                    label: 'Entradas',
                    data: entradas,
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Salidas',
                    data: salidas,
                    borderColor: '#dc3545',
                    backgroundColor: 'rgba(220, 53, 69, 0.1)',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                title: { display: true, text: 'Entradas vs Salidas' },
                legend: { display: true }
            }
        }
    });
}

// Gráfico de Ocupación por Hora
function crearGraficoOcupacionHora(ocupacion) {
    const ctx = document.getElementById('chart-tipo-vehiculo')?.getContext('2d');
    if (!ctx) return;
    
    if (chartInstances['tipo-vehiculo']) {
        chartInstances['tipo-vehiculo'].destroy();
    }
    
    chartInstances['tipo-vehiculo'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Array.from({length: 24}, (_, i) => `${i}:00`),
            datasets: [{
                label: 'Vehículos por Hora',
                data: ocupacion.ocupacionPorHora,
                backgroundColor: 'rgba(17, 68, 136, 0.7)',
                borderColor: '#114488',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: { display: true, text: 'Ocupación por Hora del Día' }
            }
        }
    });
}

// Gráfico de Distribución de Estadía
function crearGraficoDistribucionEstadia(estadia) {
    const ctx = document.getElementById('chart-operarios')?.getContext('2d');
    if (!ctx) return;
    
    if (chartInstances['operarios']) {
        chartInstances['operarios'].destroy();
    }
    
    const rangos = Object.keys(estadia.distribucion);
    const valores = Object.values(estadia.distribucion);
    
    chartInstances['operarios'] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: rangos,
            datasets: [{
                data: valores,
                backgroundColor: [
                    '#FF6384',
                    '#36A2EB',
                    '#FFCE56',
                    '#4BC0C0',
                    '#9966FF'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: { display: true, text: 'Distribución de Estadías' }
            }
        }
    });
}

// ==========================================
// GRÁFICOS FALTANTES PARA MÓDULOS AVANZADOS
// ==========================================

// Gráfico de Tendencias Semanales
function crearGraficoTendencias(tendencias) {
    const ctx = document.getElementById('chart-ingresos-tiempo')?.getContext('2d');
    if (!ctx) return;
    
    if (chartInstances['ingresos-tiempo']) {
        chartInstances['ingresos-tiempo'].destroy();
    }
    
    const semanas = Object.keys(tendencias);
    const registros = semanas.map(s => tendencias[s].registros);
    const ingresos = semanas.map(s => tendencias[s].ingresos);
    
    chartInstances['ingresos-tiempo'] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: semanas,
            datasets: [
                {
                    label: 'Registros',
                    data: registros,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    yAxisID: 'y',
                    tension: 0.4
                },
                {
                    label: 'Ingresos (S/)',
                    data: ingresos,
                    borderColor: '#f093fb',
                    backgroundColor: 'rgba(240, 147, 251, 0.1)',
                    yAxisID: 'y1',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                title: { display: true, text: 'Tendencias Semanales' }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: { display: true, text: 'Registros' }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: { display: true, text: 'Ingresos (S/)' },
                    grid: {
                        drawOnChartArea: false,
                    }
                }
            }
        }
    });
}

// Gráfico Comparativo de Extremos (Máximos y Mínimos)
function crearGraficoComparativoExtremos(extremos) {
    const ctx = document.getElementById('chart-tipo-vehiculo')?.getContext('2d');
    if (!ctx) return;
    
    if (chartInstances['tipo-vehiculo']) {
        chartInstances['tipo-vehiculo'].destroy();
    }
    
    const labels = ['Día con Mayor Ingreso', 'Día con Menor Ingreso', 'Promedio'];
    const valores = [
        extremos.ingresos.diaMaximo?.monto || 0,
        extremos.ingresos.diaMinimo?.monto || 0,
        extremos.ingresos.promedio || 0
    ];
    
    chartInstances['tipo-vehiculo'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Ingresos (S/)',
                data: valores,
                backgroundColor: [
                    '#28a745',
                    '#dc3545',
                    '#ffc107'
                ],
                borderColor: [
                    '#218838',
                    '#bd2130',
                    '#e0a800'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: { display: true, text: 'Comparativo de Ingresos: Máximo vs Mínimo' }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Monto (S/)' }
                }
            }
        }
    });
}

// Gráfico de Ranking de Operarios
function crearGraficoRankingOperarios(operariosData) {
    const ctx = document.getElementById('chart-operarios')?.getContext('2d');
    if (!ctx) return;
    
    if (chartInstances['operarios']) {
        chartInstances['operarios'].destroy();
    }
    
    const ranking = operariosData.ranking || [];
    const top10 = ranking.slice(0, 10);
    
    chartInstances['operarios'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: top10.map(op => op.nombre),
            datasets: [{
                label: 'Ingresos Generados (S/)',
                data: top10.map(op => op.ingresos),
                backgroundColor: 'rgba(240, 147, 251, 0.7)',
                borderColor: '#f093fb',
                borderWidth: 1
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            plugins: {
                title: { display: true, text: 'Ranking de Operarios por Ingresos' }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    title: { display: true, text: 'Ingresos (S/)' }
                }
            }
        }
    });
}

// Gráfico de Rentabilidad por Espacios
function crearGraficoRentabilidadEspacios(espacios) {
    const ctx = document.getElementById('chart-ingresos-tiempo')?.getContext('2d');
    if (!ctx) return;
    
    if (chartInstances['ingresos-tiempo']) {
        chartInstances['ingresos-tiempo'].destroy();
    }
    
    const espaciosArray = Object.entries(espacios)
        .map(([codigo, datos]) => ({ codigo, ...datos }))
        .sort((a, b) => b.ingresos - a.ingresos)
        .slice(0, 15); // Top 15 espacios
    
    chartInstances['ingresos-tiempo'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: espaciosArray.map(e => e.codigo),
            datasets: [{
                label: 'Ingresos (S/)',
                data: espaciosArray.map(e => e.ingresos),
                backgroundColor: 'rgba(102, 126, 234, 0.7)',
                borderColor: '#667eea',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: { display: true, text: 'Top 15 Espacios por Rentabilidad' }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Ingresos (S/)' }
                }
            }
        }
    });
}

// Gráfico de Disponibilidad Actual
function crearGraficoDisponibilidad(disponibilidad) {
    const ctx = document.getElementById('chart-tipo-vehiculo')?.getContext('2d');
    if (!ctx) return;
    
    if (chartInstances['tipo-vehiculo']) {
        chartInstances['tipo-vehiculo'].destroy();
    }
    
    chartInstances['tipo-vehiculo'] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Espacios Ocupados', 'Espacios Libres'],
            datasets: [{
                data: [disponibilidad.espaciosOcupados, disponibilidad.espaciosLibres],
                backgroundColor: [
                    '#dc3545',
                    '#28a745'
                ],
                borderColor: [
                    '#bd2130',
                    '#218838'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: { 
                    display: true, 
                    text: `Disponibilidad: ${disponibilidad.porcentajeDisponibilidad}% Libre` 
                },
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Gráfico de Proyecciones de Ingresos
function crearGraficoProyecciones(rentabilidad) {
    const ctx = document.getElementById('chart-operarios')?.getContext('2d');
    if (!ctx) return;
    
    if (chartInstances['operarios']) {
        chartInstances['operarios'].destroy();
    }
    
    chartInstances['operarios'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Ingresos Totales', 'Promedio Diario', 'Proyección Mensual', 'Margen Estimado'],
            datasets: [{
                label: 'Monto (S/)',
                data: [
                    rentabilidad.totalIngresos,
                    parseFloat(rentabilidad.ingresoDiarioPromedio),
                    parseFloat(rentabilidad.ingresoMensualProyectado),
                    parseFloat(rentabilidad.margenEstimado)
                ],
                backgroundColor: [
                    'rgba(102, 126, 234, 0.7)',
                    'rgba(75, 192, 192, 0.7)',
                    'rgba(255, 206, 86, 0.7)',
                    'rgba(40, 167, 69, 0.7)'
                ],
                borderColor: [
                    '#667eea',
                    '#4bc0c0',
                    '#ffce56',
                    '#28a745'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: { display: true, text: 'Análisis Financiero y Proyecciones' }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Monto (S/)' }
                }
            }
        }
    });
}

// ==========================================
// NOTA: Las funciones de filtros se encuentran en filtros-reportes.js
// - cambiarTipoFiltroFecha()
// - limpiarFiltros()
// - obtenerParametrosFiltroFecha()
// - obtenerDescripcionPeriodo()
// ==========================================

console.log('✅ Sistema de reportes cargado correctamente');

