/* Nieve que cae por la página (sin acumularse en ningún elemento).
   Un solo <canvas> fijo, sin bloquear toques, pausado con la pestaña oculta
   y apagado con «reducir movimiento». */
import './efectos-navidad.css';

export function mountNieve(canvas) {
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.className = 'nieve';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let copos = [];
  let raf = 0;
  let ultimo = 0;

  function medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
    for (let i = 0; i < copos.length; i++) {
      const c = copos[i];
      c.y += c.v * dt;
      c.fase += 0.015 * dt;
      c.x += Math.sin(c.fase) * 0.35 * dt;
      if (c.y > h + 10) {
        copos[i] = nuevo(true);
        continue;
      }
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      // Noche: copo blanco. Día: blanco azulado, que se distingue sobre fondos claros.
      ctx.fillStyle = oscuro ? `rgba(255,255,255,${c.a})` : `rgba(160,190,204,${c.a})`;
      ctx.fill();
    }
    raf = requestAnimationFrame(cuadro);
  }

  function iniciar() {
    detener();
    ctx.clearRect(0, 0, w, h);
    if (reduce.matches) return;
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
