// Script para buscar el rango que da 13 registros
const db = require('./src/config/database');

async function test() {
    console.log('=== BUSCANDO RANGO QUE DA 13 REGISTROS ===\n');
    
    // Buscar diferentes rangos
    const rangos = [
        ['2025-11-01', '2025-11-30'],
        ['2025-11-01', '2025-12-01'],
        ['2025-10-20', '2025-11-24'],
        ['2025-10-20', '2025-11-21'],
        ['2025-10-02', '2025-11-24'],
        ['2025-11-14', '2025-11-24'],
        ['2025-11-20', '2025-11-24'],
    ];
    
    for (const [inicio, fin] of rangos) {
        const result = await db.query(
            'SELECT COUNT(*) as total FROM Registros WHERE horaEntrada BETWEEN ? AND ?', 
            [inicio, fin]
        );
        console.log(`${inicio} a ${fin}: ${result[0].total} registros`);
    }
    
    // Buscar rango que da 5 Automóvil + 8 Camioneta
    console.log('\n=== DETALLE POR TIPO ===');
    
    const rangosDetalle = [
        ['2025-11-01', '2025-11-24'],
        ['2025-11-14', '2025-11-24'],
        ['2025-11-20', '2025-11-24'],
    ];
    
    for (const [inicio, fin] of rangosDetalle) {
        const detalle = await db.query(`
            SELECT tv.nombreTipo, COUNT(*) as cantidad
            FROM Registros r 
            JOIN Vehiculos v ON r.vehiculoId = v.id 
            JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id 
            WHERE horaEntrada BETWEEN ? AND ?
            GROUP BY tv.nombreTipo
        `, [inicio, fin]);
        
        console.log(`\n${inicio} a ${fin}:`);
        detalle.forEach(d => console.log(`  ${d.nombreTipo}: ${d.cantidad}`));
        const total = detalle.reduce((s, d) => s + d.cantidad, 0);
        console.log(`  TOTAL: ${total}`);
    }
    
    // Verificar el problema: horaEntrada vs horaSalida
    console.log('\n=== VERIFICAR SI USA horaSalida COMO FILTRO ===');
    
    // Si el PDF filtra por horaSalida en lugar de horaEntrada
    const conHoraSalida = await db.query(`
        SELECT tv.nombreTipo, COUNT(*) as cantidad
        FROM Registros r 
        JOIN Vehiculos v ON r.vehiculoId = v.id 
        JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id 
        WHERE r.horaSalida BETWEEN '2025-10-02' AND '2025-12-01 00:00:00'
        GROUP BY tv.nombreTipo
    `);
    console.log('\nFiltrando por horaSalida BETWEEN 2025-10-02 y 2025-12-01 00:00:00:');
    conHoraSalida.forEach(d => console.log(`  ${d.nombreTipo}: ${d.cantidad}`));
    const totalSalida = conHoraSalida.reduce((s, d) => s + d.cantidad, 0);
    console.log(`  TOTAL: ${totalSalida}`);
    
    // Ver las horas de salida
    console.log('\n=== FECHAS DE SALIDA ===');
    const salidas = await db.query(`
        SELECT DATE(horaSalida) as fecha, COUNT(*) as cantidad
        FROM Registros
        GROUP BY DATE(horaSalida)
        ORDER BY fecha
    `);
    salidas.forEach(s => console.log(`  ${s.fecha}: ${s.cantidad} registros`));
    
    process.exit();
}

test();
