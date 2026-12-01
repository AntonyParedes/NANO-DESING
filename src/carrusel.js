/* Carrusel en arco (técnica observada en agrumeafarm.it, hecha sin librerías):
   una fila de piezas que pasa de lado a lado; cada una crece al acercarse al centro,
   se inclina un poco y baja en arco hacia los costados. Se arrastra con el dedo,
   avanza solo (pausa breve en cada pieza) y respeta «reducir movimiento».

   mountArc(el, items, opts)
   - items: [{ thumb, w, h, label }]
   - opts.renderCenter(card, item): se llama cuando una pieza queda al centro (p. ej., reproducir un clip)
   - opts.leaveCenter(card, item): cuando deja de estar al centro
   - opts.onOpen(item, index): al tocar la pieza del centro
   - opts.dwell: ms de pausa en cada pieza; opts.spacing: separación en fracción del ancho */

const TILTS = [-9, 7, -5, 11, -12, 6, -7, 10, -4, 8, -10, 5];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

export function mountArc(el, items, opts = {}) {
  if (!el || !items.length) return null;
  const track = el.querySelector('.arc__track');
  const n = items.length;
  const dwell = opts.dwell ?? 3600;
  const cards = items.map((item, i) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'arc__card';
    card.style.setProperty('--ar', `${item.w} / ${item.h}`);
    card.style.setProperty('--rw', (item.w / item.h).toFixed(4));
    if (item.alt) card.dataset.alt = item.alt;
    card.setAttribute('aria-label', item.label);
    const img = document.createElement('img');
    img.alt = item.alt || '';
    img.decoding = 'async';
    img.width = item.w;
    img.height = item.h;
    img.draggable = false;
    img.dataset.src = item.thumb;
    card.append(img);
    card.addEventListener('click', (e) => {
      if (moved) return e.preventDefault();
      if (i === activo) opts.onOpen?.(item, i);
      else irA(i);
    });
    track.append(card);
    return card;
  });

  let pos = 0; // posición continua (índice de la pieza al centro)
  let objetivo = 0;
  let activo = -1;
  let ultimoCambio = performance.now();
  let raf = 0;
  let visible = true;
  let arrastre = null;
  let moved = false;

  const wrap = (d) => ((((d + n / 2) % n) + n) % n) - n / 2;

  function medidas() {
    const w = el.clientWidth;
    return { w, sp: Math.min(w * (opts.spacing ?? 0.36), opts.maxSpacing ?? 260) };
  }

  function pintar() {
    const { sp } = medidas();
    cards.forEach((card, i) => {
      const d = wrap(i - pos);
      const ad = Math.abs(d);
      if (ad > 2.7) {
        card.hidden = true;
        return;
      }
      card.hidden = false;
      const img = card.firstChild;
      if (!img.src) img.src = img.dataset.src; // solo se cargan las piezas cercanas
      const escala = 0.46 + 0.54 * Math.exp(-d * d * 1.6);
      const giro = TILTS[i % TILTS.length] * Math.min(ad, 1);
      const y = d * d * 22;
      card.style.transform = `translate(-50%, -50%) translate(${(d * sp).toFixed(1)}px, ${y.toFixed(1)}px) rotate(${giro.toFixed(2)}deg) scale(${escala.toFixed(3)})`;
      card.style.zIndex = String(100 - Math.round(ad * 10));
      card.style.setProperty('--sombra', (1 - Math.min(ad, 1) * 0.35).toFixed(2));
      card.style.filter = ad > 0.15 ? `brightness(${(1 - Math.min(ad, 2) * 0.12).toFixed(2)})` : 'none';
      card.tabIndex = ad < 0.5 ? 0 : -1;
    });
    const nuevo = ((Math.round(pos) % n) + n) % n;
    if (nuevo !== activo && Math.abs(wrap(nuevo - pos)) < 0.12) {
      if (activo >= 0) {
        cards[activo].classList.remove('is-centro');
        opts.leaveCenter?.(cards[activo], items[activo]);
      }
      activo = nuevo;
      cards[activo].classList.add('is-centro');
      opts.renderCenter?.(cards[activo], items[activo], activo);
    }
  }

  function irA(i) {
    objetivo = pos + wrap(i - pos);
    ultimoCambio = performance.now();
    arrancar();
  }

  function cuadro(t) {
    raf = 0;
    if (!arrastre) {
      if (!reduce.matches && visible && t - ultimoCambio > dwell && Math.abs(objetivo - pos) < 0.01) {
        objetivo = Math.round(pos) + 1;
        ultimoCambio = t;
      }
      const k = reduce.matches ? 1 : 0.085;
      pos += (objetivo - pos) * k;
      if (Math.abs(objetivo - pos) < 0.001) pos = objetivo;
    }
    pintar();
    if (visible && !document.hidden) raf = requestAnimationFrame(cuadro);
  }
  function arrancar() {
    if (!raf) raf = requestAnimationFrame(cuadro);
  }

  // Arrastre con dedo o mouse
  el.addEventListener('pointerdown', (e) => {
    arrastre = { x: e.clientX, y: e.clientY, pos, t: performance.now(), v: 0, lx: e.clientX, lt: performance.now(), capt: false };
    moved = false;
  });
  el.addEventListener('pointermove', (e) => {
    if (!arrastre) return;
    const dx = e.clientX - arrastre.x;
    if (!arrastre.capt) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - arrastre.y)) return;
      arrastre.capt = true;
      moved = true;
      el.setPointerCapture(e.pointerId);
    }
    const { sp } = medidas();
    pos = arrastre.pos - dx / sp;
    const now = performance.now();
    arrastre.v = (e.clientX - arrastre.lx) / Math.max(1, now - arrastre.lt);
    arrastre.lx = e.clientX;
    arrastre.lt = now;
    arrancar();
  });
  const soltar = () => {
    if (!arrastre) return;
    const { sp } = medidas();
    if (arrastre.capt) objetivo = Math.round(pos - (arrastre.v * 180) / sp);
    arrastre = null;
    ultimoCambio = performance.now();
    arrancar();
    setTimeout(() => (moved = false), 0);
  };
  el.addEventListener('pointerup', soltar);
  el.addEventListener('pointercancel', soltar);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') irA((activo + 1) % n);
    if (e.key === 'ArrowLeft') irA((activo - 1 + n) % n);
  });

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) arrancar();
  }).observe(el);
  document.addEventListener('visibilitychange', () => !document.hidden && arrancar());
  window.addEventListener('resize', () => arrancar());

  pintar();
  arrancar();
  return { irA, get activo() { return activo; } };
}
