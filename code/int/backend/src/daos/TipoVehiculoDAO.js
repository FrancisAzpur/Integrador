// ============================================================
// TipoVehiculoDAO.js - Data Access Object para Tipos de Vehículo
// backend/src/daos/TipoVehiculoDAO.js
// ============================================================

const BaseDAO = require('./BaseDAO');

class TipoVehiculoDAO extends BaseDAO {
    constructor() {
        super('TiposVehiculo');
    }

    // ==========================================
    // OBTENER TODOS LOS TIPOS DE VEHÍCULO
    // ==========================================
    async obtenerTodos() {
        const query = `
            SELECT 
                id,
                nombreTipo,
                descripcion
            FROM ${this.tabla}
            ORDER BY id ASC
        `;
        return await this.ejecutarQuery(query);
    }

    // ==========================================
    // OBTENER TIPO DE VEHÍCULO POR ID
    // ==========================================
    async obtenerPorId(id) {
        const query = `
            SELECT 
                id,
                nombreTipo,
                descripcion
            FROM ${this.tabla}
            WHERE id = ?
        `;
        const resultado = await this.ejecutarQuery(query, [id]);
        return resultado[0] || null;
    }

    // ==========================================
    // OBTENER TIPO DE VEHÍCULO POR NOMBRE
    // ==========================================
    async obtenerPorNombre(nombreTipo) {
        const query = `
            SELECT 
                id,
                nombreTipo,
                descripcion
            FROM ${this.tabla}
            WHERE nombreTipo = ?
        `;
        const resultado = await this.ejecutarQuery(query, [nombreTipo]);
        return resultado[0] || null;
    }

    // ==========================================
    // CREAR TIPO DE VEHÍCULO
    // ==========================================
    async crear(datosTipo) {
        const { nombreTipo, descripcion } = datosTipo;
        
        const query = `
            INSERT INTO ${this.tabla} 
            (nombreTipo, descripcion)
            VALUES (?, ?)
        `;
        
        const resultado = await this.ejecutarQuery(query, [nombreTipo, descripcion]);

        return {
            id: resultado.insertId,
            nombreTipo,
            descripcion
        };
    }

    // ==========================================
    // ACTUALIZAR TIPO DE VEHÍCULO
    // ==========================================
    async actualizar(id, datosTipo) {
        const campos = [];
        const valores = [];

        if (datosTipo.nombreTipo !== undefined) {
            campos.push('nombreTipo = ?');
            valores.push(datosTipo.nombreTipo);
        }
        if (datosTipo.descripcion !== undefined) {
            campos.push('descripcion = ?');
            valores.push(datosTipo.descripcion);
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
    // ELIMINAR TIPO DE VEHÍCULO
    // ==========================================
    async eliminar(id) {
        const query = `DELETE FROM ${this.tabla} WHERE id = ?`;
        return await this.ejecutarQuery(query, [id]);
    }
}

module.exports = TipoVehiculoDAO;
