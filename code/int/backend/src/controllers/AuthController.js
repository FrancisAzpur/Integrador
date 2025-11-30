// ============================================================
// AuthController.js - AUTENTICACIÓN COMPLETA CON BASE DE DATOS
// backend/src/controllers/AuthController.js
// ============================================================

const UsuarioService = require('../services/UsuarioService');
const jwtUtils = require('../utils/jwtUtils');
const RefreshTokenDAO = require('../daos/RefreshTokenDAO');
const crypto = require('crypto');

const usuarioService = new UsuarioService();
const refreshTokenDAO = new RefreshTokenDAO();

// Helper para crear par de tokens y persistir refresh
async function emitirTokensYGuardar(user) {
    const payload = { 
        id: user.id, 
        username: user.username, 
        rolId: user.rolId,
        nombreRol: user.nombreRol
    };
    const accessToken = jwtUtils.generarAccessToken(payload);

    // Crear refresh token aleatorio + jti
    const jti = crypto.randomBytes(16).toString('hex');
    const { token: refreshTokenPlano, expires } = jwtUtils.generarRefreshToken();
    const tokenHash = jwtUtils.hashRefreshToken(refreshTokenPlano);

    await refreshTokenDAO.guardar({
        userId: user.id,
        jti,
        tokenHash,
        expiresAt: new Date(expires)
    });

    return {
        accessToken,
        refreshToken: `${jti}.${refreshTokenPlano}`, // Encapsulamos jti + token
        accessTokenExpiresIn: process.env.JWT_ACCESS_EXP || '24h',
        refreshTokenExpiresAt: expires
    };
}

// ==========================================
// LOGIN GENERAL (para ambos roles)
// ==========================================
exports.login = async (req, res) => {
    try {
        const { usuario, contrasena } = req.body;

        console.log('===================================');
        console.log('📥 POST /api/auth/login (general)');
        console.log('Usuario recibido:', usuario);
        console.log('===================================');

        if (!usuario || !contrasena) {
            return res.status(400).json({
                success: false,
                message: 'Usuario y contraseña son requeridos'
            });
        }

        const user = await usuarioService.obtenerPorUsername(usuario);
        
        if (!user) {
            console.log('❌ Usuario NO encontrado');
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas'
            });
        }

        console.log('✅ Usuario encontrado:', user.username);
        console.log('🔐 Comparando contraseñas...');
        console.log('   - Recibida:', contrasena);
        console.log('   - En BD:', user.password);

        if (contrasena !== user.password) {
            console.log('❌ Contraseñas NO coinciden');
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas'
            });
        }

        if (user.activo === 0) {
            return res.status(403).json({
                success: false,
                message: 'Usuario inactivo'
            });
        }

        console.log('✅ Login exitoso para:', user.username);

        const tokens = await emitirTokensYGuardar(user);

        res.status(200).json({
            success: true,
            message: 'Login exitoso',
            token: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            usuario: {
                id: user.id,
                username: user.username,
                nombreCompleto: user.nombreCompleto,
                rolId: user.rolId
            }
        });

    } catch (error) {
        console.error('❌ Error en login:', error);
        res.status(500).json({
            success: false,
            message: 'Error al iniciar sesión',
            error: error.message
        });
    }
};

// ==========================================
// LOGIN PARA ADMINISTRADOR (rolId = 1)
// ==========================================
exports.loginAdmin = async (req, res) => {
    try {
        const { usuario, contrasena } = req.body;

        console.log('===================================');
        console.log('📥 POST /api/auth/login/admin');
        console.log('Usuario recibido:', usuario);
        console.log('===================================');

        if (!usuario || !contrasena) {
            return res.status(400).json({
                success: false,
                message: 'Usuario y contraseña son requeridos'
            });
        }

        const user = await usuarioService.obtenerPorUsername(usuario);
        
        if (!user) {
            console.log('❌ Usuario NO encontrado');
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas'
            });
        }

        // Verificar que sea Administrador
        if (user.rolId !== 1) {
            console.log('❌ No es administrador. rolId:', user.rolId);
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado: No es administrador'
            });
        }

        console.log('🔐 Comparando contraseñas...');
        
        if (contrasena !== user.password) {
            console.log('❌ Contraseñas NO coinciden');
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas'
            });
        }

        if (user.activo === 0) {
            return res.status(403).json({
                success: false,
                message: 'Usuario inactivo'
            });
        }

        console.log('✅ Login ADMIN exitoso:', user.username);

        const tokens = await emitirTokensYGuardar(user);

        res.status(200).json({
            success: true,
            message: 'Login exitoso',
            token: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            usuario: {
                id: user.id,
                username: user.username,
                nombreCompleto: user.nombreCompleto,
                rolId: user.rolId
            }
        });

    } catch (error) {
        console.error('❌ Error en loginAdmin:', error);
        res.status(500).json({
            success: false,
            message: 'Error al iniciar sesión',
            error: error.message
        });
    }
};

// ==========================================
// LOGIN PARA OPERARIO (rolId = 2)
// ==========================================
exports.loginOperario = async (req, res) => {
    try {
        const { usuario, contrasena } = req.body;

        console.log('===================================');
        console.log('📥 POST /api/auth/login/operario');
        console.log('Usuario recibido:', usuario);
        console.log('===================================');

        if (!usuario || !contrasena) {
            return res.status(400).json({
                success: false,
                message: 'Usuario y contraseña son requeridos'
            });
        }

        const user = await usuarioService.obtenerPorUsername(usuario);
        
        if (!user) {
            console.log('❌ Usuario NO encontrado');
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas'
            });
        }

        // Verificar que sea Operario
        if (user.rolId !== 2) {
            console.log('❌ No es operario. rolId:', user.rolId);
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado: No es operario'
            });
        }

        console.log('🔐 Comparando contraseñas...');
        
        if (contrasena !== user.password) {
            console.log('❌ Contraseñas NO coinciden');
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas'
            });
        }

        if (user.activo === 0) {
            return res.status(403).json({
                success: false,
                message: 'Usuario inactivo'
            });
        }

        console.log('✅ Login OPERARIO exitoso:', user.username);

        const tokens = await emitirTokensYGuardar(user);

        res.status(200).json({
            success: true,
            message: 'Login exitoso',
            token: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            usuario: {
                id: user.id,
                username: user.username,
                nombreCompleto: user.nombreCompleto,
                rolId: user.rolId
            }
        });

    } catch (error) {
        console.error('❌ Error en loginOperario:', error);
        res.status(500).json({
            success: false,
            message: 'Error al iniciar sesión',
            error: error.message
        });
    }
};

// ==========================================
// REFRESH TOKEN
// Acepta refreshToken en body o en cookie 'refreshToken'
// Formato esperado: "<jti>.<token>"
// ==========================================
exports.refreshToken = async (req, res) => {
    try {
        const incoming = req.body?.refreshToken || req.cookies?.refreshToken || '';
        if (!incoming || !incoming.includes('.')) {
            return res.status(400).json({ success: false, message: 'Refresh token no proporcionado' });
        }

        const [jti, tokenPlano] = incoming.split('.');
        const almacenado = await refreshTokenDAO.buscarPorJti(jti);
        if (!almacenado) {
            return res.status(401).json({ success: false, message: 'Refresh token inválido' });
        }

        if (almacenado.revokedAt) {
            return res.status(401).json({ success: false, message: 'Refresh token revocado' });
        }

        const ahora = new Date();
        if (new Date(almacenado.expiresAt) < ahora) {
            return res.status(401).json({ success: false, message: 'Refresh token expirado' });
        }

        const hash = jwtUtils.hashRefreshToken(tokenPlano);
        if (hash !== almacenado.tokenHash) {
            return res.status(401).json({ success: false, message: 'Refresh token no coincide' });
        }

        // Cargar usuario
        const user = await usuarioService.obtenerPorId(almacenado.userId);
        if (!user || user.activo === 0) {
            return res.status(401).json({ success: false, message: 'Usuario inválido o inactivo' });
        }

        // ROTACIÓN: revocar actual y emitir uno nuevo
        await refreshTokenDAO.revocarPorJti(jti);
        const tokens = await emitirTokensYGuardar(user);

        // Opcional: setear cookie HttpOnly si se desea
        // res.cookie('refreshToken', tokens.refreshToken, { httpOnly: true, sameSite: 'Lax', secure: false, maxAge: jwtUtils.REFRESH_DAYS*24*60*60*1000 });

        return res.json({ success: true, token: tokens.accessToken, refreshToken: tokens.refreshToken });
    } catch (error) {
        console.error('❌ Error en refreshToken:', error);
        return res.status(500).json({ success: false, message: 'Error al refrescar token' });
    }
};

// ==========================================
// LOGOUT: Revocar refresh token actual (si se envía)
// ==========================================
exports.logout = async (req, res) => {
    try {
        const incoming = req.body?.refreshToken || req.cookies?.refreshToken;
        if (incoming && incoming.includes('.')) {
            const [jti] = incoming.split('.');
            await refreshTokenDAO.revocarPorJti(jti);
        }
        // Limpiar cookie si se usó
        res.clearCookie && res.clearCookie('refreshToken');
        return res.json({ success: true, message: 'Sesión cerrada' });
    } catch (error) {
        console.error('❌ Error en logout:', error);
        return res.status(500).json({ success: false, message: 'Error al cerrar sesión' });
    }
};
