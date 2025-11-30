// Script para exportar toda la estructura y datos de la base de datos
const db = require('./src/config/database');
const fs = require('fs');
const path = require('path');

async function exportarBaseDatos() {
    console.log('\n========================================');
    console.log('📦 EXPORTACIÓN DE BASE DE DATOS');
    console.log('========================================\n');

    let sqlScript = '';

    try {
        // Encabezado del script
        sqlScript += `-- ============================================================\n`;
        sqlScript += `-- BACKUP COMPLETO DE BASE DE DATOS - SISTEMA DE ESTACIONAMIENTO\n`;
        sqlScript += `-- Base de datos: ParkingDB\n`;
        sqlScript += `-- Fecha de exportación: ${new Date().toISOString()}\n`;
        sqlScript += `-- ============================================================\n\n`;

        sqlScript += `DROP DATABASE IF EXISTS ParkingDB;\n`;
        sqlScript += `CREATE DATABASE ParkingDB;\n`;
        sqlScript += `USE ParkingDB;\n\n`;

        // Obtener todas las tablas
        const tablas = await db.query("SHOW TABLES");
        const nombresTablas = tablas.map(t => Object.values(t)[0]);

        console.log(`📋 Se encontraron ${nombresTablas.length} tablas\n`);

        // Para cada tabla, exportar estructura y datos
        for (const nombreTabla of nombresTablas) {
            console.log(`📦 Exportando tabla: ${nombreTabla}...`);

            // 1. Obtener CREATE TABLE
            sqlScript += `-- ============================================================\n`;
            sqlScript += `-- Tabla: ${nombreTabla}\n`;
            sqlScript += `-- ============================================================\n\n`;

            const createTableResult = await db.query(`SHOW CREATE TABLE ${nombreTabla}`);
            const createTableSQL = createTableResult[0]['Create Table'];
            
            sqlScript += `DROP TABLE IF EXISTS ${nombreTabla};\n`;
            sqlScript += createTableSQL + ';\n\n';

            // 2. Obtener datos
            const datos = await db.query(`SELECT * FROM ${nombreTabla}`);
            
            if (datos.length > 0) {
                console.log(`   └─ ${datos.length} registros encontrados`);
                
                sqlScript += `-- Insertar datos en ${nombreTabla}\n`;
                
                // Obtener nombres de columnas
                const columnas = Object.keys(datos[0]);
                const columnasStr = columnas.map(c => `\`${c}\``).join(', ');

                // Dividir en bloques de 50 registros para mejor legibilidad
                const bloqueSize = 50;
                for (let i = 0; i < datos.length; i += bloqueSize) {
                    const bloque = datos.slice(i, i + bloqueSize);
                    
                    sqlScript += `INSERT INTO ${nombreTabla} (${columnasStr}) VALUES\n`;
                    
                    const valores = bloque.map((registro, idx) => {
                        const vals = columnas.map(col => {
                            const val = registro[col];
                            if (val === null) return 'NULL';
                            if (val instanceof Date) {
                                return `'${val.toISOString().slice(0, 19).replace('T', ' ')}'`;
                            }
                            if (typeof val === 'string') {
                                return `'${val.replace(/'/g, "''")}'`;
                            }
                            return val;
                        });
                        return `(${vals.join(', ')})`;
                    });
                    
                    sqlScript += valores.join(',\n');
                    sqlScript += ';\n\n';
                }
            } else {
                console.log(`   └─ Tabla vacía`);
                sqlScript += `-- Tabla ${nombreTabla} está vacía\n\n`;
            }
        }

        // Pie del script
        sqlScript += `-- ============================================================\n`;
        sqlScript += `-- FIN DEL BACKUP\n`;
        sqlScript += `-- ============================================================\n`;

        // Guardar archivo
        const archivoSalida = path.join(__dirname, '..', 'BaseDeDatos', 'backup_completo_parkingdb.sql');
        fs.writeFileSync(archivoSalida, sqlScript, 'utf8');

        console.log(`\n✅ Exportación completada exitosamente`);
        console.log(`📄 Archivo generado: ${archivoSalida}`);
        console.log(`📊 Tamaño: ${(sqlScript.length / 1024).toFixed(2)} KB\n`);

        // Mostrar resumen por tabla
        console.log('📊 RESUMEN DE EXPORTACIÓN:');
        console.log('========================================');
        for (const nombreTabla of nombresTablas) {
            const count = await db.query(`SELECT COUNT(*) as total FROM ${nombreTabla}`);
            console.log(`   ${nombreTabla.padEnd(20)} → ${count[0].total} registros`);
        }
        console.log('========================================\n');

    } catch (error) {
        console.error('❌ Error durante la exportación:', error);
    } finally {
        process.exit(0);
    }
}

exportarBaseDatos();
