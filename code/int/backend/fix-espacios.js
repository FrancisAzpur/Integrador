const db = require('./src/config/database');

async function checkAndFixSpaces() {
    console.log('=== VERIFICANDO ESPACIOS 10 Y 11 ===');
    try {
        // db ya es la instancia
        
        // 1. Consultar estado actual
        const espacios = await db.query('SELECT id, codigoEspacio, estado, vehiculoActualId FROM Espacios WHERE id IN (10, 11)');
        console.log('Estado actual:', espacios);

        // 2. Verificar si los vehículos existen y tienen registros activos
        for (const espacio of espacios) {
            if (espacio.vehiculoActualId) {
                console.log(`\nAnalizando Espacio ${espacio.codigoEspacio} (Vehículo ID: ${espacio.vehiculoActualId})...`);
                
                // Verificar vehículo
                const vehiculos = await db.query('SELECT * FROM Vehiculos WHERE id = ?', [espacio.vehiculoActualId]);
                if (vehiculos.length === 0) {
                    console.log(`❌ El vehículo ID ${espacio.vehiculoActualId} NO EXISTE. Liberando espacio...`);
                    await db.query('UPDATE Espacios SET estado = "disponible", vehiculoActualId = NULL WHERE id = ?', [espacio.id]);
                    continue;
                }
                console.log(`✅ Vehículo existe: ${vehiculos[0].placa}`);

                // Verificar registro activo
                const registros = await db.query('SELECT * FROM Registros WHERE vehiculoId = ? AND horaSalida IS NULL', [espacio.vehiculoActualId]);
                if (registros.length === 0) {
                    console.log(`❌ El vehículo ${vehiculos[0].placa} NO TIENE REGISTRO ACTIVO (ya salió). Liberando espacio...`);
                    await db.query('UPDATE Espacios SET estado = "disponible", vehiculoActualId = NULL WHERE id = ?', [espacio.id]);
                } else {
                    console.log(`✅ El vehículo tiene registro activo ID: ${registros[0].id}`);
                }
            }
        }

        // 3. Verificar corrección
        const espaciosFinal = await db.query('SELECT id, codigoEspacio, estado, vehiculoActualId FROM Espacios WHERE id IN (10, 11)');
        console.log('Estado final:', espaciosFinal);

    } catch (error) {
        console.error('Error:', error);
    }
    process.exit();
}
checkAndFixSpaces();