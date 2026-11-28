/**
 * Marca en puntillismo: isotipo + logotipo del Brand Kit dibujados con puntos.
 *
 * Referencia (Santa IA, canvas «particle-mark»): en la portada y al final de
 * la página la marca vive como partículas, no como imagen sólida, y así se
 * distingue del logotipo de la cabecera.
 *
 * - Llegada: los puntos entran en diagonal (curva del Brand Kit) y forman la marca.
 * - Cursor (escritorio): una onda tipo agua recorre los puntos alrededor del
 *   cursor, lo sigue con un pequeño retraso y se calma al salir.
 * - Toque o clic: un anillo de onda se expande desde ese punto.
 * - Cada punto toma el color real de la marca original (incluido el degradado).
 * - Con «Reducir movimiento» la marca aparece formada y quieta.
 */

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const fine = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

// Composición horizontal (Brand Kit, p. 6): separación X = ¼ de la altura del isotipo.
// Proporción del logotipo respecto al isotipo pendiente de aprobación en el Brand Kit.
const LOCKUP = { gap: 0.25, logo: 0.5 };

const SRC = {
  light: { iso: '/brand/isotipo-degradado-negro-480.png', logo: '/brand/logotipo-negro.png' },
  dark: { iso: '/brand/isotipo-degradado-blanco-480.png', logo: '/brand/logotipo-blanco.png' },
};

// Onda suave: poco desplazamiento, crestas amplias y lentas, entrada y salida graduales.
const WAVE = {
  radius: 0.17, // alcance de la onda (fracción del ancho de la marca)
  amplitude: 0.0065, // desplazamiento máximo (fracción del ancho)
  wavelength: 0.1, // distancia entre crestas
  speed: 1.2, // ciclos por segundo
  follow: 4, // seguimiento del cursor (más bajo = más retraso y suavidad)
  rise: 2.2,
  fall: 1.8,
};
const RING = { speed: 0.55, width: 0.09, amplitude: 0.007, life: 1.6 }; // en fracciones del ancho

// Aproximación de cubic-bezier(0.65, 0, 0.35, 1).
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const cache = new Map();
function load(src) {
  if (!cache.has(src)) {
    cache.set(
      src,
      new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = src;
      }),
    );
  }
  return cache.get(src);
}

/** Relación de aspecto de la composición, para reservar su espacio en CSS. */
export const LOCKUP_RATIO = (() => {
  const iso = 900 / 973; // ancho/alto del isotipo
  const logo = 1182 / 290; // ancho/alto del logotipo
  return iso + LOCKUP.gap + logo * LOCKUP.logo;
})();

export function mountMarcaPuntos(host, { delay = 0, duration = 1500, autoplay = true } = {}) {
  if (!host) return null;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let W = 0; // tamaño en píxeles del canvas (incluye margen)
  let H = 0;
  let dpr = 1;
  let M = 0; // margen para que los puntos lleguen desde fuera y la onda no se corte
  let width = 1; // ancho de la marca en píxeles del canvas
  let dots = [];
  let built = false;
  let builtSize = ''; // tamaño del contenedor con el que se calcularon los puntos
  let raf = 0;
  let last = 0;
  let t = 0;
  let introStart = -1; // instante de inicio de la llegada (ms)
  let introDone = false;

  // Onda que sigue al cursor
  let amp = 0;
  let target = 0;
  let cx = 0;
  let cy = 0;
  let tx = 0;
  let ty = 0;
  // Anillos por toque o clic
  const rings = [];

  async function build() {
    const theme = root.dataset.theme === 'dark' ? 'dark' : 'light';
    let iso;
    let logo;
    try {
      [iso, logo] = await Promise.all([load(SRC[theme].iso), load(SRC[theme].logo)]);
    } catch {
      return;
    }
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    builtSize = `${Math.round(rect.width)}x${Math.round(rect.height)}`;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const cssM = Math.round(Math.max(24, Math.min(120, rect.width * 0.12)));
    M = cssM * dpr;
    W = Math.round((rect.width + 2 * cssM) * dpr);
    H = Math.round((rect.height + 2 * cssM) * dpr);
    canvas.width = W;
    canvas.height = H;
    canvas.style.cssText = `position:absolute;left:${-cssM}px;top:${-cssM}px;width:${rect.width + 2 * cssM}px;height:${rect.height + 2 * cssM}px;pointer-events:none;`;

    // Compone isotipo + logotipo sin estirar ninguno.
    const off = document.createElement('canvas');
    off.width = Math.round(rect.width * dpr);
    off.height = Math.round(rect.height * dpr);
    const o = off.getContext('2d', { willReadFrequently: true });
    // Ajusta la altura para que la composición quepa en el ancho disponible.
    const unit = iso.naturalWidth / iso.naturalHeight + LOCKUP.gap + (logo.naturalWidth / logo.naturalHeight) * LOCKUP.logo;
    const isoH = Math.min(off.height, off.width / unit);
    const isoW = (iso.naturalWidth / iso.naturalHeight) * isoH;
    const logoH = isoH * LOCKUP.logo;
    const logoW = (logo.naturalWidth / logo.naturalHeight) * logoH;
    const gap = isoH * LOCKUP.gap;
    const total = isoW + gap + logoW;
    const y0 = (off.height - isoH) / 2;
    const x0 = (off.width - total) / 2;
    o.drawImage(iso, x0, y0, isoW, isoH);
    o.drawImage(logo, x0 + isoW + gap, y0 + (isoH - logoH) / 2, logoW, logoH);
    const data = o.getImageData(0, 0, off.width, off.height).data;
    width = total;

    // Puntos en una retícula con algo de azar (aspecto de punteado, no de cuadrícula).
    // Puntos finos y densos para que se lean los trazos delgados de «DESIGN».
    const step = Math.max(2, Math.round(Math.min(2.2, Math.max(1.4, rect.width / 280)) * dpr));
    const size = step * 0.62;
    const next = [];
    for (let y = step / 2; y < off.height; y += step) {
      for (let x = step / 2; x < off.width; x += step) {
        const jx = x + (Math.random() - 0.5) * step * 0.45;
        const jy = y + (Math.random() - 0.5) * step * 0.45;
        const ix = Math.min(off.width - 1, Math.max(0, jx | 0));
        const iy = Math.min(off.height - 1, Math.max(0, jy | 0));
        const i = (iy * off.width + ix) * 4;
        const a = data[i + 3];
        if (a < 45) continue;
        const hx = jx + M;
        const hy = jy + M;
        const dist = (0.35 + Math.random() * 0.65) * M * 2.2;
        const ang = -2.36 + (Math.random() - 0.5) * 1.1;
        next.push({
          hx,
          hy,
          sx: hx + Math.cos(ang) * dist,
          sy: hy + Math.sin(ang) * dist,
          d: Math.min(0.5, (jx / off.width) * 0.38 + (jy / off.height) * 0.08 + Math.random() * 0.1),
          s: size * (0.75 + Math.random() * 0.5),
          c: `rgba(${data[i]},${data[i + 1]},${data[i + 2]},${((a / 255) * (0.8 + Math.random() * 0.2)).toFixed(3)})`,
        });
      }
    }
    dots = next;
    built = true;
  }

  /* ---------- Dibujo ---------- */

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    const intro = introDone ? 1 : Math.max(0, (now - introStart) / duration);
    const R = WAVE.radius * width;
    const R2 = R * R;
    const A = WAVE.amplitude * width * amp;
    const k = (2 * Math.PI) / (WAVE.wavelength * width);
    const phase = t * WAVE.speed * 2 * Math.PI;
    const live = rings.map((r) => {
      const age = (now - r.t0) / 1000;
      return { x: r.x, y: r.y, front: age * RING.speed * width, a: RING.amplitude * width * Math.max(0, 1 - age / RING.life) };
    });
    const band = RING.width * width;

    for (const p of dots) {
      let x = p.hx;
      let y = p.hy;
      let alpha = 1;
      if (!introDone) {
        const kk = Math.min(1, Math.max(0, (intro - p.d) / 0.5));
        if (kk <= 0) continue;
        const e = ease(kk);
        x = p.sx + (p.hx - p.sx) * e;
        y = p.sy + (p.hy - p.sy) * e;
        alpha = Math.min(1, kk * 2.2);
      }
      if (amp > 0.002) {
        const dx = x - cx;
        const dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const d = Math.sqrt(d2) || 1e-3;
          const env = (1 - d2 / R2) ** 2;
          const disp = A * env * Math.sin(k * d - phase);
          x += (dx / d) * disp;
          y += (dy / d) * disp;
        }
      }
      for (const r of live) {
        if (r.a <= 0) continue;
        const dx = x - r.x;
        const dy = y - r.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1e-3;
        const u = (d - r.front) / band;
        if (u > -2 && u < 2) {
          const disp = r.a * Math.exp(-u * u * 2) * Math.sin(u * Math.PI);
          x += (dx / d) * disp;
          y += (dy / d) * disp;
        }
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.c;
      ctx.fillRect(x - p.s / 2, y - p.s / 2, p.s, p.s);
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    t += dt;
    const f = 1 - Math.exp(-WAVE.follow * dt);
    cx += (tx - cx) * f;
    cy += (ty - cy) * f;
    amp += (target - amp) * (1 - Math.exp(-(target > amp ? WAVE.rise : WAVE.fall) * dt));
    if (!target && amp < 0.02) amp = 0; // por debajo de esto el movimiento ya es subpíxel
    for (let i = rings.length - 1; i >= 0; i--) if ((now - rings[i].t0) / 1000 > RING.life) rings.splice(i, 1);
    if (!introDone && now - introStart >= duration) introDone = true;
    draw(now);
    if (!introDone || amp > 0 || target || rings.length) raf = requestAnimationFrame(frame);
  }

  function kick() {
    if (!raf && built) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  /** Vuelve a formar la marca con puntos (llegada en diagonal). */
  async function play(extraDelay = 0) {
    started = true;
    if (!built) await build();
    if (!built) return;
    if (reduce.matches) {
      introDone = true;
      draw(performance.now());
      return;
    }
    introDone = false;
    introStart = performance.now() + extraDelay;
    kick();
  }

  let started = false; // sin autoplay, nada se dibuja hasta llamar a play()

  async function rebuild() {
    built = false;
    await build();
    if (!built || !started) return;
    if (raf) return; // el bucle en curso ya dibuja con los nuevos puntos
    draw(performance.now());
  }

  /* ---------- Interacción ---------- */

  function local(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H, r };
  }

  function overMark(e) {
    const r = host.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  }

  const area = host.closest('section, footer') || document;
  area.addEventListener(
    'pointermove',
    (e) => {
      if (!fine.matches || e.pointerType !== 'mouse' || !introDone) return;
      if (!overMark(e)) {
        target = 0;
        return;
      }
      const p = local(e);
      tx = p.x;
      ty = p.y;
      if (!amp) {
        cx = p.x;
        cy = p.y;
      }
      target = 1;
      kick();
    },
    { passive: true },
  );
  area.addEventListener('pointerleave', () => {
    target = 0;
  });
  // Toque o clic sobre la marca: anillo de onda (como el clic en Santa IA).
  host.addEventListener('pointerdown', (e) => {
    if (reduce.matches || !introDone) return;
    const p = local(e);
    if (rings.length < 3) rings.push({ x: p.x, y: p.y, t0: performance.now() });
    kick();
  });

  new MutationObserver(rebuild).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  // Recalcula cuando cambia el espacio de la marca (carga de estilos, giro, resize).
  let timer = 0;
  new ResizeObserver(([entry]) => {
    const { width: w, height: h } = entry.contentRect;
    if (!w || !h || `${Math.round(w)}x${Math.round(h)}` === builtSize) return;
    clearTimeout(timer);
    timer = setTimeout(rebuild, 120);
  }).observe(host);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });

  if (autoplay) play(delay);
  else build();
  return { play };
}

/** Indica si el cursor está sobre la marca (lo usa el fondo para no competir). */
export function isOverMark(mark, x, y) {
  if (!mark) return false;
  const r = mark.getBoundingClientRect();
  const m = r.height * 0.15;
  return x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m;
}
