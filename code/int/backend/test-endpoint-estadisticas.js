// Script para probar el endpoint de estadísticas
const http = require('http');

// Simular una petición al endpoint de estadísticas
const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/reportes/estadisticos?fechaInicio=2025-10-01&fechaFin=2025-12-31',
    method: 'GET',
    headers: {
        'Content-Type': 'application/json',
        // Nota: Necesitamos un token válido, pero primero probemos sin él
    }
};

console.log('🔍 Probando endpoint de estadísticas...');
console.log(`📍 URL: http://${options.hostname}:${options.port}${options.path}`);

const req = http.request(options, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
        data += chunk;
    });
    
    res.on('end', () => {
        console.log('\n📦 Respuesta del servidor:');
        console.log('Status:', res.statusCode);
        
        try {
            const json = JSON.parse(data);
            console.log('\n✅ Datos recibidos:');
            
            if (json.data) {
                console.log('\n📊 RESUMEN:');
                console.log(JSON.stringify(json.data.resumen, null, 2));
                
                console.log('\n📊 REGISTROS:');
                console.log('Total:', json.data.registros?.length || 0);
                
                if (json.data.registros && json.data.registros.length > 0) {
                    console.log('\nPrimeros 3 registros:');
                    json.data.registros.slice(0, 3).forEach((r, i) => {
                        console.log(`  ${i+1}. Placa: ${r.placa}, Monto: S/${r.montoTotal}, Estado: ${r.estado}`);
                    });
                }
                
                console.log('\n📊 KPIs:');
                if (json.data.kpisCalculados) {
                    json.data.kpisCalculados.forEach(kpi => {
                        console.log(`  - ${kpi.label}: ${kpi.valor}`);
                    });
                }
            } else {
                console.log('Respuesta completa:', JSON.stringify(json, null, 2));
            }
        } catch (e) {
            console.log('Respuesta (texto):', data);
        }
    });
});

req.on('error', (e) => {
    console.error('❌ Error de conexión:', e.message);
});

req.end();
