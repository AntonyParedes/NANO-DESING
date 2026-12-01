/* Portada visual: pantalla de carga, videos en arco, marcas en movimiento, flyers en arco y cierre.
   Las secciones largas (cifras, formulario, Facebook Ads, servicios, cómo trabajamos) están en /servicios/. */
import '@fontsource-variable/manrope';
import './styles.css';
import './home.css';
import { WHATSAPP_NUMBER, WHATSAPP_GREETING, VIDEOS, SOCIAL, CLIENTS, FLYERS } from './config.js';
import { mountFondoMotion } from './fondo-motion.js';
import { mountArc } from './carrusel.js';
import { mountNieve } from './nieve.js';
import { mountRegalos } from './regalo.js';

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- WhatsApp ---------- */
const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_GREETING)}`;
document.querySelectorAll('[data-wa="greeting"]').forEach((a) => (a.href = waHref));

/* ---------- Pantalla de carga (primera visita de la sesión) ---------- */
const loader = document.getElementById('loader');
const pct = document.getElementById('loader-pct');
let yaVisto = false;
try {
  yaVisto = sessionStorage.getItem('nano-intro') === '1';
  sessionStorage.setItem('nano-intro', '1');
} catch (e) {
  /* sin almacenamiento: se muestra igual */
}

function cerrarLoader() {
  if (!loader || loader.dataset.estado === 'saliendo') return;
  loader.dataset.estado = 'saliendo';
  const fin = () => loader.remove();
  if (reduce.matches) {
    loader.style.opacity = '0';
    setTimeout(fin, 300);
  } else {
    setTimeout(fin, 1300);
  }
}

if (loader && yaVisto) loader.remove();
else if (loader) {
  loader.dataset.estado = 'cargando';
  const inicio = performance.now();
  let real = 0; // progreso real (0–1): portadas cercanas y tipografía
  const pendientes = VIDEOS.slice(0, 3).map((v) => v.poster);
  let listos = 0;
  pendientes.forEach((src) => {
    const im = new Image();
    im.onload = im.onerror = () => {
      listos += 1;
      real = listos / (pendientes.length + 1);
    };
    im.src = src;
  });
  document.fonts?.ready.then(() => (real += 1 / (pendientes.length + 1)));
  let mostrado = 0;
  const tick = (t) => {
    const transcurrido = t - inicio;
    // El contador nunca pasa al progreso real, salvo al llegar al tope de 2,2 s
    const meta = transcurrido > 2200 ? 1 : Math.min(real, transcurrido / 700);
    mostrado += (meta - mostrado) * 0.12;
    if (meta === 1 && 1 - mostrado < 0.01) mostrado = 1;
    pct.textContent = `${Math.round(mostrado * 100)}%`;
    if (mostrado >= 1) setTimeout(cerrarLoader, 150);
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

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

/* ---------- Menú ---------- */
const menuBtn = document.getElementById('menu-toggle');
const menu = document.getElementById('home-menu');
function setMenu(open) {
  menu.hidden = !open;
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'Cerrar' : 'Menú';
}
menuBtn.addEventListener('click', () => setMenu(menu.hidden));
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => e.key === 'Escape' && !menu.hidden && setMenu(false));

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
      card.classList.remove('is-playing');
      card.querySelector('.arc__clip')?.remove();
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
