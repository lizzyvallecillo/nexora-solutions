// =====================================================================
//  NEXORA SOLUTIONS · Lectura de servicios + tarjeta reutilizable
//  Si Supabase aún no está configurado (o falla la conexión), el sitio
//  público muestra estos servicios de ejemplo para no quedar vacío.
// =====================================================================
import { supabase, supabaseConfigurado } from './supabase.js';
import { icon, escapeHtml, formatoLempiras } from './ui.js';

export const CATEGORIAS = ['Desarrollo', 'Hardware', 'Redes', 'Soporte', 'Software', 'Diseño'];

export const ICONOS_SERVICIO = {
  code: 'Código', wrench: 'Herramienta', network: 'Red', headset: 'Soporte', download: 'Software',
  palette: 'Diseño', monitor: 'Monitor', cpu: 'Procesador', shield: 'Seguridad', globe: 'Web', layers: 'Capas',
};

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;

export const SERVICIOS_DEMO = [
  { id: 1, titulo: 'Diseño y desarrollo web', categoria: 'Desarrollo', icono: 'code', destacado: true,
    descripcion: 'Sitios y aplicaciones web modernas, rápidas y adaptables, pensadas para convertir visitantes en clientes.',
    detalles: ['Diseño adaptable a celular y computadora', 'Optimización SEO básica', 'Panel administrable', 'Asesoría de dominio y hosting'],
    precio_desde: 8500, duracion: '2 a 6 semanas', imagen_url: img('photo-1498050108023-c5249f4df085') },
  { id: 2, titulo: 'Mantenimiento y reparación de computadoras', categoria: 'Hardware', icono: 'wrench', destacado: true,
    descripcion: 'Diagnóstico, limpieza y reparación de equipos de escritorio y portátiles para extender su vida útil.',
    detalles: ['Diagnóstico completo del equipo', 'Limpieza interna y pasta térmica', 'Reemplazo de piezas', 'Garantía de 30 días'],
    precio_desde: 650, duracion: '24 a 72 horas', imagen_url: img('photo-1518770660439-4636190af475') },
  { id: 3, titulo: 'Instalación y configuración de redes', categoria: 'Redes', icono: 'network', destacado: true,
    descripcion: 'Redes cableadas e inalámbricas estables y seguras para hogares, oficinas y pequeñas empresas.',
    detalles: ['Cableado estructurado', 'Configuración de routers y Wi-Fi', 'Segmentación y seguridad', 'Documentación de la red'],
    precio_desde: 2500, duracion: '1 a 3 días', imagen_url: img('photo-1558494949-ef010cbdcc31') },
  { id: 4, titulo: 'Soporte técnico', categoria: 'Soporte', icono: 'headset', destacado: false,
    descripcion: 'Atención remota y presencial para resolver incidencias y mantener tu operación sin interrupciones.',
    detalles: ['Atención remota y presencial', 'Resolución de incidencias', 'Planes mensuales para empresas', 'Seguimiento por ticket'],
    precio_desde: 400, duracion: 'Remoto o presencial', imagen_url: img('photo-1551434678-e076c223a692') },
  { id: 5, titulo: 'Instalación y actualización de software', categoria: 'Software', icono: 'download', destacado: false,
    descripcion: 'Instalación, actualización y configuración de sistemas operativos, programas y controladores.',
    detalles: ['Sistemas operativos y drivers', 'Ofimática y antivirus', 'Migración de datos', 'Solo software con licencia'],
    precio_desde: 350, duracion: 'Mismo día', imagen_url: img('photo-1517694712202-14dd9538aa97') },
  { id: 6, titulo: 'Diseño gráfico e identidad visual', categoria: 'Diseño', icono: 'palette', destacado: false,
    descripcion: 'Creamos la imagen de tu marca: logotipo, paleta, tipografía y piezas listas para redes y papelería.',
    detalles: ['Logotipo y manual de marca', 'Papelería corporativa', 'Piezas para redes sociales', 'Archivos editables'],
    precio_desde: 3200, duracion: '1 a 3 semanas', imagen_url: img('photo-1561070791-2526d30994b5') },
];

/**
 * Obtiene los servicios publicados.
 * @returns {Promise<{servicios: Array, demo: boolean}>}
 */
export async function obtenerServiciosPublicos() {
  if (!supabaseConfigurado) return { servicios: SERVICIOS_DEMO, demo: true };
  const { data, error } = await supabase
    .from('servicios')
    .select('id, titulo, categoria, descripcion, detalles, precio_desde, duracion, icono, imagen_url, destacado')
    .eq('publicado', true)
    .order('destacado', { ascending: false })
    .order('creado_en', { ascending: true });

  if (error) {
    console.warn('[NEXORA] No se pudieron cargar los servicios, se usan datos de ejemplo:', error.message);
    return { servicios: SERVICIOS_DEMO, demo: true };
  }
  return { servicios: data, demo: false };
}

/** HTML de una tarjeta de servicio (catálogo e inicio) */
export function tarjetaServicio(s, { compacta = false } = {}) {
  const detalles = (s.detalles || []).slice(0, compacta ? 0 : 4);
  return `
  <article class="service-card" data-reveal>
    <div class="service-card__media media">
      ${s.imagen_url ? `<img src="${escapeHtml(s.imagen_url)}" alt="${escapeHtml(s.titulo)}" loading="lazy" width="900" height="560">` : ''}
      ${s.destacado ? `<span class="badge badge--gold">${icon('star')} Destacado</span>` : ''}
    </div>
    <div class="service-card__body">
      <span class="service-card__icon">${icon(s.icono || 'layers')}</span>
      <span class="service-card__cat">${escapeHtml(s.categoria)}</span>
      <h3>${escapeHtml(s.titulo)}</h3>
      <p>${escapeHtml(s.descripcion)}</p>
      ${detalles.length ? `<ul class="checklist">${detalles.map((d) => `<li>${icon('check')}<span>${escapeHtml(d)}</span></li>`).join('')}</ul>` : ''}
      <div class="service-card__meta">
        <div><small>Desde</small><strong>${formatoLempiras(s.precio_desde)}</strong></div>
        <div><small>Tiempo</small><strong>${escapeHtml(s.duracion || 'Según proyecto')}</strong></div>
      </div>
      <a class="btn btn--outline btn--sm" href="contacto.html?servicio=${encodeURIComponent(s.titulo)}">
        Solicitar servicio ${icon('arrow-right')}
      </a>
    </div>
  </article>`;
}
