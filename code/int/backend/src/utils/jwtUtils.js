const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Clave para Access Tokens
const SECRET_KEY = process.env.JWT_SECRET || 'tu_clave_secreta_super_segura_12345';

// Tiempo por defecto de los access tokens
const DEFAULT_ACCESS_EXP = process.env.JWT_ACCESS_EXP || '24h';
// Días de vigencia de refresh tokens
const REFRESH_DAYS = parseInt(process.env.JWT_REFRESH_DAYS || '7', 10); // 7 días por defecto

// ------------------------------------------------------------
// GENERAR ACCESS TOKEN (JWT)
// ------------------------------------------------------------
const generarToken = (payload, expiresIn = DEFAULT_ACCESS_EXP) => {
    try {
        return jwt.sign(payload, SECRET_KEY, { expiresIn });
    } catch (error) {
        console.error('❌ Error al generar access token:', error);
        throw new Error('Error al generar token');
    }
};

// Alias más explícito
const generarAccessToken = generarToken;

// ------------------------------------------------------------
// VERIFICAR ACCESS TOKEN
// ------------------------------------------------------------
const verificarToken = (token) => {
    try {
        return jwt.verify(token, SECRET_KEY);
    } catch (error) {
        console.error('❌ Error al verificar token:', error.message);
        throw new Error('Token inválido o expirado');
    }
};

// ------------------------------------------------------------
// GENERAR REFRESH TOKEN (cadena aleatoria + expiración)
// (NO es un JWT, se almacena hash en BD)
// ------------------------------------------------------------
const generarRefreshToken = () => {
    const token = crypto.randomBytes(40).toString('hex'); // 80 chars
    const expires = new Date();
    expires.setDate(expires.getDate() + REFRESH_DAYS);
    return { token, expires }; // token plano (se enviará al cliente), expires Date
};

// Hashear refresh token para almacenar
const hashRefreshToken = (tokenPlano) => crypto.createHash('sha256').update(tokenPlano).digest('hex');

module.exports = {
    generarToken,          // compatibilidad
    generarAccessToken,
    verificarToken,
    generarRefreshToken,
    hashRefreshToken,
    REFRESH_DAYS
};