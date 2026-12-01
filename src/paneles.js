/* Paneles del menú (Cómo trabajamos, Servicios, Cotizar, Facebook Ads y Flyers).
   Se abren encima de la portada sin cambiar de página; la dirección pasa a «?panel=nombre»
   para que «Atrás» los cierre y un enlace como /?panel=cotizar los abra directo. */
import { SERVICE_GROUPS, FLYERS, RUBROS, CLIENTS, SOCIAL } from './config.js';

const withPeriod = (s) => (/[.!?…]$/.test(s) ? s : `${s}.`);
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
export function joinList(items) {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
}

// «Nos dedicamos a …» conservando lo que escribió; si ya empieza con un verbo, se usa tal cual.
export function rubroSentence(rubro) {
  const text = rubro.trim().replace(/\s+/g, ' ');
  if (/^(nos dedicamos|me dedico|somos|soy|vendemos|ofrecemos|hacemos|brindamos|damos|tenemos|trabajamos|atendemos|producimos|fabricamos|organizamos)\b/i.test(text)) {
    return withPeriod(text.charAt(0).toUpperCase() + text.slice(1));
  }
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

export function mountPaneles({ waLink, abrirVisor }) {
  const paneles = Object.fromEntries([...document.querySelectorAll('dialog.panel')].map((d) => [d.id.replace('panel-', ''), d]));
  let abierto = null;
  let ultimoBoton = null;

  function abrir(nombre, { push = true } = {}) {
    const d = paneles[nombre];
    if (!d) return;
    if (abierto && abierto !== d) abierto.close();
    abierto = d;
    if (!d.open) d.showModal();
    // El foco va al título (no a la X), así no aparece el recuadro de foco al abrir
    d.querySelector('.panel__title')?.focus({ preventScroll: true });
    d.querySelector('.panel__body').scrollTop = 0;
    root.classList.add('has-sheet');
    if (push) history.pushState({ panel: nombre }, '', `?panel=${nombre}`);
  }
  // Cerrar con la X, Esc o tocando fuera: si el panel se abrió con historial, se retrocede.
  function cerrar() {
    if (history.state?.panel) history.back();
    else if (abierto) abierto.close();
  }
  const root = document.documentElement;
  Object.values(paneles).forEach((d) => {
    d.addEventListener('cancel', (e) => {
      e.preventDefault();
      cerrar();
    });
    d.addEventListener('click', (e) => e.target === d && cerrar());
    d.querySelector('[data-panel-cerrar]').addEventListener('click', cerrar);
    d.addEventListener('close', () => {
      if (abierto === d) abierto = null;
      if (!abierto) {
        root.classList.remove('has-sheet');
        ultimoBoton?.focus({ preventScroll: true });
      }
    });
  });
  window.addEventListener('popstate', (e) => {
    const nombre = e.state?.panel;
    if (nombre) abrir(nombre, { push: false });
    else if (abierto) abierto.close();
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-panel]');
    if (!a) return;
    e.preventDefault();
    ultimoBoton = a;
    document.getElementById('home-menu')?.setAttribute('hidden', '');
    const menuBtn = document.getElementById('menu-toggle');
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'Abrir menú');
    }
    // Desde otro panel se reemplaza la entrada, para que «Atrás» vuelva directo a la portada.
    if (history.state?.panel) {
      history.replaceState({ panel: a.dataset.panel }, '', `?panel=${a.dataset.panel}`);
      abrir(a.dataset.panel, { push: false });
    } else abrir(a.dataset.panel);
  });

  /* ---------- Servicios: cada servicio abre WhatsApp con su nombre; Facebook Ads abre su panel ---------- */
  const lista = document.getElementById('panel-servicios-lista');
  lista.innerHTML = SERVICE_GROUPS.map(
    (g) => `
    <li class="card service">
      <h3>${g.name}</h3>
      <p>${g.text}</p>
      ${g.services
        .map((s) =>
          s.anchor
            ? `<a class="link-btn" href="?panel=facebook-ads" data-panel="facebook-ads">${s.name} →</a>`
            : `<a class="link-btn" href="${waLink(`Hola NANO DESIGN, quiero cotizar: ${lowerFirst(s.name)}.`)}" target="_blank" rel="noopener">${s.name} →</a>`,
        )
        .join('')}
    </li>`,
  ).join('');

  /* ---------- Sobre nosotros: logos de clientes y redes configuradas ---------- */
  document.getElementById('nosotros-logos').innerHTML = CLIENTS.map(
    (c) => `<li><img class="marcas__img marcas__img--dia" src="${c.logo}" alt="${c.name}" loading="lazy" decoding="async" /><img class="marcas__img marcas__img--noche" src="${c.logoDark || c.logo}" alt="" loading="lazy" decoding="async" /></li>`,
  ).join('');
  document.getElementById('nosotros-redes').innerHTML = Object.entries(SOCIAL)
    .filter(([, url]) => url)
    .map(([name, url]) => `<li><a class="social-link" href="${url}" target="_blank" rel="noopener" aria-label="${name}" title="${name}"><img class="social-icon" src="/brand/redes/${name.toLowerCase()}.webp" alt="" width="40" height="40" loading="lazy" decoding="async" /></a></li>`)
    .join('');

  /* ---------- Cotizar: lo marcado + negocio + rubro → mensaje de WhatsApp ---------- */
  const form = document.getElementById('cotizar-form');
  const negocio = document.getElementById('cotizar-negocio');
  const rubro = document.getElementById('cotizar-rubro');
  const enviar = document.getElementById('cotizar-wa');
  const frases = () => [...form.querySelectorAll('input[name="goal"]:checked')].map((i) => i.dataset.phrase);
  const mensaje = () => buildGoalsMessage({ negocio: negocio.value, rubro: rubro.value, phrases: frases() });
  const actualizar = () => (enviar.href = waLink(mensaje()));
  function validar(input) {
    const ok = input.value.trim().length > 0;
    input.setAttribute('aria-invalid', String(!ok));
    document.getElementById(`${input.id}-error`).hidden = ok;
    return ok;
  }
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('change', actualizar);
  [negocio, rubro].forEach((input) =>
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') validar(input);
      actualizar();
    }),
  );
  enviar.addEventListener('click', (e) => {
    const campos = [negocio, rubro];
    const malos = campos.filter((c) => !validar(c));
    if (malos.length) {
      e.preventDefault();
      malos[0].focus();
      return;
    }
    actualizar();
  });
  actualizar();

  /* ---------- Flyers: galería completa con filtro por rubro ---------- */
  const flyerList = document.getElementById('flyer-list');
  const filtros = document.getElementById('flyer-filters');
  const rubros = RUBROS.filter((r) => FLYERS.some((f) => f.rubro === r));
  flyerList.innerHTML = FLYERS.map(
    (f, i) => `
    <li class="flyer" data-rubro="${f.rubro}">
      <button type="button" class="flyer__btn" data-flyer="${i}" aria-label="Ver flyer: ${f.title}, ${f.client}">
        <span class="flyer__frame">
          <img src="/flyers/${f.file}-480.webp" alt="Flyer de ${f.client}: ${f.title}" loading="lazy" decoding="async" width="${f.w}" height="${f.h}" />
        </span>
        <span class="flyer__meta"><strong>${f.client}</strong><span>${f.rubro}</span></span>
      </button>
    </li>`,
  ).join('');
  filtros.innerHTML = ['Todos', ...rubros]
    .map((r, i) => `<button type="button" class="chip" data-rubro="${r}" aria-pressed="${i === 0}">${r}</button>`)
    .join('');
  filtros.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    filtros.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    flyerList.querySelectorAll('.flyer').forEach((li) => {
      li.hidden = chip.dataset.rubro !== 'Todos' && li.dataset.rubro !== chip.dataset.rubro;
    });
  });
  flyerList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-flyer]');
    if (!btn) return;
    const f = FLYERS[+btn.dataset.flyer];
    const img = document.createElement('img');
    img.src = `/flyers/${f.file}.webp`;
    img.alt = `${f.client}: ${f.title}`;
    img.width = f.w;
    img.height = f.h;
    abrirVisor(img, `${f.client} · ${f.title}`);
  });

  // Al llegar con /?panel=nombre (p. ej., desde la antigua /servicios/), se abre ese panel.
  const inicial = new URLSearchParams(location.search).get('panel');
  if (inicial && paneles[inicial]) {
    history.replaceState(null, '', location.pathname);
    abrir(inicial);
  }
  return { abrir };
}
