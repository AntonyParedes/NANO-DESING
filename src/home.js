/* Portada visual: videos en arco, marcas en movimiento, flyers en arco y cierre.
   Las secciones largas (cifras, formulario, Facebook Ads, servicios, cómo trabajamos) están en /servicios/. */
import '@fontsource-variable/manrope';
import './styles.css';
import './home.css';
import { WHATSAPP_NUMBER, WHATSAPP_GREETING, WHATSAPP_ADS, VIDEOS, SOCIAL, CLIENTS, FLYERS, ADS_RESULTS } from './config.js';
import { mountFondoMotion } from './fondo-motion.js';
import { mountArc } from './carrusel.js';
import { mountNieve } from './nieve.js';
import { mountRegalos } from './regalo.js';
import { mountPaneles } from './paneles.js';
import { mountMarcaPuntos } from './marca-puntos.js';

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- WhatsApp ---------- */
const waLink = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
document.querySelectorAll('[data-wa="greeting"]').forEach((a) => (a.href = waLink(WHATSAPP_GREETING)));
document.querySelectorAll('[data-wa="ads"]').forEach((a) => (a.href = waLink(WHATSAPP_ADS)));

/* ---------- Día / Noche: sigue al dispositivo; el botón cambia solo esta visita ---------- */
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
const themeColor = document.querySelector('meta[name="theme-color"]');
const themeToggle = document.getElementById('theme-toggle');
function applyTheme(dark) {
  root.setAttribute('data-theme', dark ? 'dark' : 'light');
  if (themeColor) themeColor.setAttribute('content', dark ? '#000000' : '#ffffff');
  themeToggle.setAttribute('aria-label', dark ? 'Cambiar a modo Día' : 'Cambiar a modo Noche');
  themeToggle.title = dark ? 'Modo Día' : 'Modo Noche';
}
applyTheme(darkQuery.matches);
darkQuery.addEventListener('change', (e) => applyTheme(e.matches));
themeToggle.addEventListener('click', () => applyTheme(root.dataset.theme !== 'dark'));

/* ---------- Menú: tarjeta pequeña bajo el botón (celular); enlaces en la cabecera (escritorio) ---------- */
const menuBtn = document.getElementById('menu-toggle');
const menu = document.getElementById('home-menu');
let scrollAlAbrir = 0;
function setMenu(open) {
  menu.hidden = !open;
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  scrollAlAbrir = window.scrollY;
}
menuBtn.addEventListener('click', () => setMenu(menu.hidden));
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
// Se cierra al tocar fuera, con Esc o al desplazarse
document.addEventListener('click', (e) => {
  if (!menu.hidden && !menu.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
});
window.addEventListener('scroll', () => !menu.hidden && Math.abs(window.scrollY - scrollAlAbrir) > 40 && setMenu(false), { passive: true });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    menuBtn.focus();
  }
});
// «Inicio»: vuelve arriba de la portada
document.querySelector('[data-ir-inicio]').addEventListener('click', (e) => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
});

/* ---------- Visor: video completo con sonido o flyer grande ---------- */
const visor = document.getElementById('visor');
const visorCuerpo = document.getElementById('visor-cuerpo');
const visorPie = document.getElementById('visor-pie');
function abrirVisor(nodo, pie) {
  visorCuerpo.replaceChildren(nodo);
  visorPie.textContent = pie;
  visor.showModal();
}
visor.addEventListener('close', () => visorCuerpo.replaceChildren());
document.getElementById('visor-cerrar').addEventListener('click', () => visor.close());
visor.addEventListener('click', (e) => e.target === visor && visor.close());

/* ---------- 1. Videos en arco: el del centro se reproduce sin sonido (clip corto) ---------- */
const clipDe = (src) => src.replace('/videos/', '/videos/clips/');
const caption = document.getElementById('video-caption');
mountArc(
  document.getElementById('arc-videos'),
  VIDEOS.map((v) => ({ thumb: v.poster, w: 540, h: 960, label: `${v.client}: ${v.title}. Ver video` })),
  {
    spacing: 0.34,
    dwell: 4200,
    renderCenter(card, item, i) {
      const v = VIDEOS[i];
      caption.innerHTML = `<strong></strong><span></span>`;
      caption.querySelector('strong').textContent = v.client;
      caption.querySelector('span').textContent = v.title;
      if (reduce.matches) return;
      const clip = document.createElement('video');
      clip.className = 'arc__clip';
      clip.muted = true;
      clip.loop = true;
      clip.playsInline = true;
      clip.autoplay = true;
      clip.preload = 'auto';
      clip.setAttribute('aria-hidden', 'true');
      clip.src = clipDe(v.src);
      clip.addEventListener('playing', () => card.classList.add('is-playing'), { once: true });
      card.append(clip);
      clip.play().catch(() => {});
    },
    leaveCenter(card) {
      // El clip se desvanece (0,4 s) y luego se quita; la portada queda debajo, sin parpadeo
      const clip = card.querySelector('.arc__clip');
      card.classList.remove('is-playing');
      if (clip) setTimeout(() => clip.remove(), 420);
    },
    onOpen(item, i) {
      const v = VIDEOS[i];
      const video = document.createElement('video');
      video.src = v.src;
      video.poster = v.poster;
      video.controls = true;
      video.playsInline = true;
      video.autoplay = true;
      video.setAttribute('aria-label', v.title);
      abrirVisor(video, `${v.client} · ${v.title}`);
      video.play().catch(() => {});
    },
  },
);

/* ---------- 2. Marcas en movimiento ---------- */
const marcas = document.getElementById('marcas-track');
const logo = (c) => {
  const li = document.createElement('li');
  li.className = 'marcas__item';
  li.innerHTML = `<img class="marcas__img marcas__img--dia" alt="" loading="lazy" decoding="async" /><img class="marcas__img marcas__img--noche" alt="" loading="lazy" decoding="async" />`;
  const [dia, noche] = li.querySelectorAll('img');
  dia.src = c.logo;
  noche.src = c.logoDark || c.logo;
  dia.alt = c.name;
  return li;
};
// Dos copias seguidas para que el movimiento no tenga corte; la segunda es solo visual.
CLIENTS.forEach((c) => marcas.append(logo(c)));
CLIENTS.forEach((c) => {
  const li = logo(c);
  li.setAttribute('aria-hidden', 'true');
  li.querySelector('img').alt = '';
  marcas.append(li);
});

/* ---------- 3. Flyers en arco ---------- */
const flyerCaption = document.getElementById('flyer-caption-arc');
document.getElementById('flyers-all').textContent = `Ver los ${FLYERS.length} flyers`;
mountArc(
  document.getElementById('arc-flyers'),
  FLYERS.map((f) => ({ thumb: `/flyers/${f.file}-480.webp`, w: f.w, h: f.h, label: `${f.client}: ${f.title}. Ver flyer` })),
  {
    spacing: 0.3,
    dwell: 2600,
    renderCenter(card, item, i) {
      const f = FLYERS[i];
      flyerCaption.innerHTML = `<strong></strong><span></span>`;
      flyerCaption.querySelector('strong').textContent = f.client;
      flyerCaption.querySelector('span').textContent = f.title;
    },
    onOpen(item, i) {
      const f = FLYERS[i];
      const img = document.createElement('img');
      img.src = `/flyers/${f.file}.webp`;
      img.alt = `${f.client}: ${f.title}`;
      img.width = f.w;
      img.height = f.h;
      abrirVisor(img, `${f.client} · ${f.title}`);
    },
  },
);

/* ---------- 4. Anuncios: capturas reales en arco; la del centro se abre en grande ---------- */
document.getElementById('ads-wa').href = waLink(WHATSAPP_ADS);
const adsCaption = document.getElementById('ads-caption');
mountArc(
  document.getElementById('arc-ads'),
  ADS_RESULTS.map((r) => ({ thumb: r.thumb, w: r.w, h: r.h, label: `${r.alt} Ampliar`, alt: r.alt })),
  {
    spacing: 0.32,
    dwell: 3200,
    renderCenter(card, item, i) {
      adsCaption.textContent = ADS_RESULTS[i].label;
    },
    onOpen(item, i) {
      const r = ADS_RESULTS[i];
      const img = document.createElement('img');
      img.src = r.file;
      img.alt = r.alt;
      img.width = r.w;
      img.height = r.h;
      img.draggable = false;
      img.className = 'visor__captura';
      abrirVisor(img, r.label);
    },
  },
);

/* ---------- WhatsApp flotante: aparece cuando el sello «Coticemos» sale de la vista ---------- */
const waFloat = document.getElementById('wa-float');
new IntersectionObserver(([e]) => {
  const show = !e.isIntersecting;
  waFloat.dataset.visible = String(show);
  waFloat.inert = !show;
}).observe(document.querySelector('.sello'));

/* ---------- Fondo, temporada y pie ---------- */
mountFondoMotion(document.getElementById('fondo'), null);
if (root.dataset.temporada === 'navidad') {
  mountNieve();
  mountRegalos();
}
const footerLinks = document.getElementById('footer-links');
Object.entries(SOCIAL).forEach(([name, url]) => {
  if (!url) return;
  const li = document.createElement('li');
  li.innerHTML = `<a class="social-link" href="${url}" target="_blank" rel="noopener" aria-label="${name}" title="${name}">
    <img class="social-icon" src="/brand/redes/${name.toLowerCase()}.webp" alt="" width="40" height="40" loading="lazy" decoding="async" />
  </a>`;
  footerLinks.append(li);
});
document.getElementById('year').textContent = String(new Date().getFullYear());

/* ---------- Marca en puntillismo del pie: se arma al llegar; al tocarla se repite ---------- */
const pieMarca = mountMarcaPuntos(document.getElementById('pie-marca'), { autoplay: false, duration: 1400 });
const signature = document.getElementById('signature');
if (pieMarca) {
  new IntersectionObserver(
    ([e], obs) => {
      if (e.isIntersecting) {
        pieMarca.play();
        obs.disconnect();
      }
    },
    { threshold: 0.5 },
  ).observe(signature);
  signature.addEventListener('click', () => pieMarca.play());
}

/* ---------- Paneles del menú ---------- */
mountPaneles({ waLink, abrirVisor });
