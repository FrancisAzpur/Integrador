// frontend/js/utils.js

// ============================================================
// 🔐 FUNCIONES DE MANEJO DE TOKENS (sessionStorage)
// La sesión se cierra automáticamente al cerrar el navegador
// ============================================================
export function guardarToken(token) {
  sessionStorage.setItem('token', token);
}

export function guardarRefreshToken(refreshToken) {
  sessionStorage.setItem('refreshToken', refreshToken);
}

export function obtenerToken() {
  return sessionStorage.getItem('token');
}

export function obtenerRefreshToken() {
  return sessionStorage.getItem('refreshToken');
}

export function eliminarTokens() {
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('refreshToken');
}

export function tieneTokenValido() {
  return !!sessionStorage.getItem('token');
}

// Exponer funciones de tokens globalmente
if (typeof window !== 'undefined') {
  window.guardarToken = guardarToken;
  window.guardarRefreshToken = guardarRefreshToken;
  window.obtenerToken = obtenerToken;
  window.obtenerRefreshToken = obtenerRefreshToken;
  window.eliminarTokens = eliminarTokens;
  window.tieneTokenValido = tieneTokenValido;
}

// ============================================================
// 🎨 FUNCIONES DE UI
// ============================================================
export function mostrarAlerta(message, type, containerSelector = '.card-body', timeout = 4000) {
  // Remover alertas existentes
  const existingAlert = document.querySelector('.custom-alert');
  if (existingAlert) existingAlert.remove();

  const container = document.querySelector(containerSelector) || document.body;

  const alertDiv = document.createElement('div');
  alertDiv.className = `custom-alert alert-${type}`;
  alertDiv.style.cssText = `
    border-radius: 10px;
    padding: 1rem 1.25rem;
    margin-bottom: 1rem;
    border-left: 4px solid ${type === 'success' ? '#198754' : type === 'warning' ? '#ffc107' : '#dc3545'};
    background: ${type === 'success' ? 'rgba(25, 135, 84, 0.06)' : type === 'warning' ? 'rgba(255, 193, 7, 0.06)' : 'rgba(220,53,69,0.06)'};
    color: var(--color-dark);
    display: flex;
    align-items: center;
    gap: .5rem;
    box-shadow: 0 6px 18px rgba(0,0,0,0.05);
    animation: fadeInUp 0.28s ease;
  `;

  const icon = type === 'success' ? 'fa-check-circle' : type === 'warning' ? 'fa-exclamation-triangle' : 'fa-exclamation-circle';
  alertDiv.innerHTML = `<i class="fas ${icon}"></i><div>${message}</div>`;

  // Insertar arriba del formulario si existe
  const form = container.querySelector('form');
  if (form && form.parentNode) form.parentNode.insertBefore(alertDiv, form);
  else container.insertBefore(alertDiv, container.firstChild);

  if (timeout && type !== 'success') {
    setTimeout(() => {
      alertDiv.style.opacity = '0';
      alertDiv.style.transition = 'opacity 0.25s ease';
      setTimeout(() => alertDiv.remove(), 250);
    }, timeout);
  }
}



export function configurarTogglePassword(toggleId, inputId) {
    const toggle = document.getElementById(toggleId);
    const input = document.getElementById(inputId);
    if (!toggle || !input) return;
    toggle.addEventListener('click', () => {
        const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
        input.setAttribute('type', type);
        toggle.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
    });
}

// ===== Fechas y horas: helpers comunes =====
// Aplica valor por defecto y límites para inputs de tipo date y datetime-local.
// Reglas por data-attributes:
// - data-autonow="true": establece el valor con la fecha/hora local actual
// - data-limit="no-past": fija el atributo min al inicio de hoy (date) o a ahora (datetime-local) y corrige si el usuario selecciona pasado
export function applyDateDefaults(root = document) {
  const now = new Date();
  const todayStr = toLocalDateStr(now); // YYYY-MM-DD
  const nowStr = toLocalDateTimeStr(now); // YYYY-MM-DDTHH:MM

  const inputs = root.querySelectorAll('input[type="date"], input[type="datetime-local"]');
  inputs.forEach(input => {
    const isDateTime = input.type === 'datetime-local';
    const autonow = input.dataset.autonow === 'true';
    const noPast = input.dataset.limit === 'no-past';

    if (autonow) {
      input.value = isDateTime ? nowStr : todayStr;
    }

    if (noPast) {
      if (isDateTime) {
        input.min = nowStr;
      } else {
        input.min = todayStr;
      }
      // Corrige si el valor actual es pasado
      if (input.value) {
        if (isDateTime && input.value < nowStr) input.value = nowStr;
        if (!isDateTime && input.value < todayStr) input.value = todayStr;
      }
      input.addEventListener('change', () => {
        const n = new Date();
        const today = toLocalDateStr(n);
        const nowL = toLocalDateTimeStr(n);
        if (input.type === 'datetime-local') {
          if (input.value < nowL) input.value = nowL;
        } else {
          if (input.value < today) input.value = today;
        }
      });
    }
  });
}

export function toLocalDateStr(d) {
  // YYYY-MM-DD en zona local
  const dd = new Date(d.getTime());
  dd.setMinutes(dd.getMinutes() - dd.getTimezoneOffset());
  return dd.toISOString().slice(0, 10);
}

export function toLocalDateTimeStr(d) {
  // YYYY-MM-DDTHH:MM en zona local
  const dd = new Date(d.getTime());
  dd.setMinutes(dd.getMinutes() - dd.getTimezoneOffset());
  return dd.toISOString().slice(0, 16);
}

// Exponer funciones globalmente para scripts no modularizados
if (typeof window !== 'undefined') {
  window.mostrarAlerta = window.mostrarAlerta || mostrarAlerta;
  window.configurarTogglePassword = window.configurarTogglePassword || configurarTogglePassword;
  window.applyDateDefaults = window.applyDateDefaults || applyDateDefaults;
  window.toLocalDateStr = window.toLocalDateStr || toLocalDateStr;
  window.toLocalDateTimeStr = window.toLocalDateTimeStr || toLocalDateTimeStr;
}

// ============================================================
// Helper de fetch con auto-refresh de token si 401
// Uso: authFetch(url, { method, headers, body })
// Lee token y refreshToken desde sessionStorage
// ============================================================
export async function authFetch(url, options = {}) {
  const token = obtenerToken();
  const headers = Object.assign({}, options.headers || {}, token ? { 'Authorization': `Bearer ${token}` } : {});
  const exec = async () => fetch(url, { ...options, headers });

  let resp = await exec();
  if (resp.status !== 401) {
    return resp;
  }
  // Intentar refresh
  const refreshToken = obtenerRefreshToken();
  if (!refreshToken) return resp; // sin refresh

  try {
    const r = await fetch('http://localhost:3000/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });
    const data = await r.json();
    if (data.success && data.token) {
      guardarToken(data.token);
      if (data.refreshToken) guardarRefreshToken(data.refreshToken);
      // Reintentar original
      const newHeaders = Object.assign({}, headers, { 'Authorization': `Bearer ${data.token}` });
      resp = await fetch(url, { ...options, headers: newHeaders });
    }
  } catch (e) {
    console.error('Error en authFetch refresh:', e.message);
  }
  return resp;
}