const db = require('./src/config/database');

(async () => {
    console.log('🔍 Consultando todos los registros disponibles en la base de datos...\n');
    
    try {
        // Consultar rango de fechas disponibles
        const queryRango = `
            SELECT 
                MIN(horaEntrada) as primeraEntrada,
                MAX(horaEntrada) as ultimaEntrada,
                COUNT(*) as totalRegistros
            FROM Registros;
        `;
        
        const [rango] = await db.query(queryRango);
        
        console.log('📅 RANGO DE FECHAS EN LA BASE DE DATOS:');
        console.log(`   Primera entrada: ${rango.primeraEntrada ? new Date(rango.primeraEntrada).toLocaleString('es-PE') : 'N/A'}`);
        console.log(`   Última entrada: ${rango.ultimaEntrada ? new Date(rango.ultimaEntrada).toLocaleString('es-PE') : 'N/A'}`);
        console.log(`   Total de registros: ${rango.totalRegistros}\n`);
        
        if (rango.totalRegistros > 0) {
            // Consultar registros por mes
            const queryPorMes = `
                SELECT 
                    YEAR(horaEntrada) as anio,
                    MONTH(horaEntrada) as mes,
                    COUNT(*) as cantidad,
                    SUM(montoTotal) as ingresos,
                    COUNT(CASE WHEN horaSalida IS NULL THEN 1 END) as sinSalida
                FROM Registros
                GROUP BY YEAR(horaEntrada), MONTH(horaEntrada)
                ORDER BY anio DESC, mes DESC;
            `;
            
            const registrosPorMes = await db.query(queryPorMes);
            
            console.log('📊 REGISTROS POR MES:');
            console.log('─'.repeat(80));
            
            registrosPorMes.forEach(r => {
                const nombreMes = new Date(r.anio, r.mes - 1).toLocaleString('es-PE', { month: 'long', year: 'numeric' });
                console.log(`${nombreMes}`);
                console.log(`   Cantidad: ${r.cantidad} registros`);
                console.log(`   Ingresos: S/ ${parseFloat(r.ingresos || 0).toFixed(2)}`);
                console.log(`   Sin salida: ${r.sinSalida}`);
                console.log('─'.repeat(80));
            });
            
            // Consultar último año disponible
            const ultimoAnio = Math.max(...registrosPorMes.map(r => r.anio));
            console.log(`\n🔍 Registros más recientes (${ultimoAnio}):`);
            
            const queryRecientes = `
                SELECT 
                    r.id,
                    r.horaEntrada,
                    r.horaSalida,
                    r.montoTotal,
                    v.placa,
                    tv.nombreTipo as tipoVehiculo
                FROM Registros r
                LEFT JOIN Vehiculos v ON r.vehiculoId = v.id
                LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
                WHERE YEAR(r.horaEntrada) = ${ultimoAnio}
                ORDER BY r.horaEntrada DESC
                LIMIT 10;
            `;
            
            const recientes = await db.query(queryRecientes);
            
            recientes.forEach((r, i) => {
                const entrada = new Date(r.horaEntrada);
                const salida = r.horaSalida ? new Date(r.horaSalida) : null;
                
                console.log(`${i+1}. ${entrada.toLocaleString('es-PE')} | ${r.placa} | ${r.tipoVehiculo} | S/ ${r.montoTotal || 0}`);
                if (salida) {
                    console.log(`   Salida: ${salida.toLocaleString('es-PE')}`);
                } else {
                    console.log(`   Sin salida (aún estacionado)`);
                }
            });
        }
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
})();
