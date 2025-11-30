// Script para corregir inconsistencias en la base de datos
const db = require('./src/config/database');

async function corregirInconsistencias() {
    console.log('\n========================================');
    console.log('🔧 CORRECCIÓN DE INCONSISTENCIAS');
    console.log('========================================\n');

    try {
        // 1. Cambiar 'disponible' por 'libre' en todos los espacios
        console.log('📍 Paso 1: Actualizando estados de espacios...');
        const resultEstados = await db.query(`
            UPDATE Espacios 
            SET estado = 'libre' 
            WHERE estado = 'disponible'
        `);
        console.log(`✅ ${resultEstados.affectedRows} espacios actualizados de 'disponible' a 'libre'`);

        // 2. Liberar espacios que están ocupados pero no tienen registro activo
        console.log('\n📍 Paso 2: Verificando espacios ocupados sin registro activo...');
        
        const espaciosOcupados = await db.query(`
            SELECT e.id, e.codigoEspacio, e.vehiculoActualId
            FROM Espacios e
            WHERE e.estado = 'ocupado'
        `);
        
        console.log(`Encontrados ${espaciosOcupados.length} espacios ocupados`);
        
        let liberados = 0;
        for (const espacio of espaciosOcupados) {
            // Verificar si tiene un registro activo
            const registroActivo = await db.query(`
                SELECT id 
                FROM Registros 
                WHERE espacioId = ? AND horaSalida IS NULL
                LIMIT 1
            `, [espacio.id]);
            
            if (registroActivo.length === 0) {
                // No tiene registro activo, liberar el espacio
                await db.query(`
                    UPDATE Espacios 
                    SET estado = 'libre', vehiculoActualId = NULL 
                    WHERE id = ?
                `, [espacio.id]);
                console.log(`   ✓ Espacio ${espacio.codigoEspacio} liberado (no tenía registro activo)`);
                liberados++;
            } else {
                console.log(`   → Espacio ${espacio.codigoEspacio} tiene registro activo (OK)`);
            }
        }
        
        console.log(`✅ ${liberados} espacios inconsistentes fueron liberados`);

        // 3. Verificación final
        console.log('\n📍 Paso 3: Verificación final...');
        const espaciosFinales = await db.query('SELECT estado, COUNT(*) as total FROM Espacios GROUP BY estado');
        console.log('Estado de espacios:');
        espaciosFinales.forEach(e => {
            console.log(`   ${e.estado}: ${e.total}`);
        });

        const registrosActivos = await db.query('SELECT COUNT(*) as total FROM Registros WHERE horaSalida IS NULL');
        console.log(`Registros activos: ${registrosActivos[0].total}`);

        console.log('\n========================================');
        console.log('✅ CORRECCIÓN COMPLETADA');
        console.log('========================================\n');

    } catch (error) {
        console.error('❌ Error durante la corrección:', error);
    } finally {
        process.exit(0);
    }
}

corregirInconsistencias();
