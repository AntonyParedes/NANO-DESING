import '@fontsource-variable/manrope';
import './styles.css';
import { WHATSAPP_NUMBER, WHATSAPP_GREETING, VIDEOS, SOCIAL, SERVICES, CLIENTS } from './config.js';
import { mountIsotipoMotion } from './isotipo-motion.js';
import { mountFondoMotion } from './fondo-motion.js';
import { assemble, revealAll } from './puntillismo.js';

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const scrollBehavior = () => (reduceMotion.matches ? 'auto' : 'smooth');

/* ---------- WhatsApp ---------- */

export function waLink(text) {
  const base = WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(text)}`;
}

document.querySelectorAll('[data-wa="greeting"]').forEach((a) => {
  a.href = waLink(WHATSAPP_GREETING);
});

/* ---------- Apariencia: Sistema, Día, Noche ---------- */

const THEME_KEY = 'nano-theme';
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
const themeColor = document.querySelector('meta[name="theme-color"]');

function readPref() {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
}

function applyTheme(pref) {
  const dark = pref === 'dark' || (pref === 'system' && darkQuery.matches);
  root.setAttribute('data-theme', dark ? 'dark' : 'light');
  root.setAttribute('data-theme-pref', pref);
  if (themeColor) themeColor.setAttribute('content', dark ? '#000000' : '#ffffff');
  document.querySelectorAll('[data-appearance] input[type="radio"]').forEach((input) => {
    input.checked = input.value === pref;
  });
}

function setPref(pref) {
  try {
    if (pref === 'system') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, pref);
  } catch {
    /* almacenamiento no disponible: el tema se aplica solo en esta visita */
  }
  applyTheme(pref);
}

applyTheme(readPref());
darkQuery.addEventListener('change', () => {
  if (readPref() === 'system') applyTheme('system');
});
document.querySelectorAll('[data-appearance]').forEach((group) => {
  group.addEventListener('change', (e) => {
    if (e.target.matches('input[type="radio"]')) setPref(e.target.value);
  });
});

/* ---------- Menú móvil ---------- */

const menuToggle = document.getElementById('menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  mobileMenu.hidden = !open;
  document.body.classList.toggle('menu-open', open);
  updateDock();
}

menuToggle.addEventListener('click', () => setMenu(mobileMenu.hidden));
mobileMenu.querySelectorAll('nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => {
  if (e.matches) setMenu(false);
});

/* ---------- Apariencia en escritorio (popover) ---------- */

const appearanceToggle = document.getElementById('appearance-toggle');
const appearancePopover = document.getElementById('appearance-popover');

function setPopover(open) {
  appearanceToggle.setAttribute('aria-expanded', String(open));
  appearancePopover.hidden = !open;
}

appearanceToggle.addEventListener('click', () => setPopover(appearancePopover.hidden));
document.addEventListener('click', (e) => {
  if (!appearancePopover.hidden && !e.target.closest('.appearance-desktop')) setPopover(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!appearancePopover.hidden) {
    setPopover(false);
    appearanceToggle.focus();
  }
  if (!mobileMenu.hidden) {
    setMenu(false);
    menuToggle.focus();
  }
});

/* ---------- Videos ---------- */

const ICON_PLAY =
  '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';

const players = [];

function renderMedia(el) {
  const key = el.dataset.video;
  const video = VIDEOS[key];
  if (!video) return;
  const mark = '<span class="media__mark" aria-hidden="true"></span>';
  const aspect = video.aspect === '9:16' ? 'portrait' : 'landscape';
  el.classList.add(`media--${aspect}`);
  const tag = el.dataset.tag ? `<span class="media__tag">${el.dataset.tag}</span>` : '';
  const duration = video.duration ? `<span class="media__duration">${video.duration}</span>` : '';

  if (!video.src) {
    el.classList.add('media--pending');
    el.innerHTML = `
      <div class="media__frame">
        ${mark}
        ${tag}
        <div class="media__bar">
          <span class="badge-pending">Video pendiente</span>
          <span class="media__caption">${video.title} · ${video.aspect}</span>
        </div>
      </div>`;
    return;
  }

  el.innerHTML = `
    <div class="media__frame">
      ${video.poster ? `<img class="media__poster" src="${video.poster}" alt="" loading="lazy" />` : mark}
      ${tag}
      <div class="media__bar">
        <button class="media__play" type="button" aria-label="Reproducir ${video.title}">
          ${ICON_PLAY}<span>Reproducir</span>
        </button>
        ${duration}
      </div>
    </div>`;

  el.querySelector('.media__play').addEventListener('click', () => {
    const frame = el.querySelector('.media__frame');
    const v = document.createElement('video');
    v.src = video.src;
    if (video.poster) v.poster = video.poster;
    v.controls = true;
    v.playsInline = true;
    v.preload = 'metadata';
    v.setAttribute('aria-label', video.title);
    frame.replaceChildren(v);
    el.classList.add('media--playing');
    players.push(v);
    v.addEventListener('play', () => players.forEach((p) => p !== v && p.pause()));
    v.play().catch(() => {
      /* si el navegador bloquea la reproducción, quedan los controles nativos */
    });
    v.focus({ preventScroll: true });
  });
}

document.querySelectorAll('[data-video]').forEach(renderMedia);
mountIsotipoMotion(document.getElementById('hero-mark'));
mountFondoMotion(document.getElementById('fondo'), document.getElementById('hero-mark'));

/* ---------- Servicios y cotización ---------- */

const servicesList = document.getElementById('services-list');
const serviceSelect = document.getElementById('servicio');

servicesList.innerHTML = SERVICES.map(
  (s) => `
  <li class="card service" data-service="${s.id}">
    <h3>${s.name}</h3>
    <p>${s.text}</p>
    <button class="link-btn" type="button" data-select-service="${s.id}" aria-pressed="false">
      <span class="link-btn__default">Cotizar este servicio</span>
      <span class="link-btn__selected">Seleccionado</span>
      <svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
  </li>`,
).join('');

SERVICES.forEach((s) => serviceSelect.add(new Option(s.name, s.id)));

function markService(id) {
  servicesList.querySelectorAll('.service').forEach((li) => {
    const on = li.dataset.service === id;
    li.classList.toggle('is-selected', on);
    li.querySelector('button').setAttribute('aria-pressed', String(on));
  });
}

servicesList.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-select-service]');
  if (!btn) return;
  const id = btn.dataset.selectService;
  serviceSelect.value = id;
  markService(id);
  clearError('servicio');
  document.getElementById('cotizacion').scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  setTimeout(() => document.getElementById('negocio').focus({ preventScroll: true }), reduceMotion.matches ? 0 : 450);
});

serviceSelect.addEventListener('change', () => markService(serviceSelect.value));

const form = document.getElementById('quote-form');
const preview = document.getElementById('wa-preview');
const waMessage = document.getElementById('wa-message');
const waSend = document.getElementById('wa-send');

function showError(id, show) {
  const input = document.getElementById(id);
  const msg = document.getElementById(`${id}-error`);
  input.setAttribute('aria-invalid', String(show));
  msg.hidden = !show;
}
function clearError(id) {
  showError(id, false);
}

['negocio', 'servicio', 'promocion', 'locales'].forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener('input', () => el.getAttribute('aria-invalid') === 'true' && validateField(id));
});

function validateField(id) {
  const el = document.getElementById(id);
  const value = el.value.trim();
  let ok = true;
  if (id === 'locales') {
    ok = value === '' || (/^\d+$/.test(value) && +value >= 1 && +value <= 999);
  } else {
    ok = value.length > 0;
  }
  showError(id, !ok);
  return ok;
}

export function buildMessage({ negocio, servicio, promocion, locales }) {
  const lines = [
    'Hola NANO DESIGN, quiero una cotización.',
    `Negocio: ${negocio}`,
    `Servicio: ${servicio}`,
    `Qué quiero promocionar: ${promocion}`,
  ];
  if (locales) lines.push(`Número de locales: ${locales}`);
  return lines.join('\n');
}

function updateSendLink() {
  waSend.href = waLink(waMessage.value.trim());
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const ids = ['negocio', 'servicio', 'promocion', 'locales'];
  const results = ids.map(validateField);
  const firstBad = ids[results.indexOf(false)];
  if (firstBad) {
    document.getElementById(firstBad).focus();
    return;
  }
  const service = SERVICES.find((s) => s.id === serviceSelect.value);
  waMessage.value = buildMessage({
    negocio: form.negocio.value.trim(),
    servicio: service ? service.name : serviceSelect.value,
    promocion: form.promocion.value.trim().replace(/\s+/g, ' '),
    locales: form.locales.value.trim(),
  });
  updateSendLink();
  form.hidden = true;
  preview.hidden = false;
  preview.focus({ preventScroll: true });
  preview.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
});

waMessage.addEventListener('input', updateSendLink);
document.getElementById('wa-edit').addEventListener('click', () => {
  preview.hidden = true;
  form.hidden = false;
  document.getElementById('negocio').focus();
});

/* ---------- Pie de página y redes ---------- */

const footerLinks = document.getElementById('footer-links');
Object.entries(SOCIAL).forEach(([name, url]) => {
  const li = document.createElement('li');
  if (url) {
    li.innerHTML = `<a href="${url}" target="_blank" rel="noopener">${name}</a>`;
  } else {
    li.innerHTML = `<span class="footer-pending">${name} <span class="badge-pending">Pendiente</span></span>`;
  }
  footerLinks.appendChild(li);
});
document.getElementById('year').textContent = String(new Date().getFullYear());

/* ---------- Aviso de vista previa: datos pendientes ---------- */

const pending = [];
if (!WHATSAPP_NUMBER) pending.push('número comercial de WhatsApp');
const missingVideos = Object.values(VIDEOS).filter((v) => !v.src).length;
if (missingVideos) pending.push(`${missingVideos} ${missingVideos === 1 ? 'video autorizado' : 'videos autorizados'}`);
const missingSocial = Object.entries(SOCIAL).filter(([, url]) => !url).map(([n]) => n);
if (missingSocial.length) pending.push(`${missingSocial.length === 1 ? 'enlace' : 'enlaces'} de ${missingSocial.join(', ')}`);

if (pending.length) {
  const bar = document.getElementById('preview-bar');
  document.getElementById('preview-bar-text').textContent = `Pendiente: ${pending.join(' · ')}.`;
  bar.hidden = false;
}
if (!WHATSAPP_NUMBER) {
  document.querySelectorAll('[data-pending="whatsapp"]').forEach((el) => (el.hidden = false));
}

/* ---------- Prueba comercial (solo con logos autorizados) ---------- */

if (CLIENTS.length) {
  const list = document.getElementById('proof-logos');
  CLIENTS.forEach((c) => {
    const li = document.createElement('li');
    const img = document.createElement('img');
    img.src = c.logo;
    img.alt = c.name;
    img.loading = 'lazy';
    li.appendChild(img);
    list.appendChild(li);
  });
  document.getElementById('prueba').hidden = false;
}

/* ---------- Sección activa en menú, navegación y dock ---------- */

const spyLinks = [...document.querySelectorAll('[data-spy]')];
const spySections = ['inicio', 'videos', 'servicios', 'cotizacion'].map((id) => document.getElementById(id));
let currentSpy = '';
// La sección activa es la que cruza una línea al 40 % de la altura de la pantalla.
function updateSpy() {
  const line = window.innerHeight * 0.4;
  let current = 'inicio';
  spySections.forEach((sec) => {
    if (sec && sec.getBoundingClientRect().top <= line) current = sec.id;
  });
  if (current === currentSpy) return;
  currentSpy = current;
  spyLinks.forEach((a) => {
    if (a.dataset.spy === current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
let spyTicking = false;
window.addEventListener(
  'scroll',
  () => {
    if (spyTicking) return;
    spyTicking = true;
    requestAnimationFrame(() => {
      spyTicking = false;
      updateSpy();
    });
  },
  { passive: true },
);
window.addEventListener('resize', updateSpy);
updateSpy();

/* ---------- Dock: aparece cuando el botón de WhatsApp del inicio sale de la vista ---------- */

const dock = document.getElementById('dock');
let heroCtaVisible = true;
let typing = false;
function updateDock() {
  const show = !heroCtaVisible && !typing && mobileMenu.hidden;
  dock.dataset.visible = String(show);
  dock.inert = !show;
}
new IntersectionObserver(([e]) => {
  heroCtaVisible = e.isIntersecting;
  updateDock();
}).observe(document.querySelector('.hero .cta-row'));
// En móvil, el teclado tapa el dock: se oculta mientras se escribe.
document.addEventListener('focusin', (e) => {
  typing = e.target.matches('input, textarea, select');
  updateDock();
});
document.addEventListener('focusout', () => {
  typing = false;
  updateDock();
});
updateDock();

/* ---------- Puntillismo: la marca se reconstruye con puntos al inicio y al final ---------- */

try {
  // Inicio: logotipo de la cabecera e isotipo de la portada.
  assemble(document.querySelector('.site-header .logotipo'), { align: 'left', duration: 1100 });
  assemble(document.getElementById('hero-mark'), { delay: 250, duration: 1400 });

  // Final: isotipo y logotipo del pie, al llegar al final de la página.
  const signature = document.getElementById('signature');
  const playSignature = () => {
    assemble(signature.querySelector('.signature__iso'), { duration: 1100 });
    assemble(signature.querySelector('.logotipo'), { delay: 450, duration: 1100, align: 'left' });
  };
  new IntersectionObserver(
    ([e], obs) => {
      if (e.isIntersecting) {
        playSignature();
        obs.disconnect();
      }
    },
    { threshold: 0.6 },
  ).observe(signature);
  signature.addEventListener('click', playSignature);
} catch {
  revealAll();
}

/* ---------- Entrada suave (respeta prefers-reduced-motion) ---------- */

requestAnimationFrame(() => root.classList.add('is-ready'));
