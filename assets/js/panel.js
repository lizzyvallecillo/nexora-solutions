// =====================================================================
//  NEXORA SOLUTIONS · Estructura común del panel (barra lateral)
// =====================================================================
import { logoHTML } from './layout.js';
import { cerrarSesion, NOMBRE_ROL } from './auth.js';
import { icon, pintarIconos, mostrarFlash, confirmar, escapeHtml, iniciales } from './ui.js';

/**
 * Dibuja la barra lateral según el rol.
 * @param {object} perfil  perfil del usuario con sesión
 * @param {'servicios'|'mensajes'|'usuarios'} activo  sección actual
 */
export function montarPanel(perfil, activo) {
  const esAdmin = perfil.rol === 'administrador';
  const sidebar = document.getElementById('sidebar');

  const enlace = (clave, href, ico, texto, extra = '') =>
    `<a class="side-link ${clave === activo ? 'is-active' : ''}" href="${href}" data-vista="${clave}" ${clave === activo ? 'aria-current="page"' : ''}>${icon(ico)} ${texto}${extra}</a>`;

  sidebar.innerHTML = `
    ${logoHTML('light')}
    <div>
      <p class="sidebar__label">Gestión</p>
      <nav class="sidebar__nav" aria-label="Menú del panel">
        ${enlace('servicios', 'dashboard.html#servicios', 'layers', 'Servicios')}
        ${enlace('mensajes', 'dashboard.html#mensajes', 'inbox', 'Mensajes', '<span class="count" id="badge-mensajes" hidden>0</span>')}
        ${esAdmin ? enlace('usuarios', 'usuarios.html', 'users', 'Usuarios') : ''}
      </nav>
    </div>
    <div>
      <p class="sidebar__label">Sitio</p>
      <nav class="sidebar__nav">
        <a class="side-link" href="index.html" target="_blank" rel="noopener">${icon('external')} Ver sitio público</a>
        <a class="side-link" href="servicios.html" target="_blank" rel="noopener">${icon('grid')} Catálogo publicado</a>
      </nav>
    </div>
    <div class="sidebar__user">
      <span class="avatar">${escapeHtml(iniciales(perfil.nombre_completo))}</span>
      <div class="sidebar__user-info">
        <strong title="${escapeHtml(perfil.correo)}">${escapeHtml(perfil.nombre_completo || perfil.correo)}</strong>
        <small>${NOMBRE_ROL[perfil.rol]}</small>
      </div>
      <button class="icon-btn" id="btn-salir" type="button" aria-label="Cerrar sesión" title="Cerrar sesión">${icon('logout')}</button>
    </div>`;

  // Rol visible en la barra superior
  const chip = document.getElementById('chip-rol');
  if (chip) {
    chip.className = `badge ${esAdmin ? 'badge--navy' : 'badge--soft-gold'}`;
    chip.innerHTML = `${icon(esAdmin ? 'shield' : 'user')} ${NOMBRE_ROL[perfil.rol]}`;
  }

  document.getElementById('btn-salir').addEventListener('click', async () => {
    const ok = await confirmar({
      titulo: '¿Cerrar sesión?', mensaje: 'Tendrás que ingresar tus credenciales de nuevo.',
      textoConfirmar: 'Cerrar sesión', tipo: 'aviso',
    });
    if (ok) cerrarSesion();
  });

  // Menú lateral en celular
  const fondo = document.createElement('div');
  fondo.className = 'sidebar-backdrop';
  document.body.appendChild(fondo);
  const alternar = (abrir) => { sidebar.classList.toggle('is-open', abrir); fondo.classList.toggle('is-open', abrir); };
  document.getElementById('menu-btn')?.addEventListener('click', () => alternar(true));
  fondo.addEventListener('click', () => alternar(false));
  sidebar.addEventListener('click', (e) => { if (e.target.closest('.side-link')) alternar(false); });

  pintarIconos();
  mostrarFlash();
}

/** Marca como activo un enlace de la barra lateral (navegación por #hash) */
export function marcarActivo(clave) {
  document.querySelectorAll('.side-link[data-vista]').forEach((a) => {
    const activo = a.dataset.vista === clave;
    a.classList.toggle('is-active', activo);
    activo ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
}
