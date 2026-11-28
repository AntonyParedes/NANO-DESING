/**
 * Configuración comercial de la landing de NANO DESIGN.
 *
 * La página muestra el aviso de vista previa si faltan el número comercial o videos.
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

/** Redes sociales. Solo se muestran los enlaces configurados. */
export const SOCIAL = {
  TikTok: 'https://www.tiktok.com/@nano.ai0?lang=es-419',
  Facebook: 'https://www.facebook.com/Nanosia13',
  Instagram: '',
};

/** Objetivos de la landing y servicios disponibles en la cotización. */
export const SERVICE_GROUPS = [
  {
    name: 'Promocionar una oferta',
    text: 'Videos para anunciar descuentos, lanzamientos o aperturas.',
    services: [
      { id: 'video-publicitario-ia', name: 'Videos publicitarios con IA' },
      { id: 'video-publicitario', name: 'Videos publicitarios' },
    ],
  },
  {
    name: 'Crear contenido para redes',
    text: 'Contenido para tus canales y gestión de redes sociales.',
    services: [
      { id: 'contenido-redes', name: 'Videos de contenido para redes' },
      { id: 'gestion-redes', name: 'Gestión de redes sociales' },
    ],
  },
  {
    name: 'Gestionar campañas en Meta',
    text: 'Gestión de anuncios en Facebook e Instagram según tu campaña.',
    services: [{ id: 'meta', name: 'Meta Ads' }],
  },
];

/**
 * Prueba comercial después de la portada: logos de clientes con autorización.
 * Mientras la lista esté vacía, la franja no se muestra (no se inventan clientes).
 * Ej.: { name: 'Café Central', logo: '/clientes/cafe-central.svg' }
 */
export const CLIENTS = [];
