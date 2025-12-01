const mysql = require('mysql2/promise');
require('dotenv').config();

class Database {
    constructor() {
        if (Database.instance) {
            return Database.instance; // ← Si ya existe, retorna la misma instancia
        }

        this.pool = mysql.createPool({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'password123',
            database: process.env.DB_NAME || 'ParkingDB',
            port: process.env.DB_PORT || 3306,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
        });

        Database.instance = this;   // ← Guarda la instancia en la clase 
    }

    async getConnection() {
        try {
            const connection = await this.pool.getConnection();
            console.log('✅ Conexión a ParkingDB establecida');
            return connection;
        } catch (error) {
            console.error('❌ Error en conexión MySQL:', error.message);
            throw error;
        }
    }

    async query(sql, params = []) {
        try {
            const [rows] = await this.pool.execute(sql, params);
            return rows;
        } catch (error) {
            console.error('❌ Error en consulta MySQL:', error.message);
            throw error;
        }
    }

    async close() {
        await this.pool.end();
        console.log('🔌 Conexión a MySQL cerrada');
    }

    async testConnection() {
        try {
            const connection = await this.pool.getConnection();
            console.log('✅ Conexión a ParkingDB establecida');
            connection.release();
            return true;
        } catch (error) {
            console.error('❌ Error conectando a ParkingDB:', error.message);
            return false;
        }
    }
}

module.exports = new Database();  // ← Exporta UNA sola instancia