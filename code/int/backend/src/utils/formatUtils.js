// ============================================================
// formatUtils.js - UTILIDADES PARA FORMATEO DE DATOS
// ============================================================

/**
 * Formatea un número como moneda peruana (S/)
 * @param {number} amount - Cantidad a formatear
 * @param {number} decimals - Decimales (default: 2)
 * @returns {string} Monto formateado (Ej: "S/ 150.50")
 */
const formatearMoneda = (amount, decimals = 2) => {
    if (amount === null || amount === undefined || isNaN(amount)) {
        return 'S/ 0.00';
    }
    
    const formatted = Number(amount).toFixed(decimals);
    const parts = formatted.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    
    return `S/ ${parts.join('.')}`;
};

/**
 * Formatea un número con separador de miles
 * @param {number} number - Número a formatear
 * @param {number} decimals - Decimales (default: 0)
 * @returns {string} Número formateado (Ej: "1,234,567")
 */
const formatearNumero = (number, decimals = 0) => {
    if (number === null || number === undefined || isNaN(number)) {
        return '0';
    }
    
    const formatted = Number(number).toFixed(decimals);
    const parts = formatted.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    
    return decimals > 0 ? parts.join('.') : parts[0];
};

/**
 * Formatea un porcentaje
 * @param {number} value - Valor del porcentaje (0-100)
 * @param {number} decimals - Decimales (default: 2)
 * @returns {string} Porcentaje formateado (Ej: "18.00%")
 */
const formatearPorcentaje = (value, decimals = 2) => {
    if (value === null || value === undefined || isNaN(value)) {
        return '0%';
    }
    
    return `${Number(value).toFixed(decimals)}%`;
};

/**
 * Calcula el IGV (18%) de un monto
 * @param {number} subtotal - Subtotal sin IGV
 * @returns {number} Monto del IGV
 */
const calcularIGV = (subtotal) => {
    const IGV_RATE = 0.18;
    return Number((subtotal * IGV_RATE).toFixed(2));
};

/**
 * Calcula el total con IGV incluido
 * @param {number} subtotal - Subtotal sin IGV
 * @returns {number} Total con IGV
 */
const calcularTotalConIGV = (subtotal) => {
    const igv = calcularIGV(subtotal);
    return Number((subtotal + igv).toFixed(2));
};

/**
 * Extrae el subtotal de un monto que incluye IGV
 * @param {number} totalConIGV - Monto con IGV incluido
 * @returns {number} Subtotal sin IGV
 */
const extraerSubtotal = (totalConIGV) => {
    const IGV_RATE = 0.18;
    return Number((totalConIGV / (1 + IGV_RATE)).toFixed(2));
};

/**
 * Formatea una placa de vehículo (mayúsculas, sin espacios)
 * @param {string} placa - Placa a formatear
 * @returns {string} Placa formateada
 */
const formatearPlaca = (placa) => {
    if (!placa) return '';
    return placa.trim().toUpperCase().replace(/\s+/g, '');
};

/**
 * Formatea un DNI (solo números, sin espacios)
 * @param {string} dni - DNI a formatear
 * @returns {string} DNI formateado
 */
const formatearDNI = (dni) => {
    if (!dni) return '';
    return dni.trim().replace(/\D/g, '');
};

/**
 * Formatea un teléfono (solo números, sin espacios)
 * @param {string} telefono - Teléfono a formatear
 * @returns {string} Teléfono formateado
 */
const formatearTelefono = (telefono) => {
    if (!telefono) return '';
    const cleaned = telefono.trim().replace(/\D/g, '');
    
    // Formato: 999 999 999
    if (cleaned.length === 9) {
        return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
    }
    
    return cleaned;
};

/**
 * Capitaliza la primera letra de cada palabra
 * @param {string} text - Texto a capitalizar
 * @returns {string} Texto capitalizado
 */
const capitalizarPalabras = (text) => {
    if (!text) return '';
    
    return text
        .toLowerCase()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};

/**
 * Trunca un texto a una longitud máxima
 * @param {string} text - Texto a truncar
 * @param {number} maxLength - Longitud máxima
 * @param {string} suffix - Sufijo al truncar (default: '...')
 * @returns {string} Texto truncado
 */
const truncarTexto = (text, maxLength, suffix = '...') => {
    if (!text || text.length <= maxLength) return text;
    return text.slice(0, maxLength - suffix.length) + suffix;
};

/**
 * Sanitiza un string para uso seguro (previene XSS)
 * @param {string} text - Texto a sanitizar
 * @returns {string} Texto sanitizado
 */
const sanitizarTexto = (text) => {
    if (!text) return '';
    
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '/': '&#x2F;'
    };
    
    return text.replace(/[&<>"'/]/g, (char) => map[char]);
};

/**
 * Genera un desglose de costo detallado
 * @param {number} subtotal - Subtotal sin IGV
 * @returns {Object} { subtotal, igv, total }
 */
const desglosarCosto = (subtotal) => {
    const igv = calcularIGV(subtotal);
    const total = calcularTotalConIGV(subtotal);
    
    return {
        subtotal: Number(subtotal.toFixed(2)),
        igv,
        total
    };
};

/**
 * Redondea un número a 2 decimales
 * @param {number} number - Número a redondear
 * @returns {number} Número redondeado
 */
const redondear = (number) => {
    return Math.round(number * 100) / 100;
};

/**
 * Convierte un string a slug (URL-friendly)
 * @param {string} text - Texto a convertir
 * @returns {string} Slug generado
 */
const convertirASlug = (text) => {
    if (!text) return '';
    
    return text
        .toLowerCase()
        .trim()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remover acentos
        .replace(/[^a-z0-9\s-]/g, '') // Remover caracteres especiales
        .replace(/\s+/g, '-') // Reemplazar espacios con guiones
        .replace(/-+/g, '-'); // Remover guiones duplicados
};

/**
 * Genera un código aleatorio alfanumérico
 * @param {number} length - Longitud del código (default: 8)
 * @returns {string} Código generado
 */
const generarCodigo = (length = 8) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    
    for (let i = 0; i < length; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    return code;
};

module.exports = {
    // Formateo de moneda y números
    formatearMoneda,
    formatearNumero,
    formatearPorcentaje,
    redondear,
    
    // Cálculos de IGV
    calcularIGV,
    calcularTotalConIGV,
    extraerSubtotal,
    desglosarCosto,
    
    // Formateo de datos específicos
    formatearPlaca,
    formatearDNI,
    formatearTelefono,
    
    // Formateo de texto
    capitalizarPalabras,
    truncarTexto,
    sanitizarTexto,
    convertirASlug,
    
    // Utilidades
    generarCodigo
};
