// Función para obtener los datos del servidor
async function obtenerDatosEstacionamiento(fechaInicio, fechaFin, tipoVehiculo) {
    try {
        const url = new URL('http://localhost:3000/api/registros/reporte/general');
        url.searchParams.append('fechaInicio', fechaInicio);
        url.searchParams.append('fechaFin', fechaFin);
        if (tipoVehiculo) {
            url.searchParams.append('tipoVehiculo', tipoVehiculo);
        }

        console.log('🔍 Consultando URL:', url.toString());

        // Obtener el token del almacenamiento local o de la sesión
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (!token) {
            console.error('No se encontró token de autenticación');
            window.location.href = 'loginAdministrador.html';
            return [];
        }

        const response = await fetch(url.toString(), {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            mode: 'cors' // Asegurar que estamos usando CORS
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || `Error HTTP: ${response.status}`);
        }

        const datos = await response.json();
        console.log('📊 Datos recibidos:', datos);
        return datos.success ? datos.data : [];
    } catch (error) {
        console.error('❌ Error:', error);
        alert(`Error al obtener los datos: ${error.message}`);
        throw error;
    }
}

// Generar reporte
async function generarReporte() {
    const periodoInicio = document.getElementById('periodo-inicio').value;
    const periodoFin = document.getElementById('periodo-fin').value;
    
    if (!periodoInicio || !periodoFin) {
        alert('Por favor, seleccione el período de inicio y fin');
        return;
    }
    
    if (periodoInicio > periodoFin) {
        alert('La fecha de inicio no puede ser mayor que la fecha de fin');
        return;
    }
    
    const tipoVehiculo = document.getElementById('tipo-vehiculo').value;
    
    try {
        // Obtener datos del servidor
        const datos = await obtenerDatosEstacionamiento(periodoInicio, periodoFin, tipoVehiculo);
        
        // Mostrar resultados
        mostrarResultados(datos, periodoInicio, periodoFin);
        
        // Habilitar botones
        document.getElementById('btn-pdf').disabled = false;
        document.getElementById('btn-print').disabled = false;
        
        // Scroll a resultados
        document.getElementById('resultados-container').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Error al generar el reporte:', error);
        alert('Error al generar el reporte');
    }
}

// Mostrar resultados en formato PDF
function mostrarResultados(datos, inicio, fin) {
    document.getElementById('resultados-container').style.display = 'block';
    
    // Actualizar información del PDF
    document.getElementById('pdf-fecha-emision').textContent = new Date().toLocaleDateString('es-PE');
    document.getElementById('pdf-periodo').textContent = `${formatearFecha(inicio)} - ${formatearFecha(fin)}`;
    
    // Calcular totales y promedios
    let totalHoras = 0;
    let totalMonto = 0;
    
    datos.forEach(registro => {
        // Convertir tiempo_total a número si es string
        const horasEstacionamiento = parseFloat(registro.tiempo_total) || 0;
        const montoTotal = parseFloat(registro.monto_total) || 0;
        
        totalHoras += horasEstacionamiento;
        totalMonto += montoTotal;
    });

    // Actualizar información en el documento
    document.getElementById('pdf-total-registros').textContent = datos.length;
    document.getElementById('pdf-total-horas').textContent = totalHoras.toFixed(2);
    document.getElementById('pdf-promedio-tarifa').textContent = 
        totalHoras > 0 ? (totalMonto / totalHoras).toFixed(2) : '0.00';
    
    // Mostrar totales y resumen
    const subtotal = datos.resumen.total_recaudado;
    const iva = subtotal * 0.10;
    const total = subtotal + iva;
    
    document.getElementById('pdf-subtotal').textContent = subtotal.toFixed(2);
    document.getElementById('pdf-iva').textContent = iva.toFixed(2);
    document.getElementById('pdf-total').textContent = total.toFixed(2);
    
    // Mostrar información adicional
    document.getElementById('pdf-total-horas').textContent = datos.resumen.total_horas_estacionamiento.toFixed(1);
    document.getElementById('pdf-promedio-tarifa').textContent = datos.resumen.promedio_tarifa.toFixed(2);
    document.getElementById('pdf-total-registros').textContent = datos.resumen.total_registros;
    
    // Llenar tabla
    const tbody = document.getElementById('pdf-tabla-body');
    tbody.innerHTML = datos.map((d, i) => `
        <tr>
            <td>${i + 1}</td>
            <td>${formatearFecha(d.horaEntrada)}</td>
            <td>${formatearHora(d.horaEntrada)}</td>
            <td>${d.horaSalida ? formatearHora(d.horaSalida) : 'En curso'}</td>
            <td>${d.placa}</td>
            <td>${d.tipo_vehiculo.toUpperCase()}</td>
            <td>${d.tiempo_formateado}</td>
            <td>${d.tarifa_formateada}</td>
            <td>S/ ${d.total.toFixed(2)}</td>
        </tr>
    `).join('');
    
    if (datos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">No se encontraron registros</td></tr>';
    }
}

// Formatear fecha
function formatearFecha(fecha) {
    return new Date(fecha).toLocaleDateString('es-PE', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Formatear hora
function formatearHora(hora) {
    return new Date(hora).toLocaleTimeString('es-PE', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Calcular tiempo entre dos horas
function calcularTiempo(horaInicio, horaFin) {
    const inicio = new Date(horaInicio);
    const fin = new Date(horaFin);
    const diff = fin - inicio;
    
    const horas = Math.floor(diff / (1000 * 60 * 60));
    const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${horas}h ${minutos}m`;
}

// Exportar a PDF
function exportarPDF() {
    if (typeof window.jspdf === 'undefined') {
        alert('Error: La librería jsPDF no está cargada correctamente');
        return;
    }

    // Crear nueva instancia de jsPDF
    const doc = new window.jspdf.jsPDF();
    
    // Encabezado
    doc.setFontSize(18);
    doc.text('ESTACIONAMIENTO LOS PORTALES', 105, 15, { align: 'center' });
    
    doc.setFontSize(14);
    doc.text('Reporte de Ingresos por Estacionamiento', 105, 22, { align: 'center' });
    
    doc.setFontSize(10);
    doc.text('RUC 123456789-0 | Timbrado: 12345678996', 105, 28, { align: 'center' });
    doc.text('Fecha de Emisión: ' + new Date().toLocaleDateString('es-PE'), 105, 33, { align: 'center' });
    doc.text('Período: ' + document.getElementById('pdf-periodo').textContent, 105, 38, { align: 'center' });
    
    // Información de totales y resumen
    doc.text('Total Registros: ' + document.getElementById('pdf-total-registros').textContent, 15, 45);
    doc.text('Total Horas: ' + document.getElementById('pdf-total-horas').textContent + 'h', 15, 50);
    doc.text('Tarifa Promedio: S/ ' + document.getElementById('pdf-promedio-tarifa').textContent + '/hora', 15, 55);
    
    // Preparar datos para la tabla
    const tableColumn = ["#", "Fecha", "Hora Entrada", "Hora Salida", "Placa", "Tipo", "Tiempo", "Tarifa", "Total"];
    const tableRows = [];
    
    const registros = Array.from(document.getElementById('pdf-tabla-body').getElementsByTagName('tr'));
    registros.forEach((row, index) => {
        const cells = Array.from(row.getElementsByTagName('td'));
        if (cells.length > 1) { // Ignorar la fila "No se encontraron registros"
            const rowData = cells.map(cell => cell.textContent);
            tableRows.push(rowData);
        }
    });
    
    // Agregar tabla usando autoTable
    doc.autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: 50,
        theme: 'grid',
        styles: { fontSize: 8 },
        headStyles: { fillColor: [17, 68, 136] }
    });
    
    // Obtener la posición final después de la tabla
    const finalY = doc.lastAutoTable.finalY + 10;
    
    // Agregar totales
    doc.setFontSize(10);
    doc.text('Subtotal: S/ ' + document.getElementById('pdf-subtotal').textContent, 150, finalY);
    doc.text('IVA (10%): S/ ' + document.getElementById('pdf-iva').textContent, 150, finalY + 5);
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text('TOTAL: S/ ' + document.getElementById('pdf-total').textContent, 150, finalY + 10);
    
    // Pie de página
    doc.setFont(undefined, 'normal');
    doc.setFontSize(8);
    doc.text('*** Este documento es un reporte generado automáticamente ***', 105, finalY + 20, { align: 'center' });
    
    // Guardar PDF
    const filename = `reporte_estacionamiento_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(filename);
}

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    // Establecer fechas por defecto
    const today = new Date().toISOString().split('T')[0];
    const firstDayOfMonth = new Date();
    firstDayOfMonth.setDate(1);
    
    document.getElementById('periodo-inicio').value = firstDayOfMonth.toISOString().split('T')[0];
    document.getElementById('periodo-fin').value = today;
    
    // Verificar que las librerías estén cargadas
    setTimeout(() => {
        console.log('🔍 Verificando librerías PDF...');
        console.log('📚 jsPDF disponible:', typeof window.jspdf !== 'undefined');
        console.log('📑 jspdf-autotable disponible:', typeof window.jspdf?.jsPDF.API?.autoTable === 'function');
        
        if (!window.jspdf || !window.jspdf?.jsPDF.API?.autoTable) {
            console.error('⚠️ Las librerías PDF no están cargadas correctamente');
            document.getElementById('btn-pdf').disabled = true;
            document.getElementById('btn-pdf').title = 'Las librerías PDF no están disponibles';
        }
    }, 1000); // Dar tiempo a que las librerías se carguen
});