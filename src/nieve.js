/* Nieve que cae y se acumula sobre los botones de acción ([data-nieve]).
   Un solo <canvas> fijo (sin un <div> por copo), sin bloquear toques, pausado con la pestaña oculta
   y apagado con «reducir movimiento» (ahí el botón muestra una capa de nieve fija).
   Al tocar o pasar el cursor por un botón, la nieve se sacude y vuelve a acumularse. */

import './efectos-navidad.css';

const MAX_CAPA = 1; // 1 = capa completa (≈12 px)
const POR_COPO = 0.035; // cuánto suma cada copo que cae sobre un botón

export function mountNieve(canvas, selector = '[data-nieve]') {
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.className = 'nieve';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
  }
  const botones = [...document.querySelectorAll(selector)];
  const capas = new Map();
  botones.forEach((b) => {
    const cap = document.createElement('span');
    cap.className = 'nieve-capa';
    cap.setAttribute('aria-hidden', 'true');
    b.prepend(cap);
    capas.set(b, { cap, nivel: 0 });
    const sacudir = () => {
      const c = capas.get(b);
      if (c.nivel < 0.15) return;
      c.nivel = 0;
      b.classList.remove('nieve-sacude');
      void b.offsetWidth;
      b.classList.add('nieve-sacude');
      pintarCapa(c);
    };
    b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && sacudir());
    b.addEventListener('pointerdown', sacudir);
  });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let dpr = 1;
  let copos = [];
  let raf = 0;
  let ultimo = 0;

  function pintarCapa(c) {
    c.cap.style.setProperty('--nieve', c.nivel.toFixed(3));
  }

  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const cantidad = () => (w < 640 ? 38 : 80);
  const nuevo = (arriba = false) => ({
    x: Math.random() * w,
    y: arriba ? -10 : Math.random() * h,
    r: Math.random() * 1.8 + 1,
    v: Math.random() * 0.6 + 0.45, // px por fotograma a 60 fps
    fase: Math.random() * Math.PI * 2,
    a: Math.random() * 0.5 + 0.5,
  });

  function cuadro(t) {
    const dt = Math.min((t - (ultimo || t)) / 16.7, 3);
    ultimo = t;
    ctx.clearRect(0, 0, w, h);
    const oscuro = document.documentElement.dataset.theme === 'dark';
    const rects = botones.map((b) => [b, b.getBoundingClientRect()]);

    for (let i = copos.length - 1; i >= 0; i--) {
      const c = copos[i];
      const yAntes = c.y;
      c.y += c.v * dt;
      c.fase += 0.015 * dt;
      c.x += Math.sin(c.fase) * 0.35 * dt;

      // ¿Cayó sobre el borde superior de un botón visible?
      let aterrizo = false;
      for (const [b, r] of rects) {
        if (r.width === 0 || r.bottom < 0 || r.top > h) continue;
        const capa = capas.get(b);
        const tope = r.top - capa.nivel * 10;
        if (yAntes <= tope && c.y >= tope && c.x > r.left + 6 && c.x < r.right - 6) {
          capa.nivel = Math.min(MAX_CAPA, capa.nivel + POR_COPO);
          pintarCapa(capa);
          aterrizo = true;
          break;
        }
      }
      if (aterrizo || c.y > h + 10) {
        copos[i] = nuevo(true);
        continue;
      }

      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      // Noche: copo blanco. Día: blanco azulado, que se distingue sobre el crema sin borde.
      ctx.fillStyle = oscuro ? `rgba(255,255,255,${c.a})` : `rgba(160,190,204,${c.a})`;
      ctx.fill();
    }
    raf = requestAnimationFrame(cuadro);
  }

  function iniciar() {
    detener();
    if (reduce.matches) {
      // Sin animación: nieve fija sobre los botones, sin copos cayendo
      capas.forEach((c) => {
        c.nivel = 0.7;
        pintarCapa(c);
      });
      ctx.clearRect(0, 0, w, h);
      return;
    }
    if (copos.length === 0) copos = Array.from({ length: cantidad() }, () => nuevo());
    ultimo = 0;
    raf = requestAnimationFrame(cuadro);
  }
  function detener() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  medir();
  iniciar();
  window.addEventListener('resize', () => {
    medir();
    copos = Array.from({ length: cantidad() }, () => nuevo());
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? detener() : iniciar()));
  reduce.addEventListener('change', iniciar);
}
