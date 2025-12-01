const db = require('../config/database');

async function ensureRegistroEstadoColumn() {
    const dbName = process.env.DB_NAME || 'ParkingDB';

    try {
        const columnCheckSql = `
            SELECT 1
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = ?
              AND LOWER(TABLE_NAME) = 'registros'
              AND LOWER(COLUMN_NAME) = 'registro_estado'
            LIMIT 1
        `;

        const columnExists = await db.query(columnCheckSql, [dbName]);

        if (columnExists.length > 0) {
            return { created: false };
        }

        console.log('🛠️ Agregando columna registro_estado a Registros...');
        await db.query(`
            ALTER TABLE Registros
            ADD COLUMN registro_estado ENUM('activo','inactivo')
            NOT NULL DEFAULT 'activo'
            COMMENT 'Estado lógico del registro para soft delete'
        `);

        await db.query(`
            UPDATE Registros
            SET registro_estado = CASE
                WHEN estado = 'Estacionado' THEN 'activo'
                ELSE 'inactivo'
            END
        `);

        console.log('✅ Columna registro_estado creada e inicializada');
        return { created: true };
    } catch (error) {
        console.error('❌ Error al asegurar columna registro_estado:', error.message);
        throw error;
    }
}

module.exports = { ensureRegistroEstadoColumn };
