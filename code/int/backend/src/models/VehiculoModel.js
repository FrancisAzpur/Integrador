// ============================================================
// VehiculoModel.js - Modelo de Vehículo con validaciones
// backend/src/models/VehiculoModel.js
// ============================================================

const VehiculoDAO = require('../daos/VehiculoDAO');
const ClienteDAO = require('../daos/ClienteDAO');
const TipoVehiculoDAO = require('../daos/TipoVehiculoDAO');

class VehiculoModel {
    constructor() {
        this.vehiculoDAO = new VehiculoDAO();
        this.clienteDAO = new ClienteDAO();
        this.tipoVehiculoDAO = new TipoVehiculoDAO();
    }

    // ==========================================
    // VALIDAR PLACA
    // ==========================================
    validarPlaca(placa) {
        // Formato: ABC-123 o ABC123 (3 letras + 3 números)
        const placaLimpia = placa.replace('-', '');
        const regex = /^[A-Z]{3}\d{3}$/i;
        
        if (!regex.test(placaLimpia)) {
            throw new Error('Formato de placa inválido. Use el formato: ABC-123 o ABC123');
        }

        return placaLimpia.toUpperCase();
    }

    // ==========================================
    // VALIDAR DATOS DE VEHÍCULO
    // ==========================================
    async validarDatosVehiculo(datosVehiculo) {
        const errores = [];

        // Validar placa
        if (!datosVehiculo.placa) {
            errores.push('La placa es requerida');
        } else {
            try {
                this.validarPlaca(datosVehiculo.placa);
            } catch (error) {
                errores.push(error.message);
            }
        }
        

        // Validar cliente
        if (!datosVehiculo.clienteId) {
            errores.push('El ID del cliente es requerido');
        } else {
            const clienteExiste = await this.clienteDAO.obtenerPorId(datosVehiculo.clienteId);
            if (!clienteExiste) {
                errores.push(`Cliente con ID ${datosVehiculo.clienteId} no existe`);
            }
        }

        // Validar tipo de vehículo
        if (!datosVehiculo.tipoVehiculoId) {
            errores.push('El tipo de vehículo es requerido');
        } else {
            const tipoExiste = await this.tipoVehiculoDAO.obtenerPorId(datosVehiculo.tipoVehiculoId);
            if (!tipoExiste) {
                errores.push(`Tipo de vehículo con ID ${datosVehiculo.tipoVehiculoId} no existe`);
            }
        }

        // Validar marca
        if (!datosVehiculo.marca || datosVehiculo.marca.trim() === '') {
            errores.push('La marca es requerida');
        }

        // Validar modelo
        if (!datosVehiculo.modelo || datosVehiculo.modelo.trim() === '') {
            errores.push('El modelo es requerido');
        }

        return errores;
    }

    // ==========================================
    // OBTENER TODOS LOS VEHÍCULOS
    // ==========================================
    async obtenerTodos() {
        try {
            console.log('📋 VehiculoModel: Obteniendo todos los vehículos...');
            const vehiculos = await this.vehiculoDAO.obtenerTodos();
            console.log(`✅ VehiculoModel: ${vehiculos.length} vehículos obtenidos`);
            return vehiculos;
        } catch (error) {
            console.error('❌ VehiculoModel: Error al obtener vehículos:', error);
            throw error;
        }
    }

    // ==========================================
    // OBTENER VEHÍCULO POR ID
    // ==========================================
    async obtenerPorId(id) {
        try {
            console.log(`🔍 VehiculoModel: Buscando vehículo con ID ${id}...`);
            const vehiculo = await this.vehiculoDAO.obtenerPorId(id);
            
            if (!vehiculo) {
                throw new Error(`Vehículo con ID ${id} no encontrado`);
            }

            console.log('✅ VehiculoModel: Vehículo encontrado');
            return vehiculo;
        } catch (error) {
            console.error('❌ VehiculoModel: Error al obtener vehículo:', error);
            throw error;
        }
    }

    // ==========================================
    // BUSCAR VEHÍCULO POR PLACA
    // ==========================================
    async buscarPorPlaca(placa) {
        try {
            console.log(`🔍 VehiculoModel: Buscando vehículo con placa ${placa}...`);
            const placaLimpia = this.validarPlaca(placa);
            return await this.vehiculoDAO.obtenerPorPlaca(placaLimpia);
        } catch (error) {
            console.error('❌ VehiculoModel: Error al buscar vehículo:', error);
            throw error;
        }
    }

    // ==========================================
    // OBTENER VEHÍCULOS POR CLIENTE
    // ==========================================
    async obtenerPorCliente(clienteId) {
        try {
            console.log(`🔍 VehiculoModel: Buscando vehículos del cliente ${clienteId}...`);
            
            // Verificar que el cliente existe
            const cliente = await this.clienteDAO.obtenerPorId(clienteId);
            if (!cliente) {
                throw new Error(`Cliente con ID ${clienteId} no encontrado`);
            }

            return await this.vehiculoDAO.obtenerPorCliente(clienteId);
        } catch (error) {
            console.error('❌ VehiculoModel: Error al obtener vehículos por cliente:', error);
            throw error;
        }
    }

    // ==========================================
    // CREAR VEHÍCULO
    // ==========================================
    async crear(datosVehiculo) {
        try {
            console.log('📝 VehiculoModel: Creando nuevo vehículo...');

            // Validar datos
            const errores = await this.validarDatosVehiculo(datosVehiculo);
            if (errores.length > 0) {
                throw new Error(`Errores de validación: ${errores.join(', ')}`);
            }

            // Limpiar placa
            datosVehiculo.placa = this.validarPlaca(datosVehiculo.placa);

            // Verificar si la placa ya existe
            const vehiculoExistente = await this.vehiculoDAO.obtenerPorPlaca(datosVehiculo.placa);
            if (vehiculoExistente) {
                throw new Error(`Ya existe un vehículo con la placa ${datosVehiculo.placa}`);
            }

            // Crear vehículo
            const nuevoVehiculo = await this.vehiculoDAO.crear(datosVehiculo);
            console.log('✅ VehiculoModel: Vehículo creado con ID:', nuevoVehiculo.id);
            
            return nuevoVehiculo;
        } catch (error) {
            console.error('❌ VehiculoModel: Error al crear vehículo:', error);
            throw error;
        }
    }

    // ==========================================
    // ACTUALIZAR VEHÍCULO
    // ==========================================
    async actualizar(id, datosVehiculo) {
        try {
            console.log(`🔄 VehiculoModel: Actualizando vehículo ${id}...`);

            // Verificar que el vehículo existe
            await this.obtenerPorId(id);

            // Validar placa si se envía
            if (datosVehiculo.placa) {
                datosVehiculo.placa = this.validarPlaca(datosVehiculo.placa);

                // Verificar que la placa no esté en uso por otro vehículo
                const vehiculoConPlaca = await this.vehiculoDAO.obtenerPorPlaca(datosVehiculo.placa);
                if (vehiculoConPlaca && vehiculoConPlaca.id !== parseInt(id)) {
                    throw new Error(`La placa ${datosVehiculo.placa} ya está registrada por otro vehículo`);
                }
            }

            // Validar cliente si se envía
            if (datosVehiculo.clienteId) {
                const clienteExiste = await this.clienteDAO.obtenerPorId(datosVehiculo.clienteId);
                if (!clienteExiste) {
                    throw new Error(`Cliente con ID ${datosVehiculo.clienteId} no existe`);
                }
            }

            // Validar tipo de vehículo si se envía
            if (datosVehiculo.tipoVehiculoId) {
                const tipoExiste = await this.tipoVehiculoDAO.obtenerPorId(datosVehiculo.tipoVehiculoId);
                if (!tipoExiste) {
                    throw new Error(`Tipo de vehículo con ID ${datosVehiculo.tipoVehiculoId} no existe`);
                }
            }

            const vehiculoActualizado = await this.vehiculoDAO.actualizar(id, datosVehiculo);
            console.log('✅ VehiculoModel: Vehículo actualizado');
            
            return vehiculoActualizado;
        } catch (error) {
            console.error('❌ VehiculoModel: Error al actualizar vehículo:', error);
            throw error;
        }
    }

    // ==========================================
    // ELIMINAR VEHÍCULO
    // ==========================================
    async eliminar(id) {
        try {
            console.log(`🗑️ VehiculoModel: Eliminando vehículo ${id}...`);

            // Verificar que el vehículo existe
            await this.obtenerPorId(id);

            // Nota: Aquí podrías agregar validación para verificar 
            // que no tenga registros activos asociados

            await this.vehiculoDAO.eliminar(id);
            console.log('✅ VehiculoModel: Vehículo eliminado');
            
            return { message: 'Vehículo eliminado exitosamente' };
        } catch (error) {
            console.error('❌ VehiculoModel: Error al eliminar vehículo:', error);
            throw error;
        }
    }
}

module.exports = VehiculoModel;
