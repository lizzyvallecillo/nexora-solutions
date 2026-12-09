// =====================================================================
//  NEXORA SOLUTIONS · Utilidades de interfaz
//  Íconos SVG, notificaciones (toasts), confirmaciones estilizadas,
//  modales, validación de formularios y formatos.
//  ⚠ No se usa alert() ni confirm() en ninguna parte del sistema.
// =====================================================================

/* ---------- Íconos (trazos lineales, 24x24) ---------- */
const ICONOS = {
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'arrow-left': '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  'check-circle': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  'alert-circle': '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  info: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/>',
  code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  network: '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',
  headset: '<path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/><path d="M21 16v2a4 4 0 0 1-4 4h-5"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.55-2.5 5.55-5.55C21.97 6.01 17.46 2 12 2z"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
  menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
  cpu: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
  trending: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
};

export function icon(nombre, clase = '') {
  return `<svg class="icon ${clase}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[nombre] || ICONOS.layers}</svg>`;
}

/** Reemplaza <i data-icon="nombre"></i> en el HTML por el SVG correspondiente */
export function pintarIconos(raiz = document) {
  raiz.querySelectorAll('[data-icon]').forEach((el) => {
    el.outerHTML = icon(el.dataset.icon, el.className || '');
  });
}

/* ---------- Seguridad: escapar texto antes de insertarlo en HTML ---------- */
export function escapeHtml(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- Notificaciones estilizadas ---------- */
function contenedorToasts() {
  let c = document.getElementById('toasts');
  if (!c) {
    c = document.createElement('div');
    c.id = 'toasts';
    c.className = 'toasts';
    c.setAttribute('aria-live', 'polite');
    document.body.appendChild(c);
  }
  return c;
}

/**
 * Muestra una notificación.
 * @param {'exito'|'error'|'aviso'|'info'} tipo
 */
export function toast(tipo, titulo, mensaje = '', duracion = 4500) {
  const iconosTipo = { exito: 'check-circle', error: 'alert-circle', aviso: 'alert-circle', info: 'info' };
  const el = document.createElement('div');
  el.className = `toast toast--${tipo}`;
  el.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
  el.innerHTML = `
    <span class="toast__icon">${icon(iconosTipo[tipo] || 'info')}</span>
    <div class="toast__body"><strong>${escapeHtml(titulo)}</strong>${mensaje ? `<p>${escapeHtml(mensaje)}</p>` : ''}</div>
    <button class="toast__close" type="button" aria-label="Cerrar notificación">${icon('x')}</button>
    <span class="toast__bar" style="animation-duration:${duracion}ms"></span>`;

  const cerrar = () => {
    if (el.classList.contains('is-leaving')) return;
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 260);
  };
  el.querySelector('.toast__close').addEventListener('click', cerrar);
  contenedorToasts().appendChild(el);
  setTimeout(cerrar, duracion);
}

/* Mensajes que sobreviven a una redirección (ej.: "Sesión cerrada") */
export function guardarFlash(tipo, titulo, mensaje = '') {
  sessionStorage.setItem('nexora-flash', JSON.stringify({ tipo, titulo, mensaje }));
}
export function mostrarFlash() {
  const crudo = sessionStorage.getItem('nexora-flash');
  if (!crudo) return;
  sessionStorage.removeItem('nexora-flash');
  try {
    const { tipo, titulo, mensaje } = JSON.parse(crudo);
    setTimeout(() => toast(tipo, titulo, mensaje), 200);
  } catch { /* ignorar */ }
}

/* ---------- Modales ---------- */
let ultimoFoco = null;

export function abrirModal(modal) {
  ultimoFoco = document.activeElement;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  setTimeout(() => modal.querySelector('input:not([type=hidden]):not([disabled]), select, textarea, button')?.focus(), 80);
}

export function cerrarModal(modal) {
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  if (!document.querySelector('.modal.is-open')) document.body.style.overflow = '';
  ultimoFoco?.focus?.();
}

/** Conecta botones [data-close], clic en el fondo y tecla Escape */
export function prepararModal(modal) {
  modal.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => cerrarModal(modal)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) cerrarModal(modal);
  });
}

/**
 * Confirmación estilizada (sustituye a confirm()).
 * @returns {Promise<boolean>}
 */
export function confirmar({ titulo = '¿Estás seguro?', mensaje = '', textoConfirmar = 'Eliminar', tipo = 'peligro' } = {}) {
  return new Promise((resolver) => {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="modal__backdrop" data-accion="no"></div>
      <div class="modal__dialog modal__dialog--sm">
        <div class="confirm">
          <div class="confirm__icon ${tipo === 'aviso' ? 'confirm__icon--aviso' : ''}">${icon(tipo === 'aviso' ? 'alert-circle' : 'trash')}</div>
          <h2>${escapeHtml(titulo)}</h2>
          <p>${escapeHtml(mensaje)}</p>
          <div class="confirm__actions">
            <button type="button" class="btn btn--outline" data-accion="no">Cancelar</button>
            <button type="button" class="btn ${tipo === 'aviso' ? 'btn--navy' : 'btn--danger'}" data-accion="si">${escapeHtml(textoConfirmar)}</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(modal);
    requestAnimationFrame(() => abrirModal(modal));

    const terminar = (respuesta) => {
      cerrarModal(modal);
      document.removeEventListener('keydown', teclado);
      setTimeout(() => modal.remove(), 300);
      resolver(respuesta);
    };
    const teclado = (e) => { if (e.key === 'Escape') terminar(false); };
    document.addEventListener('keydown', teclado);
    modal.addEventListener('click', (e) => {
      const accion = e.target.closest('[data-accion]')?.dataset.accion;
      if (accion) terminar(accion === 'si');
    });
  });
}

/* ---------- Botón con estado de carga ---------- */
export function setCargando(boton, cargando, texto = 'Procesando…') {
  if (cargando) {
    boton.dataset.html = boton.innerHTML;
    boton.disabled = true;
    boton.innerHTML = `<span class="spinner"></span> ${escapeHtml(texto)}`;
  } else {
    boton.disabled = false;
    if (boton.dataset.html) boton.innerHTML = boton.dataset.html;
  }
}

/* ---------- Validación de formularios ---------- */
export const esCorreo = (v) => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(String(v).trim());
export const esTelefono = (v) => /^[+\d][\d\s-]{6,18}$/.test(String(v).trim());

export function marcarError(input, mensaje) {
  const campo = input.closest('.field');
  if (!campo) return;
  campo.classList.add('has-error');
  let err = campo.querySelector('.field__error');
  if (!err) {
    err = document.createElement('small');
    err.className = 'field__error';
    campo.appendChild(err);
  }
  err.textContent = mensaje;
  input.setAttribute('aria-invalid', 'true');
}

export function limpiarErrores(form) {
  form.querySelectorAll('.field.has-error').forEach((c) => c.classList.remove('has-error'));
  form.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
}

/** Quita el error de un campo en cuanto el usuario empieza a corregirlo */
export function limpiarAlEscribir(form) {
  form.addEventListener('input', (e) => {
    const campo = e.target.closest('.field');
    if (campo?.classList.contains('has-error')) {
      campo.classList.remove('has-error');
      e.target.removeAttribute('aria-invalid');
    }
  });
}

/* ---------- Formatos ---------- */
export function formatoLempiras(valor) {
  if (valor === null || valor === undefined || valor === '') return 'A convenir';
  return 'L ' + Number(valor).toLocaleString('es-HN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function formatoFecha(iso, conHora = false) {
  if (!iso) return '—';
  const opciones = { day: '2-digit', month: 'short', year: 'numeric' };
  if (conHora) Object.assign(opciones, { hour: '2-digit', minute: '2-digit' });
  return new Date(iso).toLocaleDateString('es-HN', opciones);
}

export function iniciales(nombre = '') {
  return nombre.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || 'NX';
}

/** Muestra un fondo de marca si una imagen no carga (sin íconos rotos) */
export function protegerImagenes(raiz = document) {
  raiz.querySelectorAll('img').forEach((img) => {
    const fallo = () => img.closest('.media, .thumb, .img-preview')?.classList.add('media--fallback');
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) fallo();
    else img.addEventListener('error', fallo, { once: true });
  });
}
