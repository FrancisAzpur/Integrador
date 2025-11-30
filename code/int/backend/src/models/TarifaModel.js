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

            // Validar que la salida sea posterior a la entrada
            if (tiempoMs < 0) {
                throw new Error('La hora de salida no puede ser anterior a la hora de entrada');
            }

            // Calcular tiempo exacto en horas (con decimales para precisión)
            const tiempoEnHoras = tiempoMs / (1000 * 60 * 60);
            
            // Desglosar el tiempo en horas, minutos y segundos para logging
            const horas = Math.floor(tiempoMs / (1000 * 60 * 60));
            const minutos = Math.floor((tiempoMs % (1000 * 60 * 60)) / (1000 * 60));
            const segundos = Math.floor((tiempoMs % (1000 * 60)) / 1000);

            // Calcular costo proporcional al tiempo exacto
            // Si estuvo 1 minuto, se cobra: (1/60) * tarifaPorHora
            // Si estuvo 30 minutos, se cobra: (30/60) * tarifaPorHora = 0.5 * tarifaPorHora
            const costo = tiempoEnHoras * tarifa.tarifaPorHora;

            // Asegurar un mínimo de 2 decimales y redondear correctamente
            const costoFinal = Math.round(costo * 100) / 100;

            console.log(`📊 TarifaModel: Tiempo = ${horas}h ${minutos}m ${segundos}s (${tiempoEnHoras.toFixed(4)} horas)`);
            console.log(`💵 TarifaModel: Cálculo = ${tiempoEnHoras.toFixed(4)}h × S/. ${tarifa.tarifaPorHora} = S/. ${costoFinal.toFixed(2)}`);

            return {
                horas: tiempoEnHoras,
                horasEnteras: horas,
                minutos: minutos,
                segundos: segundos,
                tiempoTotal: `${horas}h ${minutos}m ${segundos}s`,
                montoPorHora: tarifa.tarifaPorHora,
                costoTotal: costoFinal,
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
