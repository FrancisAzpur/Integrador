const ReporteService = require('./src/services/ReporteService');
const s = new ReporteService();

async function test() {
    console.log('=== PRUEBA UTILIDAD Y DISPONIBILIDAD ===');
    try {
        // Usar un rango amplio para asegurar registros
        const reporte = await s.generarReporteUtilidadStock('2025-01-01', '2025-12-31', {});
        
        console.log('Resumen keys:', Object.keys(reporte.resumen));
        console.log('Promedio Estadía (min):', reporte.resumen.promedioEstadiaMinutos);
        console.log('Espacios Ocupados:', reporte.resumen.espaciosOcupados);
        console.log('Tasa Ocupación:', reporte.resumen.tasaOcupacion);
        
    } catch (error) {
        console.error('Error:', error);
    }
    process.exit();
}
test();