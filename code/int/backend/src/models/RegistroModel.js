const RegistroDAO = require('../daos/RegistroDAO');
const VehiculoDAO = require('../daos/VehiculoDAO');
const EspacioDAO = require('../daos/EspacioDAO');
const TarifaDAO = require('../daos/TarifaDAO');
const ClienteDAO = require('../daos/ClienteDAO');

class RegistroModel {
    constructor() {
        this.registroDAO = new RegistroDAO();
        this.vehiculoDAO = new VehiculoDAO();
        this.espacioDAO = new EspacioDAO();
        this.tarifaDAO = new TarifaDAO();
        this.clienteDAO = new ClienteDAO();
    }

    async registrarEntrada(registroData) {
        try {
            const {
                placa,
                espacioId,
                empleadoEntradaId,
                clienteEntradaId,
                // Datos opcionales para autocreación
                dni,
                telefono,
                nombre,
                primerApellido,
                segundoApellido,
                tipoVehiculoId
            } = registroData;

            // Verificar si el vehículo existe
            const placaNorm = placa.replace('-', '').toUpperCase();
            let vehiculo = await this.vehiculoDAO.findByPlaca(placaNorm);

            // Si no existe, intentar autocrear cliente + vehículo si hay datos suficientes
            if (!vehiculo) {
                // Requisitos mínimos para crear vehículo: tipoVehiculoId y un cliente válido
                // Cliente válido: o bien clienteEntradaId explícito, o bien DNI y nombre/apellidos
                let clienteIdFinal = clienteEntradaId || null;

                if (!clienteIdFinal) {
                    if (!dni || !/^\d{8}$/.test(String(dni))) {
                        throw new Error(`Vehículo con placa ${placaNorm} no encontrado y no se proporcionó un DNI válido (8 dígitos) para crear cliente automáticamente`);
                    }

                    // Buscar cliente por DNI o crearlo
                    let cliente = await this.clienteDAO.obtenerPorDni(dni);
                    if (!cliente) {
                        if (!nombre || !primerApellido) {
                            throw new Error(`Vehículo con placa ${placaNorm} no encontrado. Complete nombre y primer apellido para crear cliente automáticamente`);
                        }

                        cliente = await this.clienteDAO.crear({
                            nombre,
                            primerApellido,
                            segundoApellido: segundoApellido || null,
                            dni,
                            telefono: telefono || null
                        });
                    }
                    clienteIdFinal = cliente.id;
                }

                if (!tipoVehiculoId) {
                    throw new Error(`Vehículo con placa ${placaNorm} no encontrado y falta tipoVehiculoId para crearlo automáticamente`);
                }

                // Crear vehículo
                vehiculo = await this.vehiculoDAO.crear({
                    placa: placaNorm,
                    clienteId: clienteIdFinal,
                    tipoVehiculoId: tipoVehiculoId
                });
            }

            // Verificar si el espacio está disponible
            const espacio = await this.espacioDAO.findById(espacioId);
            if (!espacio) {
                throw new Error('Espacio no encontrado');
            }
            if (!this.esEstadoLibre(espacio.estado)) {
                throw new Error('El espacio no está disponible');
            }

            // Verificar si el vehículo ya está estacionado
            const registroActivo = await this.registroDAO.findActiveByVehiculo(vehiculo.id);
            if (registroActivo) {
                throw new Error('El vehículo ya se encuentra estacionado');
            }

            // Crear el registro
            const nuevoRegistro = {
                vehiculoId: vehiculo.id,
                espacioId: espacioId,
                clienteEntradaId: (clienteEntradaId || vehiculo.clienteId) || null,
                empleadoEntradaId: empleadoEntradaId,
                horaEntrada: new Date(),
                estado: 'Estacionado'
            };

            const registro = await this.registroDAO.create(nuevoRegistro);

            // Ocupar espacio con el vehículo
            await this.espacioDAO.ocuparEspacio(espacioId, vehiculo.id);

            return await this.registroDAO.getRegistroWithDetails(registro.id);
        } catch (error) {
            throw new Error(`Error registrando entrada: ${error.message}`);
        }
    }

    async registrarSalida(registroId, empleadoSalidaId) {
        try {
            const registro = await this.registroDAO.getRegistroWithDetails(registroId);
            if (!registro) {
                throw new Error('Registro no encontrado');
            }
            // Si ya está finalizado, no recalculamos ni sobreescribimos; devolvemos desglose derivado
            if (registro.estado === 'Finalizado') {
                const total = registro.montoTotal != null ? Number(registro.montoTotal) : 0;
                const subtotal = total / 1.18;
                const igv = total - subtotal;
                return {
                    ...registro,
                    subtotal: subtotal,
                    igv: igv,
                    totalCalculado: total,
                    nota: 'Registro ya finalizado, no se recalculó.'
                };
            }

            // Calcular tiempo exacto y monto proporcional
            const horaEntrada = new Date(registro.horaEntrada);
            const horaSalida = new Date();
            const diffMs = horaSalida - horaEntrada;
            
            // Calcular tiempo exacto en horas (con decimales para cálculo proporcional)
            const diffHours = diffMs / (1000 * 60 * 60);

            // Asegurar tipoVehiculoId (algunos joins pueden no traerlo según datos)
            let tipoVehiculoId = registro.tipoVehiculoId;
            if (!tipoVehiculoId && registro.vehiculoId) {
                const veh = await this.vehiculoDAO.findById(registro.vehiculoId);
                tipoVehiculoId = veh && veh.tipoVehiculoId ? veh.tipoVehiculoId : null;
            }
            if (!tipoVehiculoId) {
                throw new Error('Registro sin tipoVehiculoId definido');
            }
            const tarifa = await this.tarifaDAO.findCurrentByTipoVehiculo(tipoVehiculoId);
            if (!tarifa) {
                throw new Error('No se encontró tarifa para el tipo de vehículo');
            }

            // Cálculo proporcional: si estuvo 1 minuto, cobra (1/60) de la tarifa por hora
            const valorHora = Number(tarifa.tarifaPorHora || 0);
            const subtotal = Math.round(diffHours * valorHora * 100) / 100;
            const igv = Math.round(subtotal * 0.18 * 100) / 100;
            const montoTotal = Math.round((subtotal + igv) * 100) / 100;

            console.log(`💰 Cálculo: ${diffHours.toFixed(4)}h × S/${valorHora} = S/${subtotal.toFixed(2)} + IGV S/${igv.toFixed(2)} = Total S/${montoTotal.toFixed(2)}`);

            // Actualizar registro (solo se persiste el total; subtotal e igv se derivan)
            await this.registroDAO.updateSalida(
                registroId,
                horaSalida,
                empleadoSalidaId || null,
                montoTotal != null ? montoTotal : null
            );

            // Liberar espacio (acepta tanto 'libre' como 'disponible' según configuración de la BD)
            await this.liberarEspacioFlexible(registro.espacioId);

            const actualizado = await this.registroDAO.getRegistroWithDetails(registroId);
            // Adjuntar desglose calculado (no se almacena en BD, sólo respuesta útil)
            return {
                ...actualizado,
                subtotal: subtotal,
                igv: igv,
                totalCalculado: montoTotal
            };
        } catch (error) {
            throw new Error(`Error registrando salida: ${error.message}`);
        }
    }

    async getRegistrosActivos() {
        try {
            const registros = await this.registroDAO.findActive();
            const registrosConDetalles = await Promise.all(
                registros.map(reg => this.registroDAO.getRegistroWithDetails(reg.id))
            );
            return registrosConDetalles;
        } catch (error) {
            throw new Error(`Error obteniendo registros activos: ${error.message}`);
        }
    }

    async getTodosLosRegistros() {
        try {
            return await this.registroDAO.findAllWithDetails();
        } catch (error) {
            throw new Error(`Error obteniendo todos los registros: ${error.message}`);
        }
    }

    /**
     * Diagnóstico completo de un registro
     * Devuelve: datos del registro, tipoVehiculoId, tarifa aplicada, cálculo de tiempo y total estimado,
     * y advertencias si faltan datos. No modifica nada en la BD.
     */
    async diagnosticarRegistro(registroId) {
        try {
            const reg = await this.registroDAO.getRegistroWithDetails(registroId);
            if (!reg) throw new Error('Registro no encontrado');

            const warnings = [];

            // Asegurar tipoVehiculoId
            let tipoVehiculoId = reg.tipoVehiculoId || null;
            if (!tipoVehiculoId && reg.vehiculoId) {
                const veh = await this.vehiculoDAO.findById(reg.vehiculoId);
                if (veh && veh.tipoVehiculoId) tipoVehiculoId = veh.tipoVehiculoId;
            }
            if (!tipoVehiculoId) warnings.push('Registro sin tipoVehiculoId');

            // Tarifa
            let tarifa = null;
            if (tipoVehiculoId) {
                tarifa = await this.tarifaDAO.findCurrentByTipoVehiculo(tipoVehiculoId);
                if (!tarifa) warnings.push('No hay tarifa vigente para el tipo de vehículo');
            }

            // Tiempo y cálculo proporcional exacto
            const horaEntrada = new Date(reg.horaEntrada);
            const horaSalida = reg.horaSalida ? new Date(reg.horaSalida) : new Date();
            const diffMs = horaSalida - horaEntrada;
            
            // Calcular tiempo exacto
            const horasExactas = diffMs / (1000 * 60 * 60);
            const horasEnteras = Math.floor(diffMs / (1000 * 60 * 60));
            const minutos = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
            const segundos = Math.floor((diffMs % (1000 * 60)) / 1000);
            
            const tarifaHora = tarifa ? Number(tarifa.tarifaPorHora || 0) : 0;
            
            // Cálculo proporcional: si estuvo 1 minuto, cobra (1/60) de la tarifa por hora
            const subtotal = Math.round(horasExactas * tarifaHora * 100) / 100;
            const igv = Math.round(subtotal * 0.18 * 100) / 100;
            const totalEstimado = Math.round((subtotal + igv) * 100) / 100;

            return {
                success: true,
                data: {
                    registroId,
                    estado: reg.estado,
                    vehiculoId: reg.vehiculoId,
                    placa: reg.placa,
                    placaFormateada: reg.placaFormateada,
                    espacioId: reg.espacioId,
                    codigoEspacio: reg.codigoEspacio,
                    tipoVehiculoId,
                    tipoVehiculo: reg.tipoVehiculo,
                    horaEntrada: reg.horaEntrada,
                    horaSalida: reg.horaSalida || null,
                    tiempo: { 
                        horas: horasEnteras, 
                        minutos, 
                        segundos,
                        horasExactas: horasExactas.toFixed(4),
                        descripcion: `${horasEnteras}h ${minutos}m ${segundos}s`
                    },
                    tarifaPorHora: tarifaHora,
                    montoRegistro: reg.montoTotal != null ? Number(reg.montoTotal) : null,
                    subtotal,
                    igv,
                    totalEstimado
                },
                warnings
            };
        } catch (error) {
            throw new Error(`Error diagnosticando registro: ${error.message}`);
        }
    }

    /**
     * Diagnóstico batch de registros con filtros opcionales.
     * @param {Object} filtros { estado, fechaInicio, fechaFin }
     */
    async diagnosticarRegistrosBatch(filtros = {}) {
        try {
            const { estado, fechaInicio, fechaFin, limit, offset } = filtros;
            // Construir query base
            let baseQuery = `SELECT id FROM Registros WHERE 1=1`;
            let countQuery = `SELECT COUNT(*) as total FROM Registros WHERE 1=1`;
            const params = [];
            const countParams = [];
            if (estado) { baseQuery += ` AND estado = ?`; params.push(estado); }
            if (estado) { countQuery += ` AND estado = ?`; countParams.push(estado); }
            if (fechaInicio && fechaFin) { 
                baseQuery += ` AND DATE(horaEntrada) BETWEEN ? AND ?`; 
                params.push(fechaInicio, fechaFin); 
                countQuery += ` AND DATE(horaEntrada) BETWEEN ? AND ?`; 
                countParams.push(fechaInicio, fechaFin);
            }
            // Paginación
            const lim = Math.min(Number(limit) || 100, 500); // límite máximo 500
            const off = Math.max(Number(offset) || 0, 0);
            baseQuery += ` ORDER BY horaEntrada DESC LIMIT ${lim} OFFSET ${off}`;

            const totalRows = await this.registroDAO.db.query(countQuery, countParams);
            const totalRegistros = totalRows && totalRows[0] ? Number(totalRows[0].total) : 0;

            const ids = await this.registroDAO.db.query(baseQuery, params);
            const diagnostics = [];
            for (const row of ids) {
                try {
                    const d = await this.diagnosticarRegistro(row.id);
                    diagnostics.push(d);
                } catch (e) {
                    diagnostics.push({ success: false, registroId: row.id, error: e.message });
                }
            }

            // Resumen rápido
            const ok = diagnostics.filter(d => d.success);
            const withWarnings = ok.filter(d => d.warnings && d.warnings.length > 0).length;
            const total = diagnostics.length;
            return {
                success: true,
                filters: { estado: estado || null, fechaInicio: fechaInicio || null, fechaFin: fechaFin || null, limit: lim, offset: off },
                totalPagina: total,
                totalRegistros,
                conWarnings: withWarnings,
                sinWarnings: ok.length - withWarnings,
                diagnostics
            };
        } catch (error) {
            throw new Error(`Error en diagnóstico batch: ${error.message}`);
        }
    }
}

const ESTADOS_LIBRES = ['libre', 'disponible'];

RegistroModel.prototype.esEstadoLibre = function(estado) {
    return ESTADOS_LIBRES.includes(String(estado || '').toLowerCase());
};

RegistroModel.prototype.liberarEspacioFlexible = async function(espacioId) {
    let ultimoError = null;
    for (const estado of ESTADOS_LIBRES) {
        try {
            await this.espacioDAO.updateEstado(espacioId, estado);
            if (estado !== ESTADOS_LIBRES[0]) {
                console.warn(`⚠️ Espacio ${espacioId} liberado usando estado alternativo '${estado}'`);
            }
            return estado;
        } catch (error) {
            ultimoError = error;
            if (!this.errorPorEstadoInvalido(error)) {
                throw error;
            }
            console.warn(`⚠️ Estado '${estado}' no válido para espacios. Intentando con siguiente opción...`);
        }
    }
    throw ultimoError || new Error('No se pudo liberar el espacio: estados incompatibles');
};

RegistroModel.prototype.errorPorEstadoInvalido = function(error) {
    const mensaje = String(error && error.message ? error.message : '').toLowerCase();
    return mensaje.includes('data truncated') || mensaje.includes('incorrect') || mensaje.includes('enum');
};

module.exports = RegistroModel;