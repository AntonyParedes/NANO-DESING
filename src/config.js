/**
 * Configuración comercial de la landing de NANO DESIGN.
 *
 * Todo lo que falta confirmar vive aquí. Mientras un dato esté vacío,
 * la página lo marca como «Pendiente» y muestra el aviso de vista previa.
 */

/**
 * Número comercial de WhatsApp Business: un único valor para toda la página.
 * Formato internacional sin «+», espacios ni guiones. Ej.: 51987654321
 * Se define en la variable de entorno VITE_WHATSAPP_NUMBER (archivo .env.local
 * en tu equipo, o Settings → Environment Variables en Vercel).
 */
export const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');

/** Mensaje del botón «Hablemos por WhatsApp». */
export const WHATSAPP_GREETING =
  'Hola NANO DESIGN, quiero información sobre videos publicitarios para mis locales.';

/**
 * Videos. Deja `src` vacío hasta tener el archivo autorizado.
 * Coloca los archivos en /public/videos y escribe la ruta, ej.: '/videos/showreel.mp4'.
 * `poster` es opcional (imagen fija antes de reproducir).
 */
export const VIDEOS = {
  showreel: {
    title: 'Showreel',
    src: '',
    poster: '',
    duration: '',
    aspect: '16:9',
  },
  apertura: {
    title: 'Anuncio para una apertura',
    src: '',
    poster: '',
    duration: '',
    aspect: '16:9',
  },
  temporada: {
    title: 'Video para una oferta de temporada',
    src: '',
    poster: '',
    duration: '',
    aspect: '9:16',
  },
};

/** Redes sociales. Un enlace vacío se muestra como pendiente. */
export const SOCIAL = {
  TikTok: 'https://www.tiktok.com/@nano.ai0?lang=es-419',
  Facebook: 'https://www.facebook.com/Nanosia13',
  Instagram: '',
};

/** Servicios: el valor de `id` se usa en el formulario de cotización. */
export const SERVICES = [
  {
    id: 'oferta',
    name: 'Promocionar una oferta',
    text: 'Videos directos al grano para impulsar ventas rápidas y descuentos en tus locales.',
  },
  {
    id: 'redes',
    name: 'Crear contenido para redes',
    text: 'Piezas verticales y horizontales adaptadas al ritmo de TikTok, Reels y Shorts.',
  },
  {
    id: 'meta',
    name: 'Gestionar campañas en Meta',
    text: 'Estrategia, segmentación por zonas y optimización de pauta para varias sedes.',
  },
];

/**
 * Prueba comercial después de la portada: logos de clientes con autorización.
 * Mientras la lista esté vacía, la franja no se muestra (no se inventan clientes).
 * Ej.: { name: 'Café Central', logo: '/clientes/cafe-central.svg' }
 */
export const CLIENTS = [];
