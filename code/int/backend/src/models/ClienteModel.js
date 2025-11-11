// ============================================================
// ClienteModel.js - Modelo de Cliente con validaciones
// backend/src/models/ClienteModel.js
// ============================================================

const ClienteDAO = require('../daos/ClienteDAO');

class ClienteModel {
    constructor() {
        this.clienteDAO = new ClienteDAO();
    }

    // ==========================================
    // VALIDAR DATOS DE CLIENTE
    // ==========================================
    validarDatosCliente(datosCliente) {
        const errores = [];

        // Validar nombre
        if (!datosCliente.nombre || datosCliente.nombre.trim() === '') {
            errores.push('El nombre es requerido');
        }

        // Validar primer apellido
        if (!datosCliente.primerApellido || datosCliente.primerApellido.trim() === '') {
            errores.push('El primer apellido es requerido');
        }

        // Validar DNI (8 dígitos)
        if (!datosCliente.dni) {
            errores.push('El DNI es requerido');
        } else if (!/^\d{8}$/.test(datosCliente.dni)) {
            errores.push('El DNI debe tener 8 dígitos');
        }

        // Validar teléfono (9 dígitos)
        if (!datosCliente.telefono) {
            errores.push('El teléfono es requerido');
        } else if (!/^\d{9}$/.test(datosCliente.telefono)) {
            errores.push('El teléfono debe tener 9 dígitos');
        }

        return errores;
    }

    // ==========================================
    // OBTENER TODOS LOS CLIENTES
    // ==========================================
    async obtenerTodos() {
        try {
            console.log('📋 ClienteModel: Obteniendo todos los clientes...');
            const clientes = await this.clienteDAO.obtenerTodos();
            console.log(`✅ ClienteModel: ${clientes.length} clientes obtenidos`);
            return clientes;
        } catch (error) {
            console.error('❌ ClienteModel: Error al obtener clientes:', error);
            throw error;
        }
    }

    // ==========================================
    // OBTENER CLIENTE POR ID
    // ==========================================
    async obtenerPorId(id) {
        try {
            console.log(`🔍 ClienteModel: Buscando cliente con ID ${id}...`);
            const cliente = await this.clienteDAO.obtenerPorId(id);
            
            if (!cliente) {
                throw new Error(`Cliente con ID ${id} no encontrado`);
            }

            console.log('✅ ClienteModel: Cliente encontrado');
            return cliente;
        } catch (error) {
            console.error('❌ ClienteModel: Error al obtener cliente:', error);
            throw error;
        }
    }

    // ==========================================
    // BUSCAR CLIENTE POR DNI
    // ==========================================
    async buscarPorDni(dni) {
        try {
            console.log(`🔍 ClienteModel: Buscando cliente con DNI ${dni}...`);
            return await this.clienteDAO.obtenerPorDni(dni);
        } catch (error) {
            console.error('❌ ClienteModel: Error al buscar cliente por DNI:', error);
            throw error;
        }
    }

    // ==========================================
    // CREAR CLIENTE
    // ==========================================
    async crear(datosCliente) {
        try {
            console.log('📝 ClienteModel: Creando nuevo cliente...');

            // Validar datos
            const errores = this.validarDatosCliente(datosCliente);
            if (errores.length > 0) {
                throw new Error(`Errores de validación: ${errores.join(', ')}`);
            }

            // Verificar si el DNI ya existe
            const clienteExistente = await this.clienteDAO.obtenerPorDni(datosCliente.dni);
            if (clienteExistente) {
                throw new Error(`Ya existe un cliente con el DNI ${datosCliente.dni}`);
            }

            // Crear cliente
            const nuevoCliente = await this.clienteDAO.crear(datosCliente);
            console.log('✅ ClienteModel: Cliente creado con ID:', nuevoCliente.id);
            
            return nuevoCliente;
        } catch (error) {
            console.error('❌ ClienteModel: Error al crear cliente:', error);
            throw error;
        }
    }

    // ==========================================
    // ACTUALIZAR CLIENTE
    // ==========================================
    async actualizar(id, datosCliente) {
        try {
            console.log(`🔄 ClienteModel: Actualizando cliente ${id}...`);

            // Verificar que el cliente existe
            await this.obtenerPorId(id);

            // Validar datos (solo los que se envían)
            if (datosCliente.dni) {
                if (!/^\d{8}$/.test(datosCliente.dni)) {
                    throw new Error('El DNI debe tener 8 dígitos');
                }

                // Verificar que el DNI no esté en uso por otro cliente
                const clienteConDni = await this.clienteDAO.obtenerPorDni(datosCliente.dni);
                if (clienteConDni && clienteConDni.id !== parseInt(id)) {
                    throw new Error(`El DNI ${datosCliente.dni} ya está registrado por otro cliente`);
                }
            }

            if (datosCliente.telefono && !/^\d{9}$/.test(datosCliente.telefono)) {
                throw new Error('El teléfono debe tener 9 dígitos');
            }

            const clienteActualizado = await this.clienteDAO.actualizar(id, datosCliente);
            console.log('✅ ClienteModel: Cliente actualizado');
            
            return clienteActualizado;
        } catch (error) {
            console.error('❌ ClienteModel: Error al actualizar cliente:', error);
            throw error;
        }
    }

    // ==========================================
    // ELIMINAR CLIENTE
    // ==========================================
    async eliminar(id) {
        try {
            console.log(`🗑️ ClienteModel: Eliminando cliente ${id}...`);

            // Verificar que el cliente existe
            await this.obtenerPorId(id);

            // Nota: Aquí podrías agregar validación para verificar 
            // que no tenga vehículos o registros asociados

            await this.clienteDAO.eliminar(id);
            console.log('✅ ClienteModel: Cliente eliminado');
            
            return { message: 'Cliente eliminado exitosamente' };
        } catch (error) {
            console.error('❌ ClienteModel: Error al eliminar cliente:', error);
            throw error;
        }
    }
}

module.exports = ClienteModel;
