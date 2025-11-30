// ============================================================
// dateUtils.js - UTILIDADES PARA MANEJO DE FECHAS Y TIEMPO
// ============================================================

/**
 * Convierte milisegundos a horas decimales
 * @param {number} milliseconds - Tiempo en milisegundos
 * @returns {number} Tiempo en horas decimales
 */
const msToHours = (milliseconds) => {
    return milliseconds / (1000 * 60 * 60);
};

/**
 * Convierte milisegundos a minutos decimales
 * @param {number} milliseconds - Tiempo en milisegundos
 * @returns {number} Tiempo en minutos decimales
 */
const msToMinutes = (milliseconds) => {
    return milliseconds / (1000 * 60);
};

/**
 * Convierte milisegundos a segundos
 * @param {number} milliseconds - Tiempo en milisegundos
 * @returns {number} Tiempo en segundos
 */
const msToSeconds = (milliseconds) => {
    return milliseconds / 1000;
};

/**
 * Convierte horas a milisegundos
 * @param {number} hours - Tiempo en horas
 * @returns {number} Tiempo en milisegundos
 */
const hoursToMs = (hours) => {
    return hours * 60 * 60 * 1000;
};

/**
 * Desglosa milisegundos en horas, minutos y segundos
 * @param {number} milliseconds - Tiempo en milisegundos
 * @returns {Object} { horas, minutos, segundos }
 */
const desglosarTiempo = (milliseconds) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const horas = Math.floor(totalSeconds / 3600);
    const minutos = Math.floor((totalSeconds % 3600) / 60);
    const segundos = totalSeconds % 60;
    
    return { horas, minutos, segundos };
};

/**
 * Formatea una fecha a string YYYY-MM-DD HH:mm:ss
 * @param {Date|string} date - Fecha a formatear
 * @returns {string} Fecha formateada
 */
const formatearFechaHora = (date) => {
    const d = new Date(date);
    
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

/**
 * Formatea una fecha a string YYYY-MM-DD
 * @param {Date|string} date - Fecha a formatear
 * @returns {string} Fecha formateada
 */
const formatearFecha = (date) => {
    const d = new Date(date);
    
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
};

/**
 * Formatea una hora a string HH:mm:ss
 * @param {Date|string} date - Fecha a formatear
 * @returns {string} Hora formateada
 */
const formatearHora = (date) => {
    const d = new Date(date);
    
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    
    return `${hours}:${minutes}:${seconds}`;
};

/**
 * Valida que una fecha sea válida
 * @param {Date|string} date - Fecha a validar
 * @returns {boolean} True si es válida
 */
const esDateValida = (date) => {
    const d = new Date(date);
    return d instanceof Date && !isNaN(d);
};

/**
 * Obtiene el inicio del día (00:00:00)
 * @param {Date|string} date - Fecha base
 * @returns {Date} Fecha con hora 00:00:00
 */
const inicioDia = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
};

/**
 * Obtiene el fin del día (23:59:59)
 * @param {Date|string} date - Fecha base
 * @returns {Date} Fecha con hora 23:59:59
 */
const finDia = (date) => {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
};

/**
 * Calcula la diferencia en días entre dos fechas
 * @param {Date|string} fecha1 - Fecha inicial
 * @param {Date|string} fecha2 - Fecha final
 * @returns {number} Días de diferencia
 */
const diferenciaEnDias = (fecha1, fecha2) => {
    const d1 = new Date(fecha1);
    const d2 = new Date(fecha2);
    const diffTime = Math.abs(d2 - d1);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

/**
 * Formatea duración en formato legible (Ej: "2h 30m 15s")
 * @param {number} milliseconds - Duración en milisegundos
 * @returns {string} Duración formateada
 */
const formatearDuracion = (milliseconds) => {
    const { horas, minutos, segundos } = desglosarTiempo(milliseconds);
    
    const parts = [];
    if (horas > 0) parts.push(`${horas}h`);
    if (minutos > 0) parts.push(`${minutos}m`);
    if (segundos > 0) parts.push(`${segundos}s`);
    
    return parts.length > 0 ? parts.join(' ') : '0s';
};

/**
 * Obtiene la fecha actual en formato MySQL (YYYY-MM-DD HH:mm:ss)
 * @returns {string} Fecha actual formateada
 */
const fechaActualMySQL = () => {
    return formatearFechaHora(new Date());
};

/**
 * Valida que fecha2 sea posterior a fecha1
 * @param {Date|string} fecha1 - Fecha inicial
 * @param {Date|string} fecha2 - Fecha final
 * @returns {boolean} True si fecha2 > fecha1
 */
const esFechaPosterior = (fecha1, fecha2) => {
    return new Date(fecha2) > new Date(fecha1);
};

module.exports = {
    // Conversiones de tiempo
    msToHours,
    msToMinutes,
    msToSeconds,
    hoursToMs,
    desglosarTiempo,
    
    // Formateo de fechas
    formatearFechaHora,
    formatearFecha,
    formatearHora,
    formatearDuracion,
    fechaActualMySQL,
    
    // Validaciones
    esDateValida,
    esFechaPosterior,
    
    // Operaciones con fechas
    inicioDia,
    finDia,
    diferenciaEnDias
};
