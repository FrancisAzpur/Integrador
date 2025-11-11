// ============================================================
// RolDAO.js - Data Access Object para Roles
// backend/src/daos/RolDAO.js
// ============================================================

const BaseDAO = require('./BaseDAO');

class RolDAO extends BaseDAO {
    constructor() {
        super('Roles');
    }

    // ==========================================
    // OBTENER TODOS LOS ROLES
    // ==========================================
    async obtenerTodos() {
        const query = `
            SELECT 
                id,
                nombreRol,
                descripcion
            FROM ${this.tabla}
            ORDER BY id ASC
        `;
        return await this.ejecutarQuery(query);
    }

    // ==========================================
    // OBTENER ROL POR ID
    // ==========================================
    async obtenerPorId(id) {
        const query = `
            SELECT 
                id,
                nombreRol,
                descripcion
            FROM ${this.tabla}
            WHERE id = ?
        `;
        const resultado = await this.ejecutarQuery(query, [id]);
        return resultado[0] || null;
    }

    // ==========================================
    // OBTENER ROL POR NOMBRE
    // ==========================================
    async obtenerPorNombre(nombreRol) {
        const query = `
            SELECT 
                id,
                nombreRol,
                descripcion
            FROM ${this.tabla}
            WHERE nombreRol = ?
        `;
        const resultado = await this.ejecutarQuery(query, [nombreRol]);
        return resultado[0] || null;
    }

    // ==========================================
    // CREAR ROL (NORMALMENTE NO SE USA)
    // ==========================================
    async crear(datosRol) {
        const { nombreRol, descripcion } = datosRol;
        
        const query = `
            INSERT INTO ${this.tabla} 
            (nombreRol, descripcion)
            VALUES (?, ?)
        `;
        
        const resultado = await this.ejecutarQuery(query, [nombreRol, descripcion]);

        return {
            id: resultado.insertId,
            nombreRol,
            descripcion
        };
    }
}

module.exports = RolDAO;
