// =====================================================================
//  NEXORA SOLUTIONS · Sesión, perfil y protección de páginas
// =====================================================================
import { supabase, supabaseConfigurado } from './supabase.js';
import { guardarFlash } from './ui.js';

/** Página a la que se envía a cada rol después de iniciar sesión */
export const RUTA_POR_ROL = {
  administrador: 'usuarios.html',  // panel de administración (usuarios + servicios)
  empleado: 'dashboard.html',      // panel de gestión de servicios
};

export const NOMBRE_ROL = { administrador: 'Administrador', empleado: 'Empleado' };

/** Devuelve el perfil del usuario con sesión activa, o null */
export async function obtenerPerfilActual() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;
  const { data, error } = await supabase
    .from('perfiles')
    .select('id, nombre_completo, correo, telefono, rol, activo')
    .eq('id', session.user.id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/**
 * Protege una página interna. Si no hay sesión válida redirige al login.
 * Si la página es solo para Administrador y el usuario es Empleado,
 * lo envía a su panel. (La protección REAL está en las políticas RLS.)
 */
export async function requerirSesion({ soloAdmin = false } = {}) {
  if (!supabaseConfigurado) {
    mostrarConfiguracionPendiente();
    return null;
  }

  let perfil = null;
  try {
    perfil = await obtenerPerfilActual();
  } catch (e) {
    console.error(e);
  }

  if (!perfil || !perfil.activo) {
    await supabase.auth.signOut();
    guardarFlash('aviso', 'Inicia sesión', perfil && !perfil.activo
      ? 'Tu cuenta está inactiva. Contacta al Administrador.'
      : 'Debes iniciar sesión para entrar al panel.');
    location.replace('login.html');
    return null;
  }

  if (soloAdmin && perfil.rol !== 'administrador') {
    guardarFlash('error', 'Acceso denegado', 'La gestión de usuarios es exclusiva del Administrador.');
    location.replace(RUTA_POR_ROL[perfil.rol] || 'dashboard.html');
    return null;
  }

  // Si la sesión se cierra en otra pestaña, salir también aquí
  supabase.auth.onAuthStateChange((evento) => {
    if (evento === 'SIGNED_OUT') location.replace('login.html');
  });

  document.body.classList.remove('is-checking');
  return perfil;
}

export async function cerrarSesion() {
  guardarFlash('exito', 'Sesión cerrada', 'Has salido del panel de forma segura.');
  await supabase.auth.signOut();
  location.replace('login.html');
}

function mostrarConfiguracionPendiente() {
  document.body.classList.remove('is-checking');
  document.body.innerHTML = `
    <div class="card setup">
      <h1 style="font-size:1.6rem">Falta conectar Supabase</h1>
      <p class="muted">Abre <code>assets/js/config.js</code> y coloca la <strong>Project URL</strong> y la
      <strong>anon key</strong> de tu proyecto. Luego ejecuta <code>supabase/esquema.sql</code> en el SQL Editor.</p>
      <a class="btn btn--navy" href="index.html">Volver al sitio</a>
    </div>`;
}
