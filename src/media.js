/* Reproductor compartido por la web principal y /navidad/.
   Solo se muestra la portada; el <video> (y la descarga del MP4) se crean al tocar «Reproducir». */

const ICON_PLAY =
  '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';

const players = [];

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * @param {HTMLElement} el contenedor .media
 * @param {object} video entrada de HERO_VIDEO o VIDEOS (src/config.js)
 * @param {{ onPlay?: (video: object) => void }} [opts] onPlay se llama una vez, al comenzar la reproducción
 */
export function renderMedia(el, video, { onPlay } = {}) {
  if (!el || !video) return;
  const mark = '<span class="media__mark" aria-hidden="true"></span>';
  const aspect = video.aspect === '9:16' ? 'portrait' : 'landscape';
  el.classList.add(`media--${aspect}`);
  const tag = el.dataset.tag ? `<span class="media__tag">${esc(el.dataset.tag)}</span>` : '';
  const duration = video.duration ? `<span class="media__duration">${video.duration}</span>` : '';

  if (!video.src) {
    el.classList.add('media--pending');
    el.innerHTML = `
      <div class="media__frame">
        ${mark}
        ${tag}
        <div class="media__bar">
          <span class="badge-pending">Video pendiente</span>
          <span class="media__caption">${esc(video.title)} · ${video.aspect}</span>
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
    if (onPlay) v.addEventListener('playing', () => onPlay(video), { once: true });
    v.play().catch(() => {
      /* si el navegador bloquea la reproducción, quedan los controles nativos */
    });
    v.focus({ preventScroll: true });
  });
}
