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
                id, 
                username, 
                password,
                nombreCompleto, 
                rolId,
                activo,
                fechaCreacion
            FROM ${this.tabla} 
            WHERE username = ?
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
    // ELIMINAR FÍSICAMENTE (NO RECOMENDADO)
    // ==========================================
    async eliminar(id) {
        console.warn('⚠️ DAO: Eliminación física. Usar cambiarEstado() en su lugar');
        const query = `DELETE FROM ${this.tabla} WHERE id = ?`;
        return await this.ejecutarQuery(query, [id]);
    }
}

module.exports = UsuarioDAO;
