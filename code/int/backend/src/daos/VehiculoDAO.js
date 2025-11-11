// ============================================================
// VehiculoDAO.js - ADAPTADO A TU BASE DE DATOS
// backend/src/daos/VehiculoDAO.js
// ============================================================

const BaseDAO = require('./BaseDAO');

class VehiculoDAO extends BaseDAO {
    constructor() {
        super('Vehiculos');
    }

    // ==========================================
    // OBTENER TODOS LOS VEHÍCULOS
    // ==========================================
    async obtenerTodos() {
        const query = `
            SELECT 
                v.id,
                v.placa,
                v.clienteId,
                v.tipoVehiculoId,
                tv.nombreTipo AS tipoVehiculo,
                c.nombre AS clienteNombre,
                CONCAT(c.primerApellido, ' ', c.segundoApellido) AS clienteApellido,
                c.dni AS clienteDni
            FROM ${this.tabla} v
            LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
            LEFT JOIN Clientes c ON v.clienteId = c.id
            ORDER BY v.id DESC
        `;
        return await this.ejecutarQuery(query);
    }

    // ==========================================
    // OBTENER VEHÍCULO POR ID
    // ==========================================
    async obtenerPorId(id) {
        const query = `
            SELECT 
                v.id,
                v.placa,
                v.clienteId,
                v.tipoVehiculoId,
                tv.nombreTipo AS tipoVehiculo,
                c.nombre AS clienteNombre,
                CONCAT(c.primerApellido, ' ', c.segundoApellido) AS clienteApellido,
                c.dni AS clienteDni
            FROM ${this.tabla} v
            LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
            LEFT JOIN Clientes c ON v.clienteId = c.id
            WHERE v.id = ?
        `;
        const resultado = await this.ejecutarQuery(query, [id]);
        return resultado[0] || null;
    }

    // ==========================================
    // OBTENER VEHÍCULO POR PLACA
    // ==========================================
    async obtenerPorPlaca(placa) {
        const placaLimpia = placa.replace('-', '').toUpperCase();
        const query = `
            SELECT 
                v.id,
                v.placa,
                v.clienteId,
                v.tipoVehiculoId,
                tv.nombreTipo AS tipoVehiculo,
                c.nombre AS clienteNombre,
                CONCAT(c.primerApellido, ' ', c.segundoApellido) AS clienteApellido,
                c.dni AS clienteDni
            FROM ${this.tabla} v
            LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
            LEFT JOIN Clientes c ON v.clienteId = c.id
            WHERE v.placa = ?
        `;
        const resultado = await this.ejecutarQuery(query, [placaLimpia]);
        return resultado[0] || null;
    }

    // Alias para compatibilidad con modelos/servicios que usan nomenclatura en inglés
    async findByPlaca(placa) {
        return this.obtenerPorPlaca(placa);
    }

    // ==========================================
    // OBTENER VEHÍCULOS POR CLIENTE
    // ==========================================
    async obtenerPorCliente(clienteId) {
        const query = `
            SELECT 
                v.id,
                v.placa,
                v.clienteId,
                v.tipoVehiculoId,
                tv.nombreTipo AS tipoVehiculo
            FROM ${this.tabla} v
            LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
            WHERE v.clienteId = ?
            ORDER BY v.id DESC
        `;
        return await this.ejecutarQuery(query, [clienteId]);
    }

    // ==========================================
    // CREAR VEHÍCULO
    // ==========================================
    async crear(datosVehiculo) {
        const { placa, clienteId, tipoVehiculoId } = datosVehiculo;
        
        const query = `
            INSERT INTO ${this.tabla} 
            (placa, clienteId, tipoVehiculoId)
            VALUES (?, ?, ?)
        `;
        
        const resultado = await this.ejecutarQuery(query, [
            placa,
            clienteId,
            tipoVehiculoId
        ]);

        return await this.obtenerPorId(resultado.insertId);
    }

    // ==========================================
    // ACTUALIZAR VEHÍCULO (SOLO CAMPOS ENVIADOS)
    // ==========================================
    async actualizar(id, datosVehiculo) {
        try {
            console.log('🔄 DAO: Actualizando vehículo con datos:', datosVehiculo);
            
            const campos = [];
            const valores = [];

            // Solo agregar campos que NO sean undefined
            if (datosVehiculo.placa !== undefined) {
                campos.push('placa = ?');
                valores.push(datosVehiculo.placa);
            }
            if (datosVehiculo.clienteId !== undefined) {
                campos.push('clienteId = ?');
                valores.push(datosVehiculo.clienteId);
            }
            if (datosVehiculo.tipoVehiculoId !== undefined) {
                campos.push('tipoVehiculoId = ?');
                valores.push(datosVehiculo.tipoVehiculoId);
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

            // Retornar el vehículo actualizado
            return await this.obtenerPorId(id);
        } catch (error) {
            console.error('❌ DAO: Error al actualizar vehículo:', error);
            throw error;
        }
    }

    // ==========================================
    // ELIMINAR VEHÍCULO / ELiminacion fisica
    // ==========================================
    async eliminar(id) {
        const query = `DELETE FROM ${this.tabla} WHERE id = ?`;
        return await this.ejecutarQuery(query, [id]);
    }
}

module.exports = VehiculoDAO;
