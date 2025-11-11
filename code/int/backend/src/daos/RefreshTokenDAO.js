// ============================================================
// RefreshTokenDAO.js - Persistencia de Refresh Tokens
// backend/src/daos/RefreshTokenDAO.js
// ============================================================

const db = require('../config/database');

class RefreshTokenDAO {
    constructor() {
        this._ensureTable();
    }

    async _ensureTable() {
        const sql = `
            CREATE TABLE IF NOT EXISTS RefreshTokens (
                id INT PRIMARY KEY AUTO_INCREMENT,
                userId INT NOT NULL,
                jti VARCHAR(64) NOT NULL,
                tokenHash CHAR(64) NOT NULL,
                expiresAt DATETIME NOT NULL,
                revokedAt DATETIME NULL,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_user (userId),
                UNIQUE KEY uniq_jti (jti),
                FOREIGN KEY (userId) REFERENCES Usuarios(id)
            ) ENGINE=InnoDB;
        `;
        try {
            await db.query(sql);
        } catch (e) {
            console.error('❌ No se pudo asegurar la tabla RefreshTokens:', e.message);
        }
    }

    async guardar({ userId, jti, tokenHash, expiresAt }) {
        const sql = `INSERT INTO RefreshTokens (userId, jti, tokenHash, expiresAt) VALUES (?, ?, ?, ?)`;
        await db.query(sql, [userId, jti, tokenHash, expiresAt]);
        return { userId, jti, expiresAt };
    }

    async buscarPorJti(jti) {
        const sql = `SELECT * FROM RefreshTokens WHERE jti = ? LIMIT 1`;
        const rows = await db.query(sql, [jti]);
        return rows[0] || null;
    }

    async revocarPorJti(jti) {
        const sql = `UPDATE RefreshTokens SET revokedAt = NOW() WHERE jti = ?`;
        await db.query(sql, [jti]);
    }

    async revocarTodasDeUsuario(userId) {
        const sql = `UPDATE RefreshTokens SET revokedAt = NOW() WHERE userId = ? AND revokedAt IS NULL`;
        await db.query(sql, [userId]);
    }
}

module.exports = RefreshTokenDAO;
