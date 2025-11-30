const db = require('./src/config/database');

async function actualizarOperarios() {
    try {
        console.log('🔍 Verificando usuarios disponibles...');
        const usuarios = await db.query('SELECT id, nombreCompleto, username FROM Usuarios ORDER BY id');
        console.log('✅ Usuarios encontrados:', usuarios.length);
        usuarios.forEach(u => console.log(`   - ID ${u.id}: ${u.nombreCompleto} (${u.username})`));

        if (usuarios.length < 2) {
            console.error('❌ Se necesitan al menos 2 usuarios para asignar operarios diferentes');
            process.exit(1);
        }

        console.log('\n🔄 Actualizando registros con operarios aleatorios...');

        // Distribuir operarios de forma circular
        const updates = [
            { id: 1, entradaIdx: 0, salidaIdx: 1 },
            { id: 3, entradaIdx: 1, salidaIdx: usuarios.length > 2 ? 2 : 0 },
            { id: 5, entradaIdx: usuarios.length > 2 ? 2 : 0, salidaIdx: usuarios.length > 3 ? 3 : 1 },
            { id: 6, entradaIdx: usuarios.length > 3 ? 3 : 1, salidaIdx: 0 }
        ];

        for (const update of updates) {
            const operarioEntrada = usuarios[update.entradaIdx];
            const operarioSalida = usuarios[update.salidaIdx];

            await db.query(
                `UPDATE Registros 
                 SET clienteEntradaId = 2,
                     operarioEntradaId = ?,
                     operarioSalidaId = ?
                 WHERE id = ?`,
                [operarioEntrada.id, operarioSalida.id, update.id]
            );

            console.log(`   ✅ Registro ${update.id}: Entrada=${operarioEntrada.nombreCompleto}, Salida=${operarioSalida.nombreCompleto}`);
        }

        console.log('\n📊 Verificando cambios...');
        const registrosActualizados = await db.query(`
            SELECT 
                r.id,
                CONCAT(c.nombre, ' ', c.primerApellido) as Cliente,
                v.placa as Vehiculo,
                e.codigoEspacio as Espacio,
                ue.nombreCompleto as OperarioEntrada,
                us.nombreCompleto as OperarioSalida,
                r.estado
            FROM Registros r
            LEFT JOIN Clientes c ON r.clienteEntradaId = c.id
            LEFT JOIN Vehiculos v ON r.vehiculoId = v.id
            LEFT JOIN Espacios e ON r.espacioId = e.id
            LEFT JOIN Usuarios ue ON r.operarioEntradaId = ue.id
            LEFT JOIN Usuarios us ON r.operarioSalidaId = us.id
            WHERE r.id IN (1, 3, 5, 6)
            ORDER BY r.id
        `);

        console.log('\n📋 REGISTROS ACTUALIZADOS:');
        console.table(registrosActualizados);

        console.log('\n✅ Actualización completada exitosamente');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error al actualizar registros:', error.message);
        console.error(error);
        process.exit(1);
    }
}

actualizarOperarios();
