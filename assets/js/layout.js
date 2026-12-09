// =====================================================================
//  NEXORA SOLUTIONS · Encabezado, pie de página y animaciones comunes
//  Se inyectan desde aquí para no repetir el mismo HTML en cada página.
// =====================================================================
import { icon, pintarIconos, protegerImagenes, mostrarFlash } from './ui.js';

/** Símbolo del logotipo: una "N" formada por nodos conectados */
export const LOGO_MARCA = `
<svg class="brand__mark" viewBox="0 0 48 48" aria-hidden="true">
  <rect x="1" y="1" width="46" height="46" rx="13" fill="#14243A" stroke="#C6A15B" stroke-opacity=".45" stroke-width="1.5"/>
  <path d="M15 33V15l18 18V15" fill="none" stroke="#C6A15B" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="15" cy="15" r="3.4" fill="#F7F7F4"/>
  <circle cx="33" cy="33" r="3.4" fill="#F7F7F4"/>
  <circle cx="15" cy="33" r="2.4" fill="#AAB7C4"/>
  <circle cx="33" cy="15" r="2.4" fill="#AAB7C4"/>
</svg>`;

export function logoHTML(variante = 'light') {
  return `<a href="index.html" class="brand brand--${variante}" aria-label="NEXORA SOLUTIONS, ir al inicio">
    ${LOGO_MARCA}<span class="brand__text"><strong>NEXORA</strong><small>SOLUTIONS</small></span></a>`;
}

const ENLACES = [
  { href: 'index.html', texto: 'Inicio', clave: 'inicio' },
  { href: 'servicios.html', texto: 'Servicios', clave: 'servicios' },
  { href: 'contacto.html', texto: 'Contacto', clave: 'contacto' },
];

function encabezado(activo) {
  const links = ENLACES.map((l) =>
    `<a class="nav__link ${l.clave === activo ? 'is-active' : ''}" href="${l.href}" ${l.clave === activo ? 'aria-current="page"' : ''}>${l.texto}</a>`
  ).join('');

  return `
  <div class="container site-header__inner">
    ${logoHTML('light')}
    <nav class="nav" id="nav" aria-label="Navegación principal">
      ${links}
      <a class="btn btn--gold btn--sm btn-login-mobile" href="login.html">${icon('lock')} Acceso personal</a>
    </nav>
    <div class="header-actions">
      <a class="btn btn--ghost-light btn--sm btn-login-desktop" href="login.html">${icon('lock')} Acceso personal</a>
      <button class="menu-toggle" id="menu-toggle" aria-label="Abrir menú" aria-expanded="false" aria-controls="nav">${icon('menu')}</button>
    </div>
  </div>`;
}

function pie() {
  const anio = new Date().getFullYear();
  return `
  <div class="container">
    <div class="footer-grid">
      <div>
        ${logoHTML('light')}
        <p class="footer-about">Soluciones digitales y soporte técnico para personas y negocios. Confianza, innovación y orden en cada proyecto.</p>
      </div>
      <div>
        <h4>Navegación</h4>
        <ul>
          <li><a href="index.html">Inicio</a></li>
          <li><a href="servicios.html">Servicios</a></li>
          <li><a href="contacto.html">Contacto</a></li>
          <li><a href="login.html">Acceso del personal</a></li>
        </ul>
      </div>
      <div>
        <h4>Servicios</h4>
        <ul>
          <li><a href="servicios.html?categoria=Desarrollo">Desarrollo web</a></li>
          <li><a href="servicios.html?categoria=Hardware">Reparación de equipos</a></li>
          <li><a href="servicios.html?categoria=Redes">Redes</a></li>
          <li><a href="servicios.html?categoria=Diseño">Diseño gráfico</a></li>
        </ul>
      </div>
      <div>
        <h4>Contacto <span class="badge badge--soft-gold" style="margin-left:6px">Ficticio</span></h4>
        <ul class="footer-contact">
          <li>${icon('map-pin')} Col. Palmira, Tegucigalpa, Honduras</li>
          <li>${icon('phone')} +504 2200-0000</li>
          <li>${icon('mail')} contacto@nexora.test</li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© ${anio} NEXORA SOLUTIONS. Todos los derechos reservados.</span>
      <span>Proyecto académico · Parcial III · Datos de contacto de ejemplo</span>
    </div>
  </div>`;
}

/** Monta el layout público y activa los comportamientos comunes */
export function montarLayoutPublico(activo) {
  const header = document.getElementById('site-header');
  const footer = document.getElementById('site-footer');
  if (header) header.innerHTML = encabezado(activo);
  if (footer) footer.innerHTML = pie();

  pintarIconos();
  protegerImagenes();
  mostrarFlash();

  // Encabezado más sólido al hacer scroll
  const alScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 20);
  alScroll();
  window.addEventListener('scroll', alScroll, { passive: true });

  // Menú móvil
  const boton = document.getElementById('menu-toggle');
  const nav = document.getElementById('nav');
  boton?.addEventListener('click', () => {
    const abierto = nav.classList.toggle('is-open');
    boton.setAttribute('aria-expanded', String(abierto));
    boton.innerHTML = icon(abierto ? 'x' : 'menu');
  });

  activarAnimaciones();
}

/** Aparición suave de elementos con [data-reveal] al entrar en pantalla */
export function activarAnimaciones(raiz = document) {
  const elementos = raiz.querySelectorAll('[data-reveal]:not(.is-visible)');
  if (!('IntersectionObserver' in window)) {
    elementos.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        observador.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  elementos.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 80}ms`;
    observador.observe(el);
  });
}
