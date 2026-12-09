// =====================================================================
//  NEXORA SOLUTIONS · Panel de gestión de servicios y mensajes
//  Disponible para Empleado y Administrador (rol verificado + RLS).
// =====================================================================
import { supabase } from './supabase.js';
import { BUCKET_IMAGENES } from './config.js';
import { requerirSesion } from './auth.js';
import { montarPanel, marcarActivo } from './panel.js';
import { CATEGORIAS, ICONOS_SERVICIO } from './servicios-data.js';
import {
  icon, toast, confirmar, abrirModal, cerrarModal, prepararModal, setCargando, escapeHtml,
  marcarError, limpiarErrores, limpiarAlEscribir, formatoLempiras, formatoFecha, protegerImagenes, esCorreo,
} from './ui.js';

let perfil = null;
let servicios = [];
let mensajes = [];

const $ = (id) => document.getElementById(id);
const tabla = $('tabla-servicios');
const modal = $('modal-servicio');
const form = $('form-servicio');

function iniciar() {
  montarPanel(perfil, 'servicios');
  prepararModal(modal);
  limpiarAlEscribir(form);

  // Opciones de categorías e íconos en el formulario y filtros
  $('lista-categorias').innerHTML = CATEGORIAS.map((c) => `<option value="${c}">`).join('');
  $('s-icono').innerHTML = Object.entries(ICONOS_SERVICIO).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');

  // Eventos
  $('btn-nuevo').addEventListener('click', () => abrirFormulario());
  $('f-buscar').addEventListener('input', pintarTabla);
  $('f-categoria').addEventListener('change', pintarTabla);
  $('f-estado').addEventListener('change', pintarTabla);
  $('f-mensajes').addEventListener('change', pintarMensajes);
  tabla.addEventListener('click', accionesTabla);
  $('lista-mensajes').addEventListener('click', accionesMensajes);
  form.addEventListener('submit', guardarServicio);
  form.imagen_url.addEventListener('input', () => vistaPrevia(form.imagen_url.value.trim()));
  $('s-archivo').addEventListener('change', elegirArchivo);

  // Navegación entre vistas (#servicios / #mensajes)
  window.addEventListener('hashchange', mostrarVista);
  mostrarVista();

  cargarServicios();
  cargarMensajes();
}

function mostrarVista() {
  const vista = location.hash === '#mensajes' ? 'mensajes' : 'servicios';
  $('vista-servicios').hidden = vista !== 'servicios';
  $('vista-mensajes').hidden = vista !== 'mensajes';
  $('titulo-vista').textContent = vista === 'servicios' ? 'Gestión de servicios' : 'Mensajes de contacto';
  $('subtitulo-vista').textContent = vista === 'servicios'
    ? 'Agrega, edita y publica los servicios del sitio web.'
    : 'Revisa y da seguimiento a las solicitudes de clientes.';
  marcarActivo(vista);
}

/* ======================== SERVICIOS ======================== */

async function cargarServicios() {
  const { data, error } = await supabase
    .from('servicios')
    .select('*')
    .order('creado_en', { ascending: false });

  if (error) {
    tabla.innerHTML = `<tr><td colspan="6" class="table-empty">${icon('alert-circle')}No se pudieron cargar los servicios.</td></tr>`;
    toast('error', 'Error al cargar', error.message);
    return;
  }
  servicios = data;
  // Categorías existentes para el filtro
  const cats = [...new Set([...CATEGORIAS, ...servicios.map((s) => s.categoria)])];
  $('f-categoria').innerHTML = '<option value="">Todas las categorías</option>' + cats.map((c) => `<option>${escapeHtml(c)}</option>`).join('');
  pintarTabla();
  pintarKpis();
}

function pintarKpis() {
  $('k-total').textContent = servicios.length;
  $('k-publicados').textContent = servicios.filter((s) => s.publicado).length;
  $('k-destacados').textContent = servicios.filter((s) => s.destacado).length;
  const pendientes = mensajes.filter((m) => !m.atendido).length;
  $('k-mensajes').textContent = pendientes;
  const badge = $('badge-mensajes');
  if (badge) { badge.textContent = pendientes; badge.hidden = pendientes === 0; }
}

function pintarTabla() {
  const texto = $('f-buscar').value.trim().toLowerCase();
  const cat = $('f-categoria').value;
  const estado = $('f-estado').value;

  const filtrados = servicios.filter((s) =>
    (!texto || `${s.titulo} ${s.descripcion}`.toLowerCase().includes(texto)) &&
    (!cat || s.categoria === cat) &&
    (!estado || (estado === 'publicado' && s.publicado) || (estado === 'borrador' && !s.publicado) || (estado === 'destacado' && s.destacado))
  );

  if (!filtrados.length) {
    tabla.innerHTML = `<tr><td colspan="6"><div class="table-empty">${icon('layers')}<strong>Sin resultados</strong><br>${servicios.length ? 'Ajusta los filtros de búsqueda.' : 'Crea tu primer servicio con el botón “Nuevo servicio”.'}</div></td></tr>`;
    return;
  }

  tabla.innerHTML = filtrados.map((s) => `
    <tr data-id="${s.id}">
      <td>
        <div class="cell-main">
          <span class="thumb">${s.imagen_url ? `<img src="${escapeHtml(s.imagen_url)}" alt="" loading="lazy">` : ''}</span>
          <div><strong>${escapeHtml(s.titulo)}</strong><small>${escapeHtml(s.categoria)} · ${escapeHtml(s.duracion || 'Sin tiempo definido')}</small></div>
        </div>
      </td>
      <td>${formatoLempiras(s.precio_desde)}</td>
      <td>
        <label class="switch" title="${s.publicado ? 'Ocultar del sitio' : 'Publicar en el sitio'}">
          <input type="checkbox" data-accion="publicar" ${s.publicado ? 'checked' : ''} aria-label="Visible en el sitio">
          <span class="switch__track"></span>
        </label>
      </td>
      <td><button class="star-btn ${s.destacado ? 'is-on' : ''}" data-accion="destacar" aria-label="${s.destacado ? 'Quitar de destacados' : 'Marcar como destacado'}" aria-pressed="${s.destacado}">${icon('star')}</button></td>
      <td class="muted">${formatoFecha(s.actualizado_en)}</td>
      <td>
        <div class="actions">
          <button class="icon-btn icon-btn--gold" data-accion="editar" aria-label="Editar ${escapeHtml(s.titulo)}" title="Editar">${icon('pencil')}</button>
          <button class="icon-btn icon-btn--danger" data-accion="eliminar" aria-label="Eliminar ${escapeHtml(s.titulo)}" title="Eliminar">${icon('trash')}</button>
        </div>
      </td>
    </tr>`).join('');
  protegerImagenes(tabla);
}

async function accionesTabla(e) {
  const control = e.target.closest('[data-accion]');
  if (!control) return;
  const id = Number(control.closest('tr').dataset.id);
  const servicio = servicios.find((s) => s.id === id);
  const accion = control.dataset.accion;

  if (accion === 'editar') abrirFormulario(servicio);
  if (accion === 'eliminar') eliminarServicio(servicio);
  if (accion === 'publicar') actualizarCampo(servicio, { publicado: control.checked },
    control.checked ? 'Servicio publicado' : 'Servicio oculto del sitio');
  if (accion === 'destacar') actualizarCampo(servicio, { destacado: !servicio.destacado },
    servicio.destacado ? 'Quitado de destacados' : 'Marcado como destacado');
}

/** Actualiza uno o dos campos rápidos (publicado / destacado) */
async function actualizarCampo(servicio, cambios, mensajeExito) {
  const { data, error } = await supabase.from('servicios').update(cambios).eq('id', servicio.id).select().single();
  if (error) {
    toast('error', 'No se guardó el cambio', error.message);
  } else {
    Object.assign(servicio, data);
    toast('exito', mensajeExito, servicio.titulo);
  }
  pintarTabla();
  pintarKpis();
}

async function eliminarServicio(servicio) {
  const ok = await confirmar({
    titulo: '¿Eliminar servicio?',
    mensaje: `“${servicio.titulo}” se eliminará de forma permanente y dejará de mostrarse en el sitio.`,
    textoConfirmar: 'Sí, eliminar',
  });
  if (!ok) return;

  const { data, error } = await supabase.from('servicios').delete().eq('id', servicio.id).select();
  if (error || !data?.length) {
    toast('error', 'No se pudo eliminar', error?.message || 'No tienes permiso para esta acción.');
    return;
  }
  servicios = servicios.filter((s) => s.id !== servicio.id);
  pintarTabla();
  pintarKpis();
  toast('exito', 'Servicio eliminado', servicio.titulo);
}

/* ---------- Formulario (crear / editar) ---------- */
let archivoElegido = null;

function abrirFormulario(servicio = null) {
  form.reset();
  limpiarErrores(form);
  archivoElegido = null;
  $('modal-servicio-titulo').textContent = servicio ? 'Editar servicio' : 'Nuevo servicio';

  form.id.value = servicio?.id ?? '';
  form.titulo.value = servicio?.titulo ?? '';
  form.categoria.value = servicio?.categoria ?? '';
  form.icono.value = servicio?.icono ?? 'code';
  form.descripcion.value = servicio?.descripcion ?? '';
  form.detalles.value = (servicio?.detalles ?? []).join('\n');
  form.precio_desde.value = servicio?.precio_desde ?? '';
  form.duracion.value = servicio?.duracion ?? '';
  form.imagen_url.value = servicio?.imagen_url ?? '';
  form.publicado.checked = servicio ? servicio.publicado : true;
  form.destacado.checked = servicio?.destacado ?? false;
  vistaPrevia(form.imagen_url.value);
  abrirModal(modal);
}

function vistaPrevia(url) {
  const caja = $('s-preview');
  caja.classList.remove('media--fallback');
  caja.innerHTML = url
    ? `<img src="${escapeHtml(url)}" alt="Vista previa de la imagen">`
    : `<div class="img-preview__empty"><div>${icon('image')}Sin imagen</div></div>`;
  protegerImagenes(caja);
}

function elegirArchivo(e) {
  const archivo = e.target.files[0];
  if (!archivo) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type)) {
    marcarError(form.imagen_url, 'Formato no permitido. Usa JPG, PNG o WEBP.');
    e.target.value = '';
    return;
  }
  if (archivo.size > 2 * 1024 * 1024) {
    marcarError(form.imagen_url, 'La imagen supera los 2 MB. Comprímela antes de subirla.');
    e.target.value = '';
    return;
  }
  archivoElegido = archivo;
  form.imagen_url.value = '';
  vistaPrevia(URL.createObjectURL(archivo));
  toast('info', 'Imagen lista', 'Se subirá al guardar el servicio.');
}

function validarServicio() {
  limpiarErrores(form);
  const errores = [];
  const titulo = form.titulo.value.trim();
  const descripcion = form.descripcion.value.trim();
  const detalles = form.detalles.value.split('\n').map((d) => d.trim()).filter(Boolean);
  const precio = form.precio_desde.value;
  const url = form.imagen_url.value.trim();

  if (titulo.length < 3) errores.push([form.titulo, 'El nombre debe tener al menos 3 caracteres.']);
  if (!form.categoria.value.trim()) errores.push([form.categoria, 'Elige o escribe una categoría.']);
  if (descripcion.length < 10) errores.push([form.descripcion, 'La descripción debe tener al menos 10 caracteres.']);
  if (detalles.length > 6) errores.push([form.detalles, 'Máximo 6 detalles.']);
  if (precio !== '' && (isNaN(precio) || Number(precio) < 0)) errores.push([form.precio_desde, 'Escribe un precio válido (0 o mayor).']);
  if (url && !/^https?:\/\/.+/i.test(url)) errores.push([form.imagen_url, 'La URL debe comenzar con http:// o https://']);

  errores.forEach(([input, msg]) => marcarError(input, msg));
  if (errores.length) errores[0][0].focus();
  return errores.length ? null : { titulo, descripcion, detalles, precio, url };
}

async function subirImagen(archivo) {
  const ext = archivo.name.split('.').pop().toLowerCase();
  const ruta = `servicios/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET_IMAGENES).upload(ruta, archivo, { cacheControl: '31536000', upsert: false });
  if (error) throw new Error('No se pudo subir la imagen: ' + error.message);
  return supabase.storage.from(BUCKET_IMAGENES).getPublicUrl(ruta).data.publicUrl;
}

async function guardarServicio(e) {
  e.preventDefault();
  const v = validarServicio();
  if (!v) {
    toast('error', 'Revisa el formulario', 'Hay campos que necesitan corrección.');
    return;
  }

  const boton = $('btn-guardar');
  setCargando(boton, true, 'Guardando…');
  try {
    const imagen_url = archivoElegido ? await subirImagen(archivoElegido) : (v.url || null);
    const datos = {
      titulo: v.titulo,
      categoria: form.categoria.value.trim(),
      icono: form.icono.value,
      descripcion: v.descripcion,
      detalles: v.detalles,
      precio_desde: v.precio === '' ? null : Number(v.precio),
      duracion: form.duracion.value.trim() || null,
      imagen_url,
      publicado: form.publicado.checked,
      destacado: form.destacado.checked,
    };

    const id = form.id.value;
    const consulta = id
      ? supabase.from('servicios').update(datos).eq('id', id).select().single()
      : supabase.from('servicios').insert(datos).select().single();
    const { data, error } = await consulta;
    if (error) throw error;

    if (id) servicios = servicios.map((s) => (s.id === data.id ? data : s));
    else servicios.unshift(data);

    pintarTabla();
    pintarKpis();
    cerrarModal(modal);
    toast('exito', id ? 'Servicio actualizado' : 'Servicio creado', `“${data.titulo}” se guardó correctamente.`);
  } catch (err) {
    console.error(err);
    const sinPermiso = err.code === '42501' || /row-level security/i.test(err.message);
    toast('error', 'No se pudo guardar', sinPermiso ? 'Tu cuenta no tiene permiso para esta acción.' : err.message);
  } finally {
    setCargando(boton, false);
  }
}

/* ======================== MENSAJES ======================== */

async function cargarMensajes() {
  const { data, error } = await supabase
    .from('mensajes_contacto')
    .select('*')
    .order('creado_en', { ascending: false });
  if (error) {
    $('lista-mensajes').innerHTML = `<p class="table-empty">No se pudieron cargar los mensajes.</p>`;
    return;
  }
  mensajes = data;
  pintarMensajes();
  pintarKpis();
}

function pintarMensajes() {
  const filtro = $('f-mensajes').value;
  const lista = mensajes.filter((m) =>
    filtro === 'todos' || (filtro === 'pendientes' && !m.atendido) || (filtro === 'atendidos' && m.atendido));

  $('lista-mensajes').innerHTML = lista.length ? lista.map((m) => `
    <article class="message ${m.atendido ? 'is-done' : ''}" data-id="${m.id}">
      <span class="avatar avatar--navy">${escapeHtml(m.nombre.slice(0, 1).toUpperCase())}</span>
      <div>
        <h3>${escapeHtml(m.asunto)}</h3>
        <div class="message__meta">
          <span>${escapeHtml(m.nombre)}</span>
          ${esCorreo(m.correo) ? `<a href="mailto:${escapeHtml(m.correo)}" style="color:var(--gold-600)">${escapeHtml(m.correo)}</a>` : ''}
          ${m.telefono ? `<span>${escapeHtml(m.telefono)}</span>` : ''}
          ${m.servicio_interes ? `<span class="badge badge--soft-gold">${escapeHtml(m.servicio_interes)}</span>` : ''}
          <span>${formatoFecha(m.creado_en, true)}</span>
        </div>
        <p>${escapeHtml(m.mensaje)}</p>
      </div>
      <div class="actions" style="align-items:flex-start">
        <button class="btn btn--sm ${m.atendido ? 'btn--outline' : 'btn--navy'}" data-accion="atender">
          ${icon(m.atendido ? 'refresh' : 'check')} ${m.atendido ? 'Reabrir' : 'Atendido'}
        </button>
        <button class="icon-btn icon-btn--danger" data-accion="borrar" aria-label="Eliminar mensaje">${icon('trash')}</button>
      </div>
    </article>`).join('')
    : `<div class="table-empty">${icon('inbox')}<strong>No hay mensajes</strong><br>${filtro === 'pendientes' ? '¡Todo al día!' : 'Aún no se han recibido mensajes.'}</div>`;
}

async function accionesMensajes(e) {
  const boton = e.target.closest('[data-accion]');
  if (!boton) return;
  const id = Number(boton.closest('.message').dataset.id);
  const m = mensajes.find((x) => x.id === id);

  if (boton.dataset.accion === 'atender') {
    const { error } = await supabase.from('mensajes_contacto').update({ atendido: !m.atendido }).eq('id', id);
    if (error) return toast('error', 'No se actualizó', error.message);
    m.atendido = !m.atendido;
    toast('exito', m.atendido ? 'Mensaje atendido' : 'Mensaje reabierto', m.asunto);
  }

  if (boton.dataset.accion === 'borrar') {
    const ok = await confirmar({ titulo: '¿Eliminar mensaje?', mensaje: `Mensaje de ${m.nombre}. Esta acción no se puede deshacer.` });
    if (!ok) return;
    const { error } = await supabase.from('mensajes_contacto').delete().eq('id', id);
    if (error) return toast('error', 'No se eliminó', error.message);
    mensajes = mensajes.filter((x) => x.id !== id);
    toast('exito', 'Mensaje eliminado');
  }
  pintarMensajes();
  pintarKpis();
}

/* ======================== ARRANQUE ======================== */
// Primero se verifica la sesión; solo si es válida se monta el panel.
perfil = await requerirSesion();
if (perfil) iniciar();
