// Script para análisis detallado de noviembre
const db = require('./src/config/database');

async function verificar() {
    console.log('=== ANÁLISIS DETALLADO DE NOVIEMBRE 2025 ===\n');
    
    // Todos los registros con fechas de entrada y salida
    const todos = await db.query(`
        SELECT 
            r.id,
            r.horaEntrada,
            r.horaSalida,
            DATE(r.horaEntrada) as fechaEntrada,
            DATE(r.horaSalida) as fechaSalida,
            MONTH(r.horaEntrada) as mesEntrada,
            MONTH(r.horaSalida) as mesSalida,
            r.registro_estado,
            tv.nombreTipo
        FROM Registros r
        JOIN Vehiculos v ON r.vehiculoId = v.id
        JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
        ORDER BY r.horaEntrada
    `);
    
    console.log('TODOS LOS REGISTROS:');
    console.log('─'.repeat(100));
    todos.forEach(r => {
        const cruzaMes = r.mesEntrada !== r.mesSalida ? ' ⚠️ CRUZA MES' : '';
        console.log(`ID ${String(r.id).padStart(2)}: Entrada ${r.fechaEntrada} (mes ${r.mesEntrada}) -> Salida ${r.fechaSalida} (mes ${r.mesSalida}) | ${r.nombreTipo.padEnd(10)} | ${r.registro_estado}${cruzaMes}`);
    });
    
    // Registros que ENTRAN en noviembre
    const entranNov = await db.query(`
        SELECT COUNT(*) as total FROM Registros 
        WHERE MONTH(horaEntrada) = 11 AND YEAR(horaEntrada) = 2025
        AND registro_estado = 'activo'
    `);
    console.log(`\n\nRegistros que ENTRAN en noviembre 2025: ${entranNov[0].total}`);
    
    // Registros que SALEN en noviembre  
    const salenNov = await db.query(`
        SELECT COUNT(*) as total FROM Registros 
        WHERE MONTH(horaSalida) = 11 AND YEAR(horaSalida) = 2025
        AND registro_estado = 'activo'
    `);
    console.log(`Registros que SALEN en noviembre 2025: ${salenNov[0].total}`);
    
    // Registros con horaEntrada BETWEEN noviembre (sin hora final)
    const betweenNov1 = await db.query(`
        SELECT COUNT(*) as total FROM Registros 
        WHERE horaEntrada BETWEEN '2025-11-01' AND '2025-11-30'
        AND registro_estado = 'activo'
    `);
    console.log(`\nRegistros con BETWEEN '2025-11-01' AND '2025-11-30': ${betweenNov1[0].total}`);
    
    // Registros con horaEntrada BETWEEN noviembre (con hora final)
    const betweenNov2 = await db.query(`
        SELECT COUNT(*) as total FROM Registros 
        WHERE horaEntrada BETWEEN '2025-11-01' AND '2025-11-30 23:59:59'
        AND registro_estado = 'activo'
    `);
    console.log(`Registros con BETWEEN '2025-11-01' AND '2025-11-30 23:59:59': ${betweenNov2[0].total}`);
    
    // Detalle por tipo en noviembre
    const porTipoNov = await db.query(`
        SELECT tv.nombreTipo, COUNT(*) as cantidad
        FROM Registros r
        JOIN Vehiculos v ON r.vehiculoId = v.id
        JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
        WHERE horaEntrada BETWEEN '2025-11-01' AND '2025-11-30 23:59:59'
        AND registro_estado = 'activo'
        GROUP BY tv.nombreTipo
    `);
    console.log(`\nDetalle por tipo (noviembre con hora 23:59:59):`);
    let totalNov = 0;
    porTipoNov.forEach(r => {
        console.log(`  ${r.nombreTipo}: ${r.cantidad}`);
        totalNov += r.cantidad;
    });
    console.log(`  TOTAL: ${totalNov}`);
    
    // Verificar vehículos que cruzan meses
    console.log('\n\nVEHÍCULOS QUE CRUZAN MESES:');
    console.log('─'.repeat(80));
    const cruzanMes = todos.filter(r => r.mesEntrada !== r.mesSalida);
    if (cruzanMes.length > 0) {
        cruzanMes.forEach(r => {
            console.log(`ID ${r.id}: Entró ${r.fechaEntrada} (mes ${r.mesEntrada}) -> Salió ${r.fechaSalida} (mes ${r.mesSalida}) | ${r.nombreTipo}`);
        });
    } else {
        console.log('No hay vehículos que crucen meses.');
    }
    
    process.exit();
}

verificar();
