// Script para verificar el estado actual de la base de datos
const db = require('./src/config/database');

async function verificarEstados() {
    console.log('\n========================================');
    console.log('🔍 VERIFICACIÓN DE ESTADOS EN LA BASE DE DATOS');
    console.log('========================================\n');

    try {
        // 1. Verificar espacios
        console.log('📍 ESPACIOS:');
        const espacios = await db.query('SELECT id, codigoEspacio, estado, vehiculoActualId FROM Espacios ORDER BY codigoEspacio');
        console.log(`Total de espacios: ${espacios.length}`);
        
        const libres = espacios.filter(e => e.estado === 'libre').length;
        const ocupados = espacios.filter(e => e.estado === 'ocupado').length;
        const otros = espacios.filter(e => e.estado !== 'libre' && e.estado !== 'ocupado').length;
        
        console.log(`  - Libres: ${libres}`);
        console.log(`  - Ocupados: ${ocupados}`);
        if (otros > 0) {
            console.log(`  - Otros estados: ${otros}`);
        }
        
        console.log('\nDetalle de espacios:');
        espacios.forEach(e => {
            console.log(`  ${e.codigoEspacio}: ${e.estado} ${e.vehiculoActualId ? `(Vehículo: ${e.vehiculoActualId})` : ''}`);
        });

        // 2. Verificar registros activos
        console.log('\n📝 REGISTROS ACTIVOS:');
        const registrosActivos = await db.query(`
            SELECT r.id, r.estado, r.vehiculoId, r.espacioId, e.codigoEspacio, v.placa
            FROM Registros r
            LEFT JOIN Espacios e ON r.espacioId = e.id
            LEFT JOIN Vehiculos v ON r.vehiculoId = v.id
            WHERE r.horaSalida IS NULL
            ORDER BY r.horaEntrada DESC
        `);
        
        console.log(`Total de registros activos (sin horaSalida): ${registrosActivos.length}`);
        
        if (registrosActivos.length > 0) {
            console.log('\nDetalle de registros activos:');
            registrosActivos.forEach(r => {
                console.log(`  Registro #${r.id}: ${r.estado} - Placa: ${r.placa} - Espacio: ${r.codigoEspacio}`);
            });
        }

        // 3. Verificar consistencia
        console.log('\n🔍 VERIFICACIÓN DE CONSISTENCIA:');
        
        // Espacios ocupados que no tienen vehículo asignado
        const ocupadosSinVehiculo = espacios.filter(e => e.estado === 'ocupado' && !e.vehiculoActualId);
        if (ocupadosSinVehiculo.length > 0) {
            console.log(`⚠️  ${ocupadosSinVehiculo.length} espacios marcados como ocupados pero sin vehículo asignado:`);
            ocupadosSinVehiculo.forEach(e => console.log(`     - ${e.codigoEspacio}`));
        }
        
        // Espacios libres que tienen vehículo asignado
        const libresConVehiculo = espacios.filter(e => e.estado === 'libre' && e.vehiculoActualId);
        if (libresConVehiculo.length > 0) {
            console.log(`⚠️  ${libresConVehiculo.length} espacios marcados como libres pero con vehículo asignado:`);
            libresConVehiculo.forEach(e => console.log(`     - ${e.codigoEspacio} (Vehículo: ${e.vehiculoActualId})`));
        }
        
        // Comparar espacios ocupados vs registros activos
        if (ocupados !== registrosActivos.length) {
            console.log(`⚠️  Inconsistencia: ${ocupados} espacios ocupados pero ${registrosActivos.length} registros activos`);
        } else {
            console.log(`✅ Consistencia OK: ${ocupados} espacios ocupados = ${registrosActivos.length} registros activos`);
        }

        console.log('\n========================================');
        console.log('✅ VERIFICACIÓN COMPLETADA');
        console.log('========================================\n');

    } catch (error) {
        console.error('❌ Error durante la verificación:', error);
    } finally {
        process.exit(0);
    }
}

verificarEstados();
