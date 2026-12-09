// =====================================================================
//  NEXORA SOLUTIONS · Gestión de usuarios (SOLO ADMINISTRADOR)
//
//  Seguridad en tres capas:
//   1. Esta página redirige a quien no sea Administrador.
//   2. Las políticas RLS solo permiten al Administrador leer todos los
//      perfiles y modificarlos.
//   3. Crear y eliminar cuentas se hace en el servidor (Edge Function y
//      función SQL admin_eliminar_usuario) que vuelven a verificar el rol.
// =====================================================================
import { supabase, crearClienteTemporal } from './supabase.js';
import { FUNCION_USUARIOS } from './config.js';
import { requerirSesion, NOMBRE_ROL } from './auth.js';
import { montarPanel } from './panel.js';
import {
  icon, toast, confirmar, abrirModal, cerrarModal, prepararModal, setCargando, escapeHtml,
  marcarError, limpiarErrores, limpiarAlEscribir, formatoFecha, iniciales, esCorreo, esTelefono,
} from './ui.js';

let perfil = null;
let usuarios = [];

const $ = (id) => document.getElementById(id);
const tabla = $('tabla-usuarios');
const modal = $('modal-usuario');
const form = $('form-usuario');

function iniciar() {
  montarPanel(perfil, 'usuarios');
  prepararModal(modal);
  limpiarAlEscribir(form);

  $('btn-nuevo').addEventListener('click', () => abrirFormulario());
  $('f-buscar').addEventListener('input', pintarTabla);
  $('f-rol').addEventListener('change', pintarTabla);
  $('f-estado').addEventListener('change', pintarTabla);
  tabla.addEventListener('click', accionesTabla);
  form.addEventListener('submit', guardarUsuario);

  $('toggle-pass').addEventListener('click', () => {
    const p = form.password;
    const visible = p.type === 'text';
    p.type = visible ? 'password' : 'text';
    $('toggle-pass').innerHTML = icon(visible ? 'eye' : 'eye-off');
  });

  cargarUsuarios();
}

/* ---------- Consultar ---------- */
async function cargarUsuarios() {
  const { data, error } = await supabase
    .from('perfiles')
    .select('*')
    .order('creado_en', { ascending: true });

  if (error) {
    tabla.innerHTML = `<tr><td colspan="6" class="table-empty">No se pudieron cargar los usuarios.</td></tr>`;
    toast('error', 'Error al cargar', error.message);
    return;
  }
  usuarios = data;
  pintarTabla();
  pintarKpis();
}

function pintarKpis() {
  $('k-total').textContent = usuarios.length;
  $('k-admins').textContent = usuarios.filter((u) => u.rol === 'administrador').length;
  $('k-empleados').textContent = usuarios.filter((u) => u.rol === 'empleado').length;
  $('k-inactivos').textContent = usuarios.filter((u) => !u.activo).length;
}

function pintarTabla() {
  const texto = $('f-buscar').value.trim().toLowerCase();
  const rol = $('f-rol').value;
  const estado = $('f-estado').value;

  const lista = usuarios.filter((u) =>
    (!texto || `${u.nombre_completo} ${u.correo}`.toLowerCase().includes(texto)) &&
    (!rol || u.rol === rol) &&
    (!estado || (estado === 'activo') === u.activo)
  );

  if (!lista.length) {
    tabla.innerHTML = `<tr><td colspan="6"><div class="table-empty">${icon('users')}<strong>Sin resultados</strong><br>Ajusta los filtros de búsqueda.</div></td></tr>`;
    return;
  }

  tabla.innerHTML = lista.map((u) => {
    const esYo = u.id === perfil.id;
    return `
    <tr data-id="${u.id}">
      <td>
        <div class="cell-main">
          <span class="avatar ${u.rol === 'administrador' ? '' : 'avatar--navy'}">${escapeHtml(iniciales(u.nombre_completo))}</span>
          <div><strong>${escapeHtml(u.nombre_completo || '—')} ${esYo ? '<span class="badge badge--muted">Tú</span>' : ''}</strong><small>${escapeHtml(u.correo)}</small></div>
        </div>
      </td>
      <td><span class="badge ${u.rol === 'administrador' ? 'badge--navy' : 'badge--soft-gold'}">${icon(u.rol === 'administrador' ? 'shield' : 'user')} ${NOMBRE_ROL[u.rol]}</span></td>
      <td class="muted">${escapeHtml(u.telefono || '—')}</td>
      <td>${u.activo ? '<span class="badge badge--success">Activo</span>' : '<span class="badge badge--danger">Inactivo</span>'}</td>
      <td class="muted">${formatoFecha(u.creado_en)}</td>
      <td>
        <div class="actions">
          <button class="icon-btn icon-btn--gold" data-accion="editar" title="Editar" aria-label="Editar ${escapeHtml(u.nombre_completo)}">${icon('pencil')}</button>
          <button class="icon-btn icon-btn--danger" data-accion="eliminar" title="${esYo ? 'No puedes eliminar tu propia cuenta' : 'Eliminar'}" aria-label="Eliminar ${escapeHtml(u.nombre_completo)}" ${esYo ? 'disabled style="opacity:.35;cursor:not-allowed"' : ''}>${icon('trash')}</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function accionesTabla(e) {
  const boton = e.target.closest('[data-accion]');
  if (!boton || boton.disabled) return;
  const usuario = usuarios.find((u) => u.id === boton.closest('tr').dataset.id);
  if (boton.dataset.accion === 'editar') abrirFormulario(usuario);
  if (boton.dataset.accion === 'eliminar') eliminarUsuario(usuario);
}

/* ---------- Formulario ---------- */
function abrirFormulario(usuario = null) {
  form.reset();
  limpiarErrores(form);
  const editando = Boolean(usuario);
  const esYo = usuario?.id === perfil.id;

  $('modal-usuario-titulo').textContent = editando ? 'Editar usuario' : 'Nuevo usuario';
  $('campo-password').hidden = editando;      // la contraseña solo se define al crear
  form.correo.disabled = editando;            // el correo pertenece a Supabase Auth
  form.rol.disabled = esYo;
  form.activo.disabled = esYo;
  $('aviso-propio').hidden = !esYo;

  form.id.value = usuario?.id ?? '';
  form.nombre_completo.value = usuario?.nombre_completo ?? '';
  form.correo.value = usuario?.correo ?? '';
  form.telefono.value = usuario?.telefono ?? '';
  form.rol.value = usuario?.rol ?? 'empleado';
  form.activo.checked = usuario ? usuario.activo : true;
  abrirModal(modal);
}

function validarUsuario(creando) {
  limpiarErrores(form);
  const errores = [];
  const nombre = form.nombre_completo.value.trim();
  const correo = form.correo.value.trim().toLowerCase();
  const pass = form.password.value;
  const tel = form.telefono.value.trim();

  if (nombre.length < 3) errores.push([form.nombre_completo, 'Escribe el nombre completo (mínimo 3 letras).']);
  if (creando && !esCorreo(correo)) errores.push([form.correo, 'Escribe un correo válido.']);
  if (creando && usuarios.some((u) => u.correo.toLowerCase() === correo)) errores.push([form.correo, 'Ya existe un usuario con este correo.']);
  if (creando && (pass.length < 8 || !/[A-Za-z]/.test(pass) || !/\d/.test(pass)))
    errores.push([form.password, 'Mínimo 8 caracteres con letras y números.']);
  if (tel && !esTelefono(tel)) errores.push([form.telefono, 'Teléfono no válido.']);

  errores.forEach(([input, msg]) => marcarError(input, msg));
  if (errores.length) errores[0][0].focus();
  return errores.length ? null : { nombre_completo: nombre, correo, password: pass, telefono: tel || null, rol: form.rol.value, activo: form.activo.checked };
}

async function guardarUsuario(e) {
  e.preventDefault();
  const id = form.id.value;
  const datos = validarUsuario(!id);
  if (!datos) {
    toast('error', 'Revisa el formulario', 'Hay campos que necesitan corrección.');
    return;
  }

  const boton = $('btn-guardar');
  setCargando(boton, true, id ? 'Guardando…' : 'Creando cuenta…');
  try {
    if (id) {
      await editarUsuario(id, datos);
      toast('exito', 'Usuario actualizado', datos.nombre_completo);
    } else {
      const resultado = await crearUsuario(datos);
      toast('exito', 'Usuario creado', `${datos.nombre_completo} ya puede iniciar sesión como ${NOMBRE_ROL[datos.rol]}.`);
      if (resultado.requiereConfirmacion) {
        toast('aviso', 'Confirmación de correo pendiente',
          'Supabase envió un correo de confirmación. Para evitarlo, despliega la Edge Function “admin-usuarios”.', 8000);
      }
    }
    cerrarModal(modal);
    await cargarUsuarios();
  } catch (err) {
    console.error(err);
    toast('error', 'No se pudo guardar', err.message || 'Error inesperado.');
  } finally {
    setCargando(boton, false);
  }
}

/** CREAR: vía Edge Function (servidor). Si no está desplegada, usa un registro de respaldo. */
async function crearUsuario(datos) {
  const { data, error } = await supabase.functions.invoke(FUNCION_USUARIOS, {
    body: { accion: 'crear', ...datos },
  });

  if (!error) return { via: 'edge' };

  // La función respondió con un error propio (ej.: correo repetido) → mostrarlo
  if (error.name === 'FunctionsHttpError') {
    const status = error.context?.status;
    const cuerpo = await error.context?.json?.().catch(() => ({}));
    if (status !== 404) throw new Error(cuerpo?.error || 'La función del servidor rechazó la solicitud.');
  }

  // Respaldo: la función no existe aún → registro con un cliente temporal
  console.warn('[NEXORA] Edge Function no disponible, usando registro de respaldo.', error);
  const temporal = crearClienteTemporal();
  const { data: registro, error: errRegistro } = await temporal.auth.signUp({
    email: datos.correo,
    password: datos.password,
    options: { data: { nombre_completo: datos.nombre_completo } },
  });
  if (errRegistro) throw new Error(traducir(errRegistro.message));
  if (!registro.user || registro.user.identities?.length === 0) throw new Error('Ya existe una cuenta con ese correo.');

  // El trigger creó el perfil como empleado inactivo; el Administrador lo activa (permitido por RLS)
  await editarUsuario(registro.user.id, datos);
  return { via: 'registro', requiereConfirmacion: !registro.session };
}

/** EDITAR: actualización directa protegida por RLS (solo Administrador) */
async function editarUsuario(id, datos) {
  const cambios = { nombre_completo: datos.nombre_completo, telefono: datos.telefono };
  if (id !== perfil.id) { cambios.rol = datos.rol; cambios.activo = datos.activo; }

  const { data, error } = await supabase.from('perfiles').update(cambios).eq('id', id).select();
  if (error) throw new Error(traducir(error.message));
  if (!data?.length) throw new Error('No tienes permiso para modificar este usuario.');
}

/** ELIMINAR: función SQL en el servidor que verifica el rol de Administrador */
async function eliminarUsuario(usuario) {
  const ok = await confirmar({
    titulo: '¿Eliminar usuario?',
    mensaje: `Se eliminará la cuenta de ${usuario.nombre_completo} (${usuario.correo}). Ya no podrá iniciar sesión.`,
    textoConfirmar: 'Sí, eliminar',
  });
  if (!ok) return;

  const { error } = await supabase.rpc('admin_eliminar_usuario', { p_usuario: usuario.id });
  if (error) {
    toast('error', 'No se pudo eliminar', traducir(error.message));
    return;
  }
  usuarios = usuarios.filter((u) => u.id !== usuario.id);
  pintarTabla();
  pintarKpis();
  toast('exito', 'Usuario eliminado', usuario.nombre_completo);
}

function traducir(msg = '') {
  if (/already registered|already exists/i.test(msg)) return 'Ya existe una cuenta con ese correo.';
  if (/signups not allowed|signup is disabled/i.test(msg)) return 'Los registros están desactivados. Despliega la Edge Function “admin-usuarios” para crear usuarios.';
  if (/password/i.test(msg) && /least|short|weak/i.test(msg)) return 'La contraseña es demasiado débil.';
  if (/rate limit/i.test(msg)) return 'Demasiados intentos seguidos. Espera un minuto.';
  return msg;
}

/* ======================== ARRANQUE ======================== */
perfil = await requerirSesion({ soloAdmin: true });
if (perfil) iniciar();
