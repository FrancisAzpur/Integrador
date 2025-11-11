// ============================================================
// ClienteDAO.js - Data Access Object para Clientes
// backend/src/daos/ClienteDAO.js
// ============================================================

const BaseDAO = require('./BaseDAO');

class ClienteDAO extends BaseDAO {
    constructor() {
        super('Clientes');
    }

    // ==========================================
    // OBTENER TODOS LOS CLIENTES
    // ==========================================
    async obtenerTodos() {
        const query = `
            SELECT 
                id,
                nombre,
                primerApellido,
                segundoApellido,
                dni,
                telefono
            FROM ${this.tabla}
            ORDER BY id DESC
        `;
        return await this.ejecutarQuery(query);
    }

    // ==========================================
    // OBTENER CLIENTE POR ID
    // ==========================================
    async obtenerPorId(id) {
        const query = `
            SELECT 
                id,
                nombre,
                primerApellido,
                segundoApellido,
                dni,
                telefono
            FROM ${this.tabla}
            WHERE id = ?
        `;
        const resultado = await this.ejecutarQuery(query, [id]);
        return resultado[0] || null;
    }

    // ==========================================
    // OBTENER CLIENTE POR DNI
    // ==========================================
    async obtenerPorDni(dni) {
        const query = `
            SELECT 
                id,
                nombre,
                primerApellido,
                segundoApellido,
                dni,
                telefono
            FROM ${this.tabla}
            WHERE dni = ?
        `;
        const resultado = await this.ejecutarQuery(query, [dni]);
        return resultado[0] || null;
    }

    // ==========================================
    // CREAR CLIENTE
    // ==========================================
    async crear(datosCliente) {
        const { nombre, primerApellido, segundoApellido, dni, telefono } = datosCliente;
        
        const query = `
            INSERT INTO ${this.tabla} 
            (nombre, primerApellido, segundoApellido, dni, telefono)
            VALUES (?, ?, ?, ?, ?)
        `;
        
        const resultado = await this.ejecutarQuery(query, [
            nombre,
            primerApellido,
            segundoApellido || null,
            dni,
            telefono
        ]);

        return await this.obtenerPorId(resultado.insertId);
    }

    // ==========================================
    // ACTUALIZAR CLIENTE (SOLO CAMPOS ENVIADOS)
    // ==========================================
    async actualizar(id, datosCliente) {
        try {
            console.log('🔄 DAO: Actualizando cliente con datos:', datosCliente);
            
            const campos = [];
            const valores = [];

            // Solo agregar campos que NO sean undefined
            if (datosCliente.nombre !== undefined) {
                campos.push('nombre = ?');
                valores.push(datosCliente.nombre);
            }
            if (datosCliente.primerApellido !== undefined) {
                campos.push('primerApellido = ?');
                valores.push(datosCliente.primerApellido);
            }
            if (datosCliente.segundoApellido !== undefined) {
                campos.push('segundoApellido = ?');
                valores.push(datosCliente.segundoApellido);
            }
            if (datosCliente.dni !== undefined) {
                campos.push('dni = ?');
                valores.push(datosCliente.dni);
            }
            if (datosCliente.telefono !== undefined) {
                campos.push('telefono = ?');
                valores.push(datosCliente.telefono);
            }

            // Validar que hay al menos un campo para actualizar
            if (campos.length === 0) {
                throw new Error('No hay campos para actualizar');
            }

            // Agregar el ID al final
            valores.push(id);

            const query = `
                UPDATE ${this.tabla}
                SET ${campos.join(', ')}
                WHERE id = ?
            `;

            console.log('📝 Query generada:', query);
            console.log('📝 Valores:', valores);

            await this.ejecutarQuery(query, valores);

            // Retornar el cliente actualizado
            return await this.obtenerPorId(id);
        } catch (error) {
            console.error('❌ DAO: Error al actualizar cliente:', error);
            throw error;
        }
    }

    // ==========================================
    // ELIMINAR CLIENTE
    // ==========================================
    async eliminar(id) {
        const query = `DELETE FROM ${this.tabla} WHERE id = ?`;
        return await this.ejecutarQuery(query, [id]);
    }
}

module.exports = ClienteDAO;
