/**
 * Fondo vivo de toda la página: constelación acromática en Canvas 2D.
 *
 * Adaptado del comportamiento observado en Santa IA (canvas «constelacion»,
 * fijo detrás de todo el sitio):
 * - Puntos individuales que derivan lento y se unen con líneas finas.
 * - Al hacer scroll, la constelación se desplaza un poco más lento que el
 *   contenido (paralaje) y aparece en todas las secciones.
 * - Alrededor del cursor, los puntos se apartan y las líneas se iluminan;
 *   al quedarse quieto o salir, el desplazamiento y la luz decaen suavemente.
 * - Sobre titulares, textos y botones el fondo se calma para no restar
 *   legibilidad; las tarjetas y el pie lo tapan con su propia superficie.
 * Solo usa el color de texto del tema (negro en Día, blanco en Noche).
 * Con «Reducir movimiento» queda estático (sin deriva, paralaje ni interacción).
 * Temporada (data-temporada="navidad" en <html>): parte de los puntos se vuelven luces
 * doradas, rojas y verdes que titilan; las líneas siguen en el color del texto.
 */
import { isOverMark } from './marca-puntos.js';

// La constelación se mueve en cualquier pantalla salvo con «Reducir movimiento».
// En escritorio responde al cursor; en celular, al dedo (como en Santa IA).
const MOTION_QUERY = '(prefers-reduced-motion: no-preference)';

const CALM_SELECTOR = [
  'main h1',
  'main h2',
  'main h3',
  'main p',
  'main label',
  'main .btn',
  'main .link-btn',
  'main .hero__media',
  'main .hero__lockup',
].join(',');

const CFG = {
  density: 1 / 9500, // puntos por píxel² de pantalla (escritorio)
  densityMobile: 1 / 4500, // en pantallas angostas hacen falta más puntos para formar líneas
  minNodes: 40,
  maxNodes: 150,
  drift: [1.8, 4.5], // velocidad de deriva en px/s
  parallax: 0.1, // fracción del scroll que recorre la constelación
  link: 140, // distancia máxima para unir dos puntos
  push: 160, // radio en el que el cursor aparta los puntos
  pushForce: 280,
  pushMax: 90, // desplazamiento máximo de un punto
  release: 2.5, // velocidad con la que vuelven a su sitio
  light: 230, // radio de la luz alrededor del cursor
  lightFollow: 12, // suavizado de la luz (más alto = sigue más pegada)
  lightIn: 5, // aparición de la luz
  lightOut: 1.4, // desvanecimiento de la luz
  idle: 1400, // ms sin moverse antes de apagar la luz
  calmPad: 12, // margen alrededor del texto donde el fondo se calma
  calmFade: 48, // transición entre zona calmada y fondo libre
  calmFloor: 0.08, // intensidad mínima del fondo sobre el texto
  mobile: { link: 120, calmFade: 28, calmFloor: 0.16 }, // celular: más texto en poco espacio
  alpha: { dot: 0.5, line: 0.2, lit: 4.5, halo: 0.55 },
};

/* Luces de Navidad: proporción de puntos de cada color (el resto, color del texto). */
const LUCES = [
  { p: 0.18, dia: '#b8892c', noche: '#f2c66d' }, // dorado
  { p: 0.26, dia: '#c0263d', noche: '#ff6f81' }, // rojo navideño
  { p: 0.12, dia: '#1d6b45', noche: '#7fd6a3' }, // verde pino
];

export function mountFondoMotion(canvas, mark) {
  if (!canvas) return;
  const root = document.documentElement;
  const motion = window.matchMedia(MOTION_QUERY);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let W = 0;
  let H = 0;
  let dpr = 1;
  let nodes = [];
  let calm = []; // rectángulos de texto en coordenadas del documento
  let calmView = []; // los que caen en pantalla en este cuadro
  let color = '#000';
  let luces = []; // colores de las luces de temporada para el tema activo
  const temporada = () => root.dataset.temporada === 'navidad';
  let halo = null;
  let raf = 0;
  let last = 0;
  let scrollY = window.scrollY;
  let P = { link: CFG.link, calmFade: CFG.calmFade, calmFloor: CFG.calmFloor };

  // Estado del cursor (coordenadas de pantalla)
  let px = 0;
  let py = 0;
  let pointerIn = false; // cursor en la página y fuera de la N
  let lx = 0; // luz suavizada
  let ly = 0;
  let lit = 0; // intensidad de la luz (0–1)
  let lastMove = 0;

  /* ---------- Medidas ---------- */

  function readColor() {
    color = getComputedStyle(root).getPropertyValue('--fg').trim() || '#000';
    const noche = root.dataset.theme === 'dark';
    luces = LUCES.map((l) => (noche ? l.noche : l.dia));
    halo = document.createElement('canvas');
    halo.width = halo.height = 64;
    const h = halo.getContext('2d');
    h.fillStyle = color;
    h.globalAlpha = 0.07;
    for (let r = 16; r >= 1; r--) {
      h.beginPath();
      h.arc(32, 32, r * 2, 0, Math.PI * 2);
      h.fill();
    }
  }

  function measureCalm() {
    const sy = window.scrollY;
    calm = [...document.querySelectorAll(CALM_SELECTOR)]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width && r.height)
      .map((r) => ({
        l: r.left - CFG.calmPad,
        t: r.top + sy - CFG.calmPad,
        r: r.right + CFG.calmPad,
        b: r.bottom + sy + CFG.calmPad,
      }));
  }

  function selectCalmInView() {
    const top = scrollY - CFG.calmFade;
    const bottom = scrollY + H + CFG.calmFade;
    calmView = calm
      .filter((r) => r.b > top && r.t < bottom)
      .map((r) => ({ l: r.l, r: r.r, t: r.t - scrollY, b: r.b - scrollY }));
  }

  // 1 = fondo libre; CFG.calmFloor = encima del texto.
  function calmAt(x, y) {
    let d = Infinity;
    for (const r of calmView) {
      const dx = Math.max(r.l - x, 0, x - r.r);
      const dy = Math.max(r.t - y, 0, y - r.b);
      d = Math.min(d, Math.hypot(dx, dy));
      if (d === 0) break;
    }
    const k = Math.min(1, d / P.calmFade);
    const s = k * k * (3 - 2 * k);
    return P.calmFloor + (1 - P.calmFloor) * s;
  }

  function tonoAlAzar() {
    let r = Math.random();
    for (let i = 0; i < LUCES.length; i++) {
      if (r < LUCES[i].p) return i;
      r -= LUCES[i].p;
    }
    return -1;
  }

  function makeNode() {
    const a = Math.random() * Math.PI * 2;
    const v = CFG.drift[0] + Math.random() * (CFG.drift[1] - CFG.drift[0]);
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      r: 0.8 + Math.random() * 0.9,
      ox: 0,
      oy: 0,
      sx: 0,
      sy: 0,
      c: 1,
      luz: 0,
      tono: tonoAlAzar(),
      fase: Math.random() * Math.PI * 2,
    };
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (nodes.length && W && H) {
      for (const n of nodes) {
        n.x *= w / W;
        n.y *= h / H;
      }
    }
    W = w;
    H = h;
    P = W < 640 ? { ...CFG.mobile } : { link: CFG.link, calmFade: CFG.calmFade, calmFloor: CFG.calmFloor };
    const density = W < 640 ? CFG.densityMobile : CFG.density;
    const count = Math.round(Math.min(CFG.maxNodes, Math.max(CFG.minNodes, W * H * density)));
    while (nodes.length < count) nodes.push(makeNode());
    nodes.length = count;
    measureCalm();
    readColor();
  }

  /* ---------- Simulación ---------- */

  function wrap(v, size) {
    const span = size + 20;
    return ((((v + 10) % span) + span) % span) - 10;
  }

  function step(dt, now) {
    const decay = Math.exp(-CFG.release * dt);
    const push2 = CFG.push * CFG.push;
    const shift = scrollY * CFG.parallax;
    for (const n of nodes) {
      n.x = wrap(n.x + n.vx * dt, W);
      n.y = wrap(n.y + n.vy * dt, H);
      if (pointerIn) {
        const dx = n.x + n.ox - px;
        const dy = wrap(n.y - shift, H) + n.oy - py;
        const d2 = dx * dx + dy * dy;
        if (d2 < push2 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = (CFG.pushForce * (1 - d / CFG.push) * dt) / d;
          n.ox += dx * f;
          n.oy += dy * f;
        }
      }
      n.ox *= decay;
      n.oy *= decay;
      const o2 = n.ox * n.ox + n.oy * n.oy;
      if (o2 > CFG.pushMax * CFG.pushMax) {
        const k = CFG.pushMax / Math.sqrt(o2);
        n.ox *= k;
        n.oy *= k;
      }
    }
    // La luz sigue al cursor con retraso y se apaga si deja de moverse.
    const f = Math.min(1, CFG.lightFollow * dt);
    lx += (px - lx) * f;
    ly += (py - ly) * f;
    const idle = !pointerIn || now - lastMove > CFG.idle;
    lit = idle ? Math.max(0, lit - CFG.lightOut * dt) : Math.min(1, lit + CFG.lightIn * dt);
  }

  function draw() {
    selectCalmInView();
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = dpr >= 2 ? 0.75 : 1;
    const shift = motion.matches ? scrollY * CFG.parallax : 0;
    const L2 = CFG.light * CFG.light;
    for (const n of nodes) {
      n.sx = n.x + n.ox;
      n.sy = wrap(n.y - shift, H) + n.oy;
      n.c = calmAt(n.sx, n.sy);
      n.luz = 0;
      if (lit > 0) {
        const dx = n.sx - lx;
        const dy = n.sy - ly;
        const d2 = dx * dx + dy * dy;
        if (d2 < L2) n.luz = (1 - Math.sqrt(d2) / CFG.light) * lit;
      }
    }
    const link2 = P.link * P.link;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.sx - b.sx;
        const dy = a.sy - b.sy;
        const d2 = dx * dx + dy * dy;
        if (d2 >= link2) continue;
        const near = 1 - Math.sqrt(d2) / P.link;
        const c = Math.min(a.c, b.c);
        const glow = 1 + CFG.alpha.lit * (a.luz + b.luz) * 0.5;
        ctx.globalAlpha = Math.min(1, CFG.alpha.line * near * c * glow);
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }
    }
    const fiesta = temporada();
    const t = performance.now() / 1000;
    for (const n of nodes) {
      if (n.luz > 0 && halo) {
        const m = n.r * 7;
        ctx.globalAlpha = Math.min(1, CFG.alpha.halo * n.luz * n.c);
        ctx.drawImage(halo, n.sx - m, n.sy - m, m * 2, m * 2);
      }
      if (fiesta && n.tono >= 0) {
        // Luz de Navidad: más grande, con brillo suave y titilando (fija con «reducir movimiento»)
        const titila = motion.matches ? 0.55 + 0.45 * Math.sin(t * 1.6 + n.fase) : 0.85;
        const rr = n.r * 2.3 * (1 + 0.35 * n.luz);
        ctx.fillStyle = luces[n.tono];
        ctx.globalAlpha = Math.min(1, 0.28 * titila * Math.max(n.c, 0.5));
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, rr * 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = Math.min(1, (0.5 + 0.5 * titila) * Math.max(n.c, 0.5));
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, rr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = color;
        continue;
      }
      ctx.globalAlpha = Math.min(1, CFG.alpha.dot * n.c * (1 + 1.4 * n.luz));
      ctx.beginPath();
      ctx.arc(n.sx, n.sy, n.r * (1 + 0.35 * n.luz), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- Bucle (solo con movimiento permitido) ---------- */

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    step(dt, now);
    draw();
    if (motion.matches && !document.hidden) raf = requestAnimationFrame(frame);
  }

  function play() {
    if (!raf && motion.matches && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  // Composición estática: sin deriva, cursor ni paralaje.
  function still() {
    pause();
    pointerIn = false;
    lit = 0;
    for (const n of nodes) {
      n.ox = 0;
      n.oy = 0;
    }
    draw();
  }

  function refresh() {
    resize();
    if (motion.matches) play();
    else still();
  }

  function redrawIfStill() {
    measureCalm();
    if (!raf) draw();
  }

  /* ---------- Eventos ---------- */

  window.addEventListener(
    'pointermove',
    (e) => {
      if (!motion.matches || e.pointerType !== 'mouse') return;
      // Sobre la marca manda su propia onda: el fondo no reacciona ahí.
      pointerIn = !isOverMark(mark, e.clientX, e.clientY);
      px = e.clientX;
      py = e.clientY;
      if (pointerIn) {
        if (!lit) {
          lx = px;
          ly = py;
        }
        lastMove = performance.now();
      }
    },
    { passive: true },
  );
  root.addEventListener('pointerleave', () => {
    pointerIn = false;
  });

  // Celular: el dedo aparta los puntos y enciende la zona; al soltar, se calma.
  const onTouch = (e) => {
    const t = e.touches[0];
    if (!motion.matches || !t) return;
    pointerIn = !isOverMark(mark, t.clientX, t.clientY);
    px = t.clientX;
    py = t.clientY;
    if (!lit) {
      lx = px;
      ly = py;
    }
    lastMove = performance.now();
  };
  window.addEventListener('touchstart', onTouch, { passive: true });
  window.addEventListener('touchmove', onTouch, { passive: true });
  window.addEventListener('touchend', (e) => {
    if (!e.touches.length) pointerIn = false;
  });

  // En modo estático se vuelve a dibujar al hacer scroll para que el fondo
  // siga calmado bajo el texto que pasa por encima.
  let scrollQueued = false;
  window.addEventListener(
    'scroll',
    () => {
      scrollY = window.scrollY;
      if (raf || scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        scrollQueued = false;
        if (!raf) draw();
      });
    },
    { passive: true },
  );

  new MutationObserver(() => {
    readColor();
    if (!raf) draw();
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(refresh, 150);
  });
  // Cambios de contenido (fuentes, formulario, menú) mueven el texto.
  let calmTimer = 0;
  new ResizeObserver(() => {
    clearTimeout(calmTimer);
    calmTimer = setTimeout(redrawIfStill, 200);
  }).observe(document.body);
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
  setTimeout(redrawIfStill, 1200);

  refresh();
}
