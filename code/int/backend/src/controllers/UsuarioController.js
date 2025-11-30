// ============================================================
// UsuarioController.js - SIN BCRYPT (TEXTO PLANO)
// backend/src/controllers/UsuarioController.js
// ============================================================

const UsuarioService = require('../services/UsuarioService');
const usuarioService = new UsuarioService();

// ==========================================
// CREAR NUEVO USUARIO
// ==========================================
exports.crearUsuario = async (req, res) => {
    try {
        const { username, password, nombreCompleto, rolId } = req.body;
        console.log('📝 Creando nuevo usuario:', username);

        // Validar datos requeridos
        if (!username || !password || !rolId) {
            return res.status(400).json({
                success: false,
                message: 'Username, password y rolId son requeridos'
            });
        }

        // ✅ CORREGIDO: Cambiar crearUsuario() por crear()
        const nuevoUsuario = await usuarioService.crear({
            username,
            password, // <- DIRECTAMENTE sin hashear (texto plano)
            nombreCompleto,
            rolId,
            activo: 1
        });

        res.status(201).json({
            success: true,
            message: 'Usuario creado exitosamente',
            data: nuevoUsuario
        });
    } catch (error) {
        console.error('❌ Error al crear usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear usuario',
            error: error.message
        });
    }
};


// ==========================================
// OBTENER TODOS LOS USUARIOS
// ==========================================
exports.obtenerUsuarios = async (req, res) => {
    try {
        const usuarios = await usuarioService.obtenerTodos();
        
        res.status(200).json({
            success: true,
            data: usuarios
        });

    } catch (error) {
        console.error('❌ Error al obtener usuarios:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener usuarios',
            error: error.message
        });
    }
};

// ==========================================
// OBTENER USUARIO POR ID
// ==========================================
exports.obtenerUsuarioPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const usuario = await usuarioService.obtenerPorId(id);

        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            data: usuario
        });

    } catch (error) {
        console.error('❌ Error al obtener usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener usuario',
            error: error.message
        });
    }
};

// ==========================================
// ACTUALIZAR USUARIO
// ==========================================
exports.actualizarUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const { username, password, nombreCompleto, rolId, activo } = req.body;

        console.log(`🔄 Actualizando usuario ID: ${id}`);

        const datosActualizados = {
            username,
            nombreCompleto,
            rolId,
            activo
        };

        // ✅ Si hay nueva contraseña, guardarla EN TEXTO PLANO
        if (password) {
            datosActualizados.password = password;  // <- DIRECTAMENTE sin hashear
        }

        const resultado = await usuarioService.actualizar(id, datosActualizados);

        res.status(200).json({
            success: true,
            message: 'Usuario actualizado exitosamente',
            data: resultado
        });

    } catch (error) {
        console.error('❌ Error al actualizar usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar usuario',
            error: error.message
        });
    }
};

// ==========================================
// ELIMINAR USUARIO (SOFT DELETE)
// ==========================================
exports.eliminarUsuario = async (req, res) => {
    try {
        const { id } = req.params;

        console.log(`🗑️ Desactivando usuario ID: ${id}`);

        // Soft delete: cambiar activo = 0
        await usuarioService.actualizar(id, { activo: 0 });

        res.status(200).json({
            success: true,
            message: 'Usuario desactivado exitosamente'
        });

    } catch (error) {
        console.error('❌ Error al eliminar usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error al eliminar usuario',
            error: error.message
        });
    }
};

// ==========================================
// ELIMINAR USUARIO FÍSICAMENTE (HARD DELETE) 🔥
// ==========================================
exports.eliminarUsuarioFisico = async (req, res) => {
    try {
        const { id } = req.params;

        console.log(`🔥 ELIMINACIÓN FÍSICA - Usuario ID: ${id}`);

        // Verificar que el usuario existe
        const usuario = await usuarioService.obtenerPorId(id);
        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        // Prevenir eliminación del admin root
        if (usuario.username === 'root' || usuario.rolId === 1) {
            return res.status(403).json({
                success: false,
                message: 'No se puede eliminar el usuario administrador principal'
            });
        }

        // Eliminar físicamente de la base de datos
        await usuarioService.eliminarFisico(id);

        res.status(200).json({
            success: true,
            message: `Usuario "${usuario.username}" eliminado permanentemente de la base de datos. ` +
                     `Los registros relacionados ahora no tienen operario asignado.`
        });

    } catch (error) {
        console.error('❌ Error al eliminar físicamente usuario:', error);
        
        // Mensaje más específico para errores de Foreign Key
        let mensajeError = error.message;
        if (error.message.includes('foreign key constraint')) {
            mensajeError = 'No se puede eliminar el usuario porque tiene registros asociados. ' +
                          'Por favor, modifica la base de datos para permitir valores NULL en operarioEntradaId.';
        }
        
        res.status(500).json({
            success: false,
            message: 'Error al eliminar usuario físicamente',
            error: mensajeError
        });
    }
};

// ==========================================
// ✅ NUEVO: VALIDAR CONTRASEÑA
// ==========================================
exports.validarPassword = async (req, res) => {
    try {
        const { password } = req.body;
        
        if (!password) {
            return res.status(400).json({
                success: false,
                message: 'Password es requerido'
            });
        }

        // Usar ValidacionService
        const ValidacionService = require('../services/ValidacionService');
        const validacionService = new ValidacionService();
        
        const resultado = validacionService.validarPassword(password);
        
        res.json({
            success: true,
            data: resultado
        });
    } catch (error) {
        console.error('❌ Error en validarPassword:', error);
        res.status(500).json({
            success: false,
            message: 'Error al validar password: ' + error.message
        });
    }
};

// Usuario con contraseña Hasheada eliminado
/*// ============================================================
// UsuarioController.js - Controlador de Usuarios
// backend/src/controllers/UsuarioController.js
// ============================================================
const UsuarioService = require('../services/UsuarioService');
const usuarioService = new UsuarioService();

class UsuarioController {
    // ==========================================
    // OBTENER TODOS LOS USUARIOS
    // ==========================================
    async obtenerUsuarios(req, res) {
        try {
            console.log('📋 Controller: Solicitando lista de usuarios...');
            
            // ✅ CORREGIDO: Quitar "Los" del nombre del método
            const usuarios = await usuarioService.obtenerTodosUsuarios();
            
            // ✅ DEBUG: Verificar que el campo activo viene
            console.log(`📦 Controller: ${usuarios.length} usuarios recibidos`);
            
            if (usuarios.length > 0) {
                console.log('👤 Controller: Estructura del primer usuario:', {
                    id: usuarios[0].id,
                    username: usuarios[0].username,
                    activo: usuarios[0].activo,
                    rolId: usuarios[0].rolId
                });
            }
            
            res.json({
                success: true,
                data: usuarios,
                total: usuarios.length
            });
        } catch (error) {
            console.error('❌ Error en obtenerUsuarios:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor: ' + error.message
            });
        }
    }

    // ==========================================
    // OBTENER USUARIO POR ID
    // ==========================================
    async obtenerUsuarioPorId(req, res) {
        try {
            const { id } = req.params;
            console.log(`🔍 Controller: Buscando usuario ID: ${id}`);
            
            const usuario = await usuarioService.obtenerUsuarioPorId(id);
            
            if (!usuario) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }
            
            console.log('✅ Controller: Usuario encontrado:', usuario.username);
            
            res.json({
                success: true,
                data: usuario
            });
        } catch (error) {
            console.error('❌ Error en obtenerUsuarioPorId:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor: ' + error.message
            });
        }
    }

    // ==========================================
    // CREAR USUARIO (REGISTRAR OPERARIO)
    // ==========================================
    async crearUsuario(req, res) {
        try {
            const { username, password, nombreCompleto, rolId } = req.body;
            
            console.log('➕ Controller: Creando nuevo usuario:', username);
            
            // Validar campos obligatorios
            if (!username || !password || !nombreCompleto) {
                return res.status(400).json({
                    success: false,
                    message: 'Todos los campos son obligatorios'
                });
            }
            
            // Validar contraseña (8 caracteres, 1 mayúscula, 1 minúscula, 1 símbolo especial)
            const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%&]).{8,}$/;
            if (!passwordRegex.test(password)) {
                return res.status(400).json({
                    success: false,
                    message: 'La contraseña no cumple con los requisitos de seguridad'
                });
            }
            
            const nuevoUsuario = await usuarioService.crearUsuario({
                username,
                password,
                nombreCompleto,
                rolId: rolId || 2, // Por defecto Operario
                activo: 1 // ✅ Nuevo usuario siempre activo
            });
            
            console.log('✅ Usuario creado exitosamente:', nuevoUsuario.id);
            
            res.status(201).json({
                success: true,
                message: 'Usuario creado exitosamente',
                data: nuevoUsuario
            });
        } catch (error) {
            console.error('❌ Error en crearUsuario:', error);
            
            // Manejar error de username duplicado
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({
                    success: false,
                    message: 'El nombre de usuario ya existe'
                });
            }
            
            res.status(500).json({
                success: false,
                message: 'Error al crear usuario: ' + error.message
            });
        }
    }

    // ==========================================
    // ACTUALIZAR USUARIO
    // ==========================================
    async actualizarUsuario(req, res) {
        try {
            const { id } = req.params;
            const datosActualizados = req.body;
            
            console.log(`📝 Controller: Actualizando usuario ID: ${id}`);
            console.log('📦 Datos a actualizar:', datosActualizados);
            
            const usuarioActualizado = await usuarioService.actualizarUsuario(id, datosActualizados);
            
            if (!usuarioActualizado) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }
            
            console.log('✅ Usuario actualizado exitosamente');
            
            res.json({
                success: true,
                message: 'Usuario actualizado exitosamente',
                data: usuarioActualizado
            });
        } catch (error) {
            console.error('❌ Error en actualizarUsuario:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar usuario: ' + error.message
            });
        }
    }

    // ==========================================
    // ELIMINAR USUARIO (SOFT DELETE)
    // ==========================================
    async eliminarUsuario(req, res) {
        try {
            const { id } = req.params;
            
            console.log(`🗑️ Controller: Desactivando usuario ID: ${id}`);
            
            const resultado = await usuarioService.eliminarUsuario(id);
            
            if (!resultado) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }
            
            console.log('✅ Usuario desactivado exitosamente');
            
            res.json({
                success: true,
                message: 'Usuario desactivado exitosamente'
            });
        } catch (error) {
            console.error('❌ Error en eliminarUsuario:', error);
            res.status(500).json({
                success: false,
                message: 'Error al desactivar usuario: ' + error.message
            });
        }
    }

    // ==========================================
    // ✅ NUEVO: ACTIVAR USUARIO (REACTIVAR)
    // ==========================================
    async activarUsuario(req, res) {
        try {
            const { id } = req.params;
            
            console.log(`✅ Controller: Activando usuario ID: ${id}`);
            
            const resultado = await usuarioService.activarUsuario(id);
            
            if (!resultado) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }
            
            console.log('✅ Usuario activado exitosamente');
            
            res.json({
                success: true,
                message: 'Usuario activado exitosamente'
            });
        } catch (error) {
            console.error('❌ Error en activarUsuario:', error);
            res.status(500).json({
                success: false,
                message: 'Error al activar usuario: ' + error.message
            });
        }
    }
}

module.exports = UsuarioController;
*/