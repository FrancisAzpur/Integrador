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
                CONCAT(u1.nombreCompleto) as operario_entrada,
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
            INNER JOIN Clientes c ON r.clienteEntradaId = c.id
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
        console.log('📋 GET /api/registros - Solicitando todos los registros');
        const registros = await db.query('SELECT * FROM Registros ORDER BY horaEntrada DESC');
        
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

// 🔒 RUTAS PROTEGIDAS (requieren autenticación)
router.post('/entrada', authMiddleware, registroController.registrarEntrada);
router.put('/salida/:id', authMiddleware, registroController.registrarSalida);

module.exports = router;
