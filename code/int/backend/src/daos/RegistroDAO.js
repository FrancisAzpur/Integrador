const BaseDAO = require('./BaseDAO');
const db = require('../config/database');

class RegistroDAO extends BaseDAO {
    constructor() {
        super('Registros');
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
}

module.exports = RegistroDAO;