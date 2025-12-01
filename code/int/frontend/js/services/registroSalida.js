// ============================================================
// registroSalida.js - LÓGICA PARA REGISTRAR SALIDA DE VEHÍCULO
// Empata con la estructura de pages/RegistrarSalidaVehiculo.html
// ============================================================

import { mostrarAlerta, applyDateDefaults, toLocalDateStr, authFetch } from '../modules/utils.js';

const API_BASE = 'http://localhost:3000';
let registrosActivos = [];
let seleccionado = null;
let servidorOk = true;

document.addEventListener('DOMContentLoaded', () => {
  // Verificar sesión: si no hay token, redirigir a login de operario
  const token = sessionStorage.getItem('token');
  if (!token) {
    alert('Debe iniciar sesión para registrar salidas.');
    window.location.href = 'loginOperario.html';
    return;
  }
  // Listeners UI
  byId('btn-buscar')?.addEventListener('click', onBuscar);
  byId('refresh-table')?.addEventListener('click', cargarRegistrosActivos);
  byId('btn-cancelar')?.addEventListener('click', limpiarSeleccion);
  byId('btn-confirmar-salida')?.addEventListener('click', confirmarSalida);
  byId('btn-filtrar')?.addEventListener('click', aplicarFiltroFechas);
  byId('btn-hoy')?.addEventListener('click', setHoy);
  byId('btn-imprimir')?.addEventListener('click', () => window.print());
  byId('btn-nueva-salida')?.addEventListener('click', () => {
    limpiarSeleccion();
    cargarRegistrosActivos();
  });

  // Reloj
  setInterval(() => {
    const ahora = new Date();
    byId('hora-actual') && (byId('hora-actual').textContent = ahora.toLocaleTimeString());
  }, 1000);

  // Actualizar tabla cada 30 segundos para mantener montos y tiempos sincronizados
  setInterval(() => {
    // Solo actualizar si hay registros y no estamos en modo histórico (registrosActivos tiene datos)
    if (registrosActivos.length > 0) {
      onBuscar(); // Re-aplica filtros y renderiza con el tiempo actual
    }
  }, 30000);

  // Aplicar reglas para controles de fecha (auto ahora + no pasado)
  applyDateDefaults?.();
  // Verificar servidor y cargar datos
  verificarServidor().then(async (ok) => {
    if (!ok) {
      mostrarAlerta('Servidor no disponible. Verifique que el backend esté corriendo.', 'error');
      return;
    }
    await cargarRegistrosActivos();
    await actualizarIngresoHoy();
  });
});

function byId(id) { return document.getElementById(id); }

async function cargarRegistrosActivos() {
  const tbody = byId('tbody-vehiculos');
  if (!tbody) return;
  // No mostrar "Cargando..." si ya hay datos, para evitar parpadeo en actualizaciones automáticas
  if (registrosActivos.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-4">Cargando...</td></tr>`;
  }
  try {
    const res = await fetch(`${API_BASE}/api/registros/activos`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Error obteniendo registros');
    
    // Filtrar estrictamente: solo mostrar registros que NO tengan hora de salida y NO estén finalizados
    // Esto previene que aparezcan registros "zombies" que el backend pueda estar devolviendo por error
    registrosActivos = (json.data || []).filter(r => !r.horaSalida && r.estado !== 'Finalizado');
    
    renderTabla(registrosActivos);
    
    byId('vehiculos-activos') && (byId('vehiculos-activos').textContent = registrosActivos.length);
    byId('espacios-ocupados') && (byId('espacios-ocupados').textContent = registrosActivos.length);
  } catch (e) {
    console.error(e);
    tbody.innerHTML = `<tr><td colspan="8" class="text-center text-danger py-4">No se pudieron cargar los registros activos</td></tr>`;
  }
}

// Función eliminada para evitar mostrar historial en la vista de activos
// async function cargarHistoricoHoy() { ... }

function formatearTiempo(horaEntrada) {
  const inicio = new Date(horaEntrada);
  const diffMs = Date.now() - inicio.getTime();
  const minutos = Math.floor(diffMs / 60000);
  const horas = Math.floor(minutos / 60);
  const mins = minutos % 60;
  return `${horas}h ${mins}m`;
}

function formatearFechaHoraCorta(fecha) {
  if (!fecha) return '---';
  const date = fecha instanceof Date ? fecha : new Date(fecha);
  if (Number.isNaN(date.getTime())) return '---';
  return date.toLocaleString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function seleccionarRegistro(id) {
  seleccionado = registrosActivos.find(r => String(r.id) === String(id));
  if (!seleccionado) {
    mostrarAlerta('Registro no encontrado', 'error');
    return;
  }
  // Mostrar secciones
  byId('info-vehiculo').style.display = '';
  byId('calculo-cobro').style.display = '';
  byId('comprobante-pago').style.display = 'none';

  const placaFmt = seleccionado.placaFormateada || (seleccionado.placa?.length === 6 ? `${seleccionado.placa.slice(0,3)}-${seleccionado.placa.slice(3)}` : (seleccionado.placa || '---'));
  const cliente = seleccionado.clienteNombre ? `${seleccionado.clienteNombre} ${seleccionado.clienteApellido || ''}`.trim() : '---';

  // Info vehículo
  byId('info-placa').textContent = placaFmt;
  byId('info-tipo').textContent = seleccionado.tipoVehiculo || '---';
  byId('info-cliente').textContent = cliente;
  byId('info-dni').textContent = seleccionado.clienteDni || '---';
  byId('info-espacio').textContent = seleccionado.codigoEspacio || '---';
  byId('info-entrada').textContent = formatearFechaHoraCorta(seleccionado.horaEntrada);
  byId('info-tiempo').textContent = seleccionado.horaEntrada ? formatearTiempo(seleccionado.horaEntrada) : '---';
  byId('info-tarifa').textContent = seleccionado.tarifaPorHora != null ? `S/ ${Number(seleccionado.tarifaPorHora).toFixed(2)}/hora` : '---';

  // Cálculo proporcional (igual que backend)
  const inicio = new Date(seleccionado.horaEntrada);
  const diffMs = Date.now() - inicio.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  
  const tarifa = Number(seleccionado.tarifaPorHora || 0);
  const subtotal = Math.round(diffHours * tarifa * 100) / 100;
  const igv = Math.round(subtotal * 0.18 * 100) / 100;
  const total = Math.round((subtotal + igv) * 100) / 100;

  // Mostrar desglose
  byId('calc-tiempo').textContent = formatearTiempo(seleccionado.horaEntrada);
  byId('calc-tarifa').textContent = `S/ ${tarifa.toFixed(2)}`;
  // Mostrar horas con 2 decimales para que el usuario entienda el cobro fraccionado
  byId('calc-horas').textContent = diffHours.toFixed(4); 
  byId('subtotal').textContent = `S/ ${subtotal.toFixed(2)}`;
  byId('igv').textContent = `S/ ${igv.toFixed(2)}`;
  byId('total-pagar').textContent = `S/ ${total.toFixed(2)}`;

  // Actualizar también la fila de la tabla para que coincida con el cálculo actual
  const row = byId('tbody-vehiculos').querySelector(`button[data-id="${id}"]`)?.closest('tr');
  if (row) {
    // La columna 7 (índice 6) es el Monto
    row.cells[6].textContent = `S/ ${total.toFixed(2)}`;
    // La columna 6 (índice 5) es el Tiempo
    row.cells[5].textContent = formatearTiempo(seleccionado.horaEntrada);
  }
}

// Función auxiliar ya no se usa para cobro, pero se mantiene por si acaso
function calcularHorasCobrar(horaEntrada) {
  const inicio = new Date(horaEntrada);
  const diffMs = Date.now() - inicio.getTime();
  const horas = Math.ceil(diffMs / (1000 * 60 * 60));
  return Math.max(horas, 1); 
}

function onBuscar() {
  const q = (byId('placa-busqueda')?.value || '').trim().toUpperCase();
  if (!q) { renderTabla(registrosActivos); return; }
  const filtrados = registrosActivos.filter(r => (r.placa || '').toUpperCase().includes(q));
  renderTabla(filtrados);
}

function limpiarSeleccion() {
  seleccionado = null;
  byId('info-vehiculo').style.display = 'none';
  byId('calculo-cobro').style.display = 'none';
  byId('comprobante-pago').style.display = 'none';
}

async function confirmarSalida() {
  if (!seleccionado) {
    mostrarAlerta('Seleccione un vehículo para cobrar', 'warning');
    return;
  }
  const token = sessionStorage.getItem('token');
  if (!token) {
    mostrarAlerta('Debe iniciar sesión para registrar salida.', 'error');
    return;
  }
  try {
    const res = await authFetch(`${API_BASE}/api/registros/salida/${seleccionado.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }
    });
    if (res.status === 401) {
      mostrarAlerta('Sesión expirada o inválida. Inicie sesión nuevamente.', 'error');
      setTimeout(() => { window.location.href = 'loginOperario.html'; }, 1200);
      return;
    }
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Error al registrar salida');
    mostrarAlerta('Salida registrada correctamente', 'success');
    
    // Actualización optimista: eliminar de la tabla inmediatamente
    if (seleccionado && registrosActivos) {
      registrosActivos = registrosActivos.filter(r => String(r.id) !== String(seleccionado.id));
      renderTabla(registrosActivos);
      byId('vehiculos-activos') && (byId('vehiculos-activos').textContent = registrosActivos.length);
      byId('espacios-ocupados') && (byId('espacios-ocupados').textContent = registrosActivos.length);
    }

    const reg = json.data;
    const dataFactura = {
      placa: reg.placaFormateada || (reg.placa?.length === 6 ? `${reg.placa.slice(0,3)}-${reg.placa.slice(3)}` : (reg.placa || '---')),
      cliente: reg.clienteNombre ? `${reg.clienteNombre} ${reg.clienteApellido || ''}`.trim() : '---',
      entrada: formatearFechaHoraCorta(reg.horaEntrada),
      salida: formatearFechaHoraCorta(reg.horaSalida || new Date()),
      tiempo: reg.horaEntrada ? formatearTiempo(reg.horaEntrada) : '---',
      metodo: byId('metodo-pago')?.value || 'efectivo',
      total: (reg.montoTotal != null ? Number(reg.montoTotal) : 0).toFixed(2),
      espacio: reg.codigoEspacio || '---',
      operario: reg.empleadoSalidaNombre || reg.empleadoEntradaNombre || '---'
    };
    generarModalFactura(dataFactura);
    limpiarSeleccion();
    
    // Actualizar ingreso del día (esto no afecta la tabla de activos)
    actualizarIngresoHoy(); 
    
    // Retrasar la recarga completa para dar tiempo a que la BD procese y evitar que reaparezca el registro
    // El usuario ya vio desaparecer la fila gracias a la actualización optimista
    setTimeout(() => {
      cargarRegistrosActivos();
    }, 2000);

  } catch (e) {
    console.error(e);
    mostrarAlerta(e.message, 'error');
  }
}

function setHoy() {
  const fi = byId('filtro-inicio');
  const ff = byId('filtro-fin');
  const hoy = toLocalDateStr(new Date());
  if (fi) fi.value = hoy;
  if (ff) ff.value = hoy;
}

async function aplicarFiltroFechas() {
  const fi = byId('filtro-inicio')?.value;
  const ff = byId('filtro-fin')?.value;
  if (!fi || !ff) {
    mostrarAlerta('Seleccione fecha inicio y fin', 'warning');
    return;
  }
  // Si hay registros activos, priorizamos mostrarlos; si no, histórico en rango
  await cargarRegistrosActivos();
  if (registrosActivos.length === 0) {
    await cargarHistoricoRango(fi, ff);
  }
  await actualizarIngresoHoy(fi, ff);
}

async function cargarHistoricoRango(fechaInicio, fechaFin) {
  const tbody = byId('tbody-vehiculos');
  try {
    const url = `${API_BASE}/api/registros/reporte/general?fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`;
    const res = await fetch(url);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Error cargando histórico');
    const lista = (json.data || []).map(r => ({
      id: r.id,
      placa: r.placa,
      placaFormateada: r.placa?.length === 6 ? `${r.placa.slice(0,3)}-${r.placa.slice(3)}` : r.placa,
      nombre_completo: r.nombre_completo || '',
      tipoVehiculo: r.tipo_vehiculo,
      codigoEspacio: r.espacio,
      horaEntrada: r.horaEntrada,
      estado: r.estado,
      tarifaPorHora: r.tarifa
    }));
    renderTabla(lista, true);
    if (json.resumen && byId('ingreso-hoy')) {
      byId('ingreso-hoy').textContent = `S/ ${(Number(json.resumen.total_recaudado || 0)).toFixed(2)}`;
    }
  } catch (e) {
    console.error(e);
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">No hay datos en el rango seleccionado</td></tr>`;
  }
}

async function verificarServidor() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    servidorOk = res.ok;
    return servidorOk;
  } catch {
    servidorOk = false;
    return false;
  }
}

async function actualizarIngresoHoy(fechaInicio, fechaFin) {
  const hoy = toLocalDateStr(new Date());
  const fi = fechaInicio || hoy;
  const ff = fechaFin || hoy;
  try {
    const url = `${API_BASE}/api/registros/reporte/general?fechaInicio=${fi}&fechaFin=${ff}`;
    const res = await fetch(url);
    const json = await res.json();
    if (json.success && json.resumen && byId('ingreso-hoy')) {
      const totalRecaudado = Number(json.resumen.total_recaudado || 0);
      byId('ingreso-hoy').textContent = `S/ ${totalRecaudado.toFixed(2)}`;
      console.log(`✅ Ingreso actualizado: S/ ${totalRecaudado.toFixed(2)}`);
    }
  } catch (e) {
    console.error('Error actualizando ingreso:', e);
  }
}

// Exponer helpers para pruebas manuales
window._salida = { cargarRegistrosActivos };

function renderTabla(arr, esHistorico = false) {
  const tbody = byId('tbody-vehiculos');
  if (!tbody) return;
  if (!arr || arr.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-4">No hay vehículos para mostrar</td></tr>`;
    return;
  }
  const rows = arr.map(r => {
    const placaFmt = r.placaFormateada || (r.placa?.length === 6 ? `${r.placa.slice(0,3)}-${r.placa.slice(3)}` : (r.placa || '---'));
    const cliente = r.clienteNombre ? `${r.clienteNombre} ${r.clienteApellido || ''}`.trim() : (r.nombre_completo || '---');
    const tipo = r.tipoVehiculo || r.tipo_vehiculo || '---';
    const espacio = r.codigoEspacio || r.espacio || '---';
    const entrada = formatearFechaHoraCorta(r.horaEntrada);
    const tiempo = r.horaEntrada ? formatearTiempo(r.horaEntrada) : '---';
    const tarifa = Number(r.tarifaPorHora ?? r.tarifa ?? 0);
    
    let monto = 0;
    if (esHistorico && r.total != null) {
      monto = Number(r.total);
    } else if (r.horaEntrada) {
      // Cálculo proporcional exacto + IGV (igual que backend)
      const inicio = new Date(r.horaEntrada);
      const diffMs = Date.now() - inicio.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);
      const subtotal = Math.round(diffHours * tarifa * 100) / 100;
      const igv = Math.round(subtotal * 0.18 * 100) / 100;
      monto = Math.round((subtotal + igv) * 100) / 100;
    }

    const activoPorEstado = (r.estado === 'Estacionado' || r.estado === 'Ocupado');
    const sinHoraSalida = !r.horaSalida;
    const puedeCobrar = sinHoraSalida && (activoPorEstado || !esHistorico);
    return `<tr>
      <td>${placaFmt}</td>
      <td>${cliente}</td>
      <td>${tipo}</td>
      <td>${espacio}</td>
      <td>${entrada}</td>
      <td>${tiempo}</td>
      <td>S/ ${monto.toFixed(2)}</td>
      <td>${puedeCobrar ? `<button class="btn btn-sm btn-success" data-action="cobrar" data-id="${r.id}"><i class="fas fa-cash-register me-1"></i>Cobrar</button>` : '<span class="text-muted">—</span>'}</td>
    </tr>`;
  }).join('');
  tbody.innerHTML = rows;
  tbody.querySelectorAll('button[data-action="cobrar"]').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = e.currentTarget.getAttribute('data-id');
      seleccionarRegistro(id);
    });
  });
}

function generarModalFactura(data) {
  const overlay = byId('modal-comprobante');
  const pre = byId('factura-texto');
  if (!overlay || !pre) return;
  const ahora = new Date();
  const fechaEmision = formatearFechaHoraCorta(ahora);
  const line = (c='-', n=48)=> c.repeat(n);
  // Calcular desglose si backend no lo envió ya (guardamos solo total en BD)
  const totalNum = Number(data.total || 0);
  const subtotalNum = totalNum / 1.18; // inverso asumiendo IGV 18%
  const igvNum = totalNum - subtotalNum;
  const bloque = [
    '*********** LOS PORTALES ESTACIONAMIENTO ***********',
    line(),
    `Fecha Emisión : ${fechaEmision}`,
    `Operario      : ${data.operario}`,
    line(),
    `PLACA    : ${data.placa}`,
    `CLIENTE  : ${data.cliente}`,
    `ESPACIO  : ${data.espacio}`,
    `ENTRADA  : ${data.entrada}`,
    `SALIDA   : ${data.salida}`,
    `TIEMPO   : ${data.tiempo}`,
    line(),
    `MÉTODO PAGO : ${data.metodo.toUpperCase()}`,
    line(),
    `SUBTOTAL     : S/ ${subtotalNum.toFixed(2)}`,
    `IGV (18%)    : S/ ${igvNum.toFixed(2)}`,
    `TOTAL A PAGAR: S/ ${data.total}`,
    line('*'),
    '   ¡GRACIAS POR SU PREFERENCIA!   ',
    line('*')
  ].join('\n');
  pre.textContent = bloque;
  overlay.style.display = 'flex';
  // Eventos
  byId('btn-imprimir-factura')?.addEventListener('click', () => {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<pre style="font-family:Courier New;white-space:pre-wrap;">${bloque.replace(/</g,'&lt;')}</pre>`);
    w.print();
    w.close();
  }, { once:true });
  const cerrar = () => overlay.style.display = 'none';
  byId('btn-cerrar-factura')?.addEventListener('click', cerrar, { once:true });
  byId('cerrar-modal')?.addEventListener('click', cerrar, { once:true });
  overlay.addEventListener('click', (e) => { if (e.target === overlay) cerrar(); }, { once:true });

  // Descargar TXT
  byId('btn-descargar-txt')?.addEventListener('click', () => {
    const blob = new Blob([bloque], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `factura_${data.placa}_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, { once:true });

  // Descargar PDF usando jsPDF
  byId('btn-descargar-pdf')?.addEventListener('click', async () => {
    try {
      const { jsPDF } = window.jspdf || {};
      if (!jsPDF) {
        alert('Biblioteca jsPDF no cargada');
        return;
      }
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      const fontSize = 11;
      doc.setFont('courier', 'normal');
      doc.setFontSize(fontSize);
      const marginLeft = 40;
      const startTop = 50;
      let cursorY = startTop;
      bloque.split('\n').forEach(linea => {
        doc.text(linea, marginLeft, cursorY);
        cursorY += fontSize + 4;
      });
      // Nombre de archivo con fecha formateada
      const fechaFactura = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
      doc.save(`Factura_${data.placa}_(${fechaFactura}).pdf`);
    } catch (err) {
      console.error('Error generando PDF:', err);
      alert('No se pudo generar el PDF');
    }
  }, { once:true });
}
