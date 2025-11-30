const db = require('./src/config/database');

(async () => {
    console.log('🔍 Consultando datos de noviembre 2024...\n');
    
    try {
        // Consultar registros de noviembre
        const queryRegistros = `
            SELECT 
                r.id,
                r.vehiculoId,
                r.espacioId,
                r.horaEntrada,
                r.horaSalida,
                r.montoTotal,
                v.placa,
                tv.nombreTipo as tipoVehiculo
            FROM Registros r
            LEFT JOIN Vehiculos v ON r.vehiculoId = v.id
            LEFT JOIN TiposVehiculo tv ON v.tipoVehiculoId = tv.id
            WHERE r.horaEntrada >= '2024-11-01' AND r.horaEntrada < '2024-12-01'
            ORDER BY r.horaEntrada;
        `;
        
        const registros = await db.query(queryRegistros);
        
        console.log(`📊 Total de registros en noviembre 2024: ${registros.length}\n`);
        
        if (registros.length > 0) {
            console.log('📋 Primeros 10 registros:');
            console.log('─'.repeat(100));
            
            registros.slice(0, 10).forEach((r, i) => {
                const entrada = new Date(r.horaEntrada);
                const salida = r.horaSalida ? new Date(r.horaSalida) : null;
                const duracion = salida ? Math.round((salida - entrada) / (1000 * 60)) : 'N/A';
                
                console.log(`${i+1}. ID: ${r.id} | Placa: ${r.placa} | Tipo: ${r.tipoVehiculo}`);
                console.log(`   Entrada: ${entrada.toLocaleString('es-PE')}`);
                console.log(`   Salida: ${salida ? salida.toLocaleString('es-PE') : 'AÚN EN ESTACIONAMIENTO'}`);
                console.log(`   Duración: ${duracion} min | Monto: S/ ${r.montoTotal || 0}`);
                console.log('─'.repeat(100));
            });
            
            // Calcular estadísticas
            const registrosCompletos = registros.filter(r => r.horaSalida);
            const registrosActivos = registros.filter(r => !r.horaSalida);
            const totalIngresos = registros.reduce((sum, r) => sum + (parseFloat(r.montoTotal) || 0), 0);
            
            console.log('\n📈 ESTADÍSTICAS:');
            console.log(`   Total registros: ${registros.length}`);
            console.log(`   Registros completos (con salida): ${registrosCompletos.length}`);
            console.log(`   Registros activos (sin salida): ${registrosActivos.length}`);
            console.log(`   Total ingresos: S/ ${totalIngresos.toFixed(2)}`);
            
            if (registrosCompletos.length > 0) {
                const estadias = registrosCompletos.map(r => {
                    const entrada = new Date(r.horaEntrada);
                    const salida = new Date(r.horaSalida);
                    return (salida - entrada) / (1000 * 60); // minutos
                });
                
                const estadiaPromedio = estadias.reduce((sum, e) => sum + e, 0) / estadias.length;
                const estadiaMin = Math.min(...estadias);
                const estadiaMax = Math.max(...estadias);
                
                console.log(`\n⏱️  ESTADÍA:`);
                console.log(`   Promedio: ${Math.round(estadiaPromedio)} minutos (${(estadiaPromedio / 60).toFixed(2)} horas)`);
                console.log(`   Mínima: ${Math.round(estadiaMin)} minutos`);
                console.log(`   Máxima: ${Math.round(estadiaMax)} minutos (${(estadiaMax / 60).toFixed(2)} horas)`);
            }
            
            // Consultar total de espacios
            const queryEspacios = 'SELECT COUNT(*) as total FROM Espacios';
            const [espacios] = await db.query(queryEspacios);
            
            console.log(`\n🅿️  ESPACIOS:`);
            console.log(`   Total espacios disponibles: ${espacios.total}`);
            console.log(`   Espacios actualmente ocupados (registros sin salida): ${registrosActivos.length}`);
            console.log(`   Tasa de ocupación ACTUAL: ${((registrosActivos.length / espacios.total) * 100).toFixed(2)}%`);
            
            // Calcular ocupación promedio histórica
            if (registrosCompletos.length > 0) {
                const fechas = registrosCompletos.map(r => new Date(r.horaEntrada).toDateString());
                const diasUnicos = [...new Set(fechas)].length;
                const ocupacionPromedioPorDia = registrosCompletos.length / diasUnicos;
                const tasaOcupacionHistorica = (ocupacionPromedioPorDia / espacios.total) * 100;
                
                console.log(`   Días con actividad: ${diasUnicos}`);
                console.log(`   Promedio registros por día: ${ocupacionPromedioPorDia.toFixed(2)}`);
                console.log(`   Tasa de ocupación HISTÓRICA estimada: ${tasaOcupacionHistorica.toFixed(2)}%`);
            }
        } else {
            console.log('⚠️  No hay registros en noviembre 2024');
        }
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
})();
