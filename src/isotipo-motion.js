/**
 * Isotipo vivo: la N original del Brand Kit se ondula como agua bajo el cursor.
 *
 * Referencia de movimiento (Santa IA): su logo es un canvas 2D de partículas
 * que vuelven a su sitio con un resorte amortiguado. Aquí no usamos puntos:
 * deformamos la imagen completa píxel a píxel (mapa de desplazamiento), así la
 * silueta se mantiene continua y solo la recorre una onda.
 *
 * - El centro de la onda sigue al cursor con un pequeño retraso (suavizado).
 * - Al salir de la N, la amplitud decae y la imagen recupera su forma exacta.
 * - Solo se activa en escritorio con puntero fino y sin «Reducir movimiento».
 */

const PAD = 0.14 / 1.28; // margen del canvas respecto a su tamaño (ver CSS: 128 %)
const MOTION_QUERY =
  '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

// Ajustes de la onda, en fracciones del ancho de la N para que escale con ella.
const WAVE = {
  radius: 0.55, // alcance de la onda alrededor del cursor
  amplitude: 0.035, // desplazamiento máximo
  wavelength: 0.26, // distancia entre crestas
  speed: 2.6, // velocidad angular (rad/s · 2π) de las crestas
  follow: 7, // seguimiento del cursor: más alto = menos retraso
  rise: 5, // velocidad con que aparece la onda
  fall: 3.2, // velocidad con que se calma al salir
  shade: 0.04, // luz y sombra muy suaves sobre la superficie (sensación de agua)
};

export function mountIsotipoMotion(mark) {
  if (!mark) return;
  const img = mark.querySelector('img');
  const canvas = mark.querySelector('canvas');
  const root = document.documentElement;
  const motion = window.matchMedia(MOTION_QUERY);

  let ctx = null;
  let src = null; // píxeles originales (con margen transparente)
  let out = null; // ImageData de salida
  let W = 0;
  let H = 0;
  let size = 1; // ancho de la N en píxeles del canvas
  let raf = 0;
  let last = 0;
  let amp = 0; // amplitud actual (0–1)
  let target = 0; // amplitud objetivo
  let cx = 0; // centro de la onda (suavizado)
  let cy = 0;
  let tx = 0; // posición real del cursor
  let ty = 0;
  let t = 0;
  let ready = false;

  /* ---------- Imagen según el tema ---------- */

  function themedSrc() {
    return root.dataset.theme === 'dark' ? img.dataset.srcDark : img.dataset.srcLight;
  }

  function syncTheme() {
    const next = themedSrc();
    if (next && !img.src.endsWith(next)) {
      ready = false;
      img.src = next;
    }
  }

  new MutationObserver(syncTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  syncTheme();

  /* ---------- Preparación del canvas ---------- */

  // El canvas está oculto mientras no hay onda: su caja se calcula desde la N.
  function canvasRect() {
    const r = mark.getBoundingClientRect();
    const mx = r.width * 0.14;
    const my = r.height * 0.14;
    return { left: r.left - mx, top: r.top - my, width: r.width + 2 * mx, height: r.height + 2 * my };
  }

  function prepare() {
    if (!img.complete || !img.naturalWidth) return false;
    const rect = canvasRect();
    if (!rect.width) return false;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.round(rect.width * dpr);
    H = Math.round(rect.height * dpr);
    canvas.width = W;
    canvas.height = H;
    ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return false;

    // Dibuja la N dentro del margen respetando su proporción (sin estirar).
    const boxW = W * (1 - 2 * PAD);
    const boxH = H * (1 - 2 * PAD);
    const scale = Math.min(boxW / img.naturalWidth, boxH / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
    src = ctx.getImageData(0, 0, W, H);
    out = ctx.createImageData(W, H);
    size = dw;
    ready = true;
    return true;
  }

  /* ---------- Render: mapa de desplazamiento radial ---------- */

  function render() {
    const s = src.data;
    const o = out.data;
    o.set(s);

    const R = WAVE.radius * size;
    const A = WAVE.amplitude * size * amp;
    const k = (2 * Math.PI) / (WAVE.wavelength * size);
    const phase = t * WAVE.speed * 2 * Math.PI;
    const shade = WAVE.shade * amp;

    const x0 = Math.max(0, Math.floor(cx - R));
    const x1 = Math.min(W - 1, Math.ceil(cx + R));
    const y0 = Math.max(0, Math.floor(cy - R));
    const y1 = Math.min(H - 1, Math.ceil(cy + R));
    const R2 = R * R;

    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 >= R2) continue;
        const d = Math.sqrt(d2) || 1e-3;
        const fall = 1 - d2 / R2; // se apaga suave hacia el borde
        const env = fall * fall;
        const wave = Math.sin(k * d - phase);
        const disp = A * env * wave;
        // Muestra el píxel de origen desplazado en dirección radial (bilineal).
        const sx = x - (dx / d) * disp;
        const sy = y - (dy / d) * disp;
        const ix = sx | 0;
        const iy = sy | 0;
        if (ix < 0 || iy < 0 || ix >= W - 1 || iy >= H - 1) continue;
        const fx = sx - ix;
        const fy = sy - iy;
        const i00 = (iy * W + ix) * 4;
        const i10 = i00 + 4;
        const i01 = i00 + W * 4;
        const i11 = i01 + 4;
        const w00 = (1 - fx) * (1 - fy);
        const w10 = fx * (1 - fy);
        const w01 = (1 - fx) * fy;
        const w11 = fx * fy;
        const a = s[i00 + 3] * w00 + s[i10 + 3] * w10 + s[i01 + 3] * w01 + s[i11 + 3] * w11;
        const di = (y * W + x) * 4;
        if (a < 0.5) {
          o[di + 3] = 0;
          continue;
        }
        // Luz de la superficie: la pendiente de la onda aclara u oscurece.
        const light = 1 + shade * env * Math.cos(k * d - phase);
        for (let c = 0; c < 3; c++) {
          // Promedio premultiplicado para no ensuciar los bordes.
          const v =
            (s[i00 + c] * s[i00 + 3] * w00 +
              s[i10 + c] * s[i10 + 3] * w10 +
              s[i01 + c] * s[i01 + 3] * w01 +
              s[i11 + c] * s[i11 + 3] * w11) /
            a;
          o[di + c] = Math.max(0, Math.min(255, v * light));
        }
        o[di + 3] = a;
      }
    }
    ctx.putImageData(out, 0, 0);
  }

  /* ---------- Bucle ---------- */

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    t += dt;
    const follow = 1 - Math.exp(-WAVE.follow * dt);
    cx += (tx - cx) * follow;
    cy += (ty - cy) * follow;
    const rate = target > amp ? WAVE.rise : WAVE.fall;
    amp += (target - amp) * (1 - Math.exp(-rate * dt));

    if (!target && amp < 0.01) {
      stop();
      return;
    }
    render();
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (!ready && !prepare()) return;
    mark.classList.add('is-live');
    canvas.hidden = false;
    if (!raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  // Devuelve la N a su forma exacta y muestra otra vez la imagen original.
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    amp = 0;
    target = 0;
    canvas.hidden = true;
    mark.classList.remove('is-live');
  }

  /* ---------- Cursor ---------- */

  // Escucha en toda la portada: el lienzo no bloquea clics (pointer-events: none).
  const area = mark.closest('section') || document;
  area.addEventListener(
    'pointermove',
    (e) => {
      if (!motion.matches || e.pointerType !== 'mouse') return;
      if (!mark.hasAttribute('data-dots-done')) return; // aún se está formando con puntos
      const r = canvasRect();
      if (!r.width) return;
      const inside =
        e.clientX >= r.left &&
        e.clientX <= r.left + r.width &&
        e.clientY >= r.top &&
        e.clientY <= r.top + r.height;
      const lx = ((e.clientX - r.left) / r.width) * W;
      const ly = ((e.clientY - r.top) / r.height) * H;
      if (!inside) {
        if (target) target = 0;
        return;
      }
      if (!ready && !prepare()) return;
      tx = lx;
      ty = ly;
      if (!amp) {
        cx = lx;
        cy = ly;
      }
      target = 1;
      start();
    },
    { passive: true },
  );
  area.addEventListener('pointerleave', () => {
    target = 0;
  });

  img.addEventListener('load', () => {
    ready = false;
    if (raf) prepare();
  });
  window.addEventListener('resize', () => {
    ready = false;
    stop();
  });
  motion.addEventListener('change', stop);
  document.addEventListener('visibilitychange', () => document.hidden && stop());
}

/** Indica si el cursor está sobre la N (lo usa el fondo para no competir). */
export function isOverMark(mark, x, y) {
  if (!mark) return false;
  const r = mark.getBoundingClientRect();
  const m = r.width * 0.14;
  return x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m;
}
