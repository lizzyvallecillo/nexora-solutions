// =====================================================================
//  Página de servicios: catálogo con filtro por categoría y búsqueda
// =====================================================================
import { montarLayoutPublico, activarAnimaciones } from './layout.js';
import { obtenerServiciosPublicos, tarjetaServicio } from './servicios-data.js';
import { escapeHtml, protegerImagenes } from './ui.js';

montarLayoutPublico('servicios');

const lista = document.getElementById('lista-servicios');
const chips = document.getElementById('chips');
const buscar = document.getElementById('buscar');
const conteo = document.getElementById('conteo');
const vacio = document.getElementById('vacio');

let servicios = [];
let categoriaActiva = new URLSearchParams(location.search).get('categoria') || 'Todas';

// Quita tildes y mayúsculas para que "diseno" encuentre "Diseño"
const normalizar = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function pintarChips() {
  const categorias = ['Todas', ...new Set(servicios.map((s) => s.categoria))];
  if (!categorias.includes(categoriaActiva)) categoriaActiva = 'Todas';
  chips.innerHTML = categorias.map((c) =>
    `<button type="button" class="chip ${c === categoriaActiva ? 'is-active' : ''}" data-cat="${escapeHtml(c)}" aria-pressed="${c === categoriaActiva}">${escapeHtml(c)}</button>`
  ).join('');
}

function pintarLista() {
  const texto = normalizar(buscar.value.trim());
  const filtrados = servicios.filter((s) => {
    const okCategoria = categoriaActiva === 'Todas' || s.categoria === categoriaActiva;
    const okTexto = !texto || normalizar(`${s.titulo} ${s.descripcion} ${s.categoria} ${(s.detalles || []).join(' ')}`).includes(texto);
    return okCategoria && okTexto;
  });

  lista.innerHTML = filtrados.map((s) => tarjetaServicio(s)).join('');
  vacio.hidden = filtrados.length > 0;
  conteo.textContent = `${filtrados.length} ${filtrados.length === 1 ? 'servicio disponible' : 'servicios disponibles'}`;
  protegerImagenes(lista);
  activarAnimaciones(lista);
}

chips.addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  categoriaActiva = chip.dataset.cat;
  // La categoría queda en la URL para poder compartir el enlace filtrado
  const url = new URL(location.href);
  categoriaActiva === 'Todas' ? url.searchParams.delete('categoria') : url.searchParams.set('categoria', categoriaActiva);
  history.replaceState(null, '', url);
  pintarChips();
  pintarLista();
});

buscar.addEventListener('input', pintarLista);

(async () => {
  ({ servicios } = await obtenerServiciosPublicos());
  pintarChips();
  pintarLista();
})();
