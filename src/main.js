import '@fontsource-variable/manrope';
import './styles.css';
import { WHATSAPP_NUMBER, WHATSAPP_GREETING, HERO_VIDEO, VIDEOS, SOCIAL, SERVICE_GROUPS, CLIENTS, FLYERS, RUBROS, FLYERS_PREVIEW } from './config.js';
import { mountFondoMotion } from './fondo-motion.js';
import { mountMarcaPuntos } from './marca-puntos.js';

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

/* ---------- Apariencia: sigue al dispositivo; el botón Día / Noche cambia solo esta visita ---------- */

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
const themeColor = document.querySelector('meta[name="theme-color"]');
const themeToggle = document.getElementById('theme-toggle');

function applyTheme(pref) {
  const dark = pref === 'dark' || (pref === 'system' && darkQuery.matches);
  root.setAttribute('data-theme', dark ? 'dark' : 'light');
  root.setAttribute('data-theme-pref', pref);
  if (themeColor) themeColor.setAttribute('content', dark ? '#000000' : '#ffffff');
  // El ícono muestra el modo al que se cambia: luna en Día, sol en Noche.
  themeToggle.setAttribute('aria-label', dark ? 'Cambiar a modo Día' : 'Cambiar a modo Noche');
  themeToggle.title = dark ? 'Modo Día' : 'Modo Noche';
}

// La elección manual no se guarda: al recargar o volver, manda otra vez el dispositivo.
// Si la elección coincide con la del dispositivo, se vuelve a seguir al dispositivo.
function toggleTheme() {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next === (darkQuery.matches ? 'dark' : 'light') ? 'system' : next);
}

applyTheme('system');
// Si el dispositivo cambia de modo (p. ej., modo noche automático), la página lo sigue.
darkQuery.addEventListener('change', () => applyTheme('system'));
themeToggle.addEventListener('click', toggleTheme);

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

/* ---------- Escape cierra el menú ---------- */

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!mobileMenu.hidden) {
    setMenu(false);
    menuToggle.focus();
  }
});

/* ---------- Videos ---------- */

const ICON_PLAY =
  '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';

const players = [];

const ICON_EXTERNAL =
  '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* Portada y botón «Reproducir». El <video> (y la descarga) se crean solo al tocar. */
function renderMedia(el, video) {
  if (!el || !video) return;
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
      ${video.poster ? `<img class="media__poster" src="${video.poster}" alt="" width="540" height="960" loading="lazy" decoding="async" />` : mark}
      ${tag}
      <div class="media__bar">
        <button class="media__play" type="button" aria-label="Reproducir ${esc(video.title)}">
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

const heroMedia = document.querySelector('[data-video="portada"]');
if (heroMedia) heroMedia.dataset.tag = HERO_VIDEO.client || '';
renderMedia(heroMedia, HERO_VIDEO);
if (heroMedia && HERO_VIDEO.result?.url) heroMedia.after(resultLink(HERO_VIDEO, 'hero__result'));

/* Botón «Ver publicación original»: abre la publicación original en otra pestaña */
function resultLink(video, extraClass = '') {
  const wrap = document.createElement('div');
  wrap.className = `result ${extraClass}`.trim();
  wrap.innerHTML = `
    <a class="btn btn-outline work__result" href="${esc(video.result.url)}" target="_blank" rel="noopener"
       aria-label="Ver publicación original en ${esc(video.result.network)} (se abre en otra pestaña)">
       Ver publicación original${ICON_EXTERNAL}
    </a>
    <span class="work__network">Publicado en ${esc(video.result.network)}</span>`;
  return wrap;
}

/* Trabajos: una tarjeta por video, con «Ver publicación original» hacia la publicación original */
const worksList = document.getElementById('works-list');
if (worksList && VIDEOS.length) {
  VIDEOS.forEach((video) => {
    const card = document.createElement('article');
    card.className = 'card work';
    card.innerHTML = `
      <div class="media" data-tag="${esc(video.client)}"></div>
      <div class="card__body">
        <h3>${esc(video.title)}</h3>
        <p>${esc(video.text)}</p>
      </div>`;
    renderMedia(card.querySelector('.media'), video);
    if (video.result?.url) card.querySelector('.card__body').append(resultLink(video));
    worksList.append(card);
  });
  // Primero unos pocos; «Ver los N videos» muestra el resto (cada video, una sola vez).
  const WORKS_PREVIEW = 3;
  const worksMore = document.getElementById('works-more');
  const cards = [...worksList.children];
  if (worksMore && cards.length > WORKS_PREVIEW) {
    cards.slice(WORKS_PREVIEW).forEach((card) => (card.hidden = true));
    worksMore.textContent = `Ver los ${cards.length} videos`;
    worksMore.hidden = false;
    worksMore.addEventListener('click', () => {
      cards.forEach((card) => (card.hidden = false));
      worksMore.hidden = true;
      cards[WORKS_PREVIEW].querySelector('.media__play')?.focus({ preventScroll: true });
    });
  }
}
mountFondoMotion(document.getElementById('fondo'), document.getElementById('hero-marca'));

/* ---------- Servicios y cotización ---------- */

const servicesList = document.getElementById('services-list');
const serviceSelect = document.getElementById('servicio');

const services = SERVICE_GROUPS.flatMap((group) => group.services);
const serviceLabel = (name) => (/^(Meta|Facebook)\b/.test(name) ? name : name.charAt(0).toLowerCase() + name.slice(1));

servicesList.innerHTML = SERVICE_GROUPS.map(
  (group) => `
  <li class="card service">
    <h3>${group.name}</h3>
    <p>${group.text}</p>
    ${group.services.map((service) => `
      <button class="link-btn" type="button" data-select-service="${service.id}" aria-pressed="false">
        ${service.name}
        <svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>`).join('')}
  </li>`,
).join('');

services.forEach((service) => serviceSelect.add(new Option(service.name, service.id)));

function markService(id) {
  servicesList.querySelectorAll('[data-select-service]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.selectService === id));
  });
  servicesList.querySelectorAll('.service').forEach((card) => {
    card.classList.toggle('is-selected', Boolean(card.querySelector('[aria-pressed="true"]')));
  });
}

// Elige un servicio y abre el formulario del cierre con ese servicio seleccionado.
function chooseService(id) {
  serviceSelect.value = id;
  markService(id);
  clearError('servicio');
  openQuotePanel({ scroll: 'start' });
}

servicesList.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-select-service]');
  if (!btn) return;
  const service = services.find((s) => s.id === btn.dataset.selectService);
  // Servicios con sección propia (Facebook Ads) llevan a ella; el resto abre la cotización.
  if (service?.anchor) {
    document.querySelector(service.anchor)?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    history.replaceState(null, '', service.anchor);
    return;
  }
  chooseService(btn.dataset.selectService);
});

// «Cotizar mi campaña» (Facebook Ads): abre la cotización con el servicio «meta».
document.querySelectorAll('[data-quote-service]').forEach((btn) =>
  btn.addEventListener('click', () => chooseService(btn.dataset.quoteService)),
);

serviceSelect.addEventListener('change', () => markService(serviceSelect.value));

// Accesos del menú inferior que reutilizan un enlace de Servicios (p. ej. «Meta Ads»).
document.querySelectorAll('[data-dock-service]').forEach((link) =>
  link.addEventListener('click', (e) => {
    const target = servicesList.querySelector(`[data-select-service="${link.dataset.dockService}"]`);
    if (!target) return;
    e.preventDefault();
    target.click();
  }),
);

const form = document.getElementById('quote-form');

/* Cierre: «Cotizar mi proyecto» despliega el formulario general debajo del botón.
   Lo escrito se conserva al cerrar y volver a abrir (solo se oculta). */
const quoteToggle = document.getElementById('quote-toggle');
const quotePanel = document.getElementById('quote-panel');
function quoteFocusTarget() {
  if (form.hidden) return document.getElementById('wa-message');
  return ['negocio', 'servicio', 'promocion'].map((id) => document.getElementById(id)).find((el) => !el.value.trim()) || document.getElementById('negocio');
}
function openQuotePanel({ scroll = 'nearest' } = {}) {
  quotePanel.hidden = false;
  quoteToggle.setAttribute('aria-expanded', 'true');
  const target = quoteFocusTarget();
  if (scroll === 'start') {
    quotePanel.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    setTimeout(() => target.focus({ preventScroll: true }), reduceMotion.matches ? 0 : 450);
  } else {
    quotePanel.scrollIntoView({ behavior: scrollBehavior(), block: 'nearest' });
    target.focus({ preventScroll: true });
  }
}
function closeQuotePanel() {
  quotePanel.hidden = true;
  quoteToggle.setAttribute('aria-expanded', 'false');
}
quoteToggle.addEventListener('click', () => (quotePanel.hidden ? openQuotePanel() : closeQuotePanel()));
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

/* ---------- ¿Qué quieres dar a conocer? → resumen y mensaje ---------- */

const goalsForm = document.getElementById('goals-form');
const goalsSummary = document.getElementById('goals-summary');
const goalsSummaryList = document.getElementById('goals-summary-list');

// Siempre se lee el estado actual de las casillas: la selección más reciente, sin duplicados.
function selectedGoals() {
  return [...goalsForm.querySelectorAll('input[name="goal"]:checked')].map((input) => input.value);
}

function renderGoalsSummary() {
  const goals = selectedGoals();
  goalsSummaryList.replaceChildren(
    ...goals.map((goal) => {
      const li = document.createElement('li');
      li.textContent = goal;
      return li;
    }),
  );
  goalsSummary.hidden = goals.length === 0;
}

// «una oferta o un producto, una apertura o un evento y una campaña en Facebook e Instagram»
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
export function joinList(items) {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
}
const withPeriod = (s) => (/[.!?…]$/.test(s) ? s : `${s}.`);

export function buildMessage({ negocio, goals = [], servicio, promocion, locales }) {
  const lines = [`Hola, NANO DESIGN. Quiero cotizar un proyecto para ${withPeriod(negocio)}`];
  if (goals.length) lines.push(`Me interesa: ${joinList(goals.map(lowerFirst))}.`);
  lines.push(`Servicio: ${withPeriod(servicio)}`);
  lines.push(`Detalles: ${withPeriod(promocion)}`);
  if (locales) lines.push(`Número de sedes: ${locales}.`);
  return lines.join('\n');
}

// El enlace lleva exactamente lo que queda en la vista previa (incluidas las ediciones manuales).
function updateSendLink() {
  waSend.href = waLink(waMessage.value);
}

goalsForm.addEventListener('change', () => {
  renderGoalsSummary();
  saveDraft();
});

/* Panel «Cotizar mi proyecto»: se despliega bajo el botón, en la misma sección */
const goalsToggle = document.getElementById('goals-toggle');
const goalsPanel = document.getElementById('goals-panel');
const goalsRecap = document.getElementById('goals-recap');
const goalsWa = document.getElementById('goals-wa');
const goalsNegocio = document.getElementById('goals-negocio');
const goalsRubro = document.getElementById('goals-rubro');

// «Nos dedicamos a …» conservando lo que escribió; si ya empieza con un verbo, se usa tal cual.
export function rubroSentence(rubro) {
  const text = rubro.trim().replace(/\s+/g, ' ');
  if (/^(nos dedicamos|me dedico|somos|soy|vendemos|ofrecemos|hacemos|brindamos|damos|tenemos|trabajamos|atendemos|producimos|fabricamos|organizamos)\b/i.test(text)) {
    return withPeriod(text.charAt(0).toUpperCase() + text.slice(1));
  }
  // Minúscula inicial solo si no es una sigla (UNSCH, SEMSAC…)
  const body = /^\p{Lu}\p{Ll}/u.test(text) ? lowerFirst(text) : text;
  const joined = /^el\s/i.test(body) ? `al ${body.slice(3)}` : `a ${body}`;
  return withPeriod(`Nos dedicamos ${joined}`);
}

export function buildGoalsMessage({ negocio, rubro, phrases = [] }) {
  const unique = [...new Set(phrases)];
  return [
    `Hola, NANO DESIGN. Soy de ${withPeriod(negocio.trim().replace(/\s+/g, ' '))}`,
    rubroSentence(rubro),
    unique.length ? `Quisiera ${joinList(unique)}.` : 'Quisiera cotizar un proyecto.',
  ].join('\n');
}

function selectedPhrases() {
  return [...goalsForm.querySelectorAll('input[name="goal"]:checked')].map((input) => input.dataset.phrase);
}

function goalsMessage() {
  return buildGoalsMessage({ negocio: goalsNegocio.value, rubro: goalsRubro.value, phrases: selectedPhrases() });
}

function renderGoalsRecap() {
  const goals = selectedGoals();
  // «Una apertura o un evento y una campaña en Facebook e Instagram.»: solo la primera con mayúscula
  const text = joinList(goals.map((g, i) => (i ? lowerFirst(g) : g)));
  goalsRecap.textContent = goals.length ? `${text}.` : 'Ninguna opción por ahora. Igual puedes cotizar.';
  goalsWa.href = waLink(goalsMessage());
}

// Ventana superpuesta (<dialog> modal). Lo escrito se conserva al cerrar y volver a abrir.
function openGoalsPanel() {
  renderGoalsRecap();
  if (typeof goalsPanel.showModal === 'function') goalsPanel.showModal();
  else goalsPanel.setAttribute('open', '');
  goalsToggle.setAttribute('aria-expanded', 'true');
  document.documentElement.classList.add('has-sheet');
  const firstEmpty = [goalsNegocio, goalsRubro].find((el) => !el.value.trim());
  (firstEmpty || goalsWa).focus();
}
function closeGoalsPanel() {
  if (goalsPanel.open) goalsPanel.close();
  else goalsPanel.removeAttribute('open');
}
goalsPanel.addEventListener('close', () => {
  goalsToggle.setAttribute('aria-expanded', 'false');
  document.documentElement.classList.remove('has-sheet');
  goalsToggle.focus({ preventScroll: true });
});
// Tocar fuera de la ventana (el fondo oscuro) la cierra.
goalsPanel.addEventListener('click', (e) => {
  if (e.target === goalsPanel) closeGoalsPanel();
});
document.getElementById('goals-close').addEventListener('click', closeGoalsPanel);

function validateGoalsField(input) {
  const ok = input.value.trim().length > 0;
  input.setAttribute('aria-invalid', String(!ok));
  document.getElementById(`${input.id}-error`).hidden = ok;
  return ok;
}

goalsToggle.addEventListener('click', openGoalsPanel);
goalsForm.addEventListener('submit', (e) => e.preventDefault());
goalsForm.addEventListener('change', renderGoalsRecap);
[goalsNegocio, goalsRubro].forEach((input) =>
  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') === 'true') validateGoalsField(input);
    goalsWa.href = waLink(goalsMessage());
  }),
);
// Valida y arma el mensaje con la selección del momento; si falta algo, no abre WhatsApp.
goalsWa.addEventListener('click', (e) => {
  const fields = [goalsNegocio, goalsRubro];
  // Se validan los dos (se muestran todos los errores) y se enfoca el primero que falte.
  const results = fields.map(validateGoalsField);
  const firstBad = fields[results.indexOf(false)];
  if (firstBad) {
    e.preventDefault();
    firstBad.focus();
    return;
  }
  goalsWa.href = waLink(goalsMessage());
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const ids = ['negocio', 'servicio', 'promocion', 'locales'];
  const results = ids.map(validateField);
  const firstBad = ids[results.indexOf(false)];
  if (firstBad) {
    document.getElementById(firstBad).focus();
    return;
  }
  const service = services.find((s) => s.id === serviceSelect.value);
  renderGoalsSummary();
  waMessage.value = buildMessage({
    negocio: form.negocio.value.trim(),
    goals: selectedGoals(),
    servicio: service ? serviceLabel(service.name) : serviceSelect.value,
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
// Por si el navegador autocompleta o pega sin disparar «input»: se recalcula al abrir.
waSend.addEventListener('click', updateSendLink);
document.getElementById('wa-edit').addEventListener('click', () => {
  preview.hidden = true;
  form.hidden = false;
  document.getElementById('negocio').focus();
});

/* ---------- Pie de página y redes ---------- */

const footerLinks = document.getElementById('footer-links');
Object.entries(SOCIAL).forEach(([name, url]) => {
  if (!url) return;
  const li = document.createElement('li');
  const icon = name.toLowerCase();
  li.innerHTML = `<a class="social-link" href="${url}" target="_blank" rel="noopener" aria-label="${name}" title="${name}">
    <img class="social-icon" src="/brand/redes/${icon}.webp" alt="" width="40" height="40" loading="lazy" decoding="async" />
  </a>`;
  footerLinks.appendChild(li);
});
document.getElementById('year').textContent = String(new Date().getFullYear());

/* ---------- Datos pendientes: avisos dentro de la página ---------- */

if (!WHATSAPP_NUMBER) {
  document.querySelectorAll('[data-pending="whatsapp"]').forEach((el) => (el.hidden = false));
}

/* ---------- Empresas e instituciones con las que trabajamos (solo logos autorizados) ---------- */

if (CLIENTS.length) {
  const list = document.getElementById('proof-logos');
  const logoImg = (src, name, variant) => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = name;
    img.loading = 'lazy';
    img.decoding = 'async';
    if (variant) img.className = `proof__img proof__img--${variant}`;
    else img.className = 'proof__img';
    // Mismo peso visual para logos anchos y cuadrados, sin deformarlos.
    img.addEventListener('load', () => {
      const ratio = img.naturalWidth / img.naturalHeight || 1;
      img.parentElement.style.setProperty('--ratio', ratio.toFixed(3));
    });
    return img;
  };
  CLIENTS.forEach((c) => {
    const li = document.createElement('li');
    li.className = 'proof__item';
    if (c.logoDark) {
      // Solo se muestra (y se lee) la versión del tema activo.
      li.append(logoImg(c.logo, c.name, 'light'), logoImg(c.logoDark, c.name, 'dark'));
    } else {
      li.append(logoImg(c.logo, c.name));
    }
    list.appendChild(li);
  });
  document.getElementById('prueba').hidden = false;
}

/* ---------- Sección activa en menú, navegación y dock ---------- */

const spyLinks = [...document.querySelectorAll('[data-spy]')];
const spySections = ['inicio', 'videos', 'flyers', 'servicios', 'facebook-ads', 'cotizacion'].map((id) => document.getElementById(id));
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
const waFloat = document.getElementById('wa-float');
let heroCtaVisible = true;
let typing = false;
function updateDock() {
  const show = !heroCtaVisible && !typing && mobileMenu.hidden;
  dock.dataset.visible = String(show);
  dock.inert = !show;
  waFloat.dataset.visible = String(show);
  waFloat.inert = !show;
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

/* ---------- Marca en puntillismo al inicio (portada) y al final (pie) ---------- */

mountMarcaPuntos(document.getElementById('hero-marca'), { delay: 200, duration: 1500 });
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

/* ---------- Flyers por rubro, con vista ampliada ---------- */

// Visor de flyers en tamaño completo.
const viewer = document.getElementById('flyer-viewer');
const big = document.getElementById('flyer-big');
const caption = document.getElementById('flyer-caption');
function openFlyer(f) {
  big.src = `/flyers/${f.file}.webp`;
  big.alt = `Flyer de ${f.client}: ${f.title}`;
  big.width = f.w;
  big.height = f.h;
  caption.textContent = `${f.client} · ${f.title}`;
  if (typeof viewer.showModal === 'function') viewer.showModal();
  else window.open(big.src, '_blank', 'noopener');
}
document.getElementById('flyer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (e) => {
  if (e.target === viewer) viewer.close();
});
const flyerByFile = (file) => FLYERS.find((f) => f.file === file);

/* ---------- Flyers por rubro, con vista ampliada ---------- */

// La galería muestra el catálogo completo; el total de «Ver los N flyers» sale de aquí.
const galleryFlyers = FLYERS;
if (galleryFlyers.length) {
  const list = document.getElementById('flyer-list');
  const filters = document.getElementById('flyer-filters');
  const rubros = RUBROS.filter((r) => galleryFlyers.some((f) => f.rubro === r));

  list.innerHTML = galleryFlyers.map(
    (f) => `
    <li class="flyer" data-rubro="${f.rubro}">
      <button type="button" class="flyer__btn" data-flyer-file="${f.file}" aria-label="Ver flyer: ${f.title}, ${f.client}">
        <span class="flyer__frame">
          <img src="/flyers/${f.file}-480.webp" alt="Flyer de ${f.client}: ${f.title}" loading="lazy" decoding="async" width="${f.w}" height="${f.h}" />
        </span>
        <span class="flyer__meta"><strong>${f.client}</strong><span>${f.rubro}</span></span>
      </button>
    </li>`,
  ).join('');

  if (rubros.length > 1) {
    filters.innerHTML = ['Todos', ...rubros]
      .map((r, i) => `<button type="button" class="chip" data-rubro="${r}" aria-pressed="${i === 0}">${r}</button>`)
      .join('');
  } else filters.hidden = true;

  // En «Todos» se ven los primeros y un botón muestra el resto; un rubro muestra todos los suyos.
  const more = document.getElementById('flyer-more');
  let rubro = 'Todos';
  let expanded = false;
  function applyFilter() {
    let shown = 0;
    let total = 0;
    list.querySelectorAll('.flyer').forEach((li) => {
      const match = rubro === 'Todos' || li.dataset.rubro === rubro;
      if (match) total++;
      const visible = match && (rubro !== 'Todos' || expanded || total <= FLYERS_PREVIEW);
      li.hidden = !visible;
      if (visible) shown++;
    });
    more.hidden = shown >= total;
    more.textContent = `Ver los ${total} flyers`;
  }
  filters.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    filters.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    rubro = chip.dataset.rubro;
    applyFilter();
  });
  more.addEventListener('click', () => {
    expanded = true;
    applyFilter();
  });
  applyFilter();

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-flyer-file]');
    if (btn) openFlyer(flyerByFile(btn.dataset.flyerFile));
  });
  document.getElementById('flyers').hidden = false;
}

/* ---------- Al recargar: volver al inicio, salvo que haya una cotización a medias ---------- */

const DRAFT_KEY = 'nano-cotizacion';
const draftFields = ['negocio', 'servicio', 'promocion', 'locales'];

function saveDraft() {
  const data = Object.fromEntries(draftFields.map((id) => [id, document.getElementById(id).value]));
  data.goals = selectedGoals();
  const filled = draftFields.some((id) => id !== 'servicio' && data[id].trim());
  try {
    if (filled) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    else sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    /* sin almacenamiento: solo se vuelve al inicio */
  }
}
form.addEventListener('input', saveDraft);
form.addEventListener('change', saveDraft);
// Una vez enviado a WhatsApp ya no queda nada pendiente.
document.getElementById('wa-send').addEventListener('click', () => {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    /* nada */
  }
});

let draft = null;
try {
  draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null');
} catch {
  draft = null;
}

if (draft) {
  // Hay datos importantes escritos: se recuperan y se vuelve al formulario.
  draftFields.forEach((id) => {
    if (draft[id] != null) document.getElementById(id).value = draft[id];
  });
  if (Array.isArray(draft.goals)) {
    goalsForm.querySelectorAll('input[name="goal"]').forEach((input) => {
      input.checked = draft.goals.includes(input.value);
    });
    renderGoalsSummary();
  }
  markService(serviceSelect.value);
  quotePanel.hidden = false;
  quoteToggle.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => document.getElementById('cotizacion').scrollIntoView({ block: 'start' }));
} else if (performance.getEntriesByType('navigation')[0]?.type === 'reload' || !location.hash) {
  // Al recargar sin nada pendiente: siempre arriba y sin el #sección en la dirección.
  // Un enlace compartido a una sección (p. ej. /#cotizacion) sí abre en esa sección.
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);
  window.addEventListener('load', () => window.scrollTo(0, 0));
} else {
  const target = document.getElementById(location.hash.slice(1));
  if (target) window.addEventListener('load', () => target.scrollIntoView({ block: 'start' }));
}

/* ---------- Entrada suave (respeta prefers-reduced-motion) ---------- */

requestAnimationFrame(() => root.classList.add('is-ready'));
