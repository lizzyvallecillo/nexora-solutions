// =====================================================================
//  Página de contacto: validación y envío del formulario a Supabase
// =====================================================================
import { montarLayoutPublico } from './layout.js';
import { supabase, supabaseConfigurado } from './supabase.js';
import { obtenerServiciosPublicos } from './servicios-data.js';
import { toast, setCargando, marcarError, limpiarErrores, limpiarAlEscribir, esCorreo, esTelefono, escapeHtml } from './ui.js';

montarLayoutPublico('contacto');

const form = document.getElementById('form-contacto');
const selServicio = document.getElementById('servicio');
const mensaje = form.mensaje;
const contador = document.getElementById('contador');
const boton = document.getElementById('btn-enviar');

limpiarAlEscribir(form);
mensaje.addEventListener('input', () => { contador.textContent = `${mensaje.value.length} / 2000`; });

// Llenar el selector con los servicios y preseleccionar si viene ?servicio=
(async () => {
  const { servicios } = await obtenerServiciosPublicos();
  selServicio.insertAdjacentHTML('beforeend',
    servicios.map((s) => `<option value="${escapeHtml(s.titulo)}">${escapeHtml(s.titulo)}</option>`).join(''));
  const pedido = new URLSearchParams(location.search).get('servicio');
  if (pedido) {
    selServicio.value = pedido;
    if (!form.asunto.value) form.asunto.value = `Solicitud de información: ${pedido}`;
  }
})();

function validar() {
  limpiarErrores(form);
  const errores = [];
  const v = (n) => form[n].value.trim();

  if (v('nombre').length < 3) errores.push([form.nombre, 'Escribe tu nombre completo (mínimo 3 letras).']);
  if (!esCorreo(v('correo'))) errores.push([form.correo, 'Escribe un correo válido, por ejemplo: nombre@correo.com']);
  if (v('telefono') && !esTelefono(v('telefono'))) errores.push([form.telefono, 'El teléfono solo puede tener números, espacios, guiones o +.']);
  if (v('asunto').length < 3) errores.push([form.asunto, 'Escribe un asunto (mínimo 3 caracteres).']);
  if (v('mensaje').length < 10) errores.push([form.mensaje, 'Cuéntanos un poco más (mínimo 10 caracteres).']);
  if (!form.acepto.checked) errores.push([form.acepto, 'Debes aceptar el uso de tus datos para poder responderte.']);

  errores.forEach(([input, msg]) => marcarError(input, msg));
  if (errores.length) errores[0][0].focus();
  return errores.length === 0;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validar()) {
    toast('error', 'Revisa el formulario', 'Hay campos que necesitan corrección.');
    return;
  }

  const datos = {
    nombre: form.nombre.value.trim(),
    correo: form.correo.value.trim().toLowerCase(),
    telefono: form.telefono.value.trim() || null,
    servicio_interes: selServicio.value || null,
    asunto: form.asunto.value.trim(),
    mensaje: form.mensaje.value.trim(),
  };

  setCargando(boton, true, 'Enviando…');
  try {
    if (supabaseConfigurado) {
      const { error } = await supabase.from('mensajes_contacto').insert(datos);
      if (error) throw error;
    } else {
      await new Promise((r) => setTimeout(r, 700)); // modo demostración
    }
    toast('exito', '¡Mensaje enviado!', `Gracias, ${datos.nombre.split(' ')[0]}. Te responderemos pronto a ${datos.correo}.`);
    form.reset();
    contador.textContent = '0 / 2000';
  } catch (err) {
    console.error(err);
    toast('error', 'No se pudo enviar', 'Ocurrió un problema de conexión. Inténtalo de nuevo en unos minutos.');
  } finally {
    setCargando(boton, false);
  }
});
