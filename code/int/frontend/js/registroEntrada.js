      
    import { mostrarAlerta } from './utils.js'; // importando la función mostrarAlerta desde utils.js 
    const API_BASE = 'http://localhost:3000';
    let servidorOk = false;


    document.addEventListener('DOMContentLoaded', async function () {
            // Verificar disponibilidad del servidor antes de todo
            await verificarServidor();

            // Cargar entradas existentes al cargar la página si servidor responde
            if (servidorOk) {
                cargarEntradas();
            } else {
                console.warn('Servidor no disponible al cargar la página');
                mostrarAlerta('Servidor no disponible. Verifique que el backend esté corriendo.', 'error');
            }

            // Cargar tipos de vehículo y espacios disponibles
            await cargarTiposVehiculo();

            // Aplicar reglas de fecha/hora (autonow + no-past)
            if (window.applyDateDefaults) {
                window.applyDateDefaults();
            } else {
                // Fallback manual si utils aún no cargó
                const elHora = document.getElementById('horaEntrada');
                if (elHora) {
                    const now = new Date();
                    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
                    elHora.value = now.toISOString().slice(0,16);
                    elHora.min = elHora.value; // no pasado
                }
            }

            // Efectos de elevación en focus
            const inputs = document.querySelectorAll('.form-control, .form-select');
            inputs.forEach(input => {
                input.addEventListener('focus', function () {
                    this.parentElement.classList.add('focused');
                });

                input.addEventListener('blur', function () {
                    this.parentElement.classList.remove('focused');
                });
            });

            // Manejo del formulario
            document.getElementById('register-entry-form').addEventListener('submit', async function (e) {
                e.preventDefault();

                const dni = document.getElementById('dni').value.trim();
                const telefono = document.getElementById('telefono').value.trim();
                const nombre = document.getElementById('nombre').value.trim();
                const primerApellido = document.getElementById('primerApellido').value.trim();
                const segundoApellido = document.getElementById('segundoApellido').value.trim();
                const placa = document.getElementById('placa').value.trim().toUpperCase();
                const tipoVehiculoId = document.getElementById('tipoVehiculoId').value;
                const espacioId = document.getElementById('espacioId').value;
                const horaEntrada = document.getElementById('horaEntrada').value;
                const observaciones = document.getElementById('observaciones').value.trim();

                // Validación básica (solo placa y espacio realmente requeridos para backend actual)
                if (!placa || !espacioId) {
                    mostrarAlerta('Debe ingresar placa y seleccionar un espacio.', 'warning');
                    return;
                }

                // Validaciones opcionales (solo avisos, no bloquean):
                if (dni && !/^\d{8}$/.test(dni)) {
                    mostrarAlerta('Aviso: DNI no tiene 8 dígitos (se ignora para el registro).', 'info');
                }
                if (telefono && !/^\d{9}$/.test(telefono)) {
                    mostrarAlerta('Aviso: Teléfono no tiene 9 dígitos (se ignora para el registro).', 'info');
                }

                // Validar formato de placa (acepta AAA-123 o AAA123)
                const placaRegex = /^[A-Z]{3}-?\d{3}$/;
                if (!placaRegex.test(placa)) {
                    mostrarAlerta('Formato de placa inválido. Use formato AAA-123 o AAA123.', 'warning');
                    return;
                }

                console.log('Enviando datos:', { dni, telefono, nombre, primerApellido, segundoApellido, placa, tipoVehiculoId, espacioId, horaEntrada, observaciones });

                const submitBtn = document.querySelector('.btn-elegant');
                const originalText = submitBtn.innerHTML;
                try {
                    // Mostrar indicador de carga
                    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Registrando...';
                    submitBtn.disabled = true;

                    // Normalizar placa (quitar guiones) para almacenar
                    const placaNormalizada = placa.replace(/-/g, '');

                    // Conectar al backend
                    // Endpoint real requiere autenticación y distinta carga.
                    // Ajustamos a /api/registros/entrada con Authorization si hay token.
                    const token = localStorage.getItem('token');
                    const response = await fetch(`${API_BASE}/api/registros/entrada`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                        },
                        body: JSON.stringify({
                            placa: placaNormalizada,
                            espacioId,
                            // Enviar datos opcionales para autocreación si la placa no existe
                            tipoVehiculoId: tipoVehiculoId || null,
                            dni: dni || null,
                            telefono: telefono || null,
                            nombre: nombre || null,
                            primerApellido: primerApellido || null,
                            segundoApellido: segundoApellido || null
                        })
                    });

                    const data = await response.json();

                    if (response.ok) {
                        mostrarAlerta('✓ Entrada de vehículo registrada exitosamente', 'success');

                        // Agregar fila a la tabla
                        addRowToTable(dni, telefono, nombre, primerApellido, segundoApellido, placaNormalizada, tipoVehiculoId, espacioId, horaEntrada, observaciones);

                        // Limpiar formulario después de éxito
                        document.getElementById('register-entry-form').reset();
                        // Resetear hora respetando reglas
                        if (window.applyDateDefaults) {
                            window.applyDateDefaults();
                        }

                        // No redirigir, mantener en la página para ver la tabla
                    } else {
                        mostrarAlerta(data.message || data.error || 'Error al registrar la entrada', 'error');
                    }

                } catch (error) {
                    console.error('Error de conexión:', error);
                    mostrarAlerta('Error de conexión con el servidor', 'error');
                } finally {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }
            });

            // Función para agregar fila a la tabla
            function addRowToTable(dni, telefono, nombre, primerApellido, segundoApellido, placa, tipoVehiculoId, espacioId, horaEntrada, observaciones) {
                const tableBody = document.querySelector('#registros-table tbody');

                // Obtener texto del tipo de vehículo
                const tipoVehiculoSelect = document.getElementById('tipoVehiculoId');
                const tipoVehiculoText = tipoVehiculoSelect.options[tipoVehiculoSelect.selectedIndex].text;

                // Obtener texto del espacio
                const espacioSelect = document.getElementById('espacioId');
                const espacioText = espacioSelect.options[espacioSelect.selectedIndex].text;

                // Nombre completo
                const nombreCompleto = `${nombre} ${primerApellido} ${segundoApellido}`;

                // Crear fila
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${dni}</td>
                    <td>${nombreCompleto}</td>
                    <td>${telefono}</td>
                    <td>${placa}</td>
                    <td>${tipoVehiculoText}</td>
                    <td>${espacioText}</td>
                    <td>${horaEntrada.replace('T', ' ')}</td>
                    <td>${observaciones || 'N/A'}</td>
                `;

                // Agregar fila al inicio de la tabla
                tableBody.insertBefore(row, tableBody.firstChild);

                // Ocultar mensaje de no registros si es la primera fila
                const noRecords = document.getElementById('no-records');
                if (noRecords.style.display !== 'none') {
                    noRecords.style.display = 'none';
                }
            }

            // Función para cargar entradas desde la base de datos
            async function cargarEntradas() {
                try {
                    const url = `${API_BASE}/api/registros/reporte/general?fechaInicio=2025-10-01&fechaFin=2025-10-31`;
                    const response = await fetch(url);
                    const payload = await response.json();

                    if (response.ok && payload.success && Array.isArray(payload.data) && payload.data.length > 0) {
                        const registros = payload.data;
                        const tableBody = document.querySelector('#registros-table tbody');
                        tableBody.innerHTML = ''; // Limpiar tabla

                        registros.forEach(reg => {
                            const nombreCompleto = reg.nombre_completo || '---';
                            const placaFormateada = reg.placa?.length === 6 ? `${reg.placa.slice(0,3)}-${reg.placa.slice(3)}` : reg.placa;
                            const row = document.createElement('tr');
                            row.innerHTML = `
                                <td>${reg.dni || 'N/A'}</td>
                                <td>${nombreCompleto}</td>
                                <td>${reg.telefono || 'N/A'}</td>
                                <td>${placaFormateada}</td>
                                <td>${reg.tipo_vehiculo || 'N/A'}</td>
                                <td>${reg.espacio || 'N/A'}</td>
                                <td>${new Date(reg.horaEntrada).toLocaleString()}</td>
                                <td>${reg.estado || 'N/A'}</td>
                            `;
                            tableBody.appendChild(row);
                        });

                        // Ocultar mensaje de no registros
                        document.getElementById('no-records').style.display = 'none';
                    } else {
                        console.warn('Sin registros para mostrar en el rango especificado');
                    }
                } catch (error) {
                    console.error('Error al cargar entradas:', error);
                }
            }

            // Cargar tipos de vehículo desde API
            async function cargarTiposVehiculo() {
                const select = document.getElementById('tipoVehiculoId');
                if (!select) return;
                try {
                    const res = await fetch(`${API_BASE}/api/tiposvehiculo`);
                    if (!res.ok) return;
                    const payload = await res.json();
                    const tipos = Array.isArray(payload) ? payload : (payload.data || []);
                    // Limpiar opciones existentes (mantener placeholder)
                    select.innerHTML = '<option value="">Seleccione el tipo de vehículo</option>';
                    tipos.forEach(t => {
                        const opt = document.createElement('option');
                        opt.value = t.id;
                        opt.textContent = t.nombreTipo || t.nombre || t.name || `Tipo ${t.id}`;
                        select.appendChild(opt);
                    });

                    // Si hay al menos un tipo, cargar espacios para el primero
                    if (tipos.length > 0) {
                        // seleccionar primer tipo por defecto (si no elegido)
                        // select.value = tipos[0].id; // dejar vacío para que el usuario seleccione
                    }

                } catch (error) {
                    console.error('Error al cargar tipos de vehículo:', error);
                }

                // Cuando cambie el tipo, cargar espacios disponibles
                select.addEventListener('change', function () {
                    cargarEspaciosDisponibles(this.value);
                });
            }

            // Cargar espacios disponibles desde API (filtrar por tipo opcional)
            async function cargarEspaciosDisponibles(tipoVehiculoId) {
                const select = document.getElementById('espacioId');
                if (!select) return;
                try {
                    // Ajustado al endpoint real del backend
                    let url = `${API_BASE}/api/espacios/libres`;
                    const res = await fetch(url);
                    if (!res.ok) return;
                    const payload = await res.json();
                    const espacios = Array.isArray(payload) ? payload : (payload.data || []);
                    select.innerHTML = '<option value="">Seleccione un espacio</option>';
                    espacios.forEach(e => {
                        const opt = document.createElement('option');
                        opt.value = e.id;
                        opt.textContent = e.codigoEspacio || e.name || `Espacio ${e.id}`;
                        select.appendChild(opt);
                    });
                } catch (error) {
                    console.error('Error al cargar espacios disponibles:', error);
                }
            }

            async function verificarServidor(){
                try {
                    const res = await fetch(`${API_BASE}/health`);
                    servidorOk = res.ok;
                    if(!servidorOk){
                        console.error('Health check falló');
                    }
                } catch (e){
                    servidorOk = false;
                    console.error('No se pudo contactar /health:', e.message);
                }
            }

            // Fin DOMContentLoaded
        });