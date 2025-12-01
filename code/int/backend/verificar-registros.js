// Script para verificar registros
const db = require('./src/config/database');

async function verificar() {
    console.log('=== VERIFICACIÓN DE REGISTROS ===\n');
    
    // Total de registros
    const total = await db.query('SELECT COUNT(*) as total FROM Registros');
    console.log('Total registros:', total[0].total);
    
    // Por estado de registro
    const porEstado = await db.query('SELECT registro_estado, COUNT(*) as total FROM Registros GROUP BY registro_estado');
    console.log('Por registro_estado:', porEstado);
    
    // Por estado (Estacionado/Finalizado)
    const porEstadoVehiculo = await db.query('SELECT estado, COUNT(*) as total FROM Registros GROUP BY estado');
    console.log('Por estado vehículo:', porEstadoVehiculo);
    
    // Finalizados con horaSalida
    const finalizados = await db.query('SELECT COUNT(*) as total FROM Registros WHERE horaSalida IS NOT NULL');
    console.log('Con horaSalida (finalizados):', finalizados[0].total);
    
    // Activos y finalizados
    const activosFinalizados = await db.query(`SELECT COUNT(*) as total FROM Registros WHERE registro_estado = 'activo' AND horaSalida IS NOT NULL`);
    console.log('Activos Y finalizados:', activosFinalizados[0].total);
    
    // Por tipo de vehículo (todos los activos)
    const porTipoActivos = await db.query(`
        SELECT tv.nombreTipo, COUNT(*) as total 
        FROM Registros r
        INNER JOIN Vehiculos v ON r.vehiculoId = v.id
        INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
        WHERE r.registro_estado = 'activo'
        GROUP BY tv.nombreTipo
    `);
    console.log('\nPor tipo vehículo (TODOS activos):', porTipoActivos);
    
    // Por tipo de vehículo (activos con horaSalida - finalizados)
    const porTipoFinalizados = await db.query(`
        SELECT tv.nombreTipo, COUNT(*) as total 
        FROM Registros r
        INNER JOIN Vehiculos v ON r.vehiculoId = v.id
        INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
        WHERE r.registro_estado = 'activo' AND r.horaSalida IS NOT NULL
        GROUP BY tv.nombreTipo
    `);
    console.log('Por tipo vehículo (activos FINALIZADOS):', porTipoFinalizados);
    
    // Verificar el JOIN sin filtros
    const conJoin = await db.query(`
        SELECT COUNT(*) as total
        FROM Registros r
        INNER JOIN Vehiculos v ON r.vehiculoId = v.id
        INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
    `);
    console.log('\nRegistros con JOIN completo (sin filtros):', conJoin[0].total);
    
    // Verificar rango de fechas
    const rangoFechas = await db.query(`
        SELECT 
            MIN(horaEntrada) as primera, 
            MAX(horaEntrada) as ultima,
            COUNT(*) as total
        FROM Registros 
        WHERE horaEntrada BETWEEN '2025-10-01' AND '2025-12-31'
    `);
    console.log('\nRegistros en rango Oct-Dic 2025:', rangoFechas[0]);
    
    // Verificar consulta del reporte estadístico
    const consultaReporte = await db.query(`
        SELECT 
            COUNT(*) as cantidadRegistros,
            COALESCE(SUM(r.montoTotal), 0) as totalIngresos,
            tv.nombreTipo as tipoVehiculo
        FROM Registros r
        INNER JOIN Vehiculos v ON r.vehiculoId = v.id
        INNER JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
        WHERE r.horaEntrada BETWEEN '2025-10-01' AND '2025-12-31'
        GROUP BY tv.nombreTipo
    `);
    console.log('\nConsulta del reporte (sin filtro horaSalida):');
    consultaReporte.forEach(r => console.log(`  ${r.tipoVehiculo}: ${r.cantidadRegistros} registros, S/${r.totalIngresos}`));
    
    process.exit();
}

verificar();
