const PADDING = 28;
const RADIUS = 54;
const STEP = 3;

export function mountIsotipoMotion(mark) {
  const source = mark.querySelector('img');
  const canvas = mark.querySelector('canvas');
  const area = mark.parentElement;
  const motion = window.matchMedia(
    '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
  );

  let context;
  let points;
  let frame = 0;
  let intensity = 0;
  let targetIntensity = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;

  function sampleImage() {
    const width = source.naturalWidth;
    const height = source.naturalHeight;
    canvas.width = width + 2 * PADDING;
    canvas.height = height + 2 * PADDING;
    context = canvas.getContext('2d');
    if (!context) return false;

    context.drawImage(source, 0, 0);
    const { data } = context.getImageData(0, 0, width, height);
    points = [];
    for (let row = 1; row < height; row += STEP) {
      for (let column = 1; column < width; column += STEP) {
        const index = (row * width + column) * 4;
        if (data[index + 3] < 36) continue;
        const color = `rgba(${data[index]}, ${data[index + 1]}, ${data[index + 2]}, ${data[index + 3] / 255})`;
        points.push({ x: column + PADDING, y: row + PADDING, color });
      }
    }
    return true;
  }

  function paint() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(source, PADDING, PADDING);

    // Replace the part nearest the pointer with samples of the same artwork.
    const mask = context.createRadialGradient(x, y, 0, x, y, RADIUS);
    mask.addColorStop(0, `rgba(0, 0, 0, ${intensity * 0.82})`);
    mask.addColorStop(0.55, `rgba(0, 0, 0, ${intensity * 0.55})`);
    mask.addColorStop(1, 'transparent');
    context.globalCompositeOperation = 'destination-out';
    context.fillStyle = mask;
    context.fillRect(x - RADIUS, y - RADIUS, 2 * RADIUS, 2 * RADIUS);
    context.globalCompositeOperation = 'source-over';

    for (const point of points) {
      const dx = point.x - x;
      const dy = point.y - y;
      const distance = Math.hypot(dx, dy);
      if (distance >= RADIUS) continue;

      const influence = (1 - distance / RADIUS) * intensity;
      const offset = Math.sin(distance * 0.16) * influence * 20 / Math.max(distance, 1);
      context.globalAlpha = Math.min(1, influence * 1.65);
      context.fillStyle = point.color;
      context.fillRect(point.x + dx * offset, point.y + dy * offset, 2.35, 2.35);
    }
    context.globalAlpha = 1;
  }

  function animate() {
    frame = 0;
    intensity += (targetIntensity - intensity) * 0.22;
    x += (targetX - x) * 0.28;
    y += (targetY - y) * 0.28;

    if (!targetIntensity && intensity < 0.015) {
      intensity = 0;
      canvas.hidden = true;
      return;
    }
    paint();
    canvas.hidden = false;

    if (Math.abs(targetIntensity - intensity) > 0.008 || Math.hypot(targetX - x, targetY - y) > 0.35) {
      schedule();
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(animate);
  }

  function settle() {
    targetIntensity = 0;
    if (intensity) schedule();
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    intensity = 0;
    targetIntensity = 0;
    canvas.hidden = true;
  }

  area.addEventListener('pointermove', (event) => {
    if (!motion.matches || event.pointerType === 'touch' || !source.naturalWidth) return;
    const rect = mark.getBoundingClientRect();
    if (!rect.width) return;
    const localX = (event.clientX - rect.left) * source.naturalWidth / rect.width;
    const localY = (event.clientY - rect.top) * source.naturalHeight / rect.height;
    const edgeX = Math.max(0, -localX, localX - source.naturalWidth);
    const edgeY = Math.max(0, -localY, localY - source.naturalHeight);
    if (Math.hypot(edgeX, edgeY) >= RADIUS) {
      settle();
      return;
    }
    if (!points && !sampleImage()) return;
    targetX = localX + PADDING;
    targetY = localY + PADDING;
    if (!intensity) {
      x = targetX;
      y = targetY;
    }
    targetIntensity = 1;
    schedule();
  }, { passive: true });
  area.addEventListener('pointerleave', settle);
  motion.addEventListener('change', reset);
  document.addEventListener('visibilitychange', reset);
}
