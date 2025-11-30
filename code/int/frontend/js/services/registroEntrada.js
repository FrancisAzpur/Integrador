      
    import { mostrarAlerta } from '../modules/utils.js'; // importando la función mostrarAlerta desde utils.js 
    const API_BASE = 'http://localhost:3000';
    let servidorOk = false;

    // Función para generar color consistente por operario
    function generateOperatorColor(identifier) {
        if (!identifier) return 'hsl(0, 0%, 90%)'; // gris claro para sin operario
        
        let hash = 0;
        const str = String(identifier);
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        const hue = Math.abs(hash % 360);
        return `hsl(${hue}, 65%, 85%)`; // Colores pasteles para legibilidad
    }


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

            // ========================================
            // VALIDACIONES EN TIEMPO REAL
            // ========================================
            
            // DNI: Solo números, máximo 8 dígitos
            const dniInput = document.getElementById('dni');
            dniInput.addEventListener('input', function(e) {
                this.value = this.value.replace(/[^0-9]/g, '').slice(0, 8);
                
                if (this.value.length > 0 && this.value.length < 8) {
                    this.setCustomValidity('El DNI debe tener exactamente 8 dígitos');
                } else {
                    this.setCustomValidity('');
                }
            });

            // Teléfono: Solo números, máximo 9 dígitos, debe empezar con 9
            const telefonoInput = document.getElementById('telefono');
            telefonoInput.addEventListener('input', function(e) {
                this.value = this.value.replace(/[^0-9]/g, '').slice(0, 9);
                
                if (this.value.length > 0) {
                    if (this.value[0] !== '9') {
                        this.setCustomValidity('El teléfono debe iniciar con 9');
                    } else if (this.value.length < 9) {
                        this.setCustomValidity('El teléfono debe tener exactamente 9 dígitos');
                    } else {
                        this.setCustomValidity('');
                    }
                }
            });

            // Nombre: Solo letras, espacios y tildes
            const nombreInput = document.getElementById('nombre');
            nombreInput.addEventListener('input', function(e) {
                this.value = this.value.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ\s]/g, '');
                
                if (this.value.length > 0 && this.value.length < 2) {
                    this.setCustomValidity('El nombre debe tener al menos 2 caracteres');
                } else {
                    this.setCustomValidity('');
                }
            });

            // Primer Apellido: Solo letras, espacios y tildes
            const primerApellidoInput = document.getElementById('primerApellido');
            primerApellidoInput.addEventListener('input', function(e) {
                this.value = this.value.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ\s]/g, '');
                
                if (this.value.length > 0 && this.value.length < 2) {
                    this.setCustomValidity('El apellido debe tener al menos 2 caracteres');
                } else {
                    this.setCustomValidity('');
                }
            });

            // Segundo Apellido: Solo letras, espacios y tildes (opcional)
            const segundoApellidoInput = document.getElementById('segundoApellido');
            segundoApellidoInput.addEventListener('input', function(e) {
                this.value = this.value.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ\s]/g, '');
                this.setCustomValidity('');
            });

            // Placa: Convertir a mayúsculas automáticamente, formato ABC-123 o ABC123
            const placaInput = document.getElementById('placa');
            placaInput.addEventListener('input', function(e) {
                // Convertir a mayúsculas y eliminar caracteres no permitidos
                let valor = this.value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
                
                // Limitar longitud según formato
                if (valor.includes('-')) {
                    valor = valor.slice(0, 7); // ABC-123
                } else {
                    valor = valor.slice(0, 6); // ABC123
                }
                
                this.value = valor;
                
                // Validar formato
                const placaRegex = /^[A-Z]{3}-?[0-9]{3}$/;
                if (valor.length > 0 && !placaRegex.test(valor)) {
                    if (valor.length < 6) {
                        this.setCustomValidity('La placa debe tener formato ABC-123 o ABC123');
                    } else {
                        this.setCustomValidity('Formato de placa inválido');
                    }
                } else {
                    this.setCustomValidity('');
                }
            });

            // Observaciones: Limitar caracteres especiales peligrosos
            const observacionesInput = document.getElementById('observaciones');
            observacionesInput.addEventListener('input', function(e) {
                // Permitir texto normal pero eliminar caracteres potencialmente peligrosos
                this.value = this.value.replace(/[<>\"\']/g, '');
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

                // ========================================
                // VALIDACIONES EXHAUSTIVAS
                // ========================================
                
                // 1. Validar DNI (8 dígitos exactos)
                if (!dni) {
                    mostrarAlerta('❌ El DNI es obligatorio', 'warning');
                    document.getElementById('dni').focus();
                    return;
                }
                if (!/^\d{8}$/.test(dni)) {
                    mostrarAlerta('❌ El DNI debe contener exactamente 8 dígitos numéricos', 'warning');
                    document.getElementById('dni').focus();
                    return;
                }

                // 2. Validar Teléfono (9 dígitos, inicia con 9)
                if (!telefono) {
                    mostrarAlerta('❌ El teléfono es obligatorio', 'warning');
                    document.getElementById('telefono').focus();
                    return;
                }
                if (!/^9\d{8}$/.test(telefono)) {
                    mostrarAlerta('❌ El teléfono debe iniciar con 9 y tener exactamente 9 dígitos', 'warning');
                    document.getElementById('telefono').focus();
                    return;
                }

                // 3. Validar Nombre (solo letras, al menos 2 caracteres)
                if (!nombre) {
                    mostrarAlerta('❌ El nombre es obligatorio', 'warning');
                    document.getElementById('nombre').focus();
                    return;
                }
                if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]{2,50}$/.test(nombre)) {
                    mostrarAlerta('❌ El nombre debe contener solo letras y espacios (2-50 caracteres)', 'warning');
                    document.getElementById('nombre').focus();
                    return;
                }

                // 4. Validar Primer Apellido (solo letras, al menos 2 caracteres)
                if (!primerApellido) {
                    mostrarAlerta('❌ El primer apellido es obligatorio', 'warning');
                    document.getElementById('primerApellido').focus();
                    return;
                }
                if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]{2,50}$/.test(primerApellido)) {
                    mostrarAlerta('❌ El primer apellido debe contener solo letras y espacios (2-50 caracteres)', 'warning');
                    document.getElementById('primerApellido').focus();
                    return;
                }

                // 5. Validar Segundo Apellido (opcional, pero si existe debe ser válido)
                if (segundoApellido && !/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]{2,50}$/.test(segundoApellido)) {
                    mostrarAlerta('❌ El segundo apellido debe contener solo letras y espacios (2-50 caracteres)', 'warning');
                    document.getElementById('segundoApellido').focus();
                    return;
                }

                // 6. Validar Placa (formato ABC-123 o ABC123)
                if (!placa) {
                    mostrarAlerta('❌ La placa es obligatoria', 'warning');
                    document.getElementById('placa').focus();
                    return;
                }
                const placaRegex = /^[A-Z]{3}-?[0-9]{3}$/;
                if (!placaRegex.test(placa)) {
                    mostrarAlerta('❌ Formato de placa inválido. Use formato ABC-123 o ABC123', 'warning');
                    document.getElementById('placa').focus();
                    return;
                }

                // 7. Validar Tipo de Vehículo
                if (!tipoVehiculoId) {
                    mostrarAlerta('❌ Debe seleccionar un tipo de vehículo', 'warning');
                    document.getElementById('tipoVehiculoId').focus();
                    return;
                }

                // 8. Validar Espacio
                if (!espacioId) {
                    mostrarAlerta('❌ Debe seleccionar un espacio de estacionamiento', 'warning');
                    document.getElementById('espacioId').focus();
                    return;
                }

                // 9. Validar Hora de Entrada
                if (!horaEntrada) {
                    mostrarAlerta('❌ Debe ingresar la hora de entrada', 'warning');
                    document.getElementById('horaEntrada').focus();
                    return;
                }

                console.log('✅ Todos los datos validados:', { dni, telefono, nombre, primerApellido, segundoApellido, placa, tipoVehiculoId, espacioId, horaEntrada, observaciones });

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
                    const token = sessionStorage.getItem('token');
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

                // Obtener operario actual desde sessionStorage
                let operarioNombre = 'Sin operario';
                try {
                    const usuarioData = sessionStorage.getItem('usuarioData');
                    if (usuarioData) {
                        const usuario = JSON.parse(usuarioData);
                        operarioNombre = usuario.nombreCompleto || usuario.username || 'Operario';
                    }
                } catch (e) {
                    console.error('Error al obtener datos del operario:', e);
                }

                // Generar color para el operario
                const operarioColor = generateOperatorColor(operarioNombre);

                // Crear fila
                const row = document.createElement('tr');
                row.style.backgroundColor = operarioColor;
                row.innerHTML = `
                    <td>${dni}</td>
                    <td>${nombreCompleto}</td>
                    <td>${telefono}</td>
                    <td>${placa}</td>
                    <td>${tipoVehiculoText}</td>
                    <td>${espacioText}</td>
                    <td>${horaEntrada.replace('T', ' ')}</td>
                    <td><strong>${operarioNombre}</strong></td>
                    <td><span class="badge bg-warning text-dark"><i class="fas fa-parking me-1"></i>Estacionado</span></td>
                `;

                // Agregar fila al inicio de la tabla
                tableBody.insertBefore(row, tableBody.firstChild);

                // Ocultar mensaje de no registros si es la primera fila
                const noRecords = document.getElementById('no-records');
                if (noRecords && noRecords.style.display !== 'none') {
                    noRecords.style.display = 'none';
                }
            }

            // Función para cargar entradas desde la base de datos
            async function cargarEntradas() {
                try {
                    const url = `${API_BASE}/api/registros/reporte/general?fechaInicio=2025-01-01&fechaFin=2025-12-31`;
                    const response = await fetch(url);
                    const payload = await response.json();

                    if (response.ok && payload.success && Array.isArray(payload.data) && payload.data.length > 0) {
                        const registros = payload.data;
                        const tableBody = document.querySelector('#registros-table tbody');
                        tableBody.innerHTML = ''; // Limpiar tabla

                        registros.forEach(reg => {
                            const nombreCompleto = reg.nombre_completo || '---';
                            const placaFormateada = reg.placa?.length === 6 ? `${reg.placa.slice(0,3)}-${reg.placa.slice(3)}` : reg.placa;
                            
                            // Obtener nombre del operario de entrada
                            const operarioNombre = reg.operario_entrada || 'Sin operario';
                            
                            // Generar color consistente para el operario
                            const operarioColor = generateOperatorColor(operarioNombre);
                            
                            // Determinar badge de estado basado en valores reales de la BD
                            let estadoBadge = '<span class="badge bg-secondary">Desconocido</span>';
                            const estado = reg.estado ? reg.estado.toLowerCase() : '';
                            
                            if (estado === 'estacionado') {
                                estadoBadge = '<span class="badge bg-warning text-dark"><i class="fas fa-parking me-1"></i>Estacionado</span>';
                            } else if (estado === 'finalizado') {
                                estadoBadge = '<span class="badge bg-info"><i class="fas fa-check-circle me-1"></i>Finalizado</span>';
                            } else if (estado === 'pagado') {
                                estadoBadge = '<span class="badge bg-success"><i class="fas fa-money-bill-wave me-1"></i>Pagado</span>';
                            }
                            
                            const row = document.createElement('tr');
                            row.style.backgroundColor = operarioColor;
                            row.innerHTML = `
                                <td>${reg.dni || 'N/A'}</td>
                                <td>${nombreCompleto}</td>
                                <td>${reg.telefono || 'N/A'}</td>
                                <td>${placaFormateada}</td>
                                <td>${reg.tipo_vehiculo || 'N/A'}</td>
                                <td>${reg.espacio || 'N/A'}</td>
                                <td>${new Date(reg.horaEntrada).toLocaleString()}</td>
                                <td><strong>${operarioNombre}</strong></td>
                                <td>${estadoBadge}</td>
                            `;
                            tableBody.appendChild(row);
                        });

                        // Ocultar mensaje de no registros
                        const noRecords = document.getElementById('no-records');
                        if (noRecords) {
                            noRecords.style.display = 'none';
                        }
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

                    // Cargar espacios disponibles al inicio (sin filtro de tipo)
                    await cargarEspaciosDisponibles();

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
                    
                    // Limpiar y agregar opción por defecto
                    select.innerHTML = '<option value="">Seleccione un espacio</option>';
                    
                    if (espacios.length === 0) {
                        // No hay espacios libres
                        const opt = document.createElement('option');
                        opt.value = "";
                        opt.textContent = "No hay espacios disponibles";
                        opt.disabled = true;
                        select.appendChild(opt);
                        console.warn('No hay espacios libres disponibles');
                    } else {
                        // Agregar cada espacio libre con su código
                        espacios.forEach(e => {
                            const opt = document.createElement('option');
                            opt.value = e.id;
                            opt.textContent = e.codigoEspacio || `Espacio ${e.id}`;
                            select.appendChild(opt);
                        });
                        console.log(`✅ ${espacios.length} espacios libres cargados`);
                    }
                } catch (error) {
                    console.error('Error al cargar espacios disponibles:', error);
                    select.innerHTML = '<option value="">Error al cargar espacios</option>';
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