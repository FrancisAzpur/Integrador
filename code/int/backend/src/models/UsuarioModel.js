// ============================================================
// UsuarioModel.js - Modelo de Usuario con validaciones
// backend/src/models/UsuarioModel.js
// ============================================================

const UsuarioDAO = require('../daos/UsuarioDAO');
const RolDAO = require('../daos/RolDAO');

class UsuarioModel {
    constructor() {
        this.usuarioDAO = new UsuarioDAO();
        this.rolDAO = new RolDAO();
    }

    // ==========================================
    // VALIDAR USERNAME
    // ==========================================
    validarUsername(username) {
        // Mínimo 4 caracteres, solo letras, números y guión bajo
        const regex = /^[a-zA-Z0-9_]{4,20}$/;
        
        if (!regex.test(username)) {
            throw new Error('El username debe tener entre 4 y 20 caracteres (solo letras, números y guión bajo)');
        }

        return username.toLowerCase();
    }

    // ==========================================
    // VALIDAR PASSWORD
    // ==========================================
    validarPassword(password) {
        const errores = [];

        // Mínimo 8 caracteres
        if (password.length < 8) {
            errores.push('debe tener al menos 8 caracteres');
        }

        // Al menos una letra mayúscula
        if (!/[A-Z]/.test(password)) {
            errores.push('debe contener al menos una letra mayúscula');
        }

        // Al menos una letra minúscula
        if (!/[a-z]/.test(password)) {
            errores.push('debe contener al menos una letra minúscula');
        }

        // Al menos un dígito del 1-9
        if (!/[1-9]/.test(password)) {
            errores.push('debe contener al menos un dígito del 1-9');
        }

        // Al menos un carácter especial
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
            errores.push('debe contener al menos un carácter especial (!@#$%^&*(),.?":{}|<>)');
        }

        if (errores.length > 0) {
            throw new Error(`La contraseña ${errores.join(', ')}`);
        }

        return password;
    }

    // ==========================================
    // VALIDAR DATOS DE USUARIO
    // ==========================================
    async validarDatosUsuario(datosUsuario, esActualizacion = false) {
        const errores = [];

        // Validar username (solo en creación)
        if (!esActualizacion) {
            if (!datosUsuario.username) {
                errores.push('El username es requerido');
            } else {
                try {
                    this.validarUsername(datosUsuario.username);
                } catch (error) {
                    errores.push(error.message);
                }
            }
        }

        // Validar password (solo en creación o si se envía)
        if (!esActualizacion && !datosUsuario.password) {
            errores.push('La contraseña es requerida');
        } else if (datosUsuario.password) {
            try {
                this.validarPassword(datosUsuario.password);
            } catch (error) {
                errores.push(error.message);
            }
        }

        // Validar nombre completo
        if (!esActualizacion && !datosUsuario.nombreCompleto) {
            errores.push('El nombre completo es requerido');
        } else if (datosUsuario.nombreCompleto && datosUsuario.nombreCompleto.trim().length < 3) {
            errores.push('El nombre completo debe tener al menos 3 caracteres');
        }

        // Validar rol
        if (!esActualizacion && !datosUsuario.rolId) {
            errores.push('El rol es requerido');
        } else if (datosUsuario.rolId) {
            const rolExiste = await this.rolDAO.obtenerPorId(datosUsuario.rolId);
            if (!rolExiste) {
                errores.push(`Rol con ID ${datosUsuario.rolId} no existe`);
            }
        }

        return errores;
    }

    // ==========================================
    // OBTENER TODOS LOS USUARIOS
    // ==========================================
    async obtenerTodos() {
        try {
            console.log('📋 UsuarioModel: Obteniendo todos los usuarios...');
            const usuarios = await this.usuarioDAO.obtenerTodos();
            console.log(`✅ UsuarioModel: ${usuarios.length} usuarios obtenidos`);
            return usuarios;
        } catch (error) {
            console.error('❌ UsuarioModel: Error al obtener usuarios:', error);
            throw error;
        }
    }

    // ==========================================
    // OBTENER USUARIOS ACTIVOS
    // ==========================================
    async obtenerActivos() {
        try {
            console.log('📋 UsuarioModel: Obteniendo usuarios activos...');
            const usuarios = await this.usuarioDAO.obtenerActivos();
            console.log(`✅ UsuarioModel: ${usuarios.length} usuarios activos`);
            return usuarios;
        } catch (error) {
            console.error('❌ UsuarioModel: Error al obtener usuarios activos:', error);
            throw error;
        }
    }

    // ==========================================
    // OBTENER USUARIO POR ID
    // ==========================================
    async obtenerPorId(id) {
        try {
            console.log(`🔍 UsuarioModel: Buscando usuario con ID ${id}...`);
            const usuario = await this.usuarioDAO.obtenerPorId(id);
            
            if (!usuario) {
                throw new Error(`Usuario con ID ${id} no encontrado`);
            }

            console.log('✅ UsuarioModel: Usuario encontrado');
            return usuario;
        } catch (error) {
            console.error('❌ UsuarioModel: Error al obtener usuario:', error);
            throw error;
        }
    }

    // ==========================================
    // OBTENER USUARIO POR USERNAME
    // ==========================================
    async obtenerPorUsername(username) {
        try {
            console.log(`🔍 UsuarioModel: Buscando usuario ${username}...`);
            return await this.usuarioDAO.obtenerPorUsername(username);
        } catch (error) {
            console.error('❌ UsuarioModel: Error al buscar usuario:', error);
            throw error;
        }
    }

    // ==========================================
    // OBTENER USUARIOS POR ROL
    // ==========================================
    async obtenerPorRol(rolId) {
        try {
            console.log(`🔍 UsuarioModel: Obteniendo usuarios con rol ${rolId}...`);
            
            // Verificar que el rol existe
            const rolExiste = await this.rolDAO.obtenerPorId(rolId);
            if (!rolExiste) {
                throw new Error(`Rol con ID ${rolId} no existe`);
            }

            return await this.usuarioDAO.obtenerPorRol(rolId);
        } catch (error) {
            console.error('❌ UsuarioModel: Error al obtener usuarios por rol:', error);
            throw error;
        }
    }

    // ==========================================
    // CREAR USUARIO
    // ==========================================
    async crear(datosUsuario) {
        try {
            console.log('📝 UsuarioModel: Creando nuevo usuario...');

            // Validar datos
            const errores = await this.validarDatosUsuario(datosUsuario, false);
            if (errores.length > 0) {
                throw new Error(`Errores de validación: ${errores.join(', ')}`);
            }

            // Limpiar username
            datosUsuario.username = this.validarUsername(datosUsuario.username);

            // Verificar que el username no exista
            const usuarioExistente = await this.usuarioDAO.obtenerPorUsername(datosUsuario.username);
            if (usuarioExistente) {
                throw new Error(`El username "${datosUsuario.username}" ya está en uso`);
            }

            // Validar contraseña
            this.validarPassword(datosUsuario.password);

            // Estado por defecto
            datosUsuario.activo = datosUsuario.activo !== undefined ? datosUsuario.activo : 1;

            const nuevoUsuario = await this.usuarioDAO.crear(datosUsuario);
            console.log('✅ UsuarioModel: Usuario creado con ID:', nuevoUsuario.id);
            
            return nuevoUsuario;
        } catch (error) {
            console.error('❌ UsuarioModel: Error al crear usuario:', error);
            throw error;
        }
    }

    // ==========================================
    // ACTUALIZAR USUARIO/OPERARIO
    // ==========================================
    async actualizar(id, datosUsuario) {
        try {
            console.log(`🔄 UsuarioModel: Actualizando usuario ${id}...`);

            // Verificar que el usuario existe
            await this.obtenerPorId(id);

            // Validar datos (como actualización)
            const errores = await this.validarDatosUsuario(datosUsuario, true);
            if (errores.length > 0) {
                throw new Error(`Errores de validación: ${errores.join(', ')}`);
            }

            // Validar contraseña si se envía
            if (datosUsuario.password) {
                this.validarPassword(datosUsuario.password);
            }

            const usuarioActualizado = await this.usuarioDAO.actualizar(id, datosUsuario);
            console.log('✅ UsuarioModel: Usuario actualizado');
            
            return usuarioActualizado;
        } catch (error) {
            console.error('❌ UsuarioModel: Error al actualizar usuario:', error);
            throw error;
        }
    }

    // ==========================================
    // CAMBIAR ESTADO (activar/desactivar)
    // ==========================================
    async cambiarEstado(id, activo) {
        try {
            console.log(`🔄 UsuarioModel: Cambiando estado del usuario ${id} a ${activo ? 'activo' : 'inactivo'}...`);

            // Verificar que el usuario existe
            await this.obtenerPorId(id);

            await this.usuarioDAO.cambiarEstado(id, activo ? 1 : 0);
            console.log('✅ UsuarioModel: Estado actualizado');
            
            return await this.obtenerPorId(id);
        } catch (error) {
            console.error('❌ UsuarioModel: Error al cambiar estado:', error);
            throw error;
        }
    }

    // ==========================================
    // ELIMINAR USUARIO (SOFT DELETE)
    // ==========================================
    async eliminar(id) {
        try {
            console.log(`🗑️ UsuarioModel: Desactivando usuario ${id} (soft delete)...`);

            // Verificar que el usuario existe
            const usuario = await this.obtenerPorId(id);

            // Evitar eliminar el usuario administrador principal (ID 1)
            if (usuario.id === 1) {
                throw new Error('No se puede eliminar el usuario administrador principal');
            }

            await this.usuarioDAO.eliminar(id);
            console.log('✅ UsuarioModel: Usuario desactivado');
            
            return { message: 'Usuario desactivado exitosamente' };
        } catch (error) {
            console.error('❌ UsuarioModel: Error al desactivar usuario:', error);
            throw error;
        }
    }

    // ==========================================
    // ELIMINAR USUARIO FÍSICAMENTE (HARD DELETE) 🔥
    // ==========================================
    async eliminarFisico(id) {
        try {
            console.log(`🔥 UsuarioModel: ELIMINACIÓN FÍSICA de usuario ${id}...`);

            // Verificar que el usuario existe
            const usuario = await this.obtenerPorId(id);
            if (!usuario) {
                throw new Error('Usuario no encontrado');
            }

            // Evitar eliminar SOLO el usuario root (administrador principal del sistema)
            // Permitir eliminar otros administradores y operarios
            if (usuario.username === 'root') {
                throw new Error('No se puede eliminar físicamente el usuario root del sistema');
            }

            // Llamar al DAO para eliminar físicamente
            await this.usuarioDAO.eliminarFisico(id);
            console.log(`✅ UsuarioModel: Usuario ${usuario.username} eliminado PERMANENTEMENTE`);
            
            return { 
                message: 'Usuario eliminado permanentemente de la base de datos',
                username: usuario.username 
            };
        } catch (error) {
            console.error('❌ UsuarioModel: Error al eliminar físicamente usuario:', error);
            throw error;
        }
    }

    // ==========================================
    // AUTENTICAR USUARIO (para login)
    // ==========================================
    async autenticar(username, password) {
        try {
            console.log(`🔐 UsuarioModel: Autenticando usuario ${username}...`);

            // Buscar usuario
            const usuario = await this.usuarioDAO.obtenerPorUsername(username);
            
            if (!usuario) {
                throw new Error('Usuario o contraseña incorrectos');
            }

            // Verificar que esté activo
            if (usuario.activo === 0) {
                throw new Error('Usuario inactivo. Contacte al administrador');
            }

            // Comparar contraseña (TEXTO PLANO - Sin hash)
            if (usuario.password !== password) {
                throw new Error('Usuario o contraseña incorrectos');
            }

            console.log('✅ UsuarioModel: Usuario autenticado correctamente');
            
            // Retornar usuario sin la contraseña
            const { password: _, ...usuarioSinPassword } = usuario;
            return usuarioSinPassword;
        } catch (error) {
            console.error('❌ UsuarioModel: Error al autenticar:', error);
            throw error;
        }
    }

    // ==========================================
    // VERIFICAR PERMISOS POR ROL
    // ==========================================
    async verificarPermiso(usuarioId, rolRequerido) {
        try {
            const usuario = await this.obtenerPorId(usuarioId);
            return usuario.rolId === rolRequerido;
        } catch (error) {
            console.error('❌ UsuarioModel: Error al verificar permiso:', error);
            throw error;
        }
    }
}

module.exports = UsuarioModel;
