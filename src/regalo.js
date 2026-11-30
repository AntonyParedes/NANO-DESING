/* Botón regalo: cinta y lazo rojo sobre los botones [data-regalo].
   Al tocar, el lazo sale volando y la cinta cae; la acción del botón (WhatsApp o formulario)
   ocurre al instante, sin esperar la animación. A los pocos segundos el regalo vuelve a armarse. */
import './efectos-navidad.css';

const LAZO = `<svg viewBox="0 0 40 22" aria-hidden="true" focusable="false">
  <path d="M20 14C14 4 4 1 3 7s9 9 17 7z" fill="#d12e45"/>
  <path d="M20 14C26 4 36 1 37 7s-9 9-17 7z" fill="#d12e45"/>
  <path d="M20 14c-5-6-11-7-13-5M20 14c5-6 11-7 13-5" fill="none" stroke="#9e1c30" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M18 15l-6 7h4l3-4zM22 15l6 7h-4l-3-4z" fill="#b8243a"/>
  <circle cx="20" cy="14" r="3.4" fill="#e8b450"/>
</svg>`;

export function mountRegalos(selector = '[data-regalo]') {
  document.querySelectorAll(selector).forEach((b) => {
    b.classList.add('regalo');
    const cinta = document.createElement('span');
    cinta.className = 'regalo-cinta';
    cinta.setAttribute('aria-hidden', 'true');
    const lazo = document.createElement('span');
    lazo.className = 'regalo-lazo';
    lazo.innerHTML = LAZO;
    b.append(cinta, lazo);
    let t = 0;
    b.addEventListener('click', () => {
      b.classList.add('desatado');
      clearTimeout(t);
      t = setTimeout(() => b.classList.remove('desatado'), 3000);
    });
  });
}
