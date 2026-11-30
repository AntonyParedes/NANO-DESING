/* Landing de campaña /navidad/: portada, ejemplo, qué incluye y cierre por WhatsApp. */
import '@fontsource-variable/manrope';
import './styles.css';
import './navidad.css';
import { WHATSAPP_NUMBER, VIDEOS, NAVIDAD, META_PIXEL } from './config.js';
import { renderMedia } from './media.js';
import { mountNieve } from './nieve.js';
import { mountRegalos } from './regalo.js';

const root = document.documentElement;

/* ---------- Variante del anuncio: solo NAV-A o NAV-B ---------- */

export function leerVariante(search = window.location.search) {
  const valor = (new URLSearchParams(search).get('variante') || '').trim().toUpperCase();
  return NAVIDAD.variantes.includes(valor) ? valor : null;
}

export function mensajeNavidad(variante) {
  return variante ? NAVIDAD.mensajeConCodigo(variante) : NAVIDAD.mensajeSinCodigo;
}

const variante = leerVariante();
const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensajeNavidad(variante))}`;

/* ---------- Meta Pixel (desactivado sin ID y sin consentimiento) ---------- */

const pixelActivo = Boolean(META_PIXEL.id && META_PIXEL.consent);

function cargarPixel(id) {
  /* Código base oficial de Meta Pixel */
  /* eslint-disable */
  !(function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = !0;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = !0;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */
  window.fbq('init', id);
}

/** Envía un evento estándar. Nunca recibe el texto del mensaje de WhatsApp. */
function track(evento, datos = {}) {
  if (!pixelActivo || typeof window.fbq !== 'function') return;
  const params = { content_category: 'Navidad', ...datos };
  if (variante) params.variante = variante;
  try {
    window.fbq('track', evento, params);
  } catch (e) {
    /* el píxel nunca bloquea la página */
  }
}

if (pixelActivo) {
  cargarPixel(META_PIXEL.id);
  track('PageView');
}
root.dataset.pixel = pixelActivo ? 'activo' : 'inactivo';

/* ---------- Botones de WhatsApp ---------- */

document.querySelectorAll('[data-wa-navidad]').forEach((a) => {
  a.href = waHref;
  // Contact se registra como clic (no como conversación iniciada); el enlace abre igual con o sin píxel.
  a.addEventListener('click', () => track('Contact', { content_name: 'Clic en WhatsApp', contact_method: 'click' }));
});

/* ---------- Ejemplos: SEMSAC primero; Plaza Móvil como «Campaña de Halloween» ---------- */

const ejemplos = document.getElementById('nav-examples');
const ETIQUETAS = {
  '/videos/semsac-maiz-inia-619.mp4': { tag: 'SEMSAC', titulo: 'Video de producto', texto: 'Muestra la semilla, qué ofrece y el WhatsApp para pedir con envío a todo el Perú.' },
  '/videos/plaza-movil-halloween.mp4': { tag: 'Plaza Móvil', titulo: 'Campaña de Halloween', texto: 'Una fecha especial convertida en un video que lleva a la tienda.' },
};

NAVIDAD.ejemplos.forEach((src) => {
  const video = VIDEOS.find((v) => v.src === src);
  if (!video) return;
  const info = ETIQUETAS[src];
  const item = document.createElement('article');
  item.className = 'nav-example';
  const media = document.createElement('div');
  media.className = 'media';
  media.dataset.tag = info.tag;
  const texto = document.createElement('div');
  texto.className = 'nav-example__text';
  texto.innerHTML = `<h3></h3><p></p>`;
  texto.querySelector('h3').textContent = info.titulo;
  texto.querySelector('p').textContent = info.texto;
  item.append(media, texto);
  ejemplos.append(item);
  renderMedia(media, video, {
    onPlay: (v) => track('ViewContent', { content_name: `${v.client}: ${info.titulo}`, content_type: 'video' }),
  });
});

/* ---------- Día / Noche: sigue al dispositivo; el botón cambia solo esta visita ---------- */

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
const themeColor = document.querySelector('meta[name="theme-color"]');
const themeToggle = document.getElementById('theme-toggle');

function applyTheme(dark) {
  root.setAttribute('data-theme', dark ? 'dark' : 'light');
  if (themeColor) themeColor.setAttribute('content', dark ? '#0f241b' : '#fbf6ec');
  themeToggle.setAttribute('aria-label', dark ? 'Cambiar a modo Día' : 'Cambiar a modo Noche');
  themeToggle.title = dark ? 'Modo Día' : 'Modo Noche';
}
applyTheme(darkQuery.matches);
darkQuery.addEventListener('change', (e) => applyTheme(e.matches));
themeToggle.addEventListener('click', () => applyTheme(root.dataset.theme !== 'dark'));

mountNieve(document.getElementById('nieve'));
mountRegalos();

document.getElementById('year').textContent = String(new Date().getFullYear());
