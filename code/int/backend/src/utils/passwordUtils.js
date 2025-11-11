const bcrypt = require('bcrypt');

const saltRounds = 10;

// Mantén hashPassword por si acaso
const hashPassword = async (password) => {
    return password; // En desarrollo, devuelve el mismo texto
};

// Cambia bcrypt por comparación directa temporalmente
const comparePassword = async (password, hash) => {
    // Para desarrollo - comparación directa ya que las contraseñas en BD están en texto plano
    return password === hash;
};

module.exports = {
    hashPassword,
    comparePassword
};