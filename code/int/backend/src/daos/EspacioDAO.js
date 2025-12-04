// ============================================================
// EspacioDAO.js - ADAPTADO A TU BASE DE DATOS (CORREGIDO)
// backend/src/daos/EspacioDAO.js
// ============================================================

const BaseDAO = require('./BaseDAO');

class EspacioDAO extends BaseDAO {
    constructor() {
        super('Espacios');
    }

    // ==========================================
    // OBTENER TODOS LOS ESPACIOS CON INFORMACIÓN COMPLETA
    // ==========================================
    async obtenerTodosConDetalle() {
        const query = `
            SELECT 
                e.id,
                e.codigoEspacio,
                e.estado,
                e.tipoVehiculoId,
                e.vehiculoActualId,
                
                -- Información del Vehículo
                v.placa AS placaVehiculo,
                tv.nombreTipo AS tipoVehiculo,
                
                -- Información del Tipo de Espacio (Nombre del tipo de vehículo asignado)
                tv_espacio.nombreTipo AS nombreTipoVehiculo,

                -- Información del Cliente
                c.nombre AS clienteNombre,
                CONCAT(c.primerApellido, ' ', c.segundoApellido) AS clienteApellido,
                c.dni AS clienteDNI,
                c.telefono AS clienteTelefono,
                
                -- Información del Registro
                r.horaEntrada AS fechaHoraIngreso,
                r.id AS registroId,
                r.estado AS estadoRegistro
                
            FROM ${this.tabla} e
            LEFT JOIN Vehiculos v ON e.vehiculoActualId = v.id
            LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
            LEFT JOIN TiposVehiculo tv_espacio ON e.tipoVehiculoId = tv_espacio.id
            LEFT JOIN Clientes c ON v.clienteId = c.id
            LEFT JOIN Registros r ON e.id = r.espacioId AND r.horaSalida IS NULL
            ORDER BY e.codigoEspacio
        `;
        
        try {
            const resultados = await this.ejecutarQuery(query);
            console.log('✅ EspacioDAO: Datos obtenidos:', resultados.length);
            return resultados;
        } catch (error) {
            console.error('❌ Error en obtenerTodosConDetalle:', error);
            throw error;
        }
    }

    // ==========================================
    // OBTENER ESPACIOS LIBRES
    // ==========================================
    async obtenerEspaciosLibres() {
        const query = `SELECT * FROM ${this.tabla} WHERE estado = 'disponible' ORDER BY codigoEspacio`;
        return await this.ejecutarQuery(query);
    }

    // ==========================================
    // OBTENER ESPACIOS OCUPADOS
    // ==========================================
    async obtenerEspaciosOcupados() {
        const query = `SELECT * FROM ${this.tabla} WHERE estado = 'ocupado' ORDER BY codigoEspacio`;
        return await this.ejecutarQuery(query);
    }

    // ==========================================
    // OBTENER ESPACIO POR ID
    // ==========================================
    async obtenerPorId(id) {
        const query = `
            SELECT 
                e.id,
                e.codigoEspacio,
                e.estado,
                e.tipoVehiculoId,
                e.vehiculoActualId,
                tv.nombreTipo AS tipoVehiculo,
                v.placa AS placaVehiculo
            FROM ${this.tabla} e
            LEFT JOIN TiposVehiculo tv ON e.tipoVehiculoId = tv.id
            LEFT JOIN Vehiculos v ON e.vehiculoActualId = v.id
            WHERE e.id = ?
        `;
        const resultado = await this.ejecutarQuery(query, [id]);
        return resultado[0] || null;
    }

    // Alias para compatibilidad con modelos/servicios que usan nomenclatura en inglés
    async findById(id) {
        return this.obtenerPorId(id);
    }

    // ==========================================
    // OBTENER ESPACIO POR CÓDIGO
    // ==========================================
    async obtenerPorCodigo(codigoEspacio) {
        const query = `SELECT * FROM ${this.tabla} WHERE codigoEspacio = ?`;
        const resultado = await this.ejecutarQuery(query, [codigoEspacio]);
        return resultado[0] || null;
    }

    // ==========================================
    // CREAR ESPACIO
    // ==========================================
    async crear(datosEspacio) {
        const { codigoEspacio, estado, tipoVehiculoId } = datosEspacio;
        
        const query = `
            INSERT INTO ${this.tabla} 
            (codigoEspacio, estado, tipoVehiculoId)
            VALUES (?, ?, ?)
        `;
        
        const resultado = await this.ejecutarQuery(query, [
            codigoEspacio,
            estado,
            tipoVehiculoId
        ]);

        return await this.obtenerPorId(resultado.insertId);
    }

    // ==========================================
    // ACTUALIZAR ESTADO DEL ESPACIO
    // ==========================================
    async actualizarEstado(id, nuevoEstado) {
        const query = `
            UPDATE ${this.tabla} 
            SET estado = ?, vehiculoActualId = NULL, tipoVehiculoId = NULL 
            WHERE id = ?
        `;
        return await this.ejecutarQuery(query, [nuevoEstado, id]);
    }

    // Alias para compatibilidad con modelos/servicios que usan nomenclatura en inglés
    async updateEstado(id, nuevoEstado) {
        return this.actualizarEstado(id, nuevoEstado);
    }

    // ==========================================
    // OCUPAR ESPACIO (asignar vehículo)
    // ==========================================
    async ocuparEspacio(id, vehiculoId) {
        const query = `
            UPDATE ${this.tabla}
            SET estado = 'ocupado', vehiculoActualId = ?
            WHERE id = ?
        `;
        return await this.ejecutarQuery(query, [vehiculoId, id]);
    }

    // ==========================================
    // LIBERAR ESPACIO
    // ==========================================
    async liberarEspacio(id) {
        const query = `
            UPDATE ${this.tabla}
            SET estado = 'disponible', vehiculoActualId = NULL
            WHERE id = ?
        `;
        return await this.ejecutarQuery(query, [id]);
    }

    // ==========================================
    // LIBERAR TODOS LOS ESPACIOS
    // ==========================================
    async liberarTodos() {
        const query = `
            UPDATE ${this.tabla} 
            SET estado = 'disponible', vehiculoActualId = NULL, tipoVehiculoId = NULL
        `;
        return await this.ejecutarQuery(query);
    }

    // ==========================================
    // ACTUALIZAR MÚLTIPLES ESPACIOS
    // ==========================================
    async actualizarMasivo(espacios) {
        try {
            for (const espacio of espacios) {
                const campos = [];
                const valores = [];

                if (espacio.estado !== undefined) {
                    campos.push('estado = ?');
                    valores.push(espacio.estado);
                }
                if (espacio.vehiculoActualId !== undefined) {
                    campos.push('vehiculoActualId = ?');
                    valores.push(espacio.vehiculoActualId);
                }

                if (campos.length > 0) {
                    valores.push(espacio.id);
                    const query = `
                        UPDATE ${this.tabla}
                        SET ${campos.join(', ')}
                        WHERE id = ?
                    `;
                    await this.ejecutarQuery(query, valores);
                }
            }
            return { affectedRows: espacios.length };
        } catch (error) {
            console.error('❌ Error en actualizarMasivo:', error);
            throw error;
        }
    }

    // ==========================================
    // ELIMINAR ESPACIO
    // ==========================================
    async eliminar(id) {
        const query = `DELETE FROM ${this.tabla} WHERE id = ?`;
        return await this.ejecutarQuery(query, [id]);
    }
}

module.exports = EspacioDAO;
