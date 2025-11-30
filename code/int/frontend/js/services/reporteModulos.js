// ============================================================
// reporteModulos.js - MÓDULOS DE GENERACIÓN DE REPORTES
// ============================================================

const ReporteModulos = {
    
    // ==========================================
    // MÓDULO 1: INGRESOS GENERALES
    // ==========================================
    ingresosGenerales: {
        nombre: 'Reporte de Ingresos Generales',
        
        async generar(fechaInicio, fechaFin, filtros = {}) {
            console.log('📊 Generando reporte de ingresos generales...');
            
            // Llamar al reporte general existente
            return await ReporteModulos._obtenerDatosBase(fechaInicio, fechaFin, filtros);
        },

        procesarDatos(datos) {
            // Si los datos ya vienen procesados del backend, devolverlos directamente
            if (datos.kpisCalculados) {
                return {
                    ...datos,
                    graficos: [] // No generar gráficos adicionales cuando vienen del backend
                };
            }
            
            // Calcular KPIs avanzados (legacy)
            const datosFiltrados = datos.data || [];
            const espaciosTotales = 50;
            const espaciosUtilizados = new Set(datosFiltrados.map(d => d.espacio)).size;
            const tasaOcupacion = (espaciosUtilizados / espaciosTotales) * 100;
            
            const ticketPromedio = datosFiltrados.length > 0 
                ? datosFiltrados.reduce((sum, reg) => sum + (Number(reg.total) || 0), 0) / datosFiltrados.length 
                : 0;
            
            let totalMinutos = 0;
            datosFiltrados.forEach(reg => {
                const horas = Number(reg.tiempo_total?.horas || 0);
                const minutos = Number(reg.tiempo_total?.minutos || 0);
                totalMinutos += (horas * 60) + minutos;
            });
            const estadiaPromedio = datosFiltrados.length > 0 ? totalMinutos / datosFiltrados.length : 0;
            
            return {
                resumen: datos.resumen,
                detalles: datos.data,
                graficos: ['tipoVehiculo', 'ingresosDia', 'operarios'],
                kpisCalculados: [
                    { id: 'total-registros', label: 'Total Registros', valor: datos.resumen.total_registros || 0, icono: 'fa-car', clase: 'total' },
                    { id: 'ingresos-totales', label: 'Ingresos Totales', valor: `S/ ${(datos.resumen.total_recaudado || 0).toFixed(2)}`, icono: 'fa-dollar-sign', clase: 'ingresos' },
                    { id: 'horas-totales', label: 'Horas Totales', valor: `${(datos.resumen.total_horas_estacionamiento || 0).toFixed(1)}h`, icono: 'fa-clock', clase: 'tiempo' },
                    { id: 'tarifa-promedio', label: 'Tarifa Promedio', valor: `S/ ${(datos.resumen.promedio_tarifa || 0).toFixed(2)}`, icono: 'fa-chart-line', clase: 'promedio' },
                    { id: 'tasa-ocupacion', label: 'Tasa Ocupación', valor: `${tasaOcupacion.toFixed(1)}%`, icono: 'fa-percentage', clase: 'ocupacion' },
                    { id: 'ticket-promedio', label: 'Ticket Promedio', valor: `S/ ${ticketPromedio.toFixed(2)}`, icono: 'fa-receipt', clase: 'ticket-promedio' }
                ]
            };
        }
    },

    // ==========================================
    // MÓDULO 2: REPORTE POR FECHAS
    // ==========================================
    porFechas: {
        nombre: 'Reporte por Fechas (Entradas/Salidas)',

        async generar(fechaInicio, fechaFin, filtros = {}) {
            console.log('📅 Generando reporte por fechas...');
            
            const datos = await ReporteModulos._obtenerDatosBase(fechaInicio, fechaFin, filtros);
            
            // Agrupar por fecha de entrada
            const porFechaEntrada = this.agruparPorFecha(datos.data, 'horaEntrada');
            
            // Agrupar por fecha de salida (solo finalizados)
            const finalizados = datos.data.filter(r => r.horaSalida);
            const porFechaSalida = this.agruparPorFecha(finalizados, 'horaSalida');

            return {
                ...datos,
                analisisFechas: {
                    entradas: porFechaEntrada,
                    salidas: porFechaSalida,
                    comparativo: this.compararEntradaSalida(porFechaEntrada, porFechaSalida)
                }
            };
        },

        agruparPorFecha(registros, campoFecha) {
            const agrupado = {};
            registros.forEach(reg => {
                if (reg[campoFecha]) {
                    const fecha = new Date(reg[campoFecha]).toLocaleDateString('es-PE');
                    if (!agrupado[fecha]) {
                        agrupado[fecha] = { cantidad: 0, ingresos: 0, registros: [] };
                    }
                    agrupado[fecha].cantidad++;
                    agrupado[fecha].ingresos += Number(reg.total || 0);
                    agrupado[fecha].registros.push(reg);
                }
            });
            return agrupado;
        },

        compararEntradaSalida(entradas, salidas) {
            const fechas = new Set([...Object.keys(entradas), ...Object.keys(salidas)]);
            const comparativo = [];
            
            fechas.forEach(fecha => {
                comparativo.push({
                    fecha,
                    entradas: entradas[fecha]?.cantidad || 0,
                    salidas: salidas[fecha]?.cantidad || 0,
                    diferencia: (entradas[fecha]?.cantidad || 0) - (salidas[fecha]?.cantidad || 0)
                });
            });

            return comparativo.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
        },

        procesarDatos(datos) {
            // Si los datos ya vienen procesados del backend, devolverlos directamente
            if (datos.kpisCalculados) {
                return {
                    ...datos,
                    graficos: [] // No generar gráficos adicionales cuando vienen del backend
                };
            }
            
            const analisisFechas = datos.analisisFechas || {};
            const totalEntradas = Object.values(analisisFechas.entradas || {}).reduce((sum, e) => sum + e.cantidad, 0);
            const totalSalidas = Object.values(analisisFechas.salidas || {}).reduce((sum, e) => sum + e.cantidad, 0);
            const pendientes = totalEntradas - totalSalidas;
            
            // Encontrar día pico
            const maxEntradas = Object.entries(analisisFechas.entradas || {})
                .sort((a, b) => b[1].cantidad - a[1].cantidad)[0];
            
            return {
                resumen: datos.resumen,
                analisisFechas: datos.analisisFechas,
                graficos: ['entradaSalida', 'tendenciaFechas'],
                kpisCalculados: [
                    { id: 'entradas-totales', label: 'Total Entradas', valor: totalEntradas, icono: 'fa-arrow-down', clase: 'total' },
                    { id: 'salidas-totales', label: 'Total Salidas', valor: totalSalidas, icono: 'fa-arrow-up', clase: 'ingresos' },
                    { id: 'pendientes', label: 'Vehículos Pendientes', valor: pendientes, icono: 'fa-hourglass', clase: 'estadia' },
                    { id: 'pico-entradas', label: 'Día Pico', valor: maxEntradas ? `${maxEntradas[1].cantidad} (${maxEntradas[0]})` : 'N/A', icono: 'fa-chart-bar', clase: 'promedio' }
                ]
            };
        }
    },

    // ==========================================
    // MÓDULO 3: INDICADORES ESTADÍSTICOS
    // ==========================================
    estadisticos: {
        nombre: 'Indicadores Estadísticos Avanzados',

        async generar(fechaInicio, fechaFin, filtros = {}) {
            console.log('📈 Generando indicadores estadísticos...');
            
            const datos = await ReporteModulos._obtenerDatosBase(fechaInicio, fechaFin, filtros);
            
            return {
                ...datos,
                estadisticas: {
                    ocupacion: this.calcularOcupacion(datos.data),
                    ticketPromedio: this.calcularTicketPromedio(datos.data),
                    estadia: this.calcularEstadia(datos.data),
                    tendencias: this.calcularTendencias(datos.data),
                    distribucion: this.calcularDistribucion(datos.data)
                }
            };
        },

        calcularOcupacion(registros) {
            const espaciosTotales = 50; // Configurar según tu caso
            const espaciosUsados = new Set(registros.map(r => r.espacio)).size;
            const tasaOcupacion = (espaciosUsados / espaciosTotales) * 100;

            // Calcular ocupación por hora del día
            const ocupacionPorHora = Array(24).fill(0);
            registros.forEach(reg => {
                if (reg.horaEntrada) {
                    const hora = new Date(reg.horaEntrada).getHours();
                    ocupacionPorHora[hora]++;
                }
            });

            const horasPico = ocupacionPorHora
                .map((count, hora) => ({ hora, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 3);

            return {
                tasaOcupacion: tasaOcupacion.toFixed(2),
                espaciosUsados,
                espaciosTotales,
                ocupacionPorHora,
                horasPico
            };
        },

        calcularTicketPromedio(registros) {
            if (registros.length === 0) return { promedio: 0, mediana: 0, moda: 0 };

            const valores = registros.map(r => Number(r.total || 0)).sort((a, b) => a - b);
            const suma = valores.reduce((acc, val) => acc + val, 0);
            const promedio = suma / valores.length;

            // Mediana
            const medio = Math.floor(valores.length / 2);
            const mediana = valores.length % 2 === 0
                ? (valores[medio - 1] + valores[medio]) / 2
                : valores[medio];

            // Moda
            const frecuencias = {};
            valores.forEach(val => {
                frecuencias[val] = (frecuencias[val] || 0) + 1;
            });
            const moda = Object.keys(frecuencias).reduce((a, b) => 
                frecuencias[a] > frecuencias[b] ? a : b
            );

            return {
                promedio: promedio.toFixed(2),
                mediana: mediana.toFixed(2),
                moda: Number(moda).toFixed(2),
                desviacionEstandar: this.calcularDesviacion(valores, promedio)
            };
        },

        calcularDesviacion(valores, promedio) {
            const varianza = valores.reduce((acc, val) => 
                acc + Math.pow(val - promedio, 2), 0
            ) / valores.length;
            return Math.sqrt(varianza).toFixed(2);
        },

        calcularEstadia(registros) {
            const estadias = [];
            registros.forEach(reg => {
                const horas = Number(reg.tiempo_total?.horas || 0);
                const minutos = Number(reg.tiempo_total?.minutos || 0);
                estadias.push((horas * 60) + minutos);
            });

            if (estadias.length === 0) return { promedio: 0, minima: 0, maxima: 0 };

            const suma = estadias.reduce((acc, val) => acc + val, 0);
            const promedio = suma / estadias.length;

            return {
                promedio: Math.round(promedio),
                minima: Math.min(...estadias),
                maxima: Math.max(...estadias),
                distribucion: this.distribucionEstadia(estadias)
            };
        },

        distribucionEstadia(estadias) {
            const rangos = {
                '0-30 min': 0,
                '30-60 min': 0,
                '1-2 horas': 0,
                '2-4 horas': 0,
                '4+ horas': 0
            };

            estadias.forEach(min => {
                if (min <= 30) rangos['0-30 min']++;
                else if (min <= 60) rangos['30-60 min']++;
                else if (min <= 120) rangos['1-2 horas']++;
                else if (min <= 240) rangos['2-4 horas']++;
                else rangos['4+ horas']++;
            });

            return rangos;
        },

        calcularTendencias(registros) {
            // Agrupar por semana
            const porSemana = {};
            registros.forEach(reg => {
                if (reg.horaEntrada) {
                    const fecha = new Date(reg.horaEntrada);
                    const semana = this.obtenerNumeroSemana(fecha);
                    const key = `${fecha.getFullYear()}-S${semana}`;
                    
                    if (!porSemana[key]) {
                        porSemana[key] = { registros: 0, ingresos: 0 };
                    }
                    porSemana[key].registros++;
                    porSemana[key].ingresos += Number(reg.total || 0);
                }
            });

            return porSemana;
        },

        obtenerNumeroSemana(fecha) {
            const primerDia = new Date(fecha.getFullYear(), 0, 1);
            const dias = Math.floor((fecha - primerDia) / (24 * 60 * 60 * 1000));
            return Math.ceil((dias + primerDia.getDay() + 1) / 7);
        },

        calcularDistribucion(registros) {
            const distribucion = {
                porTipoVehiculo: {},
                porOperario: {},
                porEspacio: {},
                porEstado: {}
            };

            registros.forEach(reg => {
                // Por tipo
                const tipo = reg.tipo_vehiculo || 'Sin especificar';
                distribucion.porTipoVehiculo[tipo] = (distribucion.porTipoVehiculo[tipo] || 0) + 1;

                // Por operario
                const op = reg.operario_entrada || 'Sin operario';
                distribucion.porOperario[op] = (distribucion.porOperario[op] || 0) + 1;

                // Por estado
                const estado = reg.estado || 'Desconocido';
                distribucion.porEstado[estado] = (distribucion.porEstado[estado] || 0) + 1;
            });

            return distribucion;
        },

        procesarDatos(datos) {
            console.log('📊 [ESTADÍSTICOS] Procesando datos:', datos);
            
            // ✅ El backend ya envía kpisCalculados, resumen y registros procesados
            if (datos.kpisCalculados && datos.resumen) {
                console.log('✅ [ESTADÍSTICOS] Usando datos pre-procesados del backend');
                console.log('   - KPIs:', datos.kpisCalculados.length);
                console.log('   - Registros:', (datos.registros || []).length);
                console.log('   - Resumen:', datos.resumen);
                
                return {
                    resumen: datos.resumen,
                    kpisCalculados: datos.kpisCalculados,
                    graficos: datos.graficos ? ['distribucionEstadia'] : [],
                    detalles: datos.registros || []
                };
            }

            // Fallback: procesar datos legacy del frontend (si no vienen del backend)
            console.log('⚠️ [ESTADÍSTICOS] Usando procesamiento legacy del frontend');
            const datosFiltrados = Array.isArray(datos.data) ? datos.data : [];
            
            if (datosFiltrados.length === 0) {
                return {
                    resumen: {},
                    kpisCalculados: [
                        { id: 'sin-datos', label: 'Sin Datos', valor: 'No hay registros en el período seleccionado', icono: 'fa-exclamation-triangle', clase: 'warning' }
                    ],
                    graficos: [],
                    detalles: []
                };
            }

            // Calcular estadísticas desde frontend (legacy)
            const ocupacion = this.calcularOcupacion(datosFiltrados);
            const ticketProm = this.calcularTicketPromedio(datosFiltrados);
            const estadia = this.calcularEstadia(datosFiltrados);
            
            const totalIngresos = datosFiltrados.reduce((sum, r) => sum + (Number(r.total) || 0), 0);
            
            // Calcular días únicos para ingreso diario
            const fechasUnicas = new Set(datosFiltrados.map(reg => {
                if (reg.horaEntrada) return new Date(reg.horaEntrada).toLocaleDateString('es-PE');
                return null;
            }).filter(f => f !== null));
            const diasUnicos = fechasUnicas.size || 1;
            const ingresoDiarioPromedio = totalIngresos / diasUnicos;
            
            // Calcular promedio mensual
            const fechaInicio = new Date(Math.min(...datosFiltrados.map(r => new Date(r.horaEntrada || Date.now()))));
            const fechaFin = new Date(Math.max(...datosFiltrados.map(r => new Date(r.horaEntrada || Date.now()))));
            const diasPeriodo = Math.ceil((fechaFin - fechaInicio) / (1000 * 60 * 60 * 24)) + 1;
            const mesesPeriodo = diasPeriodo / 30.44;
            const promedioMensual = Math.round(datosFiltrados.length / (mesesPeriodo || 1));
            
            return {
                resumen: {
                    totalIngresos,
                    promedioIngresoDiario: ingresoDiarioPromedio,
                    promedioMensual,
                    cantidadRegistros: datosFiltrados.length,
                    promedioEstadiaMinutos: estadia.promedio,
                    tasaOcupacion: parseFloat(ocupacion.tasaOcupacion),
                    ticketPromedio: parseFloat(ticketProm.promedio)
                },
                kpisCalculados: [
                    { id: 'monto-vehicular', label: 'Cálculo de monto vehicular', valor: `S/ ${totalIngresos.toFixed(2)}`, icono: 'fa-dollar-sign', clase: 'ingresos' },
                    { id: 'tasa-ocupacion', label: 'Tasa de ocupación del estacionamiento', valor: `${ocupacion.tasaOcupacion}%`, icono: 'fa-chart-pie', clase: 'ocupacion' },
                    { id: 'ticket-promedio', label: 'Ticket promedio por vehículo', valor: `S/ ${ticketProm.promedio}`, icono: 'fa-ticket-alt', clase: 'ticket-promedio' },
                    { id: 'estadia-minutos', label: 'Promedio de estadía', valor: `${estadia.promedio} min`, icono: 'fa-clock', clase: 'estadia' },
                    { id: 'ingreso-diario', label: 'Promedio de ingresos diarios', valor: `S/ ${ingresoDiarioPromedio.toFixed(2)}`, icono: 'fa-calendar-day', clase: 'ingreso-diario' },
                    { id: 'promedio-mensual', label: 'Promedio mensual de vehículos', valor: promedioMensual, icono: 'fa-calendar-alt', clase: 'promedio-mensual' }
                ],
                graficos: ['distribucionEstadia'],
                detalles: datosFiltrados
            };
        }
    },

    // ==========================================
    // MÓDULO 5: REGISTROS ELIMINADOS (INACTIVOS)
    // ==========================================
    registrosEliminados: {
        nombre: 'Auditoría de Registros Eliminados',

        async generar(fechaInicio, fechaFin, filtros = {}) {
            console.log('🗑️ Generando auditoría de registros eliminados...');
            
            return {
                eliminados: [],
                kpisCalculados: []
            };
        },
        
        procesarDatos(datos) {
            console.log('📊 Procesando datos de registros eliminados:', datos);
            
            // El backend ya devuelve la estructura procesada con kpisCalculados
            if (datos.kpisCalculados) {
                return {
                    resumen: datos.resumen || {},
                    kpisCalculados: datos.kpisCalculados,
                    graficos: ['porOperario', 'porTipoVehiculo'],
                    detalles: datos.registros || []
                };
            }
            
            // Fallback para datos no procesados
            const registros = datos.registros || [];
            
            if (registros.length === 0) {
                return {
                    resumen: {},
                    kpisCalculados: [
                        { id: 'sin-datos', label: 'Sin Registros Eliminados', valor: '0', icono: 'fa-check-circle', clase: 'success' }
                    ],
                    graficos: [],
                    detalles: []
                };
            }
            
            // Calcular KPIs
            const totalEliminados = registros.length;
            const montoTotal = registros.reduce((sum, r) => sum + (parseFloat(r.montoTotal) || 0), 0);
            
            return {
                resumen: datos.resumen || {},
                kpisCalculados: [
                    { id: 'total-eliminados', label: 'Registros Eliminados', valor: totalEliminados, icono: 'fa-trash', clase: 'total' },
                    { id: 'monto-eliminado', label: 'Monto Total', valor: `S/ ${montoTotal.toFixed(2)}`, icono: 'fa-dollar-sign', clase: 'ingresos' }
                ],
                graficos: [],
                detalles: registros
            };
        }
    },
    // ==========================================
    // MÓDULO 6: UTILIDAD Y STOCK
    // ==========================================
    utilidadStock: {
        nombre: 'Utilidad y Disponibilidad',

        async generar(fechaInicio, fechaFin, filtros = {}) {
            console.log('📦 Generando utilidad y disponibilidad...');
            
            const datos = await ReporteModulos._obtenerDatosBase(fechaInicio, fechaFin, filtros);
            
            return {
                ...datos,
                utilidad: {
                    espaciosDisponibles: 10, // Placeholder
                    tasaUtilizacion: 80
                }
            };
        },

        procesarDatos(datos) {
            console.log('📊 Procesando datos en utilidadStock:', datos);
            
            // El backend ya devuelve la estructura procesada
            if (datos.kpisCalculados) {
                // Datos ya procesados desde el backend
                return {
                    resumen: datos.resumen || {},
                    kpisCalculados: datos.kpisCalculados,
                    graficos: [], // No generar gráficos adicionales cuando vienen del backend
                    detalles: []
                };
            }
            
            // Fallback: procesar datos crudos (legacy)
            const datosFiltrados = Array.isArray(datos.data) ? datos.data : [];
            
            if (datosFiltrados.length === 0) {
                return {
                    resumen: {},
                    kpisCalculados: [
                        { id: 'sin-datos', label: 'Sin Datos', valor: 'No hay información disponible', icono: 'fa-exclamation-triangle', clase: 'warning' }
                    ],
                    graficos: {},
                    detalles: []
                };
            }
            
            // Calcular los 6 KPIs requeridos
            const espaciosTotales = 50;
            const espaciosUtilizados = new Set(datosFiltrados.map(d => d.espacio)).size;
            const tasaOcupacion = (espaciosUtilizados / espaciosTotales) * 100;
            
            const ticketPromedio = datosFiltrados.length > 0 
                ? datosFiltrados.reduce((sum, reg) => sum + (Number(reg.total) || 0), 0) / datosFiltrados.length 
                : 0;
            
            let totalMinutos = 0;
            datosFiltrados.forEach(reg => {
                const horas = Number(reg.tiempo_total?.horas || 0);
                const minutos = Number(reg.tiempo_total?.minutos || 0);
                totalMinutos += (horas * 60) + minutos;
            });
            const estadiaPromedio = datosFiltrados.length > 0 ? totalMinutos / datosFiltrados.length : 0;
            
            const fechasUnicas = new Set(datosFiltrados.map(reg => {
                if (reg.horaEntrada) return new Date(reg.horaEntrada).toLocaleDateString('es-PE');
                return null;
            }).filter(f => f !== null));
            const diasUnicos = fechasUnicas.size || 1;
            const ingresoDiarioPromedio = (datos.resumen.total_recaudado || 0) / diasUnicos;
            
            const fechaInicio = new Date();
            const fechaFin = new Date();
            const diasPeriodo = Math.ceil((fechaFin - fechaInicio) / (1000 * 60 * 60 * 24)) + 1;
            const mesesPeriodo = diasPeriodo / 30.44;
            const promedioMensualVehiculos = Math.round(datosFiltrados.length / (mesesPeriodo || 1));
            
            return {
                resumen: datos.resumen,
                estadisticas: datos.estadisticas,
                graficos: ['ocupacionHora', 'distribucionEstadia', 'tendencias'],
                kpisCalculados: [
                    { id: 'monto-vehicular', label: 'Cálculo Monto Vehicular', valor: `S/ ${(datos.resumen.total_recaudado || 0).toFixed(2)}`, icono: 'fa-calculator', clase: 'ingresos' },
                    { id: 'tasa-ocupacion', label: 'Tasa de Ocupación', valor: `${tasaOcupacion.toFixed(1)}%`, icono: 'fa-percentage', clase: 'ocupacion' },
                    { id: 'ticket-promedio', label: 'Ticket Promedio', valor: `S/ ${ticketPromedio.toFixed(2)}`, icono: 'fa-receipt', clase: 'ticket-promedio' },
                    { id: 'estadia-promedio', label: 'Estadía Promedio', valor: `${Math.round(estadiaPromedio)} min`, icono: 'fa-hourglass-half', clase: 'estadia' },
                    { id: 'ingreso-diario', label: 'Ingreso Diario Promedio', valor: `S/ ${ingresoDiarioPromedio.toFixed(2)}`, icono: 'fa-calendar-day', clase: 'ingreso-diario' },
                    { id: 'promedio-mensual', label: 'Promedio Mensual Vehículos', valor: promedioMensualVehiculos, icono: 'fa-calendar-alt', clase: 'promedio-mensual' }
                ]
            };
        }
    },

    // ==========================================
    // MÓDULO 4: MÁXIMOS Y MÍNIMOS
    // ==========================================
    maximosMinimos: {
        nombre: 'Análisis de Máximos y Mínimos',

        async generar(fechaInicio, fechaFin, filtros = {}) {
            console.log('📊 Generando análisis de máximos y mínimos...');
            
            const datos = await ReporteModulos._obtenerDatosBase(fechaInicio, fechaFin, filtros);
            
            return {
                ...datos,
                extremos: {
                    ingresos: this.encontrarExtremosIngresos(datos.data),
                    ocupacion: this.encontrarExtremosOcupacion(datos.data),
                    estadias: this.encontrarExtremosEstadias(datos.data),
                    operarios: this.encontrarExtremosOperarios(datos.data)
                }
            };
        },

        encontrarExtremosIngresos(registros) {
            const ingresosPorDia = {};
            
            registros.forEach(reg => {
                if (reg.horaEntrada) {
                    const fecha = new Date(reg.horaEntrada).toLocaleDateString('es-PE');
                    ingresosPorDia[fecha] = (ingresosPorDia[fecha] || 0) + Number(reg.total || 0);
                }
            });

            const valores = Object.entries(ingresosPorDia).map(([fecha, monto]) => ({
                fecha,
                monto
            }));

            valores.sort((a, b) => b.monto - a.monto);

            return {
                diaMaximo: valores[0] || { fecha: 'N/A', monto: 0 },
                diaMinimo: valores[valores.length - 1] || { fecha: 'N/A', monto: 0 },
                promedio: valores.reduce((sum, v) => sum + v.monto, 0) / valores.length || 0,
                top5: valores.slice(0, 5),
                bottom5: valores.slice(-5).reverse()
            };
        },

        encontrarExtremosOcupacion(registros) {
            const ocupacionPorDia = {};
            
            registros.forEach(reg => {
                if (reg.horaEntrada) {
                    const fecha = new Date(reg.horaEntrada).toLocaleDateString('es-PE');
                    ocupacionPorDia[fecha] = (ocupacionPorDia[fecha] || 0) + 1;
                }
            });

            const valores = Object.entries(ocupacionPorDia).map(([fecha, cantidad]) => ({
                fecha,
                cantidad
            }));

            valores.sort((a, b) => b.cantidad - a.cantidad);

            return {
                diaMaximo: valores[0] || { fecha: 'N/A', cantidad: 0 },
                diaMinimo: valores[valores.length - 1] || { fecha: 'N/A', cantidad: 0 },
                promedio: valores.reduce((sum, v) => sum + v.cantidad, 0) / valores.length || 0
            };
        },

        encontrarExtremosEstadias(registros) {
            const estadias = registros.map(reg => {
                const horas = Number(reg.tiempo_total?.horas || 0);
                const minutos = Number(reg.tiempo_total?.minutos || 0);
                return {
                    registro: reg,
                    totalMinutos: (horas * 60) + minutos
                };
            }).filter(e => e.totalMinutos > 0);

            estadias.sort((a, b) => b.totalMinutos - a.totalMinutos);

            return {
                estadiaMaxima: estadias[0] || null,
                estadiaMinima: estadias[estadias.length - 1] || null,
                promedio: estadias.reduce((sum, e) => sum + e.totalMinutos, 0) / estadias.length || 0
            };
        },

        encontrarExtremosOperarios(registros) {
            const porOperario = {};
            
            registros.forEach(reg => {
                const op = reg.operario_entrada || 'Sin operario';
                if (!porOperario[op]) {
                    porOperario[op] = { cantidad: 0, ingresos: 0 };
                }
                porOperario[op].cantidad++;
                porOperario[op].ingresos += Number(reg.total || 0);
            });

            const operarios = Object.entries(porOperario).map(([nombre, datos]) => ({
                nombre,
                ...datos,
                promedioPorRegistro: datos.ingresos / datos.cantidad
            }));

            operarios.sort((a, b) => b.ingresos - a.ingresos);

            return {
                mejorOperario: operarios[0] || null,
                menorRendimiento: operarios[operarios.length - 1] || null,
                ranking: operarios
            };
        },

        procesarDatos(datos) {
            // Si los datos ya vienen procesados del backend, devolverlos directamente
            if (datos.kpisCalculados) {
                return {
                    ...datos,
                    graficos: [] // No generar gráficos adicionales cuando vienen del backend
                };
            }
            
            const extremos = datos.extremos || {};
            
            return {
                resumen: datos.resumen,
                extremos: datos.extremos,
                graficos: ['comparativoExtremos', 'rankingOperarios'],
                kpisCalculados: [
                    { id: 'maximo-ingreso', label: 'Día Máximo Ingreso', valor: `S/ ${(extremos.ingresos?.diaMaximo?.monto || 0).toFixed(2)}`, icono: 'fa-arrow-up', clase: 'ingresos' },
                    { id: 'minimo-ingreso', label: 'Día Mínimo Ingreso', valor: `S/ ${(extremos.ingresos?.diaMinimo?.monto || 0).toFixed(2)}`, icono: 'fa-arrow-down', clase: 'estadia' },
                    { id: 'promedio-ingreso', label: 'Promedio Diario', valor: `S/ ${(extremos.ingresos?.promedio || 0).toFixed(2)}`, icono: 'fa-calculator', clase: 'promedio' },
                    { id: 'mejor-operario', label: 'Mejor Operario', valor: extremos.operarios?.mejorOperario?.nombre || 'N/A', icono: 'fa-trophy', clase: 'ticket-promedio' },
                    { id: 'ingresos-mejor-op', label: 'Ingresos Mejor Operario', valor: `S/ ${(extremos.operarios?.mejorOperario?.ingresos || 0).toFixed(2)}`, icono: 'fa-dollar-sign', clase: 'ingreso-diario' }
                ]
            };
        }
    },

    // ==========================================
    // MÓDULO 5: REGISTROS ELIMINADOS (Placeholder)
    // ==========================================
    registrosEliminados: {
        nombre: 'Auditoría de Registros Eliminados',

        async generar(fechaInicio, fechaFin, filtros = {}) {
            console.log('🗑️ Generando reporte de registros eliminados...');
            
            // Nota: Requiere implementación en backend para rastrear eliminaciones
            return {
                success: true,
                message: 'Funcionalidad en desarrollo. Requiere tabla de auditoría en base de datos.',
                data: [],
                resumen: {
                    total_eliminados: 0,
                    por_usuario: {},
                    por_fecha: {}
                }
            };
        },

        procesarDatos(datos) {
            // Si los datos ya vienen procesados del backend, devolverlos directamente
            if (datos.kpisCalculados) {
                return datos;
            }
            
            return {
                resumen: datos.resumen,
                detalles: datos.data,
                graficos: ['eliminacionesPorUsuario', 'tendenciaEliminaciones'],
                kpisCalculados: [
                    { id: 'total-eliminados', label: 'Total Eliminados', valor: datos.resumen?.total_eliminados || 0, icono: 'fa-trash', clase: 'estadia' },
                    { id: 'mensaje-info', label: 'Estado del Módulo', valor: 'En Desarrollo', icono: 'fa-info-circle', clase: 'promedio' }
                ]
            };
        }
    },

    // ==========================================
    // MÓDULO 6: UTILIDAD Y STOCK
    // ==========================================
    utilidadStock: {
        nombre: 'Utilidad y Disponibilidad',

        async generar(fechaInicio, fechaFin, filtros = {}) {
            console.log('📦 Generando reporte de utilidad y stock...');
            
            const datos = await ReporteModulos._obtenerDatosBase(fechaInicio, fechaFin, filtros);
            
            return {
                ...datos,
                analisisUtilidad: {
                    espacios: this.analizarEspacios(datos.data),
                    rentabilidad: this.calcularRentabilidad(datos.data),
                    disponibilidad: this.calcularDisponibilidad(datos.data)
                }
            };
        },

        analizarEspacios(registros) {
            const espacios = {};
            
            registros.forEach(reg => {
                const espacio = reg.espacio || 'Sin asignar';
                if (!espacios[espacio]) {
                    espacios[espacio] = {
                        usos: 0,
                        ingresos: 0,
                        tiempoTotal: 0
                    };
                }
                espacios[espacio].usos++;
                espacios[espacio].ingresos += Number(reg.total || 0);
                
                const horas = Number(reg.tiempo_total?.horas || 0);
                const minutos = Number(reg.tiempo_total?.minutos || 0);
                espacios[espacio].tiempoTotal += (horas * 60) + minutos;
            });

            // Calcular métricas por espacio
            Object.keys(espacios).forEach(key => {
                const esp = espacios[key];
                esp.ingresoPromedio = esp.ingresos / esp.usos;
                esp.tiempoPromedio = esp.tiempoTotal / esp.usos;
            });

            return espacios;
        },

        calcularRentabilidad(registros) {
            const totalIngresos = registros.reduce((sum, reg) => 
                sum + Number(reg.total || 0), 0
            );
            
            const diasPeriodo = this.calcularDiasPeriodo(registros);
            const ingresoDiarioPromedio = totalIngresos / (diasPeriodo || 1);
            const ingresoMensualProyectado = ingresoDiarioPromedio * 30.44;

            return {
                totalIngresos,
                ingresoDiarioPromedio: ingresoDiarioPromedio.toFixed(2),
                ingresoMensualProyectado: ingresoMensualProyectado.toFixed(2),
                margenEstimado: (totalIngresos * 0.70).toFixed(2) // 70% margen estimado
            };
        },

        calcularDiasPeriodo(registros) {
            if (registros.length === 0) return 1;
            
            const fechas = registros
                .map(r => r.horaEntrada ? new Date(r.horaEntrada) : null)
                .filter(f => f !== null);
            
            if (fechas.length === 0) return 1;
            
            const min = Math.min(...fechas.map(f => f.getTime()));
            const max = Math.max(...fechas.map(f => f.getTime()));
            
            return Math.ceil((max - min) / (1000 * 60 * 60 * 24)) + 1;
        },

        calcularDisponibilidad(registros) {
            const espaciosTotales = 50;
            const registrosActivos = registros.filter(r => r.estado === 'Estacionado');
            const espaciosOcupados = new Set(registrosActivos.map(r => r.espacio)).size;
            const espaciosLibres = espaciosTotales - espaciosOcupados;

            return {
                espaciosTotales,
                espaciosOcupados,
                espaciosLibres,
                porcentajeDisponibilidad: ((espaciosLibres / espaciosTotales) * 100).toFixed(2)
            };
        },

        procesarDatos(datos) {
            const analisisUtilidad = datos.analisisUtilidad || {};
            const rentabilidad = analisisUtilidad.rentabilidad || {};
            const disponibilidad = analisisUtilidad.disponibilidad || {};
            
            return {
                resumen: datos.resumen,
                analisisUtilidad: datos.analisisUtilidad,
                graficos: ['rentabilidadEspacios', 'disponibilidad', 'proyecciones'],
                kpisCalculados: [
                    { id: 'ingresos-totales', label: 'Ingresos Totales', valor: `S/ ${(rentabilidad.totalIngresos || 0).toFixed(2)}`, icono: 'fa-dollar-sign', clase: 'ingresos' },
                    { id: 'margen-estimado', label: 'Margen Estimado (70%)', valor: `S/ ${rentabilidad.margenEstimado || 0}`, icono: 'fa-chart-pie', clase: 'ticket-promedio' },
                    { id: 'espacios-disponibles', label: 'Espacios Libres', valor: disponibilidad.espaciosLibres || 0, icono: 'fa-parking', clase: 'ocupacion' },
                    { id: 'porcentaje-disponible', label: 'Disponibilidad', valor: `${disponibilidad.porcentajeDisponibilidad || 0}%`, icono: 'fa-percentage', clase: 'promedio' },
                    { id: 'proyeccion-mensual', label: 'Proyección Mensual', valor: `S/ ${rentabilidad.ingresoMensualProyectado || 0}`, icono: 'fa-calendar-alt', clase: 'ingreso-diario' }
                ]
            };
        }
    },

    // ==========================================
    // FUNCIÓN AUXILIAR: OBTENER DATOS BASE
    // ==========================================
    async _obtenerDatosBase(fechaInicio, fechaFin, filtros = {}) {
        const API_BASE_URL = 'http://localhost:3000/api';
        const token = sessionStorage.getItem('token');

        if (!token) {
            throw new Error('Token no encontrado');
        }

        const url = new URL(`${API_BASE_URL}/registros/reporte/general`);
        url.searchParams.append('fechaInicio', fechaInicio);
        url.searchParams.append('fechaFin', fechaFin);
        
        if (filtros.tipoVehiculo) {
            url.searchParams.append('tipoVehiculo', filtros.tipoVehiculo);
        }

        const response = await fetch(url.toString(), {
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

        if (!resultado.success) {
            throw new Error(resultado.message || 'Error al obtener datos');
        }

        return resultado;
    }
};

// Exportar para uso global
window.ReporteModulos = ReporteModulos;
