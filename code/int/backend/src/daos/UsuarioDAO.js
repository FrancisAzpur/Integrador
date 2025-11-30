// ============================================================
// UsuarioDAO.js - Data Access Object para Usuarios
// backend/src/daos/UsuarioDAO.js
// ============================================================
const BaseDAO = require('./BaseDAO');

class UsuarioDAO extends BaseDAO {
    constructor() {
        super('Usuarios');
    }

    // ==========================================
    // OBTENER TODOS LOS USUARIOS CON CAMPO ACTIVO
    // ==========================================
    async obtenerTodos() {
        const query = `
            SELECT 
                id, 
                username, 
                password,
                nombreCompleto, 
                rolId,
                activo,
                fechaCreacion
            FROM ${this.tabla}
        `;
        
        console.log('🔍 DAO: Ejecutando query obtenerTodos()');
        const resultados = await this.ejecutarQuery(query);
        console.log(`📦 DAO: ${resultados.length} usuarios obtenidos`);
        
        // ✅ DEBUG: Mostrar primer usuario
        if (resultados.length > 0) {
            console.log('👤 DAO: Primer usuario:', resultados[0]);
        }
        
        return resultados;
    }

    // ==========================================
    // OBTENER USUARIOS ACTIVOS
    // ==========================================
    async obtenerActivos() {
        const query = `
            SELECT 
                id, 
                username, 
                password,
                nombreCompleto, 
                rolId,
                activo,
                fechaCreacion
            FROM ${this.tabla}
            WHERE activo = 1
        `;
        
        return await this.ejecutarQuery(query);
    }

    // ==========================================
    // OBTENER USUARIO POR ID
    // ==========================================
    async obtenerPorId(id) {
        const query = `
            SELECT 
                id, 
                username, 
                password,
                nombreCompleto, 
                rolId,
                activo,
                fechaCreacion
            FROM ${this.tabla} 
            WHERE id = ?
        `;
        
        const resultados = await this.ejecutarQuery(query, [id]);
        return resultados[0];
    }

    // ==========================================
    // OBTENER USUARIO POR USERNAME
    // ==========================================
    async obtenerPorUsername(username) {
        const query = `
            SELECT 
                u.id, 
                u.username, 
                u.password,
                u.nombreCompleto, 
                u.rolId,
                r.nombreRol as nombreRol,
                u.activo,
                u.fechaCreacion
            FROM ${this.tabla} u
            INNER JOIN Roles r ON u.rolId = r.id
            WHERE u.username = ?
        `;
        
        const resultados = await this.ejecutarQuery(query, [username]);
        return resultados[0];
    }

    // ==========================================
    // OBTENER USUARIOS POR ROL
    // ==========================================
    async obtenerPorRol(rolId) {
        const query = `
            SELECT 
                id, 
                username, 
                password,
                nombreCompleto, 
                rolId,
                activo,
                fechaCreacion
            FROM ${this.tabla}
            WHERE rolId = ?
        `;
        
        return await this.ejecutarQuery(query, [rolId]);
    }

    // ==========================================
    // CREAR NUEVO USUARIO
    // ==========================================
    async crear(usuario) {
        const query = `
            INSERT INTO ${this.tabla} (username, password, nombreCompleto, rolId, activo) 
            VALUES (?, ?, ?, ?, ?)
        `;
        
        const valores = [
            usuario.username,
            usuario.password,
            usuario.nombreCompleto,
            usuario.rolId,
            usuario.activo !== undefined ? usuario.activo : 1
        ];
        
        const resultado = await this.ejecutarQuery(query, valores);
        
        // Retornar el usuario recién creado
        return await this.obtenerPorId(resultado.insertId);
    }

    // ==========================================
    // ACTUALIZAR USUARIO (SOLO CAMPOS ENVIADOS) ✅ CORREGIDO
    // ==========================================
    async actualizar(id, datosUsuario) {
        try {
            console.log('🔄 DAO: Actualizando usuario con datos:', datosUsuario);
            
            const campos = [];
            const valores = [];

            // ✅ Solo agregar campos que NO sean undefined
            if (datosUsuario.username !== undefined) {
                campos.push('username = ?');
                valores.push(datosUsuario.username);
            }
            if (datosUsuario.password !== undefined) {
                campos.push('password = ?');
                valores.push(datosUsuario.password);
            }
            if (datosUsuario.nombreCompleto !== undefined) {
                campos.push('nombreCompleto = ?');
                valores.push(datosUsuario.nombreCompleto);
            }
            if (datosUsuario.rolId !== undefined) {
                campos.push('rolId = ?');
                valores.push(datosUsuario.rolId);
            }
            if (datosUsuario.activo !== undefined) {
                campos.push('activo = ?');
                valores.push(datosUsuario.activo);
            }

            // Validar que hay al menos un campo para actualizar
            if (campos.length === 0) {
                throw new Error('No hay campos para actualizar');
            }

            // Agregar el ID al final
            valores.push(id);

            const query = `
                UPDATE ${this.tabla}
                SET ${campos.join(', ')}
                WHERE id = ?
            `;

            console.log('📝 Query generada:', query);
            console.log('📝 Valores:', valores);

            await this.ejecutarQuery(query, valores);

            // Retornar el usuario actualizado
            return await this.obtenerPorId(id);
        } catch (error) {
            console.error('❌ DAO: Error al actualizar usuario:', error);
            throw error;
        }
    }

    // ==========================================
    // CAMBIAR ESTADO (activar/desactivar) ✅ NUEVO Eliminacion Lógica
    // ==========================================
    async cambiarEstado(id, activo) {
        const query = `UPDATE ${this.tabla} SET activo = ? WHERE id = ?`;
        console.log(`🔄 DAO: Cambiando estado del usuario ${id} a ${activo}`);
        await this.ejecutarQuery(query, [activo, id]);
        return await this.obtenerPorId(id);
    }

    // ==========================================
    // ELIMINAR LÓGICAMENTE (SOFT DELETE - DESACTIVAR)
    // ==========================================
    async eliminar(id) {
        console.log(`🗑️ DAO: Desactivando usuario ${id} (soft delete)`);
        const query = `UPDATE ${this.tabla} SET activo = 0 WHERE id = ?`;
        return await this.ejecutarQuery(query, [id]);
    }

    // ==========================================
    // ELIMINAR FÍSICAMENTE (HARD DELETE) 🔥
    // ==========================================
    async eliminarFisico(id) {
        console.warn(`🔥 DAO: ELIMINACIÓN FÍSICA del usuario ${id} de la base de datos`);
        
        try {
            // Paso 1: Actualizar registros relacionados (poner NULL en operarioEntradaId y operarioSalidaId)
            console.log(`🔄 Actualizando registros relacionados del usuario ${id}...`);
            
            const updateEntrada = `UPDATE Registros SET operarioEntradaId = NULL WHERE operarioEntradaId = ?`;
            const updateSalida = `UPDATE Registros SET operarioSalidaId = NULL WHERE operarioSalidaId = ?`;
            const updateReportes = `UPDATE Reportes SET usuarioGeneradorId = NULL WHERE usuarioGeneradorId = ?`;
            
            await this.ejecutarQuery(updateEntrada, [id]);
            await this.ejecutarQuery(updateSalida, [id]);
            await this.ejecutarQuery(updateReportes, [id]);
            
            console.log(`✅ Registros relacionados actualizados`);
            
            // Paso 2: Eliminar tokens de sesión (RefreshTokens)
            console.log(`🔑 Eliminando tokens de sesión del usuario ${id}...`);
            const deleteTokens = `DELETE FROM RefreshTokens WHERE userId = ?`;
            await this.ejecutarQuery(deleteTokens, [id]);
            console.log(`✅ Tokens eliminados`);
            
            // Paso 3: Eliminar el usuario físicamente
            const query = `DELETE FROM ${this.tabla} WHERE id = ?`;
            const resultado = await this.ejecutarQuery(query, [id]);
            
            if (resultado.affectedRows === 0) {
                throw new Error('Usuario no encontrado o ya eliminado');
            }
            
            console.log(`✅ Usuario ${id} eliminado físicamente de la base de datos`);
            return resultado;
            
        } catch (error) {
            console.error(`❌ Error al eliminar físicamente usuario ${id}:`, error);
            throw new Error(`No se pudo eliminar el usuario: ${error.message}`);
        }
    }
}

module.exports = UsuarioDAO;
