// ============================================================
// TarifaModel.js - Modelo de Tarifa con validaciones
// backend/src/models/TarifaModel.js
// ============================================================

const TarifaDAO = require('../daos/TarifaDAO');
const TipoVehiculoDAO = require('../daos/TipoVehiculoDAO');

class TarifaModel {
    constructor() {
        this.tarifaDAO = new TarifaDAO();
        this.tipoVehiculoDAO = new TipoVehiculoDAO();
    }

    // ==========================================
    // VALIDAR MONTO
    // ==========================================
    validarMonto(monto) {
        const montoNum = parseFloat(monto);
        
        if (isNaN(montoNum) || montoNum <= 0) {
            throw new Error('El monto debe ser un número positivo mayor a 0');
        }

        return montoNum;
    }

    // ==========================================
    // VALIDAR FECHA
    // ==========================================
    validarFecha(fecha) {
        const fechaObj = new Date(fecha);
        
        if (isNaN(fechaObj.getTime())) {
            throw new Error('Fecha inválida');
        }

        return fechaObj;
    }

    // ==========================================
    // VALIDAR DATOS DE TARIFA
    // ==========================================
    async validarDatosTarifa(datosTarifa) {
        const errores = [];

        // Validar tipo de vehículo
        if (!datosTarifa.tipoVehiculoId) {
            errores.push('El tipo de vehículo es requerido');
        } else {
            const tipoExiste = await this.tipoVehiculoDAO.obtenerPorId(datosTarifa.tipoVehiculoId);
            if (!tipoExiste) {
                errores.push(`Tipo de vehículo con ID ${datosTarifa.tipoVehiculoId} no existe`);
            }
        }

        // Validar monto por hora
        if (!datosTarifa.tarifaPorHora) {
            errores.push('El monto por hora es requerido');
        } else {
            try {
                this.validarMonto(datosTarifa.tarifaPorHora);
            } catch (error) {
                errores.push(`Monto por hora: ${error.message}`);
            }
        }

        // Eliminado monto por fracción: no existe en el esquema actual

        // Validar fecha de inicio
        if (!datosTarifa.fechaInicio) {
            errores.push('La fecha de inicio es requerida');
        } else {
            try {
                this.validarFecha(datosTarifa.fechaInicio);
            } catch (error) {
                errores.push(`Fecha de inicio: ${error.message}`);
            }
        }

        return errores;
    }

    // ==========================================
    // OBTENER TODAS LAS TARIFAS
    // ==========================================
    async obtenerTodas() {
        try {
            console.log('📋 TarifaModel: Obteniendo todas las tarifas...');
            const tarifas = await this.tarifaDAO.obtenerTodas();
            console.log(`✅ TarifaModel: ${tarifas.length} tarifas obtenidas`);
            return tarifas;
        } catch (error) {
            console.error('❌ TarifaModel: Error al obtener tarifas:', error);
            throw error;
        }
    }

    // ==========================================
    // OBTENER TARIFA POR ID
    // ==========================================
    async obtenerPorId(id) {
        try {
            console.log(`🔍 TarifaModel: Buscando tarifa con ID ${id}...`);
            const tarifa = await this.tarifaDAO.obtenerPorId(id);
            
            if (!tarifa) {
                throw new Error(`Tarifa con ID ${id} no encontrada`);
            }

            console.log('✅ TarifaModel: Tarifa encontrada');
            return tarifa;
        } catch (error) {
            console.error('❌ TarifaModel: Error al obtener tarifa:', error);
            throw error;
        }
    }

    // ==========================================
    // OBTENER TARIFA ACTUAL POR TIPO DE VEHÍCULO
    // ==========================================
    async obtenerTarifaActual(tipoVehiculoId) {
        try {
            console.log(`🔍 TarifaModel: Obteniendo tarifa actual para tipo ${tipoVehiculoId}...`);
            
            // Verificar que el tipo de vehículo existe
            const tipoExiste = await this.tipoVehiculoDAO.obtenerPorId(tipoVehiculoId);
            if (!tipoExiste) {
                throw new Error(`Tipo de vehículo con ID ${tipoVehiculoId} no existe`);
            }

            const tarifa = await this.tarifaDAO.obtenerTarifaActual(tipoVehiculoId);
            
            if (!tarifa) {
                throw new Error(`No hay tarifa vigente para el tipo de vehículo ${tipoExiste.nombreTipo}`);
            }

            console.log('✅ TarifaModel: Tarifa actual encontrada');
            return tarifa;
        } catch (error) {
            console.error('❌ TarifaModel: Error al obtener tarifa actual:', error);
            throw error;
        }
    }

    // ==========================================
    // OBTENER TARIFAS POR TIPO DE VEHÍCULO
    // ==========================================
    async obtenerPorTipoVehiculo(tipoVehiculoId) {
        try {
            console.log(`🔍 TarifaModel: Obteniendo tarifas del tipo ${tipoVehiculoId}...`);
            
            // Verificar que el tipo de vehículo existe
            const tipoExiste = await this.tipoVehiculoDAO.obtenerPorId(tipoVehiculoId);
            if (!tipoExiste) {
                throw new Error(`Tipo de vehículo con ID ${tipoVehiculoId} no existe`);
            }

            return await this.tarifaDAO.obtenerPorTipoVehiculo(tipoVehiculoId);
        } catch (error) {
            console.error('❌ TarifaModel: Error al obtener tarifas:', error);
            throw error;
        }
    }

    // ==========================================
    // CREAR TARIFA
    // ==========================================
    async crear(datosTarifa) {
        try {
            console.log('📝 TarifaModel: Creando nueva tarifa...');

            // Validar datos
            const errores = await this.validarDatosTarifa(datosTarifa);
            if (errores.length > 0) {
                throw new Error(`Errores de validación: ${errores.join(', ')}`);
            }

            // Validar montos
            datosTarifa.tarifaPorHora = this.validarMonto(datosTarifa.tarifaPorHora);

            const nuevaTarifa = await this.tarifaDAO.crear(datosTarifa);
            console.log('✅ TarifaModel: Tarifa creada con ID:', nuevaTarifa.id);
            
            return nuevaTarifa;
        } catch (error) {
            console.error('❌ TarifaModel: Error al crear tarifa:', error);
            throw error;
        }
    }

    // ==========================================
    // ACTUALIZAR TARIFA
    // ==========================================
    async actualizar(id, datosTarifa) {
        try {
            console.log(`🔄 TarifaModel: Actualizando tarifa ${id}...`);

            // Verificar que la tarifa existe
            await this.obtenerPorId(id);

            // Validar montos si se envían
            if (datosTarifa.tarifaPorHora) {
                datosTarifa.tarifaPorHora = this.validarMonto(datosTarifa.tarifaPorHora);
            }

            // Validar tipo de vehículo si se envía
            if (datosTarifa.tipoVehiculoId) {
                const tipoExiste = await this.tipoVehiculoDAO.obtenerPorId(datosTarifa.tipoVehiculoId);
                if (!tipoExiste) {
                    throw new Error(`Tipo de vehículo con ID ${datosTarifa.tipoVehiculoId} no existe`);
                }
            }

            const tarifaActualizada = await this.tarifaDAO.actualizar(id, datosTarifa);
            console.log('✅ TarifaModel: Tarifa actualizada');
            
            return tarifaActualizada;
        } catch (error) {
            console.error('❌ TarifaModel: Error al actualizar tarifa:', error);
            throw error;
        }
    }

    // ==========================================
    // ELIMINAR TARIFA
    // ==========================================
    async eliminar(id) {
        try {
            console.log(`🗑️ TarifaModel: Eliminando tarifa ${id}...`);

            // Verificar que la tarifa existe
            await this.obtenerPorId(id);

            await this.tarifaDAO.eliminar(id);
            console.log('✅ TarifaModel: Tarifa eliminada');
            
            return { message: 'Tarifa eliminada exitosamente' };
        } catch (error) {
            console.error('❌ TarifaModel: Error al eliminar tarifa:', error);
            throw error;
        }
    }

    // ==========================================
    // CALCULAR COSTO DE ESTACIONAMIENTO
    // ==========================================
    async calcularCosto(tipoVehiculoId, horaEntrada, horaSalida) {
        try {
            console.log('💰 TarifaModel: Calculando costo de estacionamiento...');

            // Obtener tarifa actual
            const tarifa = await this.obtenerTarifaActual(tipoVehiculoId);

            // Calcular tiempo en milisegundos
            const entrada = new Date(horaEntrada);
            const salida = new Date(horaSalida);
            const tiempoMs = salida - entrada;

            // Calcular horas (redondeando hacia arriba)
            const horas = Math.ceil(tiempoMs / (1000 * 60 * 60));

            // Calcular costo
            const costo = horas * tarifa.tarifaPorHora;

            console.log(`✅ TarifaModel: ${horas} hora(s) × S/. ${tarifa.tarifaPorHora} = S/. ${costo.toFixed(2)}`);

            return {
                horas,
                montoPorHora: tarifa.tarifaPorHora,
                costoTotal: parseFloat(costo.toFixed(2)),
                entrada: entrada.toISOString(),
                salida: salida.toISOString()
            };
        } catch (error) {
            console.error('❌ TarifaModel: Error al calcular costo:', error);
            throw error;
        }
    }
}

module.exports = TarifaModel;
