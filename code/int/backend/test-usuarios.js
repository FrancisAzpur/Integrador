const ReporteService = require('./src/services/ReporteService');
const db = require('./src/config/database');
const s = new ReporteService();

async function test() {
    console.log('=== VERIFICACIÓN DE USUARIOS ELIMINADOS ===');
    
    try {
        // 1. Verificar DB directamente
        // db ya es la instancia
        const usuarios = await db.query('SELECT id, username, activo FROM Usuarios WHERE activo = 0');
        console.log('Usuarios inactivos en DB:', usuarios.length);
        if (usuarios.length > 0) {
            console.log('Ejemplo:', usuarios[0]);
        } else {
            console.log('⚠️ NO HAY USUARIOS INACTIVOS. Creando uno de prueba...');
            await db.query("INSERT INTO Usuarios (username, password, nombreCompleto, rolId, activo, fechaCreacion) VALUES ('usuario_eliminado_test', '123456', 'Usuario Eliminado Test', 2, 0, NOW())");
            console.log('✅ Usuario de prueba creado.');
        }

        // 2. Probar Servicio
        console.log('\nProbando ReporteService.generarReporteRegistrosEliminados...');
        const reporte = await s.generarReporteRegistrosEliminados('2025-01-01', '2025-12-31', {});
        
        console.log('Keys en respuesta:', Object.keys(reporte));
        if (reporte.usuariosEliminados) {
            console.log('✅ usuariosEliminados presente. Cantidad:', reporte.usuariosEliminados.length);
            console.log('Datos:', reporte.usuariosEliminados[0]);
        } else {
            console.error('❌ usuariosEliminados NO está en la respuesta del servicio.');
        }
    } catch (error) {
        console.error('Error:', error);
    }

    process.exit();
}
test();