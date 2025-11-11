const db = require('./src/config/database'); // Ajusta la ruta según donde lo pongas

(async () => {
    console.log('🔍 Probando conexión con la base de datos...');
    
    const ok = await db.testConnection();
    
    if (ok) {
        console.log('✅ Conexión verificada correctamente');
    } else {
        console.log('❌ No se pudo conectar a la base de datos');
    }
})();
