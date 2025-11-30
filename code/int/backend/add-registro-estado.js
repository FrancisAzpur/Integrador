// Script para agregar la columna registro_estado a la tabla Registros
require('dotenv').config();
const mysql = require('mysql2/promise');

async function addColumn() {
    const conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: 'admin',
        database: 'ParkingDB'
    });

    try {
        // Verificar si la columna ya existe
        const [columns] = await conn.query(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = 'ParkingDB' 
            AND TABLE_NAME = 'Registros' 
            AND COLUMN_NAME = 'registro_estado'
        `);

        if (columns.length > 0) {
            console.log('✅ La columna registro_estado ya existe');
        } else {
            // Agregar la columna
            await conn.query(`
                ALTER TABLE Registros 
                ADD COLUMN registro_estado ENUM('activo','inactivo') 
                NOT NULL DEFAULT 'activo' 
                COMMENT 'Estado logico del registro para soft delete'
            `);
            console.log('✅ Columna registro_estado añadida correctamente');
        }

        // Verificar la estructura actual
        const [result] = await conn.query('DESCRIBE Registros');
        console.log('\n📋 Estructura actual de la tabla Registros:');
        result.forEach(col => {
            console.log(`   - ${col.Field}: ${col.Type} (${col.Null}, Default: ${col.Default})`);
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await conn.end();
    }
}

addColumn();
