// Script para probar consulta con fechas del frontend
const db = require('./src/config/database');

async function test() {
    // Simular las fechas que usa el frontend (60 días atrás)
    const hoy = new Date();
    const hace60Dias = new Date();
    hace60Dias.setDate(hoy.getDate() - 60);
    
    const fechaInicio = hace60Dias.toISOString().split('T')[0];
    const fechaFin = hoy.toISOString().split('T')[0];
    
    console.log('=== PRUEBA DE CONSULTA CON FECHAS DEL FRONTEND ===\n');
    console.log('Fechas usadas:');
    console.log('  Inicio:', fechaInicio);
    console.log('  Fin:', fechaFin);
    
    // Consulta exacta del RegistroDAO (solo fecha sin hora)
    const sql = `
        SELECT 
            COUNT(*) as cantidadRegistros,
            COALESCE(SUM(r.montoTotal), 0) as totalIngresos,
            tv.nombreTipo as tipoVehiculo
        FROM Registros r
        INNER JOIN Vehiculos v ON r.vehiculoId = v.id
        INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
        WHERE r.horaEntrada BETWEEN ? AND ?
        GROUP BY tv.nombreTipo
    `;
    
    const resultado = await db.query(sql, [fechaInicio, fechaFin]);
    console.log('\n1. Con BETWEEN fecha a fecha (sin hora):');
    resultado.forEach(r => console.log(`  ${r.tipoVehiculo}: ${r.cantidadRegistros} registros, S/${r.totalIngresos}`));
    const total = resultado.reduce((sum, r) => sum + r.cantidadRegistros, 0);
    console.log('  TOTAL:', total, 'registros');
    
    // Con fecha + hora completa al final del día
    const fechaFinCompleta = fechaFin + ' 23:59:59';
    const resultado2 = await db.query(sql, [fechaInicio, fechaFinCompleta]);
    console.log('\n2. Con hora 23:59:59 al final:');
    resultado2.forEach(r => console.log(`  ${r.tipoVehiculo}: ${r.cantidadRegistros} registros, S/${r.totalIngresos}`));
    const total2 = resultado2.reduce((sum, r) => sum + r.cantidadRegistros, 0);
    console.log('  TOTAL:', total2, 'registros');
    
    // Ver registros del día de hoy
    console.log('\n3. Registros de hoy (1 diciembre 2025):');
    const registrosHoy = await db.query(`
        SELECT r.id, r.horaEntrada, tv.nombreTipo 
        FROM Registros r
        INNER JOIN Vehiculos v ON r.vehiculoId = v.id
        INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
        WHERE DATE(r.horaEntrada) = ?
    `, [fechaFin]);
    registrosHoy.forEach(r => console.log(`  ID ${r.id}: ${r.horaEntrada} - ${r.nombreTipo}`));
    console.log('  Total hoy:', registrosHoy.length);
    
    // Detalle de todos los registros ordenados por fecha
    console.log('\n4. Todos los registros ordenados por fecha:');
    const todos = await db.query(`
        SELECT r.id, r.horaEntrada, tv.nombreTipo 
        FROM Registros r
        INNER JOIN Vehiculos v ON r.vehiculoId = v.id
        INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
        ORDER BY r.horaEntrada ASC
    `);
    todos.forEach(r => console.log(`  ID ${r.id}: ${r.horaEntrada.toISOString()} - ${r.nombreTipo}`));
    
    process.exit();
}

test();
