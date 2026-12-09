// =====================================================================
//  Inicio de sesión con validación y redirección según el rol
// =====================================================================
import { supabase, supabaseConfigurado } from './supabase.js';
import { logoHTML } from './layout.js';
import { RUTA_POR_ROL, NOMBRE_ROL, obtenerPerfilActual } from './auth.js';
import { icon, pintarIconos, toast, mostrarFlash, setCargando, marcarError, limpiarErrores, limpiarAlEscribir, esCorreo } from './ui.js';

document.getElementById('logo-lateral').innerHTML = logoHTML('light');
document.getElementById('logo-movil').innerHTML = logoHTML('dark');
pintarIconos();
mostrarFlash();

const form = document.getElementById('form-login');
const correo = document.getElementById('correo');
const password = document.getElementById('password');
const boton = document.getElementById('btn-entrar');
const togglePass = document.getElementById('toggle-pass');

limpiarAlEscribir(form);

// Mostrar / ocultar contraseña
togglePass.addEventListener('click', () => {
  const visible = password.type === 'text';
  password.type = visible ? 'password' : 'text';
  togglePass.innerHTML = icon(visible ? 'eye' : 'eye-off');
  togglePass.setAttribute('aria-label', visible ? 'Mostrar contraseña' : 'Ocultar contraseña');
});

if (!supabaseConfigurado) {
  document.getElementById('aviso-config').hidden = false;
} else {
  // Si ya hay una sesión válida, ir directo al panel correspondiente
  obtenerPerfilActual().then((perfil) => {
    if (perfil?.activo) location.replace(RUTA_POR_ROL[perfil.rol]);
  }).catch(() => {});
}

// Traduce los mensajes de error más comunes de Supabase
function traducirError(err) {
  const m = (err?.message || '').toLowerCase();
  if (m.includes('invalid login')) return 'Correo o contraseña incorrectos.';
  if (m.includes('email not confirmed')) return 'Tu correo aún no ha sido confirmado.';
  if (m.includes('rate') || m.includes('too many')) return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
  if (m.includes('fetch') || m.includes('network')) return 'Sin conexión con el servidor. Revisa tu internet.';
  return err?.message || 'Ocurrió un error inesperado.';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  limpiarErrores(form);

  // 1) Validación en el navegador
  let valido = true;
  if (!esCorreo(correo.value)) { marcarError(correo, 'Escribe un correo válido.'); valido = false; }
  if (password.value.length < 6) { marcarError(password, 'La contraseña debe tener al menos 6 caracteres.'); valido = false; }
  if (!valido) {
    toast('error', 'Datos incompletos', 'Revisa los campos marcados en rojo.');
    return;
  }
  if (!supabaseConfigurado) {
    toast('aviso', 'Supabase no configurado', 'Agrega tu URL y anon key en assets/js/config.js.');
    return;
  }

  setCargando(boton, true, 'Verificando…');
  try {
    // 2) Autenticación con Supabase Auth
    const { error } = await supabase.auth.signInWithPassword({
      email: correo.value.trim().toLowerCase(),
      password: password.value,
    });
    if (error) throw error;

    // 3) Leer el perfil para conocer el rol
    const perfil = await obtenerPerfilActual();
    if (!perfil) {
      await supabase.auth.signOut();
      throw new Error('Tu cuenta no tiene un perfil asignado. Contacta al Administrador.');
    }
    if (!perfil.activo) {
      await supabase.auth.signOut();
      throw new Error('Tu cuenta está inactiva. Contacta al Administrador.');
    }

    // 4) Éxito → redirección según el rol
    toast('exito', `¡Bienvenido, ${perfil.nombre_completo.split(' ')[0] || 'usuario'}!`, `Ingresando como ${NOMBRE_ROL[perfil.rol]}…`);
    setTimeout(() => location.replace(RUTA_POR_ROL[perfil.rol]), 1000);
  } catch (err) {
    console.error(err);
    toast('error', 'No se pudo iniciar sesión', traducirError(err));
    password.value = '';
    password.focus();
    setCargando(boton, false);
  }
});
