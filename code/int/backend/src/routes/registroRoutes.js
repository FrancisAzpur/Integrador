// ============================================================
// registroRoutes.js - RUTAS DE REGISTROS
// backend/src/routes/registroRoutes.js
// ============================================================

const express = require('express');
const RegistroController = require('../controllers/RegistroController');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();
const registroController = new RegistroController();
const db = require('../config/database');

// Middleware para logging
router.use((req, res, next) => {
    console.log(`📝 [Registros] ${req.method} ${req.originalUrl}`);
    next();
});

// ⚠️ RUTAS ESPECIALES (deben ir primero)
// GET - Diagnóstico de registro (sin modificar datos)
router.get('/diagnostico/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await registroController.registroService.diagnosticarRegistro(id);
        res.json(resultado);
    } catch (error) {
        console.error('❌ Error en diagnóstico:', error);
        res.status(400).json({ success: false, message: 'Error en diagnóstico: ' + error.message });
    }
});

// GET - Diagnóstico batch con filtros y paginación
// /api/registros/diagnostico/batch?estado=Estacionado&fechaInicio=2025-11-01&fechaFin=2025-11-30&limit=100&offset=0
router.get('/diagnostico/batch', async (req, res) => registroController.diagnosticarRegistrosBatch(req, res));

router.get('/reporte/general', async (req, res) => {
    try {
        const { fechaInicio, fechaFin, tipoVehiculo } = req.query;
        console.log('� Generando reporte:', { fechaInicio, fechaFin, tipoVehiculo });

        // Primero, obtener los datos detallados
        let query = `
            SELECT 
                r.id,
                r.horaEntrada,
                r.horaSalida,
                r.montoTotal,
                r.estado,
                v.placa,
                tv.nombreTipo as tipo_vehiculo,
                tv.id as tipo_vehiculo_id,
                t.tarifaPorHora as tarifa,
                c.dni as dni,
                c.telefono as telefono,
                CONCAT(
                    c.nombre,
                    ' ',
                    c.primerApellido,
                    ' ',
                    c.segundoApellido
                ) as nombre_completo,
                e.codigoEspacio as espacio,
                u1.id as operario_entrada_id,
                CONCAT(u1.nombreCompleto) as operario_entrada,
                u2.id as operario_salida_id,
                CONCAT(IFNULL(u2.nombreCompleto, '')) as operario_salida,
                TIMESTAMPDIFF(HOUR, r.horaEntrada, 
                    CASE 
                        WHEN r.horaSalida IS NULL THEN NOW()
                        ELSE r.horaSalida
                    END
                ) as horas_totales,
                TIMESTAMPDIFF(MINUTE, r.horaEntrada,
                    CASE 
                        WHEN r.horaSalida IS NULL THEN NOW()
                        ELSE r.horaSalida
                    END
                ) % 60 as minutos_restantes
            FROM Registros r
            INNER JOIN Vehiculos v ON r.vehiculoId = v.id
            INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
            INNER JOIN Tarifas t ON tv.id = t.tipoVehiculoId
            INNER JOIN Espacios e ON r.espacioId = e.id
            LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
            INNER JOIN Usuarios u1 ON r.operarioEntradaId = u1.id
            LEFT JOIN Usuarios u2 ON r.operarioSalidaId = u2.id
            WHERE DATE(r.horaEntrada) BETWEEN ? AND ?
        `;

        const params = [fechaInicio, fechaFin];

        if (tipoVehiculo) {
            query += ' AND tv.id = ?';
            params.push(tipoVehiculo);
        }

        query += ' ORDER BY r.horaEntrada DESC';

        console.log('🔍 Ejecutando query:', query);
        console.log('📍 Parámetros:', params);

        const registros = await db.query(query, params);
        console.log(`✅ Registros encontrados: ${registros.length}`);

        // Calcular totales y formatear datos
        const registrosFormateados = registros.map(registro => {
            const horasTotales = Number(registro.horas_totales || 0) + (Number(registro.minutos_restantes || 0) / 60);
            const tarifaNum = Number(registro.tarifa || 0);
            const montoTotalNum = registro.montoTotal != null ? Number(registro.montoTotal) : null;
            const total = montoTotalNum != null ? montoTotalNum : (horasTotales * tarifaNum);

            return {
                ...registro,
                tarifa: tarifaNum,
                tiempo_total: {
                    horas: Number(registro.horas_totales || 0),
                    minutos: Number(registro.minutos_restantes || 0)
                },
                tiempo_formateado: `${registro.horas_totales}h ${registro.minutos_restantes}m`,
                total: Math.round(Number(total || 0) * 100) / 100, // Redondear a 2 decimales
                tarifa_formateada: `S/ ${tarifaNum.toFixed(2)}/hora`
            };
        });
            

        // Calcular totales generales
    const totalRecaudado = registrosFormateados.reduce((sum, reg) => sum + Number(reg.total || 0), 0);
    const totalHoras = registrosFormateados.reduce((sum, reg) => sum + Number(reg.horas_totales || 0) + (Number(reg.minutos_restantes || 0) / 60), 0);
    const promedioTarifa = registrosFormateados.reduce((sum, reg) => sum + Number(reg.tarifa || 0), 0) / (registrosFormateados.length || 1);

        // Asegurar que siempre enviamos un resumen, incluso cuando no hay datos
        const resumen = {
            total_registros: registrosFormateados.length,
            total_recaudado: Math.round(totalRecaudado * 100) / 100,
            total_horas_estacionamiento: Math.round(totalHoras * 10) / 10,
            promedio_tarifa: registrosFormateados.length > 0 ? 
                Math.round(promedioTarifa * 100) / 100 : 0
        };

        res.json({
            success: true,
            data: registrosFormateados,
            resumen: resumen
        });
    } catch (error) {
        console.error('❌ Error al generar reporte:', error);
        res.status(500).json({
            success: false,
            message: 'Error al generar reporte: ' + error.message
        });
    }
});

// GET - Obtener todos los registros
router.get('/', async (req, res) => {
    try {
        console.log('📋 GET /api/registros - Solicitando todos los registros con detalles');
        
        const sql = `
            SELECT 
                r.id,
                r.vehiculoId,
                r.espacioId,
                r.horaEntrada as fechaHoraEntrada,
                r.horaSalida as fechaHoraSalida,
                r.montoTotal,
                r.estado,
                v.placa,
                CONCAT(SUBSTRING(v.placa, 1, 3), '-', SUBSTRING(v.placa, 4, 3)) as placaFormateada,
                tv.nombreTipo as nombreTipoVehiculo,
                t.tarifaPorHora,
                e.codigoEspacio as numeroEspacio,
                e.codigoEspacio,
                c.nombre as nombreCliente,
                c.primerApellido as apellidoCliente,
                CONCAT(c.nombre, ' ', COALESCE(c.primerApellido, '')) as clienteCompleto,
                c.dni as dniCliente,
                c.telefono as telefonoCliente,
                ue.nombreCompleto as nombreOperarioEntrada,
                us.nombreCompleto as nombreOperarioSalida
            FROM Registros r
            LEFT JOIN Vehiculos v ON r.vehiculoId = v.id
            LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
            LEFT JOIN Tarifas t ON v.tipoVehiculoId = t.tipoVehiculoId
            LEFT JOIN Espacios e ON r.espacioId = e.id
            LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
            LEFT JOIN Usuarios ue ON r.operarioEntradaId = ue.id
            LEFT JOIN Usuarios us ON r.operarioSalidaId = us.id
            ORDER BY r.horaEntrada DESC
        `;
        
        const registros = await db.query(sql);
        
        console.log(`✅ Registros encontrados: ${registros.length}`);
        
        res.json({
            success: true,
            data: registros,
            total: registros.length
        });
    } catch (error) {
        console.error('❌ Error al obtener registros:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener registros: ' + error.message
        });
    }
});

// GET - Obtener todos los registros con detalles completos (cliente, vehículo, operarios)
router.get('/todos/completos', registroController.obtenerTodosLosRegistros);

// GET - Obtener registros activos (con detalles enriquecidos)
router.get('/activos', registroController.obtenerRegistrosActivos);

// GET - Obtener registro por ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        console.log(`� GET /api/registros/${id}`);
        
        const result = await db.query('SELECT * FROM Registros WHERE id = ?', [id]);
        
        if (result.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Registro no encontrado'
            });
        }
        
        res.json({
            success: true,
            data: result[0]
        });
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener registro: ' + error.message
        });
    }
});

// ============================================================
// SOFT DELETE - Eliminación lógica de registros
// ============================================================

// PUT - Desactivar registro (soft delete)
router.put('/desactivar/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        console.log(`🗑️ Desactivando registro ID: ${id}`);
        
        const result = await db.query(
            'UPDATE Registros SET registro_estado = ? WHERE id = ?',
            ['inactivo', id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Registro no encontrado'
            });
        }
        
        res.json({
            success: true,
            message: 'Registro desactivado correctamente'
        });
    } catch (error) {
        console.error('❌ Error al desactivar registro:', error);
        res.status(500).json({
            success: false,
            message: 'Error al desactivar registro: ' + error.message
        });
    }
});

// PUT - Activar registro (restaurar)
router.put('/activar/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        console.log(`✅ Activando registro ID: ${id}`);
        
        const result = await db.query(
            'UPDATE Registros SET registro_estado = ? WHERE id = ?',
            ['activo', id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Registro no encontrado'
            });
        }
        
        res.json({
            success: true,
            message: 'Registro activado correctamente'
        });
    } catch (error) {
        console.error('❌ Error al activar registro:', error);
        res.status(500).json({
            success: false,
            message: 'Error al activar registro: ' + error.message
        });
    }
});

// GET - Obtener registros con filtro de estado (activo/inactivo/todos)
router.get('/filtro/estado/:estado', authMiddleware, async (req, res) => {
    try {
        const { estado } = req.params;
        console.log(`📋 Obteniendo registros con estado: ${estado}`);
        
        let whereClause = '';
        if (estado === 'activo') {
            whereClause = "WHERE r.registro_estado = 'activo'";
        } else if (estado === 'inactivo') {
            whereClause = "WHERE r.registro_estado = 'inactivo'";
        }
        // Si es 'todos', no aplicamos filtro
        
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
                e.codigoEspacio,
                c.nombre as clienteNombre,
                c.primerApellido as clienteApellido,
                c.dni as clienteDni,
                ue.nombreCompleto as operarioEntrada,
                us.nombreCompleto as operarioSalida
            FROM Registros r
            LEFT JOIN Vehiculos v ON r.vehiculoId = v.id
            LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
            LEFT JOIN Espacios e ON r.espacioId = e.id
            LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
            LEFT JOIN Usuarios ue ON r.operarioEntradaId = ue.id
            LEFT JOIN Usuarios us ON r.operarioSalidaId = us.id
            ${whereClause}
            ORDER BY r.horaEntrada DESC
        `;
        
        const registros = await db.query(sql);
        
        res.json({
            success: true,
            data: registros,
            total: registros.length
        });
    } catch (error) {
        console.error('❌ Error al obtener registros filtrados:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener registros: ' + error.message
        });
    }
});

// GET - Estadísticas de registros activos/inactivos
router.get('/estadisticas/estado', authMiddleware, async (req, res) => {
    try {
        const sql = `
            SELECT 
                registro_estado,
                COUNT(*) as cantidad
            FROM Registros
            GROUP BY registro_estado
        `;
        
        const resultado = await db.query(sql);
        
        const stats = {
            activos: 0,
            inactivos: 0,
            total: 0
        };
        
        resultado.forEach(row => {
            if (row.registro_estado === 'activo') stats.activos = row.cantidad;
            else if (row.registro_estado === 'inactivo') stats.inactivos = row.cantidad;
        });
        stats.total = stats.activos + stats.inactivos;
        
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('❌ Error al obtener estadísticas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener estadísticas: ' + error.message
        });
    }
});

// 🔒 RUTAS PROTEGIDAS (requieren autenticación)
router.post('/entrada', authMiddleware, registroController.registrarEntrada);
router.put('/salida/:id', authMiddleware, registroController.registrarSalida);

module.exports = router;
