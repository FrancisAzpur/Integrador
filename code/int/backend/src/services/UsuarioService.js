// ============================================================
// UsuarioService.js - REFACTORIZADO (sin lógica de negocio)
// backend/src/services/UsuarioService.js
// ============================================================

const UsuarioModel = require('../models/UsuarioModel');

class UsuarioService {
    constructor() {
        this.usuarioModel = new UsuarioModel();
    }

    // ==========================================
    // OBTENER TODOS LOS USUARIOS
    // ==========================================
    async obtenerTodos() {
        return await this.usuarioModel.obtenerTodos();
    }

    // ==========================================
    // OBTENER USUARIOS ACTIVOS
    // ==========================================
    async obtenerActivos() {
        return await this.usuarioModel.obtenerActivos();
    }

    // ==========================================
    // OBTENER USUARIO POR ID
    // ==========================================
    async obtenerPorId(id) {
        return await this.usuarioModel.obtenerPorId(id);
    }

    // ==========================================
    // OBTENER USUARIO POR USERNAME
    // ==========================================
    async obtenerPorUsername(username) {
        return await this.usuarioModel.obtenerPorUsername(username);
    }

    // ==========================================
    // OBTENER USUARIOS POR ROL
    // ==========================================
    async obtenerPorRol(rolId) {
        return await this.usuarioModel.obtenerPorRol(rolId);
    }

    // ==========================================
    // CREAR USUARIO
    // ==========================================
    async crear(datosUsuario) {
        return await this.usuarioModel.crear(datosUsuario);
    }

    // ==========================================
    // ACTUALIZAR USUARIO
    // ==========================================
    async actualizar(id, datosUsuario) {
        return await this.usuarioModel.actualizar(id, datosUsuario);
    }

    // ==========================================
    // CAMBIAR ESTADO
    // ==========================================
    async cambiarEstado(id, activo) {
        return await this.usuarioModel.cambiarEstado(id, activo);
    }

    // ==========================================
    // ELIMINAR USUARIO (SOFT DELETE)
    // ==========================================
    async eliminar(id) {
        return await this.usuarioModel.eliminar(id);
    }

    // ==========================================
    // ELIMINAR USUARIO FÍSICAMENTE (HARD DELETE) 🔥
    // ==========================================
    async eliminarFisico(id) {
        return await this.usuarioModel.eliminarFisico(id);
    }

    // ==========================================
    // AUTENTICAR USUARIO
    // ==========================================
    async autenticar(username, password) {
        return await this.usuarioModel.autenticar(username, password);
    }

    // ==========================================
    // VERIFICAR PERMISO
    // ==========================================
    async verificarPermiso(usuarioId, rolRequerido) {
        return await this.usuarioModel.verificarPermiso(usuarioId, rolRequerido);
    }
}

module.exports = UsuarioService;
