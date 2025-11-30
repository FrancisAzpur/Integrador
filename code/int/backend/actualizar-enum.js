// Script para ejecutar la actualización del ENUM desde Node.js
const db = require('./src/config/database');

async function actualizarEnum() {
    console.log('\n========================================');
    console.log('🔧 ACTUALIZACIÓN DEL ENUM DE ESTADO');
    console.log('========================================\n');

    try {
        // Paso 1: Ampliar el ENUM para incluir 'libre' temporalmente
        console.log('📍 Paso 1: Ampliando ENUM para incluir "libre"...');
        await db.query(`
            ALTER TABLE Espacios 
            MODIFY COLUMN estado ENUM('disponible', 'libre', 'ocupado', 'mantenimiento') NOT NULL DEFAULT 'libre'
        `);
        console.log('✅ ENUM ampliado');

        // Paso 2: Actualizar todos los registros
        console.log('\n📍 Paso 2: Actualizando registros de "disponible" a "libre"...');
        const result = await db.query(`
            UPDATE Espacios 
            SET estado = 'libre' 
            WHERE estado = 'disponible'
        `);
        console.log(`✅ ${result.affectedRows} espacios actualizados`);

        // Paso 3: Reducir el ENUM eliminando 'disponible'
        console.log('\n📍 Paso 3: Eliminando "disponible" del ENUM...');
        await db.query(`
            ALTER TABLE Espacios 
            MODIFY COLUMN estado ENUM('libre', 'ocupado', 'mantenimiento') NOT NULL DEFAULT 'libre'
        `);
        console.log('✅ ENUM actualizado a: libre, ocupado, mantenimiento');

        // Paso 4: Liberar espacios inconsistentes (ocupados sin registro activo)
        console.log('\n📍 Paso 4: Liberando espacios inconsistentes...');
        const espaciosOcupados = await db.query(`
            SELECT e.id, e.codigoEspacio 
            FROM Espacios e
            WHERE e.estado = 'ocupado'
        `);
        
        let liberados = 0;
        for (const espacio of espaciosOcupados) {
            const registroActivo = await db.query(`
                SELECT id 
                FROM Registros 
                WHERE espacioId = ? AND horaSalida IS NULL
                LIMIT 1
            `, [espacio.id]);
            
            if (registroActivo.length === 0) {
                await db.query(`
                    UPDATE Espacios 
                    SET estado = 'libre', vehiculoActualId = NULL 
                    WHERE id = ?
                `, [espacio.id]);
                console.log(`   ✓ Espacio ${espacio.codigoEspacio} liberado`);
                liberados++;
            }
        }
        console.log(`✅ ${liberados} espacios inconsistentes liberados`);

        // Verificación final
        console.log('\n📍 Verificación final:');
        const estadosFinales = await db.query(`
            SELECT estado, COUNT(*) as total 
            FROM Espacios 
            GROUP BY estado
        `);
        console.log('Estado de espacios:');
        estadosFinales.forEach(e => {
            console.log(`   ${e.estado}: ${e.total}`);
        });

        const registrosActivos = await db.query(`
            SELECT COUNT(*) as total 
            FROM Registros 
            WHERE horaSalida IS NULL
        `);
        console.log(`Registros activos: ${registrosActivos[0].total}`);

        console.log('\n========================================');
        console.log('✅ ACTUALIZACIÓN COMPLETADA');
        console.log('========================================\n');
        console.log('💡 Ahora puedes probar:');
        console.log('   1. Registrar entrada de vehículos - los espacios libres se mostrarán correctamente');
        console.log('   2. Registrar salida de vehículos - solo se mostrarán registros realmente activos\n');

    } catch (error) {
        console.error('❌ Error durante la actualización:', error);
    } finally {
        process.exit(0);
    }
}

actualizarEnum();
