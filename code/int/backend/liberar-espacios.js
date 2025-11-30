const mysql = require('mysql2/promise');

async function liberarEspacios() {
    try {
        const conn = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: 'admin',
            database: 'ParkingDB'
        });
        
        // Primero ver qué valores hay actualmente
        const [current] = await conn.execute('SELECT DISTINCT estado FROM Espacios');
        console.log('Estados actuales:', current);
        
        // Ver la estructura de la columna estado
        const [columns] = await conn.execute("SHOW COLUMNS FROM Espacios WHERE Field = 'estado'");
        console.log('Tipo de columna estado:', columns);
        
        // Intentar con 'Libre' (primera letra mayúscula)
        const [result] = await conn.execute("UPDATE Espacios SET estado = 'Libre', vehiculoActualId = NULL");
        console.log('✅ Espacios liberados:', result.affectedRows);
        
        // Verificar espacios libres
        const [espacios] = await conn.execute('SELECT id, codigoEspacio, estado FROM Espacios LIMIT 5');
        console.log('📋 Primeros 5 espacios:', espacios);
        
        await conn.end();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

liberarEspacios();
