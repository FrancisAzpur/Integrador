// Script para reactivar registros históricos
const db = require('./src/config/database');

async function reactivarRegistros() {
    try {
        // Mostrar estado actual
        console.log('=== Estado actual ===');
        const antes = await db.query(`
            SELECT registro_estado, COUNT(*) as total 
            FROM Registros 
            GROUP BY registro_estado
        `);
        console.log('Por estado:', antes);
        
        // Reactivar registros inactivos que tienen horaSalida
        const resultado = await db.query(`
            UPDATE Registros 
            SET registro_estado = 'activo' 
            WHERE registro_estado = 'inactivo' 
            AND horaSalida IS NOT NULL
        `);
        console.log('\n=== Actualizando ===');
        console.log('Registros reactivados:', resultado.affectedRows);
        
        // Mostrar estado después
        console.log('\n=== Estado después ===');
        const despues = await db.query(`
            SELECT registro_estado, COUNT(*) as total 
            FROM Registros 
            GROUP BY registro_estado
        `);
        console.log('Por estado:', despues);
        
        // Mostrar resumen de ingresos
        const resumen = await db.query(`
            SELECT 
                COUNT(*) as totalRegistros,
                SUM(CAST(montoTotal AS DECIMAL(10,2))) as ingresosTotales
            FROM Registros 
            WHERE registro_estado = 'activo' 
            AND horaSalida IS NOT NULL
        `);
        console.log('\n=== Resumen de datos activos ===');
        console.log(resumen[0]);
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
}

reactivarRegistros();
