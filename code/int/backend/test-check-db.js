const db = require('./src/config/database');

async function checkDB() {
    try {
        // Total registros
        const totalRegistros = await db.query("SELECT COUNT(*) as total FROM Registros");
        console.log('Total registros:', totalRegistros);
        
        // Registros finalizados
        const finalizados = await db.query("SELECT COUNT(*) as total, SUM(montoTotal) as ingresos FROM Registros WHERE registro_estado = 'activo' AND horaSalida IS NOT NULL");
        console.log('Registros finalizados:', finalizados);
        
        // Ver algunos registros
        const muestra = await db.query("SELECT id, horaEntrada, horaSalida, montoTotal, estado, registro_estado FROM Registros ORDER BY id DESC LIMIT 10");
        console.log('Últimos 10 registros:', muestra);
        
        // Rango de fechas
        const fechas = await db.query("SELECT MIN(horaEntrada) as primera, MAX(horaEntrada) as ultima FROM Registros");
        console.log('Rango de fechas:', fechas);
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
}

checkDB();
