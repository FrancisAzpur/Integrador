// ============================================================
// EspacioModel.js - Modelo de Espacio con validaciones
// backend/src/models/EspacioModel.js
// ============================================================

const EspacioDAO = require('../daos/EspacioDAO');
const TipoVehiculoDAO = require('../daos/TipoVehiculoDAO');
const VehiculoDAO = require('../daos/VehiculoDAO');

class EspacioModel {
    constructor() {
        this.espacioDAO = new EspacioDAO();
        this.tipoVehiculoDAO = new TipoVehiculoDAO();
        this.vehiculoDAO = new VehiculoDAO();
    }

    // ==========================================
    // VALIDAR CÓDIGO DE ESPACIO
    // ==========================================
    validarCodigoEspacio(codigo) {
        // Formato: A-01, B-15, etc. (Letra + guion + número)
        const regex = /^[A-Z]-\d{2}$/;
        
        if (!regex.test(codigo)) {
            throw new Error('Formato de código inválido. Use el formato: A-01, B-15, etc.');
        }

        return codigo.toUpperCase();
    }

    // ==========================================
    // VALIDAR ESTADO
    // ==========================================
    validarEstado(estado) {
        const estadosValidos = ['disponible', 'ocupado', 'mantenimiento'];
        
        if (!estadosValidos.includes(estado.toLowerCase())) {
            throw new Error(`Estado inválido. Debe ser: ${estadosValidos.join(', ')}`);
        }

        return estado.toLowerCase();
    }

    // ==========================================
    // VALIDAR DATOS DE ESPACIO
    // ==========================================
    async validarDatosEspacio(datosEspacio) {
        const errores = [];

        // Validar código
        if (!datosEspacio.codigoEspacio) {
            errores.push('El código de espacio es requerido');
        } else {
            try {
                this.validarCodigoEspacio(datosEspacio.codigoEspacio);
            } catch (error) {
                errores.push(error.message);
            }
        }

        // Validar estado
        if (datosEspacio.estado) {
            try {
                this.validarEstado(datosEspacio.estado);
            } catch (error) {
                errores.push(error.message);
            }
        }

        // Validar tipo de vehículo
        if (!datosEspacio.tipoVehiculoId) {
            errores.push('El tipo de vehículo es requerido');
        } else {
            const tipoExiste = await this.tipoVehiculoDAO.obtenerPorId(datosEspacio.tipoVehiculoId);
            if (!tipoExiste) {
                errores.push(`Tipo de vehículo con ID ${datosEspacio.tipoVehiculoId} no existe`);
            }
        }

        return errores;
    }

    // ==========================================
    // OBTENER TODOS LOS ESPACIOS CON DETALLE
    // ==========================================
    async obtenerTodos() {
        try {
            console.log('📋 EspacioModel: Obteniendo todos los espacios...');
            const espacios = await this.espacioDAO.obtenerTodosConDetalle();
            console.log(`✅ EspacioModel: ${espacios.length} espacios obtenidos`);
            return espacios;
        } catch (error) {
            console.error('❌ EspacioModel: Error al obtener espacios:', error);
            throw error;
        }
    }

    // ==========================================
    // OBTENER ESPACIOS LIBRES
    // ==========================================
    async obtenerLibres() {
        try {
            console.log('🔍 EspacioModel: Obteniendo espacios libres...');
            const espaciosLibres = await this.espacioDAO.obtenerEspaciosLibres();
            console.log(`✅ EspacioModel: ${espaciosLibres.length} espacios libres`);
            return espaciosLibres;
        } catch (error) {
            console.error('❌ EspacioModel: Error al obtener espacios libres:', error);
            throw error;
        }
    }

    // ==========================================
    // OBTENER ESPACIO POR ID
    // ==========================================
    async obtenerPorId(id) {
        try {
            console.log(`🔍 EspacioModel: Buscando espacio con ID ${id}...`);
            const espacio = await this.espacioDAO.obtenerPorId(id);
            
            if (!espacio) {
                throw new Error(`Espacio con ID ${id} no encontrado`);
            }

            console.log('✅ EspacioModel: Espacio encontrado');
            return espacio;
        } catch (error) {
            console.error('❌ EspacioModel: Error al obtener espacio:', error);
            throw error;
        }
    }

    // ==========================================
    // BUSCAR ESPACIO POR CÓDIGO
    // ==========================================
    async buscarPorCodigo(codigo) {
        try {
            console.log(`🔍 EspacioModel: Buscando espacio con código ${codigo}...`);
            const codigoLimpio = this.validarCodigoEspacio(codigo);
            return await this.espacioDAO.obtenerPorCodigo(codigoLimpio);
        } catch (error) {
            console.error('❌ EspacioModel: Error al buscar espacio:', error);
            throw error;
        }
    }

    // ==========================================
    // CREAR ESPACIO
    // ==========================================
    async crear(datosEspacio) {
        try {
            console.log('📝 EspacioModel: Creando nuevo espacio...');

            // Validar datos
            const errores = await this.validarDatosEspacio(datosEspacio);
            if (errores.length > 0) {
                throw new Error(`Errores de validación: ${errores.join(', ')}`);
            }

            // Limpiar código
            datosEspacio.codigoEspacio = this.validarCodigoEspacio(datosEspacio.codigoEspacio);

            // Verificar si el código ya existe
            const espacioExistente = await this.espacioDAO.obtenerPorCodigo(datosEspacio.codigoEspacio);
            if (espacioExistente) {
                throw new Error(`Ya existe un espacio con el código ${datosEspacio.codigoEspacio}`);
            }

            // Estado por defecto
            datosEspacio.estado = datosEspacio.estado || 'disponible';

            const nuevoEspacio = await this.espacioDAO.crear(datosEspacio);
            console.log('✅ EspacioModel: Espacio creado con ID:', nuevoEspacio.id);
            
            return nuevoEspacio;
        } catch (error) {
            console.error('❌ EspacioModel: Error al crear espacio:', error);
            throw error;
        }
    }

    // ==========================================
    // ACTUALIZAR ESTADO DE ESPACIO
    // ==========================================
    async actualizarEstado(id, nuevoEstado) {
        try {
            console.log(`🔄 EspacioModel: Actualizando estado del espacio ${id} a ${nuevoEstado}...`);

            // Verificar que el espacio existe
            await this.obtenerPorId(id);

            // Validar estado
            const estadoValidado = this.validarEstado(nuevoEstado);

            await this.espacioDAO.actualizarEstado(id, estadoValidado);
            console.log('✅ EspacioModel: Estado actualizado');
            
            return await this.obtenerPorId(id);
        } catch (error) {
            console.error('❌ EspacioModel: Error al actualizar estado:', error);
            throw error;
        }
    }

    // ==========================================
    // OCUPAR ESPACIO (asignar vehículo)
    // ==========================================
    async ocuparEspacio(id, vehiculoId) {
        try {
            console.log(`🚗 EspacioModel: Ocupando espacio ${id} con vehículo ${vehiculoId}...`);

            // Verificar que el espacio existe y está disponible
            const espacio = await this.obtenerPorId(id);
            if (espacio.estado !== 'disponible') {
                throw new Error(`El espacio ${espacio.codigoEspacio} no está disponible`);
            }

            // Verificar que el vehículo existe
            const vehiculo = await this.vehiculoDAO.obtenerPorId(vehiculoId);
            if (!vehiculo) {
                throw new Error(`Vehículo con ID ${vehiculoId} no encontrado`);
            }

            // Verificar compatibilidad de tipo
            if (espacio.tipoVehiculoId !== vehiculo.tipoVehiculoId) {
                throw new Error(`El espacio es para ${espacio.tipoVehiculo}, pero el vehículo es ${vehiculo.tipoVehiculo}`);
            }

            await this.espacioDAO.ocuparEspacio(id, vehiculoId);
            console.log('✅ EspacioModel: Espacio ocupado');
            
            return await this.obtenerPorId(id);
        } catch (error) {
            console.error('❌ EspacioModel: Error al ocupar espacio:', error);
            throw error;
        }
    }

    // ==========================================
    // LIBERAR ESPACIO
    // ==========================================
    async liberarEspacio(id) {
        try {
            console.log(`🔓 EspacioModel: Liberando espacio ${id}...`);

            // Verificar que el espacio existe
            await this.obtenerPorId(id);

            await this.espacioDAO.liberarEspacio(id);
            console.log('✅ EspacioModel: Espacio liberado');
            
            return await this.obtenerPorId(id);
        } catch (error) {
            console.error('❌ EspacioModel: Error al liberar espacio:', error);
            throw error;
        }
    }

    // ==========================================
    // LIBERAR TODOS LOS ESPACIOS
    // ==========================================
    async liberarTodos() {
        try {
            console.log('🔓 EspacioModel: Liberando todos los espacios...');
            const resultado = await this.espacioDAO.liberarTodos();
            console.log(`✅ EspacioModel: ${resultado.affectedRows} espacios liberados`);
            return resultado;
        } catch (error) {
            console.error('❌ EspacioModel: Error al liberar todos los espacios:', error);
            throw error;
        }
    }

    // ==========================================
    // ACTUALIZAR MÚLTIPLES ESPACIOS
    // ==========================================
    async actualizarMasivo(espacios) {
        try {
            console.log(`🔄 EspacioModel: Actualizando ${espacios.length} espacios...`);

            // Validar que se recibió un array
            if (!Array.isArray(espacios) || espacios.length === 0) {
                throw new Error('Se requiere un array de espacios con al menos un elemento');
            }

            // Validar cada espacio
            for (const espacio of espacios) {
                if (!espacio.id) {
                    throw new Error('Cada espacio debe tener un ID');
                }
                if (espacio.estado) {
                    this.validarEstado(espacio.estado);
                }
            }

            const resultado = await this.espacioDAO.actualizarMasivo(espacios);
            console.log('✅ EspacioModel: Espacios actualizados');
            
            return resultado;
        } catch (error) {
            console.error('❌ EspacioModel: Error al actualizar espacios masivamente:', error);
            throw error;
        }
    }

    // ==========================================
    // ELIMINAR ESPACIO
    // ==========================================
    async eliminar(id) {
        try {
            console.log(`🗑️ EspacioModel: Eliminando espacio ${id}...`);

            // Verificar que el espacio existe
            const espacio = await this.obtenerPorId(id);

            // Verificar que no esté ocupado
            if (espacio.estado === 'ocupado') {
                throw new Error('No se puede eliminar un espacio ocupado');
            }

            await this.espacioDAO.eliminar(id);
            console.log('✅ EspacioModel: Espacio eliminado');
            
            return { message: 'Espacio eliminado exitosamente' };
        } catch (error) {
            console.error('❌ EspacioModel: Error al eliminar espacio:', error);
            throw error;
        }
    }
}

module.exports = EspacioModel;
