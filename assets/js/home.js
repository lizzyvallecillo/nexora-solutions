// =====================================================================
//  Página de inicio: muestra los servicios destacados
// =====================================================================
import { montarLayoutPublico, activarAnimaciones } from './layout.js';
import { obtenerServiciosPublicos, tarjetaServicio } from './servicios-data.js';
import { protegerImagenes } from './ui.js';

montarLayoutPublico('inicio');

async function cargarDestacados() {
  const contenedor = document.getElementById('destacados');
  const { servicios } = await obtenerServiciosPublicos();

  // Primero los marcados como destacados; si hay menos de 3, se completa con otros
  const destacados = [...servicios.filter((s) => s.destacado), ...servicios.filter((s) => !s.destacado)].slice(0, 3);

  contenedor.innerHTML = destacados.length
    ? destacados.map((s) => tarjetaServicio(s, { compacta: true })).join('')
    : '<p class="muted">Pronto publicaremos nuestros servicios.</p>';

  protegerImagenes(contenedor);
  activarAnimaciones(contenedor);
}

cargarDestacados();
