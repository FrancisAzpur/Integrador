// ============================================================
// TarifaDAO.js - Data Access Object para Tarifas (COMPLETO)
// backend/src/daos/TarifaDAO.js
// ============================================================

const BaseDAO = require('./BaseDAO');

class TarifaDAO extends BaseDAO {
    constructor() {
        super('Tarifas');
    }

    // ==========================================
    // OBTENER TODAS LAS TARIFAS
    // ==========================================
    async obtenerTodas() {
        const query = `
            SELECT 
                t.id,
                t.tipoVehiculoId,
                t.tarifaPorHora,
                t.fechaInicio,
                tv.nombreTipo AS tipoVehiculo
            FROM ${this.tabla} t
            LEFT JOIN TiposVehiculo tv ON t.tipoVehiculoId = tv.id
            ORDER BY t.fechaInicio DESC
        `;
        return await this.ejecutarQuery(query);
    }

    // ==========================================
    // OBTENER TARIFA POR ID
    // ==========================================
    async obtenerPorId(id) {
        const query = `
            SELECT 
                t.id,
                t.tipoVehiculoId,
                t.tarifaPorHora,
                t.fechaInicio,
                tv.nombreTipo AS tipoVehiculo
            FROM ${this.tabla} t
            LEFT JOIN TiposVehiculo tv ON t.tipoVehiculoId = tv.id
            WHERE t.id = ?
        `;
        const resultado = await this.ejecutarQuery(query, [id]);
        return resultado[0] || null;
    }

    // ==========================================
    // OBTENER TARIFA ACTUAL POR TIPO DE VEHÍCULO
    // ==========================================
    async obtenerTarifaActual(tipoVehiculoId) {
        if (tipoVehiculoId === undefined) {
            throw new Error('tipoVehiculoId indefinido al consultar tarifa actual');
        }
        const query = `
            SELECT * 
            FROM ${this.tabla} 
            WHERE tipoVehiculoId = ? 
            AND fechaInicio <= CURDATE() 
            ORDER BY fechaInicio DESC 
            LIMIT 1
        `;
        const param = tipoVehiculoId == null ? null : tipoVehiculoId; // evitar undefined
        const resultado = await this.ejecutarQuery(query, [param]);
        return resultado[0] || null;
    }

    // Alias para compatibilidad con modelos/servicios que usan nomenclatura en inglés
    async findCurrentByTipoVehiculo(tipoVehiculoId) {
        return this.obtenerTarifaActual(tipoVehiculoId);
    }

    // ==========================================
    // OBTENER TARIFAS POR TIPO DE VEHÍCULO
    // ==========================================
    async obtenerPorTipoVehiculo(tipoVehiculoId) {
        const query = `
            SELECT * 
            FROM ${this.tabla} 
            WHERE tipoVehiculoId = ? 
            ORDER BY fechaInicio DESC
        `;
        return await this.ejecutarQuery(query, [tipoVehiculoId]);
    }

    // ==========================================
    // CREAR TARIFA
    // ==========================================
    async crear(datosTarifa) {
    const { tipoVehiculoId, tarifaPorHora, fechaInicio } = datosTarifa;
        
        const query = `
            INSERT INTO ${this.tabla} 
            (tipoVehiculoId, tarifaPorHora, fechaInicio)
            VALUES (?, ?, ?, ?)
        `;
        
        const resultado = await this.ejecutarQuery(query, [
            tipoVehiculoId,
            tarifaPorHora,
            fechaInicio
        ]);

        return await this.obtenerPorId(resultado.insertId);
    }

    // ==========================================
    // ACTUALIZAR TARIFA
    // ==========================================
    async actualizar(id, datosTarifa) {
        const campos = [];
        const valores = [];

        if (datosTarifa.tipoVehiculoId !== undefined) {
            campos.push('tipoVehiculoId = ?');
            valores.push(datosTarifa.tipoVehiculoId);
        }
        if (datosTarifa.tarifaPorHora !== undefined) {
            campos.push('tarifaPorHora = ?');
            valores.push(datosTarifa.tarifaPorHora);
        }
        if (datosTarifa.fechaInicio !== undefined) {
            campos.push('fechaInicio = ?');
            valores.push(datosTarifa.fechaInicio);
        }

        if (campos.length === 0) {
            throw new Error('No hay campos para actualizar');
        }

        valores.push(id);

        const query = `
            UPDATE ${this.tabla}
            SET ${campos.join(', ')}
            WHERE id = ?
        `;

        await this.ejecutarQuery(query, valores);
        return await this.obtenerPorId(id);
    }

    // ==========================================
    // ELIMINAR TARIFA
    // ==========================================
    async eliminar(id) {
        const query = `DELETE FROM ${this.tabla} WHERE id = ?`;
        return await this.ejecutarQuery(query, [id]);
    }
}

module.exports = TarifaDAO;
