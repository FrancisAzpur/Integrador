// Script para verificar la estructura de la tabla Espacios
const db = require('./src/config/database');

async function verificarEstructura() {
    console.log('\n========================================');
    console.log('🔍 VERIFICACIÓN DE ESTRUCTURA DE TABLAS');
    console.log('========================================\n');

    try {
        // Verificar estructura de Espacios
        console.log('📍 Estructura de tabla Espacios:');
        const estructura = await db.query('DESCRIBE Espacios');
        
        estructura.forEach(col => {
            console.log(`\n  Campo: ${col.Field}`);
            console.log(`    Tipo: ${col.Type}`);
            console.log(`    Nulo: ${col.Null}`);
            console.log(`    Default: ${col.Default}`);
            if (col.Key) console.log(`    Key: ${col.Key}`);
        });

        // Si estado es ENUM, mostrar los valores permitidos
        const estadoCol = estructura.find(col => col.Field === 'estado');
        if (estadoCol && estadoCol.Type.startsWith('enum')) {
            console.log('\n⚠️  La columna estado es un ENUM con valores:');
            console.log(`   ${estadoCol.Type}`);
            console.log('\n💡 Necesitamos modificar el ENUM para incluir "libre" o cambiar los datos existentes');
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

verificarEstructura();
