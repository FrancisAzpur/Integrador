// ============================================================
// BaseDAO.js - Clase base para todos los DAOs
// backend/src/daos/BaseDAO.js
// ============================================================
const db = require('../config/database');

class BaseDAO {
    constructor(tabla) {
        this.tabla = tabla;
        this.db = db;
    }

    /**
     * ✅ Método para ejecutar consultas SQL
     * Adaptado para tu clase Database personalizada
     */
    async ejecutarQuery(query, params = []) {
        try {
            console.log(`🔍 BaseDAO: Ejecutando query en tabla ${this.tabla}`);
            
            // ✅ CORREGIDO: Usar this.db.query() directamente
            // Tu Database.js ya retorna solo los rows, no [rows, fields]
            const resultados = await this.db.query(query, params);
            
            console.log(`✅ BaseDAO: Query ejecutada. Resultados:`, Array.isArray(resultados) ? resultados.length : 'N/A');
            
            return resultados;
        } catch (error) {
            console.error(`❌ BaseDAO: Error al ejecutar query en tabla ${this.tabla}:`, error.message);
            console.error('   Query:', query);
            throw error;
        }
    }

    /**
     * Obtener todos los registros de una tabla
     */
    async obtenerTodos() {
        const query = `SELECT * FROM ${this.tabla}`;
        return await this.ejecutarQuery(query);
    }

    /**
     * Obtener un registro por ID
     */
    async obtenerPorId(id) {
        const query = `SELECT * FROM ${this.tabla} WHERE id = ?`;
        const resultados = await this.ejecutarQuery(query, [id]);
        return resultados[0];
    }

    /**
     * Crear un nuevo registro
     */
    async crear(datos) {
        const campos = Object.keys(datos).join(', ');
        const valores = Object.values(datos);
        const placeholders = valores.map(() => '?').join(', ');
        
        const query = `INSERT INTO ${this.tabla} (${campos}) VALUES (${placeholders})`;
        return await this.ejecutarQuery(query, valores);
    }

    /**
     * Actualizar un registro por ID
     */
    async actualizar(id, datos) {
        const campos = Object.keys(datos)
            .map(campo => `${campo} = ?`)
            .join(', ');
        const valores = [...Object.values(datos), id];
        
        const query = `UPDATE ${this.tabla} SET ${campos} WHERE id = ?`;
        return await this.ejecutarQuery(query, valores);
    }

    /**
     * Eliminar un registro por ID
     */
    async eliminar(id) {
        const query = `DELETE FROM ${this.tabla} WHERE id = ?`;
        return await this.ejecutarQuery(query, [id]);
    }
}

module.exports = BaseDAO;
