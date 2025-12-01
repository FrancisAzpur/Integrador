const BaseDAO = require('./BaseDAO');
const db = require('../config/database');

class RegistroDAO extends BaseDAO {
    constructor() {
        super('Registros');
    }

    /**
     * Normalizar fechas para consultas BETWEEN
     * Asegura que fechaFin incluya todo el día (23:59:59)
     */
    normalizarRangoFechas(fechaInicio, fechaFin) {
        // Si fechaFin no tiene hora, añadir 23:59:59 para incluir todo el día
        let fechaFinNormalizada = fechaFin;
        if (fechaFin && !fechaFin.includes(' ') && !fechaFin.includes('T')) {
            fechaFinNormalizada = `${fechaFin} 23:59:59`;
        }
        return { fechaInicio, fechaFin: fechaFinNormalizada };
    }

    // Crear registro mapeando correctamente a columnas reales de la tabla
    async create(datos) {
        const sql = `
            INSERT INTO Registros (
                vehiculoId,
                espacioId,
                clienteEntradaId,
                operarioEntradaId,
                horaEntrada,
                estado
            ) VALUES (?, ?, ?, ?, ?, ?)
        `;

        const params = [
            datos.vehiculoId,
            datos.espacioId,
            datos.clienteEntradaId || null,
            datos.empleadoEntradaId, // mapeamos a operarioEntradaId
            datos.horaEntrada,
            datos.estado || 'Estacionado'
        ];

        const result = await db.query(sql, params);
        return { id: result.insertId };
    }

    async findActive() {
        const sql = `SELECT * FROM Registros WHERE estado = 'Estacionado' OR estado = 'Ocupado'`;
        return await db.query(sql);
    }

    async findByVehiculo(vehiculoId) {
        const sql = `SELECT * FROM Registros WHERE vehiculoId = ? ORDER BY horaEntrada DESC`;
        return await db.query(sql, [vehiculoId]);
    }

    async findActiveByEspacio(espacioId) {
        const sql = `SELECT * FROM Registros WHERE espacioId = ? AND (estado = 'Estacionado' OR estado = 'Ocupado')`;
        const result = await db.query(sql, [espacioId]);
        return result[0] || null;
    }

    async findActiveByVehiculo(vehiculoId) {
        const sql = `SELECT * FROM Registros WHERE vehiculoId = ? AND (estado = 'Estacionado' OR estado = 'Ocupado')`;
        const result = await db.query(sql, [vehiculoId]);
        return result[0] || null;
    }

    async updateSalida(id, horaSalida, operarioSalidaId, montoTotal) {
        const sql = `UPDATE Registros SET horaSalida = ?, operarioSalidaId = ?, montoTotal = ?, estado = 'Finalizado' WHERE id = ?`;
        const params = [
            horaSalida || new Date(),
            operarioSalidaId || null,
            (montoTotal != null ? montoTotal : null),
            id
        ];
        const result = await db.query(sql, params);
        return result.affectedRows > 0;
    }

    async getRegistroWithDetails(id) {
        const sql = `
            SELECT 
                r.*,
                v.placa,
                v.tipoVehiculoId as tipoVehiculoId,
                CONCAT(SUBSTRING(v.placa, 1, 3), '-', SUBSTRING(v.placa, 4, 3)) as placaFormateada,
                tv.nombreTipo as tipoVehiculo,
                t.tarifaPorHora as tarifaPorHora,
                e.codigoEspacio,
                ue.nombreCompleto as empleadoEntradaNombre,
                us.nombreCompleto as empleadoSalidaNombre,
                c.nombre as clienteNombre,
                c.primerApellido as clienteApellido,
                c.dni as clienteDni
            FROM Registros r
            LEFT JOIN Vehiculos v ON r.vehiculoId = v.id
            LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
            LEFT JOIN Tarifas t ON v.tipoVehiculoId = t.tipoVehiculoId AND t.fechaInicio <= CURDATE()
            LEFT JOIN Espacios e ON r.espacioId = e.id
            LEFT JOIN Usuarios ue ON r.operarioEntradaId = ue.id
            LEFT JOIN Usuarios us ON r.operarioSalidaId = us.id
            LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
            WHERE r.id = ?
            ORDER BY t.fechaInicio DESC
            LIMIT 1
        `;
        const result = await db.query(sql, [id]);
        return result[0] || null;
    }

    /**
     * Obtener registros por rango de fechas (con detalles completos)
     * @param {String} fechaInicio - Fecha inicio en formato YYYY-MM-DD
     * @param {String} fechaFin - Fecha fin en formato YYYY-MM-DD
     * @returns {Array} Registros con detalles
     */
    async obtenerRegistrosPorRango(fechaInicio, fechaFin) {
        const sql = `
            SELECT 
                r.id,
                r.horaEntrada,
                r.horaSalida,
                r.montoTotal,
                r.estado,
                v.placa,
                tv.nombreTipo as tipoVehiculo,
                tv.id as tipoVehiculoId,
                t.tarifaPorHora as tarifa,
                c.dni,
                c.telefono,
                CONCAT(c.nombre, ' ', c.primerApellido, ' ', COALESCE(c.segundoApellido, '')) as nombreCompleto,
                e.codigoEspacio as espacio,
                u1.id as operarioEntradaId,
                u1.nombreCompleto as operarioEntrada,
                u2.id as operarioSalidaId,
                u2.nombreCompleto as operarioSalida,
                TIMESTAMPDIFF(HOUR, r.horaEntrada, COALESCE(r.horaSalida, NOW())) as horasTotales,
                TIMESTAMPDIFF(MINUTE, r.horaEntrada, COALESCE(r.horaSalida, NOW())) % 60 as minutosRestantes
            FROM Registros r
            INNER JOIN Vehiculos v ON r.vehiculoId = v.id
            LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
            LEFT JOIN Tarifas t ON tv.id = t.tipoVehiculoId
            INNER JOIN Espacios e ON r.espacioId = e.id
            LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
            LEFT JOIN Usuarios u1 ON r.operarioEntradaId = u1.id
            LEFT JOIN Usuarios u2 ON r.operarioSalidaId = u2.id
            WHERE DATE(r.horaEntrada) BETWEEN ? AND ?
            ORDER BY r.horaEntrada DESC
        `;
        return await db.query(sql, [fechaInicio, fechaFin]);
    }

    /**
     * Obtener registros por mes específico
     * @param {Number} mes - Mes (1-12)
     * @param {Number} anio - Año (ej. 2025)
     * @returns {Array} Registros del mes
     */
    async obtenerRegistrosPorMes(mes, anio) {
        const sql = `
            SELECT 
                r.id,
                r.horaEntrada,
                r.horaSalida,
                r.montoTotal,
                r.estado,
                v.placa,
                tv.nombreTipo as tipoVehiculo,
                tv.id as tipoVehiculoId,
                t.tarifaPorHora as tarifa,
                c.dni,
                c.telefono,
                CONCAT(c.nombre, ' ', c.primerApellido, ' ', COALESCE(c.segundoApellido, '')) as nombreCompleto,
                e.codigoEspacio as espacio,
                u1.id as operarioEntradaId,
                u1.nombreCompleto as operarioEntrada,
                u2.id as operarioSalidaId,
                u2.nombreCompleto as operarioSalida,
                TIMESTAMPDIFF(HOUR, r.horaEntrada, COALESCE(r.horaSalida, NOW())) as horasTotales,
                TIMESTAMPDIFF(MINUTE, r.horaEntrada, COALESCE(r.horaSalida, NOW())) % 60 as minutosRestantes
            FROM Registros r
            INNER JOIN Vehiculos v ON r.vehiculoId = v.id
            LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
            LEFT JOIN Tarifas t ON tv.id = t.tipoVehiculoId
            INNER JOIN Espacios e ON r.espacioId = e.id
            LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
            LEFT JOIN Usuarios u1 ON r.operarioEntradaId = u1.id
            LEFT JOIN Usuarios u2 ON r.operarioSalidaId = u2.id
            WHERE MONTH(r.horaEntrada) = ? AND YEAR(r.horaEntrada) = ?
            ORDER BY r.horaEntrada DESC
        `;
        return await db.query(sql, [mes, anio]);
    }

    /**
     * Obtener registros por rango de meses (ej. Octubre 2024 - Septiembre 2025)
     * @param {Object} mesInicio - { mes: 10, anio: 2024 }
     * @param {Object} mesFin - { mes: 9, anio: 2025 }
     * @returns {Array} Registros en el rango
     */
    async obtenerRegistrosPorRangoMeses(mesInicio, mesFin) {
        const fechaInicio = `${mesInicio.anio}-${String(mesInicio.mes).padStart(2, '0')}-01`;
        // Calcular último día del mes final
        const ultimoDia = new Date(mesFin.anio, mesFin.mes, 0).getDate();
        const fechaFin = `${mesFin.anio}-${String(mesFin.mes).padStart(2, '0')}-${ultimoDia}`;
        
        return await this.obtenerRegistrosPorRango(fechaInicio, fechaFin);
    }

    // ==========================================
    // MÉTODOS OPTIMIZADOS PARA REPORTES
    // ==========================================

    /**
     * OPTIMIZACIÓN: Obtener resumen de ingresos agregado en BD (100x más rápido)
     * En lugar de cargar miles de registros y calcular en JavaScript, 
     * MySQL calcula directamente con funciones de agregación
     */
    async obtenerResumenIngresos(fechaInicio, fechaFin, filtros = {}) {
        try {
            // Normalizar fechas para incluir todo el día final
            const fechasNorm = this.normalizarRangoFechas(fechaInicio, fechaFin);
            
            let whereClauses = [
                'r.horaEntrada BETWEEN ? AND ?',
                "r.registro_estado = 'activo'"  // Solo registros activos
            ];
            let params = [fechasNorm.fechaInicio, fechasNorm.fechaFin];

            // Filtro por tipo de vehículo
            if (filtros.tipoVehiculoId) {
                whereClauses.push('v.tipoVehiculoId = ?');
                params.push(filtros.tipoVehiculoId);
            }

            // Filtro por operario
            if (filtros.operarioEntradaId) {
                whereClauses.push('r.operarioEntradaId = ?');
                params.push(filtros.operarioEntradaId);
            }

            const sql = `
                SELECT 
                    COUNT(*) as cantidadRegistros,
                    COALESCE(SUM(r.montoTotal), 0) as totalIngresos,
                    COALESCE(AVG(r.montoTotal), 0) as ingresoPromedio,
                    tv.nombreTipo as tipoVehiculo,
                    tv.id as tipoVehiculoId,
                    COUNT(DISTINCT r.vehiculoId) as vehiculosUnicos,
                    COUNT(DISTINCT DATE(r.horaEntrada)) as diasConActividad,
                    SUM(CASE WHEN r.horaSalida IS NOT NULL THEN 1 ELSE 0 END) as registrosCompletos,
                    SUM(CASE WHEN r.horaSalida IS NULL THEN 1 ELSE 0 END) as registrosActivos
                FROM Registros r
                INNER JOIN Vehiculos v ON r.vehiculoId = v.id
                INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
                WHERE ${whereClauses.join(' AND ')}
                GROUP BY tv.nombreTipo, tv.id
                ORDER BY totalIngresos DESC
            `;

            const resultados = await db.query(sql, params);

            // Calcular totales generales
            const totalesGeneral = resultados.reduce((acc, row) => ({
                cantidadRegistros: acc.cantidadRegistros + row.cantidadRegistros,
                totalIngresos: acc.totalIngresos + parseFloat(row.totalIngresos),
                registrosCompletos: acc.registrosCompletos + row.registrosCompletos,
                registrosActivos: acc.registrosActivos + row.registrosActivos
            }), { cantidadRegistros: 0, totalIngresos: 0, registrosCompletos: 0, registrosActivos: 0 });

            return {
                porTipo: resultados,
                totales: totalesGeneral
            };
        } catch (error) {
            console.error('❌ Error en obtenerResumenIngresos:', error);
            throw new Error(`Error al obtener resumen de ingresos: ${error.message}`);
        }
    }

    /**
     * OPTIMIZACIÓN: Obtener estadísticas de estadía calculadas en BD
     */
    async obtenerEstadisticasEstadia(fechaInicio, fechaFin) {
        try {
            // Normalizar fechas para incluir todo el día final
            const fechasNorm = this.normalizarRangoFechas(fechaInicio, fechaFin);
            const fechaInicioNorm = fechasNorm.fechaInicio;
            const fechaFinNorm = fechasNorm.fechaFin;
            
            // Consulta principal con estadísticas de estadía
            const sqlEstadisticas = `
                SELECT 
                    COALESCE(AVG(TIMESTAMPDIFF(MINUTE, r.horaEntrada, r.horaSalida)), 0) as promedioMinutos,
                    COALESCE(MIN(TIMESTAMPDIFF(MINUTE, r.horaEntrada, r.horaSalida)), 0) as minimoMinutos,
                    COALESCE(MAX(TIMESTAMPDIFF(MINUTE, r.horaEntrada, r.horaSalida)), 0) as maximoMinutos,
                    COALESCE(STDDEV(TIMESTAMPDIFF(MINUTE, r.horaEntrada, r.horaSalida)), 0) as desviacionEstandar,
                    COUNT(*) as totalRegistrosCompletos,
                    SUM(CASE 
                        WHEN TIMESTAMPDIFF(MINUTE, r.horaEntrada, r.horaSalida) > 1440 
                        THEN 1 ELSE 0 
                    END) as estadiasAnormales,
                    SUM(CASE 
                        WHEN TIMESTAMPDIFF(MINUTE, r.horaEntrada, r.horaSalida) <= 60 
                        THEN 1 ELSE 0 
                    END) as cortas,
                    SUM(CASE 
                        WHEN TIMESTAMPDIFF(MINUTE, r.horaEntrada, r.horaSalida) > 60 
                        AND TIMESTAMPDIFF(MINUTE, r.horaEntrada, r.horaSalida) <= 240 
                        THEN 1 ELSE 0 
                    END) as medias,
                    SUM(CASE 
                        WHEN TIMESTAMPDIFF(MINUTE, r.horaEntrada, r.horaSalida) > 240 
                        THEN 1 ELSE 0 
                    END) as largas
                FROM Registros r
                WHERE r.horaEntrada BETWEEN ? AND ?
                  AND r.horaSalida IS NOT NULL
                  AND r.registro_estado = 'activo'
            `;

            // Consulta adicional: Operarios que registraron entradas
            const sqlOperariosEntrada = `
                SELECT 
                    ue.id as operarioEntradaId,
                    ue.nombreCompleto as operarioEntrada,
                    COUNT(r.id) as totalEntradasRegistradas
                FROM Registros r
                LEFT JOIN Usuarios ue ON r.operarioEntradaId = ue.id
                WHERE r.horaEntrada BETWEEN ? AND ?
                  AND r.horaSalida IS NOT NULL
                  AND r.registro_estado = 'activo'
                GROUP BY ue.id, ue.nombreCompleto
            `;

            // Consulta adicional: Operarios que registraron salidas
            const sqlOperariosSalida = `
                SELECT 
                    us.id as operarioSalidaId,
                    us.nombreCompleto as operarioSalida,
                    COUNT(r.id) as totalSalidasRegistradas
                FROM Registros r
                LEFT JOIN Usuarios us ON r.operarioSalidaId = us.id
                WHERE r.horaEntrada BETWEEN ? AND ?
                  AND r.horaSalida IS NOT NULL
                  AND r.registro_estado = 'activo'
                GROUP BY us.id, us.nombreCompleto
            `;

            const [resultado] = await db.query(sqlEstadisticas, [fechaInicioNorm, fechaFinNorm]);
            const operariosEntrada = await db.query(sqlOperariosEntrada, [fechaInicioNorm, fechaFinNorm]);
            const operariosSalida = await db.query(sqlOperariosSalida, [fechaInicioNorm, fechaFinNorm]);

            // Combinar datos de entrada y salida
            const operariosMap = new Map();
            
            // Agregar operarios de entrada
            operariosEntrada.forEach(op => {
                operariosMap.set(op.operarioEntradaId, {
                    operarioEntradaId: op.operarioEntradaId,
                    operarioEntrada: op.operarioEntrada,
                    totalEntradasRegistradas: op.totalEntradasRegistradas,
                    operarioSalidaId: null,
                    operarioSalida: null,
                    totalSalidasRegistradas: 0
                });
            });

            // Agregar operarios de salida
            operariosSalida.forEach(op => {
                if (operariosMap.has(op.operarioSalidaId)) {
                    const operario = operariosMap.get(op.operarioSalidaId);
                    operario.operarioSalidaId = op.operarioSalidaId;
                    operario.operarioSalida = op.operarioSalida;
                    operario.totalSalidasRegistradas = op.totalSalidasRegistradas;
                } else {
                    operariosMap.set(op.operarioSalidaId, {
                        operarioEntradaId: op.operarioSalidaId,
                        operarioEntrada: op.operarioSalida,
                        totalEntradasRegistradas: 0,
                        operarioSalidaId: op.operarioSalidaId,
                        operarioSalida: op.operarioSalida,
                        totalSalidasRegistradas: op.totalSalidasRegistradas
                    });
                }
            });

            return {
                promedioMinutos: resultado?.promedioMinutos || 0,
                minimoMinutos: resultado?.minimoMinutos || 0,
                maximoMinutos: resultado?.maximoMinutos || 0,
                desviacionEstandar: resultado?.desviacionEstandar || 0,
                totalRegistrosCompletos: resultado?.totalRegistrosCompletos || 0,
                estadiasAnormales: resultado?.estadiasAnormales || 0,
                cortas: resultado?.cortas || 0,
                medias: resultado?.medias || 0,
                largas: resultado?.largas || 0,
                operarios: Array.from(operariosMap.values())
            };
        } catch (error) {
            console.error('❌ Error en obtenerEstadisticasEstadia:', error);
            throw new Error(`Error al obtener estadísticas de estadía: ${error.message}`);
        }
    }

    /**
     * 🆕 MÉTODO SIMPLIFICADO: Obtener todos los registros del período
     * Los cálculos de máximos y mínimos se harán en el servicio
     */
    async obtenerRegistrosParaMaximosMinimos(fechaInicio, fechaFin) {
        try {
            const sql = `
                SELECT 
                    r.id,
                    COALESCE(r.montoTotal, 0) as montoTotal,
                    DATE(r.horaEntrada) as fecha,
                    r.horaEntrada,
                    u.nombreCompleto as operarioNombre,
                    r.operarioEntradaId,
                    u2.nombreCompleto as operarioSalidaNombre,
                    r.operarioSalidaId
                FROM Registros r
                LEFT JOIN Usuarios u ON r.operarioEntradaId = u.id
                LEFT JOIN Usuarios u2 ON r.operarioSalidaId = u2.id
                WHERE r.horaEntrada BETWEEN ? AND ?
                ORDER BY r.horaEntrada ASC
            `;
            
            const registros = await db.query(sql, [fechaInicio, fechaFin]);
            console.log(`✅ Obtenidos ${registros.length} registros para cálculo de máximos y mínimos`);
            return registros;
        } catch (error) {
            console.error('❌ Error en obtenerRegistrosParaMaximosMinimos:', error);
            throw new Error(`Error al obtener registros para máximos y mínimos: ${error.message}`);
        }
    }

    /**
     * OPTIMIZACIÓN: Obtener máximos y mínimos calculados en BD
     */
    async obtenerMaximosMinimos(fechaInicio, fechaFin) {
        try {
            const sql = `
                WITH DatosBase AS (
                    SELECT 
                        r.id,
                        COALESCE(r.montoTotal, 0) as montoTotal,
                        r.horaEntrada,
                        DATE(r.horaEntrada) as fecha,
                        TIMESTAMPDIFF(MINUTE, r.horaEntrada, r.horaSalida) as duracionMinutos,
                        u.nombreCompleto as operarioNombre,
                        r.operarioEntradaId
                    FROM Registros r
                    LEFT JOIN Usuarios u ON r.operarioEntradaId = u.id
                    WHERE r.horaEntrada BETWEEN ? AND ?
                ),
                AgregacionDiaria AS (
                    SELECT 
                        fecha,
                        SUM(montoTotal) as totalDia,
                        COUNT(*) as registrosDia,
                        AVG(montoTotal) as promedioTicket
                    FROM DatosBase
                    GROUP BY fecha
                ),
                AgregacionOperario AS (
                    SELECT 
                        operarioNombre,
                        operarioEntradaId,
                        COUNT(*) as totalRegistros,
                        SUM(montoTotal) as totalIngresos
                    FROM DatosBase
                    GROUP BY operarioNombre, operarioEntradaId
                )
                SELECT 
                    'maximo_ingreso' as metrica,
                    MAX(montoTotal) as valor,
                    null as fecha,
                    null as operario
                FROM DatosBase
                
                UNION ALL
                
                SELECT 
                    'minimo_ingreso' as metrica,
                    MIN(montoTotal) as valor,
                    null as fecha,
                    null as operario
                FROM DatosBase
                WHERE montoTotal > 0
                
                UNION ALL
                
                (SELECT 
                    'dia_mayor_ingreso' as metrica,
                    totalDia as valor,
                    fecha,
                    null as operario
                FROM AgregacionDiaria
                ORDER BY totalDia DESC
                LIMIT 1)
                
                UNION ALL
                
                (SELECT 
                    'dia_menor_ingreso' as metrica,
                    totalDia as valor,
                    fecha,
                    null as operario
                FROM AgregacionDiaria
                ORDER BY totalDia ASC
                LIMIT 1)
                
                UNION ALL
                
                (SELECT 
                    'operario_mayor_registros' as metrica,
                    totalRegistros as valor,
                    null as fecha,
                    operarioNombre as operario
                FROM AgregacionOperario
                ORDER BY totalRegistros DESC
                LIMIT 1)
                
                UNION ALL
                
                (SELECT 
                    'operario_mayor_ingresos' as metrica,
                    totalIngresos as valor,
                    null as fecha,
                    operarioNombre as operario
                FROM AgregacionOperario
                ORDER BY totalIngresos DESC
                LIMIT 1)
            `;

            const resultados = await db.query(sql, [fechaInicio, fechaFin]);
            
            // Transformar a objeto para fácil acceso
            return resultados.reduce((acc, row) => {
                acc[row.metrica] = {
                    valor: parseFloat(row.valor) || 0,
                    fecha: row.fecha,
                    operario: row.operario
                };
                return acc;
            }, {});
        } catch (error) {
            console.error('❌ Error en obtenerMaximosMinimos:', error);
            throw new Error(`Error al obtener máximos y mínimos: ${error.message}`);
        }
    }

    /**
     * OPTIMIZACIÓN: Paginación para registros individuales
     * Evita cargar miles de registros en memoria de una vez
     */
    async obtenerRegistrosPaginados(fechaInicio, fechaFin, pagina = 1, tamanioPagina = 100, filtros = {}) {
        try {
            // Normalizar fechas para incluir todo el día final
            const fechasNorm = this.normalizarRangoFechas(fechaInicio, fechaFin);
            
            // Asegurar valores numéricos válidos
            const paginaNum = parseInt(pagina) || 1;
            const tamanioNum = parseInt(tamanioPagina) || 100;
            const offset = (paginaNum - 1) * tamanioNum;
            
            // ✅ FILTRO CRÍTICO: Solo registros completos y activos
            let whereClauses = [
                'r.horaEntrada BETWEEN ? AND ?',
                'r.horaSalida IS NOT NULL',  // Excluir vehículos aún en estacionamiento
                "r.registro_estado = 'activo'"  // Solo registros activos (no eliminados)
            ];
            let params = [fechasNorm.fechaInicio, fechasNorm.fechaFin];

            if (filtros.tipoVehiculoId) {
                whereClauses.push('v.tipoVehiculoId = ?');
                params.push(filtros.tipoVehiculoId);
            }

            if (filtros.operarioEntradaId) {
                whereClauses.push('r.operarioEntradaId = ?');
                params.push(filtros.operarioEntradaId);
            }

            const whereClause = whereClauses.join(' AND ');
            
            // ✅ IMPORTANTE: LIMIT y OFFSET deben ser valores literales, no placeholders
            const sqlRegistros = `
                SELECT 
                    r.id,
                    r.horaEntrada,
                    r.horaSalida,
                    r.montoTotal,
                    r.estado,
                    v.placa,
                    tv.nombreTipo as tipoVehiculo,
                    COALESCE(CONCAT(c.nombre, ' ', c.primerApellido), 'Sin cliente') as nombreCliente,
                    e.codigoEspacio,
                    ue.nombreCompleto as operarioEntrada,
                    us.nombreCompleto as operarioSalida,
                    TIMESTAMPDIFF(MINUTE, r.horaEntrada, COALESCE(r.horaSalida, NOW())) as duracionMinutos,
                    CASE 
                        WHEN MONTH(r.horaEntrada) != MONTH(r.horaSalida) 
                        OR YEAR(r.horaEntrada) != YEAR(r.horaSalida)
                        THEN 1 
                        ELSE 0 
                    END as cruzaMes
                FROM Registros r
                INNER JOIN Vehiculos v ON r.vehiculoId = v.id
                INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
                LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
                INNER JOIN Espacios e ON r.espacioId = e.id
                LEFT JOIN Usuarios ue ON r.operarioEntradaId = ue.id
                LEFT JOIN Usuarios us ON r.operarioSalidaId = us.id
                WHERE ${whereClause}
                ORDER BY r.horaEntrada DESC
                LIMIT ${tamanioNum} OFFSET ${offset}
            `;

            const sqlTotal = `
                SELECT COUNT(*) as total 
                FROM Registros r
                INNER JOIN Vehiculos v ON r.vehiculoId = v.id
                WHERE ${whereClause}
            `;

            const [registros, [totalCount]] = await Promise.all([
                db.query(sqlRegistros, params),
                db.query(sqlTotal, params)
            ]);

            return {
                registros,
                total: totalCount.total || 0,
                pagina: paginaNum,
                totalPaginas: Math.ceil((totalCount.total || 0) / tamanioNum),
                tamanioPagina: tamanioNum
            };
        } catch (error) {
            console.error('❌ Error en obtenerRegistrosPaginados:', error);
            throw new Error(`Error al obtener registros paginados: ${error.message}`);
        }
    }

    /**
     * OPTIMIZACIÓN: Obtener ingresos agrupados por día (para gráficos)
     */
    async obtenerIngresosPorDia(fechaInicio, fechaFin) {
        try {
            const sql = `
                SELECT 
                    DATE(horaEntrada) as fecha,
                    COUNT(*) as cantidad,
                    COALESCE(SUM(montoTotal), 0) as totalIngresos,
                    COALESCE(AVG(montoTotal), 0) as promedioTicket
                FROM Registros
                WHERE horaEntrada BETWEEN ? AND ?
                GROUP BY DATE(horaEntrada)
                ORDER BY fecha ASC
            `;

            return await db.query(sql, [fechaInicio, fechaFin]);
        } catch (error) {
            console.error('❌ Error en obtenerIngresosPorDia:', error);
            throw new Error(`Error al obtener ingresos por día: ${error.message}`);
        }
    }

    /**
     * OPTIMIZACIÓN: Obtener ingresos agrupados por operario
     */
    async obtenerIngresosPorOperario(fechaInicio, fechaFin) {
        try {
            const sql = `
                SELECT 
                    u.id,
                    COALESCE(u.nombreCompleto, 'Operario Inactivo') as nombreCompleto,
                    COUNT(*) as totalRegistros,
                    COALESCE(SUM(r.montoTotal), 0) as totalIngresos,
                    COALESCE(AVG(r.montoTotal), 0) as promedioTicket
                FROM Registros r
                LEFT JOIN Usuarios u ON r.operarioEntradaId = u.id
                WHERE r.horaEntrada BETWEEN ? AND ?
                GROUP BY u.id, u.nombreCompleto
                ORDER BY totalIngresos DESC
            `;

            return await db.query(sql, [fechaInicio, fechaFin]);
        } catch (error) {
            console.error('❌ Error en obtenerIngresosPorOperario:', error);
            throw new Error(`Error al obtener ingresos por operario: ${error.message}`);
        }
    }

    /**
     * Obtener todos los registros con información detallada de cliente, vehículo, espacio y operarios
     * @returns {Array} Registros con detalles completos
     */
    async findAllWithDetails() {
        const sql = `
            SELECT 
                r.id,
                r.horaEntrada,
                r.horaSalida,
                r.montoTotal,
                r.estado,
                r.vehiculoId,
                r.espacioId,
                r.clienteEntradaId,
                r.operarioEntradaId,
                r.operarioSalidaId,
                v.placa as vehiculoPlaca,
                tv.nombreTipo as tipoVehiculo,
                e.codigoEspacio,
                CONCAT(c.nombre, ' ', c.primerApellido, IFNULL(CONCAT(' ', c.segundoApellido), '')) as clienteNombre,
                c.dni as clienteDni,
                c.telefono as clienteTelefono,
                ue.nombreCompleto as operarioEntrada,
                us.nombreCompleto as operarioSalida
            FROM Registros r
            LEFT JOIN Vehiculos v ON r.vehiculoId = v.id
            LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
            LEFT JOIN Espacios e ON r.espacioId = e.id
            LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
            LEFT JOIN Usuarios ue ON r.operarioEntradaId = ue.id
            LEFT JOIN Usuarios us ON r.operarioSalidaId = us.id
            ORDER BY r.horaEntrada DESC
        `;
        const result = await db.query(sql);
        console.log('🔍 findAllWithDetails() - Primer registro:', JSON.stringify(result[0], null, 2));
        // Convertir RowDataPacket a objetos JavaScript planos
        return result.map(row => ({ ...row }));
    }
}

module.exports = RegistroDAO;