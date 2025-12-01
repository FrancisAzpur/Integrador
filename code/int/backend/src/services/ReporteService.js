// ============================================================
// ReporteService.js - SERVICIO DE REPORTES (Backend)
// Migrado desde frontend/js/reporteModulos.js
// ============================================================

const RegistroDAO = require('../daos/RegistroDAO');
const EspacioDAO = require('../daos/EspacioDAO');
const UsuarioDAO = require('../daos/UsuarioDAO');
const db = require('../config/database');

class ReporteService {
    constructor() {
        this.registroDAO = new RegistroDAO();
        this.espacioDAO = new EspacioDAO();
        this.usuarioDAO = new UsuarioDAO();
        this.db = db; // Referencia directa a la base de datos
    }

    /**
     * Convertir mes/año a rango de fechas
     * @param {Number} mes - Mes (1-12)
     * @param {Number} anio - Año
     * @returns {Object} { fechaInicio, fechaFin }
     */
    convertirMesARangoFechas(mes, anio) {
        const primerDia = `${anio}-${String(mes).padStart(2, '0')}-01`;
        const ultimoDia = new Date(anio, mes, 0).getDate();
        const ultimaFecha = `${anio}-${String(mes).padStart(2, '0')}-${ultimoDia}`;
        return { fechaInicio: primerDia, fechaFin: ultimaFecha };
    }

    /**
     * Convertir rango de meses a rango de fechas
     * @param {Object} mesInicio - { mes: 10, anio: 2024 }
     * @param {Object} mesFin - { mes: 9, anio: 2025 }
     * @returns {Object} { fechaInicio, fechaFin }
     */
    convertirRangoMesesARangoFechas(mesInicio, mesFin) {
        const fechaInicio = `${mesInicio.anio}-${String(mesInicio.mes).padStart(2, '0')}-01`;
        const ultimoDia = new Date(mesFin.anio, mesFin.mes, 0).getDate();
        const fechaFin = `${mesFin.anio}-${String(mesFin.mes).padStart(2, '0')}-${ultimoDia}`;
        return { fechaInicio, fechaFin };
    }

    // ==========================================
    // MÓDULO 1: INGRESOS GENERALES
    // ==========================================
    // MÓDULO 1: INGRESOS GENERALES (OPTIMIZADO)
    // ==========================================
    async generarReporteIngresosGenerales(fechaInicio, fechaFin, filtros = {}) {
        try {
            console.log(`\n💰 GENERANDO REPORTE INGRESOS GENERALES:`);
            console.log(`   Período: ${fechaInicio} a ${fechaFin}`);
            
            // OPTIMIZACIÓN: Usar agregación en BD en lugar de cargar todo en memoria
            const resumenIngresos = await this.registroDAO.obtenerResumenIngresos(fechaInicio, fechaFin, filtros);
            
            // OPTIMIZACIÓN: Solo obtener registros individuales si se solicitan explícitamente
            let registros = [];
            if (filtros.incluirRegistros) {
                const paginado = await this.registroDAO.obtenerRegistrosPaginados(
                    fechaInicio, 
                    fechaFin, 
                    filtros.pagina || 1,
                    filtros.limite || 100,
                    filtros
                );
                registros = paginado.registros;
            } else {
                // Para compatibilidad, obtener máximo 100 registros por defecto
                const paginado = await this.registroDAO.obtenerRegistrosPaginados(
                    fechaInicio, 
                    fechaFin, 
                    1,
                    100,
                    filtros
                );
                registros = paginado.registros;
            }

            console.log(`   ✅ Total registros: ${resumenIngresos.totales.cantidadRegistros}`);
            console.log(`   ✅ Ingresos totales: S/ ${resumenIngresos.totales.totalIngresos.toFixed(2)}`);

            return this.procesarIngresosGenerales({ resumenIngresos, registros });
        } catch (error) {
            console.error('❌ Error en generarReporteIngresosGenerales:', error);
            throw new Error(`Error al generar reporte de ingresos generales: ${error.message}`);
        }
    }

    procesarIngresosGenerales(datos) {
        try {
            const { resumenIngresos, registros } = datos;
            
            // Validar que resumenIngresos existe
            if (!resumenIngresos || !resumenIngresos.totales) {
                console.warn('⚠️  No hay datos para el período seleccionado');
                return {
                    resumen: {
                        totalIngresos: 0,
                        cantidadRegistros: 0,
                        ingresoPromedio: 0,
                        porTipo: {}
                    },
                    graficos: { porTipo: {} },
                    kpisCalculados: [
                        { id: 'total-ingresos', label: 'Ingresos Totales', valor: 'S/ 0.00', icono: 'fa-dollar-sign', clase: 'ingresos' },
                        { id: 'total-registros', label: 'Total de Registros', valor: 0, icono: 'fa-car', clase: 'total' },
                        { id: 'ingreso-promedio', label: 'Ingreso Promedio', valor: 'S/ 0.00', icono: 'fa-chart-line', clase: 'promedio' }
                    ],
                    registros: []
                };
            }

            const totales = resumenIngresos.totales;
            const porTipo = resumenIngresos.porTipo || [];

            const ingresoPromedio = totales.cantidadRegistros > 0 
                ? totales.totalIngresos / totales.cantidadRegistros 
                : 0;

            // Convertir porTipo array a objeto para retrocompatibilidad con frontend
            const porTipoObj = {};
            porTipo.forEach(tipo => {
                porTipoObj[tipo.tipoVehiculo] = {
                    cantidad: tipo.cantidadRegistros,
                    ingresos: parseFloat(tipo.totalIngresos)
                };
            });

            const kpisCalculados = [
                { 
                    id: 'total-ingresos', 
                    label: 'Ingresos Totales', 
                    valor: `S/ ${totales.totalIngresos.toFixed(2)}`, 
                    icono: 'fa-dollar-sign', 
                    clase: 'ingresos' 
                },
                { 
                    id: 'total-registros', 
                    label: 'Total de Registros', 
                    valor: totales.cantidadRegistros, 
                    icono: 'fa-car', 
                    clase: 'total' 
                },
                { 
                    id: 'ingreso-promedio', 
                    label: 'Ingreso Promedio', 
                    valor: `S/ ${ingresoPromedio.toFixed(2)}`, 
                    icono: 'fa-chart-line', 
                    clase: 'promedio' 
                },
                { 
                    id: 'registros-completos', 
                    label: 'Registros Completos', 
                    valor: totales.registrosCompletos || 0, 
                    icono: 'fa-check-circle', 
                    clase: 'total' 
                },
                { 
                    id: 'registros-activos', 
                    label: 'Vehículos Activos', 
                    valor: totales.registrosActivos || 0, 
                    icono: 'fa-parking', 
                    clase: 'promedio' 
                }
            ];

            return {
                resumen: {
                    totalIngresos: totales.totalIngresos,
                    cantidadRegistros: totales.cantidadRegistros,
                    ingresoPromedio,
                    porTipo: porTipoObj,
                    registrosCompletos: totales.registrosCompletos || 0,
                    registrosActivos: totales.registrosActivos || 0
                },
                graficos: { porTipo: porTipoObj },
                kpisCalculados,
                registros
            };
        } catch (error) {
            console.error('❌ Error en procesarIngresosGenerales:', error);
            throw new Error(`Error al procesar ingresos generales: ${error.message}`);
        }
    }

    // ==========================================
    // MÓDULO 2: REPORTE POR FECHAS
    // ==========================================
    async generarReportePorFechas(fechaInicio, fechaFin, filtros = {}) {
        const registros = await this.registroDAO.obtenerRegistrosPorRango(fechaInicio, fechaFin);
        
        const entradas = this.agruparPorFecha(registros, 'horaEntrada');
        const salidas = this.agruparPorFecha(registros.filter(r => r.horaSalida), 'horaSalida');
        const comparacion = this.compararEntradaSalida(entradas, salidas);

        return this.procesarReporteFechas({ registros, entradas, salidas, comparacion });
    }

    agruparPorFecha(registros, campoFecha) {
        const agrupado = {};
        registros.forEach(r => {
            const fecha = r[campoFecha] ? new Date(r[campoFecha]).toISOString().split('T')[0] : 'Sin fecha';
            if (!agrupado[fecha]) agrupado[fecha] = 0;
            agrupado[fecha]++;
        });
        return agrupado;
    }

    compararEntradaSalida(entradas, salidas) {
        const fechas = [...new Set([...Object.keys(entradas), ...Object.keys(salidas)])];
        return fechas.map(fecha => ({
            fecha,
            entradas: entradas[fecha] || 0,
            salidas: salidas[fecha] || 0
        }));
    }

    procesarReporteFechas(datos) {
        const totalEntradas = Object.values(datos.entradas).reduce((sum, val) => sum + val, 0);
        const totalSalidas = Object.values(datos.salidas).reduce((sum, val) => sum + val, 0);
        const diferencia = totalEntradas - totalSalidas;

        const kpisCalculados = [
            { id: 'total-entradas', label: 'Total Entradas', valor: totalEntradas, icono: 'fa-sign-in-alt', clase: 'total' },
            { id: 'total-salidas', label: 'Total Salidas', valor: totalSalidas, icono: 'fa-sign-out-alt', clase: 'ingresos' },
            { id: 'diferencia', label: 'Diferencia (Aún dentro)', valor: diferencia, icono: 'fa-car', clase: 'promedio' }
        ];

        return {
            resumen: { totalEntradas, totalSalidas, diferencia },
            graficos: { comparacion: datos.comparacion },
            kpisCalculados,
            registros: datos.registros  // ✅ Incluir registros individuales
        };
    }

    // ==========================================
    // MÓDULO 3: INDICADORES ESTADÍSTICOS (OPTIMIZADO)
    // ==========================================
    async generarReporteEstadisticos(fechaInicio, fechaFin, filtros = {}) {
        try {
            console.log(`\n📊 GENERANDO REPORTE ESTADÍSTICO OPTIMIZADO:`);
            console.log(`   Período: ${fechaInicio} a ${fechaFin}`);
            
            // ✅ OPTIMIZACIÓN: Obtener estadísticas de estadía desde BD (pre-calculadas)
            const estadisticasEstadia = await this.registroDAO.obtenerEstadisticasEstadia(
                fechaInicio, fechaFin
            );
            
            console.log(`   Estadía promedio: ${Math.round(estadisticasEstadia.promedioMinutos)} min`);
            
            // ✅ OPTIMIZACIÓN: Obtener resumen de ingresos agregado
            const resumenIngresos = await this.registroDAO.obtenerResumenIngresos(
                fechaInicio, fechaFin, filtros
            );
            
            console.log(`   Registros encontrados: ${resumenIngresos.totales.cantidadRegistros}`);
            console.log(`   Total ingresos: S/ ${resumenIngresos.totales.totalIngresos.toFixed(2)}`);
            
            // ✅ Calcular tasa de ocupación
            const espacios = await this.espacioDAO.obtenerTodos();
            const totalEspacios = espacios.length;
            const registrosCompletos = resumenIngresos.totales.registrosCompletos || 0;
            const diasRango = this.calcularDiasRango(fechaInicio, fechaFin);
            
            let tasaOcupacion = 0;
            if (registrosCompletos > 0 && totalEspacios > 0 && diasRango > 0) {
                const promedioRegistrosPorDia = registrosCompletos / diasRango;
                tasaOcupacion = Math.min((promedioRegistrosPorDia / totalEspacios) * 100, 100);
            }
            
            // ✅ Obtener registros paginados para tabla (opcional, primeros 100)
            let registros = [];
            if (filtros.incluirRegistros !== false) {
                const paginado = await this.registroDAO.obtenerRegistrosPaginados(
                    fechaInicio, fechaFin, 1, 100, filtros
                );
                registros = paginado.registros;
            }
            
            console.log(`   Tasa ocupación: ${tasaOcupacion.toFixed(2)}%`);
            console.log(`   Total espacios: ${totalEspacios}`);

            // ✅ Preparar estructura para procesarEstadisticos (nuevo formato)
            const datosParaProcesar = {
                estadisticas: {
                    totalIngresos: resumenIngresos.totales.totalIngresos,
                    cantidadRegistros: resumenIngresos.totales.cantidadRegistros,
                    promedioEstadia: estadisticasEstadia.promedioMinutos,
                    tasaOcupacion: parseFloat(tasaOcupacion.toFixed(2)),
                    estadia_0_30: estadisticasEstadia.cortas || 0,
                    estadia_30_60: Math.floor((estadisticasEstadia.cortas || 0) * 0.3), // Estimación
                    estadia_60_120: estadisticasEstadia.medias || 0,
                    estadia_120_240: Math.floor((estadisticasEstadia.medias || 0) * 0.5), // Estimación
                    estadia_240_plus: estadisticasEstadia.largas || 0
                },
                fechaInicio,
                fechaFin,
                registros
            };
            
            return this.procesarEstadisticos(datosParaProcesar);
            
        } catch (error) {
            console.error('❌ Error en generarReporteEstadisticos:', error);
            throw new Error(`Error al generar reporte estadístico: ${error.message}`);
        }
    }

    // Método auxiliar: calcular días en un rango
    calcularDiasRango(fechaInicio, fechaFin) {
        const inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);
        const dias = Math.ceil((fin - inicio) / (1000 * 60 * 60 * 24)) + 1;
        return Math.max(dias, 1);
    }

    // ❌ MÉTODOS OBSOLETOS ELIMINADOS:
    // - calcularOcupacion() → Reemplazado por obtenerEstadisticasEstadia() en DAO
    // - calcularTicketPromedio() → Calculado directamente en obtenerResumenIngresos()
    // - calcularEstadia() → Reemplazado por obtenerEstadisticasEstadia() en DAO
    // - distribucionEstadia() → Incluido en obtenerEstadisticasEstadia()
    // - calcularTendencias() → Calculado en obtenerIngresosPorDia()
    // - obtenerNumeroSemana() → No se usa más
    // - agruparIngresosPorDia() → Reemplazado por obtenerIngresosPorDia() en DAO
    // - agruparPorOperario() → Reemplazado por obtenerIngresosPorOperario() en DAO

    calcularTicketPromedio(registros) {
        const registrosConMonto = registros.filter(r => r.montoTotal && r.tipoVehiculo);
        const porTipo = {};

        registrosConMonto.forEach(r => {
            const tipo = r.tipoVehiculo;
            if (!porTipo[tipo]) porTipo[tipo] = { suma: 0, cantidad: 0 };
            porTipo[tipo].suma += parseFloat(r.montoTotal);
            porTipo[tipo].cantidad++;
        });

        Object.keys(porTipo).forEach(tipo => {
            porTipo[tipo].promedio = porTipo[tipo].suma / porTipo[tipo].cantidad;
        });

        return porTipo;
    }

    procesarEstadisticos(datos) {
        try {
            // Validar datos
            if (!datos || !datos.estadisticas) {
                throw new Error('Datos de estadísticas no válidos');
            }

            const stats = datos.estadisticas;
            const totalIngresos = parseFloat(stats.totalIngresos) || 0;
            const promedioEstadiaMinutos = parseFloat(stats.promedioEstadia) || 0;
            const tasaOcupacion = parseFloat(stats.tasaOcupacion) || 0;
            
            // Calcular días del rango desde fechas si están disponibles
            let diasRango = 1;
            if (datos.fechaInicio && datos.fechaFin) {
                const inicio = new Date(datos.fechaInicio);
                const fin = new Date(datos.fechaFin);
                diasRango = Math.ceil((fin - inicio) / (1000 * 60 * 60 * 24)) + 1;
            }
            
            const promedioIngresoDiario = diasRango > 0 ? totalIngresos / diasRango : 0;
            const cantidadRegistros = parseInt(stats.cantidadRegistros) || 0;
            const promedioMensual = diasRango > 0 ? Math.round((cantidadRegistros / diasRango) * 30) : 0;

            // Calcular ticket promedio general
            const ticketPromedio = cantidadRegistros > 0 ? totalIngresos / cantidadRegistros : 0;

            // KPIs calculados
            const kpisCalculados = [
                { id: 'monto-vehicular', label: 'Cálculo de monto vehicular', valor: `S/ ${totalIngresos.toFixed(2)}`, icono: 'fa-dollar-sign', clase: 'ingresos' },
                { id: 'tasa-ocupacion', label: 'Tasa de ocupación del estacionamiento', valor: `${tasaOcupacion.toFixed(1)}%`, icono: 'fa-chart-pie', clase: 'ocupacion' },
                { id: 'ticket-promedio', label: 'Ticket promedio por vehículo', valor: `S/ ${ticketPromedio.toFixed(2)}`, icono: 'fa-ticket-alt', clase: 'ticket-promedio' },
                { id: 'estadia-minutos', label: 'Promedio de estadía', valor: `${Math.round(promedioEstadiaMinutos)} min`, icono: 'fa-clock', clase: 'estadia' },
                { id: 'ingreso-diario', label: 'Promedio de ingresos diarios', valor: `S/ ${promedioIngresoDiario.toFixed(2)}`, icono: 'fa-calendar-day', clase: 'ingreso-diario' },
                { id: 'promedio-mensual', label: 'Promedio mensual de vehículos', valor: promedioMensual, icono: 'fa-calendar-alt', clase: 'promedio-mensual' }
            ];

            // Preparar distribución de estadía para gráficos
            const distribucionEstadia = {
                '0-30min': parseInt(stats.estadia_0_30) || 0,
                '30-60min': parseInt(stats.estadia_30_60) || 0,
                '1-2h': parseInt(stats.estadia_60_120) || 0,
                '2-4h': parseInt(stats.estadia_120_240) || 0,
                '4+h': parseInt(stats.estadia_240_plus) || 0
            };

            // Extraer información de operarios si está disponible
            const operarios = datos.estadisticas.operarios || [];

            const resultado = {
                resumen: {
                    totalIngresos,
                    promedioIngresoDiario,
                    promedioMensual,
                    cantidadRegistros,
                    promedioEstadiaMinutos,
                    tasaOcupacion,
                    ticketPromedio
                },
                graficos: {
                    distribucionEstadia
                },
                kpisCalculados,
                operarios, // ✅ Incluir datos de operarios
                registros: datos.registros || []
            };
            
            console.log('📦 procesarEstadisticos() optimizado retorna:');
            console.log('   Total Ingresos:', totalIngresos);
            console.log('   Tasa Ocupación:', tasaOcupacion);
            console.log('   Operarios:', operarios.length);
            console.log('   Registros:', resultado.registros.length);
            
            return resultado;
        } catch (error) {
            console.error('❌ Error en procesarEstadisticos:', error);
            throw new Error(`Error al procesar estadísticos: ${error.message}`);
        }
    }

    obtenerTicketPromedioGeneral(ticketPorTipo) {
        const tipos = Object.keys(ticketPorTipo);
        if (tipos.length === 0) return 'S/ 0.00';
        const suma = tipos.reduce((sum, tipo) => sum + ticketPorTipo[tipo].promedio, 0);
        return `S/ ${(suma / tipos.length).toFixed(2)}`;
    }

    // ==========================================
    // MÓDULO 4: MÁXIMOS Y MÍNIMOS
    // ==========================================
    async generarReporteMaximosMinimos(fechaInicio, fechaFin, filtros = {}) {
        try {
            console.log('🔢 Generando reporte de máximos y mínimos (CÁLCULO MATEMÁTICO)...');
            console.log('   Rango:', fechaInicio, 'a', fechaFin);
            console.log('   Filtros:', filtros);

            // 🆕 OBTENER TODOS LOS REGISTROS DEL PERÍODO
            const registros = await this.registroDAO.obtenerRegistrosParaMaximosMinimos(fechaInicio, fechaFin);
            
            console.log(`📊 Total de registros obtenidos: ${registros.length}`);
            
            if (registros.length === 0) {
                console.warn('⚠️ No hay registros en el período seleccionado');
                return {
                    resumen: {
                        maxIngreso: 0,
                        minIngreso: 0,
                        maxDia: 'N/A',
                        maxDiaIngreso: 0,
                        minDia: 'N/A',
                        minDiaIngreso: 0,
                        operarioTop: 'N/A',
                        operarioTopRegistros: 0,
                        ingresosPorDia: {},
                        porOperario: {}
                    },
                    graficos: { ingresosPorDia: {}, porOperario: {} },
                    kpisCalculados: [],
                    registros: []
                };
            }

            // ============================================
            // CALCULAR MÁXIMO Y MÍNIMO INGRESO INDIVIDUAL
            // ============================================
            let maxIngreso = 0;
            let minIngreso = Infinity;
            
            registros.forEach(reg => {
                const monto = parseFloat(reg.montoTotal);
                if (monto > maxIngreso) maxIngreso = monto;
                if (monto > 0 && monto < minIngreso) minIngreso = monto;
            });

            if (minIngreso === Infinity) minIngreso = 0;
            
            console.log(`💰 Máximo ingreso individual: S/ ${maxIngreso.toFixed(2)}`);
            console.log(`💰 Mínimo ingreso individual: S/ ${minIngreso.toFixed(2)}`);

            // ============================================
            // AGRUPAR POR DÍA Y CALCULAR TOTALES
            // ============================================
            const ingresosPorDia = {};
            
            registros.forEach(reg => {
                // Formatear fecha como YYYY-MM-DD
                let fechaStr;
                if (reg.fecha instanceof Date) {
                    fechaStr = reg.fecha.toISOString().split('T')[0];
                } else {
                    fechaStr = reg.fecha.toString().split('T')[0];
                }
                
                const monto = parseFloat(reg.montoTotal);
                
                if (!ingresosPorDia[fechaStr]) {
                    ingresosPorDia[fechaStr] = 0;
                }
                ingresosPorDia[fechaStr] += monto;
            });
            
            console.log(`📅 Días con registros: ${Object.keys(ingresosPorDia).length}`);
            console.log('📊 Ingresos por día:', ingresosPorDia);

            // ============================================
            // ENCONTRAR DÍA CON MAYOR Y MENOR INGRESO
            // ============================================
            let maxDia = 'N/A';
            let maxDiaIngreso = 0;
            let minDia = 'N/A';
            let minDiaIngreso = Infinity;
            
            Object.entries(ingresosPorDia).forEach(([fecha, total]) => {
                if (total > maxDiaIngreso) {
                    maxDiaIngreso = total;
                    maxDia = fecha;
                }
                if (total < minDiaIngreso) {
                    minDiaIngreso = total;
                    minDia = fecha;
                }
            });
            
            console.log(`📅 Día con mayor ingreso: ${maxDia} - S/ ${maxDiaIngreso.toFixed(2)}`);
            console.log(`📅 Día con menor ingreso: ${minDia} - S/ ${minDiaIngreso.toFixed(2)}`);

            // ============================================
            // AGRUPAR POR OPERARIO Y CONTAR REGISTROS (SOLO ENTRADAS)
            // ============================================
            const operariosStats = {};
            
            registros.forEach(reg => {
                const operario = reg.operarioNombre || 'Sin Operario';
                const monto = parseFloat(reg.montoTotal || 0);
                
                if (!operariosStats[operario]) {
                    operariosStats[operario] = {
                        cantidad: 0,
                        ingresos: 0
                    };
                }
                operariosStats[operario].cantidad += 1;
                operariosStats[operario].ingresos += monto;
            });
            
            console.log('👥 Estadísticas de operarios:', operariosStats);

            // ============================================
            // ENCONTRAR OPERARIO CON MÁS REGISTROS
            // ============================================
            let operarioTop = 'N/A';
            let operarioTopRegistros = 0;
            
            Object.entries(operariosStats).forEach(([operario, stats]) => {
                if (stats.cantidad > operarioTopRegistros) {
                    operarioTopRegistros = stats.cantidad;
                    operarioTop = operario;
                }
            });
            
            console.log(`👤 Operario top: ${operarioTop} con ${operarioTopRegistros} registros`);

            // ============================================
            // GENERAR KPIs
            // ============================================
            const kpisCalculados = [
                { 
                    id: 'max-ingreso', 
                    label: 'Máximo Ingreso Individual', 
                    valor: `S/ ${maxIngreso.toFixed(2)}`, 
                    icono: 'fa-arrow-up', 
                    clase: 'ingresos' 
                },
                { 
                    id: 'min-ingreso', 
                    label: 'Mínimo Ingreso Individual', 
                    valor: `S/ ${minIngreso.toFixed(2)}`, 
                    icono: 'fa-arrow-down', 
                    clase: 'promedio' 
                },
                { 
                    id: 'max-dia', 
                    label: 'Día con Mayor Ingreso', 
                    valor: `${maxDia} (S/ ${maxDiaIngreso.toFixed(2)})`, 
                    icono: 'fa-calendar-check', 
                    clase: 'total' 
                },
                { 
                    id: 'min-dia', 
                    label: 'Día con Menor Ingreso', 
                    valor: `${minDia} (S/ ${minDiaIngreso.toFixed(2)})`, 
                    icono: 'fa-calendar-times', 
                    clase: 'tiempo' 
                },
                { 
                    id: 'top-operario', 
                    label: 'Operario con Más Registros', 
                    valor: `${operarioTop} (${operarioTopRegistros})`, 
                    icono: 'fa-user-check', 
                    clase: 'operario' 
                }
            ];

            // ============================================
            // OBTENER REGISTROS PAGINADOS PARA TABLA
            // ============================================
            let registrosParaTabla = [];
            if (filtros.incluirRegistros !== false) {
                const paginados = await this.registroDAO.obtenerRegistrosPaginados(
                    fechaInicio, 
                    fechaFin, 
                    1, 
                    100, 
                    filtros
                );
                registrosParaTabla = paginados.registros;
            }

            console.log('✅ Reporte máximos y mínimos generado correctamente');

            return {
                resumen: { 
                    maxIngreso, 
                    minIngreso, 
                    maxDia, 
                    maxDiaIngreso,
                    minDia, 
                    minDiaIngreso,
                    operarioTop,
                    operarioTopRegistros,
                    ingresosPorDia, 
                    porOperario: operariosStats 
                },
                graficos: { 
                    ingresosPorDia, 
                    porOperario: operariosStats 
                },
                kpisCalculados,
                registros: registrosParaTabla
            };
        } catch (error) {
            console.error('❌ Error en generarReporteMaximosMinimos:', error);
            throw new Error(`Error al generar reporte de máximos y mínimos: ${error.message}`);
        }
    }

    // ❌ MÉTODOS ELIMINADOS: agruparIngresosPorDia() y agruparPorOperario()
    // Ahora se usan obtenerIngresosPorDia() y obtenerIngresosPorOperario() del DAO

    // ==========================================
    // MÓDULO 5: REGISTROS ELIMINADOS (INACTIVOS)
    // ==========================================
    async generarReporteRegistrosEliminados(fechaInicio, fechaFin, filtros = {}) {
        try {
            // Obtener registros con estado 'inactivo' (soft deleted)
            let whereClause = "WHERE r.registro_estado = 'inactivo'";
            const params = [];
            
            // Agregar filtro de fechas si se proporcionan
            if (fechaInicio && fechaFin) {
                whereClause += ' AND DATE(r.horaEntrada) BETWEEN ? AND ?';
                params.push(fechaInicio, fechaFin);
            }
            
            // Agregar filtro de tipo de vehículo si se proporciona
            if (filtros.tipoVehiculo) {
                whereClause += ' AND tv.id = ?';
                params.push(filtros.tipoVehiculo);
            }
            
            // Agregar filtro de operario si se proporciona
            if (filtros.operario) {
                whereClause += ' AND (r.operarioEntradaId = ? OR r.operarioSalidaId = ?)';
                params.push(filtros.operario, filtros.operario);
            }
            
            const sql = `
                SELECT 
                    r.id,
                    r.vehiculoId,
                    r.espacioId,
                    r.horaEntrada,
                    r.horaSalida,
                    r.montoTotal,
                    r.estado,
                    r.registro_estado,
                    v.placa,
                    CONCAT(SUBSTRING(v.placa, 1, 3), '-', SUBSTRING(v.placa, 4, 3)) as placaFormateada,
                    tv.nombreTipo as tipoVehiculo,
                    t.tarifaPorHora as tarifa,
                    e.codigoEspacio,
                    c.nombre as clienteNombre,
                    c.primerApellido as clienteApellido,
                    c.dni as clienteDni,
                    ue.nombreCompleto as operarioEntrada,
                    us.nombreCompleto as operarioSalida,
                    TIMESTAMPDIFF(MINUTE, r.horaEntrada, IFNULL(r.horaSalida, NOW())) as minutosTotales
                FROM Registros r
                LEFT JOIN Vehiculos v ON r.vehiculoId = v.id
                LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
                LEFT JOIN Tarifas t ON v.tipoVehiculoId = t.tipoVehiculoId
                LEFT JOIN Espacios e ON r.espacioId = e.id
                LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
                LEFT JOIN Usuarios ue ON r.operarioEntradaId = ue.id
                LEFT JOIN Usuarios us ON r.operarioSalidaId = us.id
                ${whereClause}
                ORDER BY r.horaEntrada DESC
            `;
            
            const registros = await this.db.query(sql, params);

            // Obtener usuarios eliminados (inactivos)
            const sqlUsuarios = `
                SELECT 
                    u.id,
                    u.username,
                    u.nombreCompleto,
                    u.rolId,
                    r.nombreRol as rol,
                    u.fechaCreacion,
                    u.activo
                FROM Usuarios u
                LEFT JOIN Roles r ON u.rolId = r.id
                WHERE u.activo = 0
            `;
            const usuariosEliminados = await this.db.query(sqlUsuarios);
            
            // Calcular estadísticas
            const totalEliminados = registros.length;
            const montoTotalEliminado = registros.reduce((sum, r) => sum + (parseFloat(r.montoTotal) || 0), 0);
            
            // Agrupar por operario que registró la entrada
            const porOperario = {};
            registros.forEach(r => {
                const operario = r.operarioEntrada || 'Sin operario';
                if (!porOperario[operario]) porOperario[operario] = { cantidad: 0, monto: 0 };
                porOperario[operario].cantidad++;
                porOperario[operario].monto += parseFloat(r.montoTotal) || 0;
            });
            
            // Agrupar por tipo de vehículo
            const porTipoVehiculo = {};
            registros.forEach(r => {
                const tipo = r.tipoVehiculo || 'Sin tipo';
                if (!porTipoVehiculo[tipo]) porTipoVehiculo[tipo] = { cantidad: 0, monto: 0 };
                porTipoVehiculo[tipo].cantidad++;
                porTipoVehiculo[tipo].monto += parseFloat(r.montoTotal) || 0;
            });
            
            // Formatear registros para respuesta
            const registrosFormateados = registros.map(r => ({
                ...r,
                tiempo_formateado: `${Math.floor(r.minutosTotales / 60)}h ${r.minutosTotales % 60}m`,
                monto_formateado: `S/ ${(parseFloat(r.montoTotal) || 0).toFixed(2)}`,
                cliente_completo: r.clienteNombre ? `${r.clienteNombre} ${r.clienteApellido || ''}` : 'Sin cliente'
            }));
            
            const kpisCalculados = [
                { id: 'total-eliminados', label: 'Registros Eliminados', valor: totalEliminados, icono: 'fa-trash', clase: 'total' },
                { id: 'monto-eliminado', label: 'Monto Total Eliminado', valor: `S/ ${montoTotalEliminado.toFixed(2)}`, icono: 'fa-dollar-sign', clase: 'ingresos' },
                { id: 'operarios-afectados', label: 'Operarios Involucrados', valor: Object.keys(porOperario).length, icono: 'fa-users', clase: 'promedio' },
                { id: 'tipos-vehiculo', label: 'Tipos de Vehículo', valor: Object.keys(porTipoVehiculo).length, icono: 'fa-car', clase: 'ocupacion' }
            ];

            return {
                resumen: { 
                    totalEliminados, 
                    montoTotalEliminado,
                    porOperario,
                    porTipoVehiculo,
                    periodo: { fechaInicio, fechaFin }
                },
                graficos: { porOperario, porTipoVehiculo },
                kpisCalculados,
                registros: registrosFormateados,
                usuariosEliminados // ✅ Nuevo campo
            };
        } catch (error) {
            console.error('❌ Error al generar reporte de registros eliminados:', error);
            throw error;
        }
    }

    // ==========================================
    // MÓDULO 6: UTILIDAD Y DISPONIBILIDAD
    // ==========================================
    async generarReporteUtilidadStock(fechaInicio, fechaFin, filtros = {}) {
        const registros = await this.registroDAO.obtenerRegistrosPorRango(fechaInicio, fechaFin);
        const espacios = await this.espacioDAO.obtenerTodos();
        
        console.log(`[ReporteService] Utilidad/Stock - Registros obtenidos: ${registros.length}`);
        
        const totalEspacios = espacios.length;
        const espaciosOcupados = espacios.filter(e => e.estado === 'ocupado' || e.estado === 'Ocupado').length;
        const espaciosDisponibles = totalEspacios - espaciosOcupados;
        const tasaOcupacion = totalEspacios > 0 ? (espaciosOcupados / totalEspacios) * 100 : 0;

        // Utilidad por espacio
        const utilidadPorEspacio = {};
        registros.forEach(r => {
            const espacioId = r.espacioId || 'Sin espacio';
            if (!utilidadPorEspacio[espacioId]) utilidadPorEspacio[espacioId] = { usos: 0, ingresos: 0 };
            utilidadPorEspacio[espacioId].usos++;
            utilidadPorEspacio[espacioId].ingresos += parseFloat(r.montoTotal) || 0;
        });

        // ✅ DESGLOSE POR TIPO DE VEHÍCULO (calculado en backend)
        const porTipoVehiculo = {};
        registros.forEach(r => {
            const tipo = r.tipoVehiculo || r.nombreTipo || 'Sin tipo';
            if (!porTipoVehiculo[tipo]) {
                porTipoVehiculo[tipo] = { cantidad: 0, ingresos: 0 };
            }
            porTipoVehiculo[tipo].cantidad++;
            porTipoVehiculo[tipo].ingresos += parseFloat(r.montoTotal) || 0;
        });
        
        console.log('[ReporteService] Desglose por tipo de vehículo:', porTipoVehiculo);

        const totalIngresos = registros.reduce((sum, r) => sum + (parseFloat(r.montoTotal) || 0), 0);
        const cantidadRegistros = registros.length;

        // ✅ Calcular Estadía Promedio (en minutos)
        let totalMinutosEstadia = 0;
        let registrosConSalida = 0;
        
        registros.forEach(r => {
            if (r.horaEntrada) {
                const entrada = new Date(r.horaEntrada);
                // Si tiene salida, usarla. Si no, usar ahora (para cálculo en curso) o ignorar.
                // Generalmente para estadísticas se usa lo completado o el tiempo transcurrido hasta ahora.
                const salida = r.horaSalida ? new Date(r.horaSalida) : new Date();
                const diffMs = salida - entrada;
                const diffMins = Math.floor(diffMs / 60000);
                
                if (diffMins >= 0) {
                    totalMinutosEstadia += diffMins;
                    registrosConSalida++;
                }
            }
        });
        
        const promedioEstadiaMinutos = registrosConSalida > 0 ? Math.floor(totalMinutosEstadia / registrosConSalida) : 0;

        const kpisCalculados = [
            { id: 'espacios-disponibles', label: 'Espacios Disponibles', valor: espaciosDisponibles, icono: 'fa-parking', clase: 'total' },
            { id: 'espacios-ocupados', label: 'Espacios Ocupados', valor: espaciosOcupados, icono: 'fa-car', clase: 'ingresos' },
            { id: 'tasa-ocupacion', label: 'Tasa de Ocupación', valor: `${tasaOcupacion.toFixed(1)}%`, icono: 'fa-chart-pie', clase: 'ocupacion' },
            { id: 'utilidad-total', label: 'Utilidad Total', valor: `S/ ${totalIngresos.toFixed(2)}`, icono: 'fa-dollar-sign', clase: 'promedio' }
        ];

        return {
            resumen: { 
                totalEspacios, 
                espaciosOcupados, 
                espaciosDisponibles, 
                tasaOcupacion, 
                totalIngresos, 
                cantidadRegistros,
                promedioEstadiaMinutos, // ✅ Agregado para el reporte PDF
                utilidadPorEspacio,
                porTipoVehiculo
            },
            graficos: { utilidadPorEspacio, porTipoVehiculo },
            kpisCalculados,
            registros
        };
    }

    // ==========================================
    // MÉTODO PRINCIPAL: ENRUTADOR DE REPORTES
    // ==========================================
    async generarReporte(tipo, fechaInicio, fechaFin, filtros = {}) {
        switch (tipo) {
            case 'ingresosGenerales':
                return await this.generarReporteIngresosGenerales(fechaInicio, fechaFin, filtros);
            case 'porFechas':
                return await this.generarReportePorFechas(fechaInicio, fechaFin, filtros);
            case 'estadisticos':
                return await this.generarReporteEstadisticos(fechaInicio, fechaFin, filtros);
            case 'maximosMinimos':
                return await this.generarReporteMaximosMinimos(fechaInicio, fechaFin, filtros);
            case 'registrosEliminados':
                return await this.generarReporteRegistrosEliminados(fechaInicio, fechaFin, filtros);
            case 'utilidadStock':
                return await this.generarReporteUtilidadStock(fechaInicio, fechaFin, filtros);
            default:
                throw new Error(`Tipo de reporte no válido: ${tipo}`);
        }
    }
}

module.exports = ReporteService;
