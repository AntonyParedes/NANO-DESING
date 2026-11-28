/**
 * Puntillismo: el logotipo y el isotipo se reconstruyen con puntos.
 *
 * Referencia (Santa IA, canvas «particle-mark»): al inicio y al final de la
 * página la marca llega formada por partículas. Aquí cada punto toma el color
 * real de la imagen original del Brand Kit (incluido el degradado de la N),
 * entra en diagonal como indica el motion del Brand Kit (curva
 * cubic-bezier(0.65, 0, 0.35, 1)) y, al completarse, la imagen original
 * reemplaza a los puntos sin cambiar ni un píxel de la marca.
 *
 * Con «Reducir movimiento» no se anima: la marca aparece directamente.
 */

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;

// Aproximación de cubic-bezier(0.65, 0, 0.35, 1).
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function sourceFor(host) {
  // Siempre la versión del tema activo (la <img> puede seguir mostrando la anterior
  // mientras carga la nueva, por eso no se usa currentSrc).
  const img = host.querySelector(':scope > img');
  const dark = root.dataset.theme === 'dark';
  if (img) return (dark ? img.dataset.srcDark : img.dataset.srcLight) || img.src;
  return dark ? host.dataset.dotsDark : host.dataset.dotsLight;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = src;
  });
}

function done(host) {
  host.setAttribute('data-dots-done', '');
  host.classList.remove('dots-assembling');
}

/**
 * Reconstruye la marca de `host` con puntos.
 * @param {HTMLElement} host  elemento con un <img> hijo o con la marca como fondo CSS
 * @param {{delay?: number, duration?: number, align?: 'center'|'left'}} opts
 */
export async function assemble(host, opts = {}) {
  if (!host) return;
  if (reduce.matches) {
    done(host);
    return;
  }
  const { delay = 0, duration = 1300, align = 'center' } = opts;
  host.removeAttribute('data-dots-done');
  host.classList.add('dots-assembling');
  host.querySelector(':scope > canvas.dots')?.remove();

  let im;
  try {
    im = await loadImage(sourceFor(host));
  } catch {
    done(host);
    return;
  }
  const rect = host.getBoundingClientRect();
  const w = rect.width;
  const h = rect.height;
  if (!w || !h) {
    done(host);
    return;
  }

  // Lienzo más grande que la marca para que los puntos lleguen desde fuera.
  const M = Math.round(Math.max(40, Math.min(160, 0.45 * Math.max(w, h))));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const canvas = document.createElement('canvas');
  canvas.className = 'dots';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = Math.round((w + 2 * M) * dpr);
  canvas.height = Math.round((h + 2 * M) * dpr);
  canvas.style.cssText = `position:absolute;left:${-M}px;top:${-M}px;width:${w + 2 * M}px;height:${h + 2 * M}px;pointer-events:none;z-index:2;`;
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  // Muestrea la imagen (proporción original, sin estirar).
  const off = document.createElement('canvas');
  off.width = Math.max(1, Math.round(w * dpr));
  off.height = Math.max(1, Math.round(h * dpr));
  const octx = off.getContext('2d', { willReadFrequently: true });
  const s = Math.min(off.width / im.naturalWidth, off.height / im.naturalHeight);
  const dw = im.naturalWidth * s;
  const dh = im.naturalHeight * s;
  const ox = align === 'left' ? 0 : (off.width - dw) / 2;
  const oy = (off.height - dh) / 2;
  octx.drawImage(im, ox, oy, dw, dh);
  const data = octx.getImageData(0, 0, off.width, off.height).data;

  const gap = Math.max(2.2, Math.min(4, Math.max(w, h) / 70)); // separación entre puntos (px CSS)
  const step = Math.max(1, Math.round(gap * dpr));
  const dot = Math.max(1, gap * 0.62 * dpr);
  const dots = [];
  for (let y = step / 2; y < off.height; y += step) {
    for (let x = step / 2; x < off.width; x += step) {
      const i = ((y | 0) * off.width + (x | 0)) * 4;
      const a = data[i + 3];
      if (a < 40) continue;
      const tx = x + M * dpr;
      const ty = y + M * dpr;
      // Llegan en diagonal (de arriba a la izquierda) con un poco de dispersión.
      const dist = (0.35 + Math.random() * 0.65) * M * dpr * 1.6;
      const ang = -2.36 + (Math.random() - 0.5) * 1.1;
      dots.push({
        tx,
        ty,
        sx: tx + Math.cos(ang) * dist,
        sy: ty + Math.sin(ang) * dist,
        d: ((x / off.width + y / off.height) / 2) * 0.42 + Math.random() * 0.12,
        c: `rgba(${data[i]},${data[i + 1]},${data[i + 2]},${(a / 255).toFixed(3)})`,
      });
    }
  }

  // Línea de tiempo (p = 0 → 1 es la duración indicada):
  // - viaje: cada punto sale con su retraso diagonal y llega antes de p = 1;
  // - fusión: los puntos crecen hasta cerrar los huecos mientras la imagen
  //   original aparece dentro del mismo lienzo y los puntos se desvanecen;
  // - al final el lienzo ya muestra la imagen completa y se cambia por la real.
  const maxDelay = 0.5;
  const travel = 1 - maxDelay; // todos los puntos llegan, a más tardar, en p = 1
  const merge = { start: 0.72, end: 1.32 }; // aparición de la imagen original
  const fade = { start: 0.95, end: 1.4 }; // desvanecimiento de los puntos
  const grow = { start: 0.8, end: 1.25, to: 1.9 }; // los puntos crecen hasta tocarse
  const ramp = (p, r) => ease(Math.min(1, Math.max(0, (p - r.start) / (r.end - r.start))));
  for (const d of dots) d.d = Math.min(maxDelay, d.d);
  const t0 = performance.now() + delay;

  await new Promise((resolve) => {
    function frame(now) {
      const p = (now - t0) / duration;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (p >= 0) {
        const imageAlpha = ramp(p, merge);
        if (imageAlpha > 0) {
          ctx.globalAlpha = imageAlpha;
          ctx.drawImage(off, M * dpr, M * dpr);
        }
        const dotsAlpha = 1 - ramp(p, fade);
        const size = dot * (1 + (grow.to - 1) * ramp(p, grow));
        if (dotsAlpha > 0) {
          for (const d of dots) {
            const k = Math.min(1, Math.max(0, (p - d.d) / travel));
            if (k <= 0) continue;
            const e = ease(k);
            ctx.globalAlpha = Math.min(1, k * 2.2) * dotsAlpha;
            ctx.fillStyle = d.c;
            ctx.fillRect(d.sx + (d.tx - d.sx) * e - size / 2, d.sy + (d.ty - d.sy) * e - size / 2, size, size);
          }
        }
        ctx.globalAlpha = 1;
      }
      if (p < fade.end) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });

  // El lienzo ya muestra la imagen completa: se cambia por la original sin salto.
  done(host);
  requestAnimationFrame(() => canvas.remove());
}

/** Marca como listos los elementos cuando no se va a animar (sin JS de efectos). */
export function revealAll() {
  document.querySelectorAll('[data-dots]').forEach(done);
}
