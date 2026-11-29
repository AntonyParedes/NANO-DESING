/**
 * Configuración comercial de la landing de NANO DESIGN.
 *
 * La página muestra el aviso de vista previa si faltan el número comercial o videos.
 */

/**
 * Número comercial de WhatsApp Business: un único valor para toda la página.
 * Formato internacional sin «+», espacios ni guiones. Ej.: 51987654321
 * Número comercial confirmado: +51 931 696 786. La variable de entorno
 * VITE_WHATSAPP_NUMBER (Vercel → Environment Variables, o .env.local) tiene prioridad.
 */
export const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '51931696786').replace(/\D/g, '');

/** Mensaje de los botones directos de WhatsApp. */
export const WHATSAPP_GREETING =
  'Hola NANO DESIGN, quiero cotizar piezas para mi próxima campaña.';

/**
 * Videos. Archivos en /public/videos: «nombre.mp4» (H.264 720x1280, ~1,5 Mbps, faststart)
 * y «nombre.webp» (portada 540x960). Ninguno se descarga al abrir la página: el <video>
 * se crea solo al tocar «Reproducir». Solo van en /public/videos los videos autorizados,
 * porque todo lo que está en /public queda accesible por URL.
 * `result` es la publicación original que abre el botón «Ver resultado».
 */
export const HERO_VIDEO = {
  client: 'SEMSAC',
  title: 'Video de SEMSAC: semilla de maíz INIA 619',
  src: '/videos/semsac-maiz-inia-619.mp4',
  poster: '/videos/semsac-maiz-inia-619.webp',
  duration: '0:45',
  aspect: '9:16',
  result: { network: 'Facebook', url: 'https://www.facebook.com/reel/971902435723094' },
};

// SEMSAC no se repite aquí: ya está en la portada (HERO_VIDEO) con su «Ver resultado».
export const VIDEOS = [
  {
    client: 'Plaza Móvil',
    title: 'Una tendencia que lleva a la tienda',
    text: 'Lo que ya se ve en TikTok, grabado entre sus stands y firmado por la marca.',
    src: '/videos/plaza-movil-trend-ruso.mp4',
    poster: '/videos/plaza-movil-trend-ruso.webp',
    duration: '0:43',
    aspect: '9:16',
    result: { network: 'TikTok', url: 'https://www.tiktok.com/@plazamovil.peru/video/7686942548920634632' },
  },
  {
    client: 'Municipalidad Provincial de La Mar',
    title: 'El impuesto predial, claro para el vecino',
    text: 'Un mensaje directo para ponerse al día y conocer la campaña municipal.',
    src: '/videos/la-mar-impuesto-predial.mp4',
    poster: '/videos/la-mar-impuesto-predial.webp',
    duration: '1:32',
    aspect: '9:16',
    result: { network: 'Facebook', url: 'https://www.facebook.com/reel/1464132809144888' },
  },
];

/** Redes sociales. Solo se muestran los enlaces configurados; el ícono es /brand/redes/<nombre en minúsculas>.webp. */
export const SOCIAL = {
  TikTok: 'https://www.tiktok.com/@nano.design26?lang=es-419',
  Facebook: 'https://www.facebook.com/Nanosia13',
};

/** Objetivos de la landing y servicios disponibles en la cotización. */
export const SERVICE_GROUPS = [
  {
    name: 'Anunciar un producto, oferta o apertura',
    text: 'Videos y flyers que presentan tu oferta con claridad en Facebook, Instagram y las pantallas de tus sedes.',
    services: [
      { id: 'video-publicitario-ia', name: 'Videos publicitarios con IA' },
      { id: 'video-publicitario', name: 'Videos publicitarios' },
      { id: 'flyers-disenos', name: 'Flyers y diseños para anuncios' },
    ],
  },
  {
    name: 'Mantener activas tus redes',
    text: 'Contenido constante para todas tus sedes y la gestión de tus publicaciones.',
    services: [
      { id: 'contenido-redes', name: 'Videos de contenido para redes' },
      { id: 'gestion-redes', name: 'Gestión de redes sociales' },
    ],
  },
  {
    name: 'Gestionar tus anuncios en Meta',
    text: 'Configuramos y seguimos tus campañas en Facebook e Instagram con las piezas que producimos.',
    services: [{ id: 'meta', name: 'Meta Ads' }],
  },
];

/**
 * Empresas e instituciones con las que trabajamos (sección #prueba, después de la portada).
 * Archivos autorizados en /public/clientes. Si la lista queda vacía, la sección se oculta.
 * Cada logo tiene dos versiones monocromas (gris parejo, sin fondos ni bases):
 * - logo: «-dia», grises oscuros para fondo claro
 * - logoDark: «-noche», grises claros para fondo oscuro
 * Los originales en color también están en /public/clientes.
 */
const client = (name, file) => ({
  name,
  logo: `/clientes/${file}-dia.webp`,
  logoDark: `/clientes/${file}-noche.webp`,
});

export const CLIENTS = [
  client('Tiendas de Productos Naturales Sosa', 'sosa'),
  client('Novus Fibra Óptica', 'novus'),
  client('Plaza Móvil', 'plaza-movil'),
  client('Moomba Wings', 'moomba-wings'),
  client('SEMSAC', 'semsac'),
  client('Granja Barrientos', 'granja-barrientos'),
  client('Marlo Logistic', 'marlo-logistic'),
  client('Templo del Masaje y Quiropraxia', 'templo-del-masaje'),
  client('Municipalidad Distrital de Quichuay', 'quichuay'),
  client('Municipalidad Provincial de La Mar', 'la-mar'),
];

/**
 * Flyers realizados (sección #flyers). Archivos en /public/flyers:
 * «nombre.webp» (1080 px, vista ampliada) y «nombre-480.webp» (miniatura).
 * El orden de FLYERS es el de la galería. Los primeros FLYERS_PREVIEW forman la muestra
 * de «Todos» (un rubro distinto cada uno); el botón «Ver los N flyers» muestra el resto.
 * Guardados sin publicar (falta autorización): santiago-familia-torpoco
 * (evento familiar privado) y barboza-parlamento-andino (propaganda electoral).
 */
export const RUBROS = [
  'Telecomunicaciones',
  'Tecnología',
  'Agro',
  'Educación',
  'Sector público',
  'Comercio',
  'Belleza',
  'Servicios',
  'Gastronomía',
  'Eventos',
];
export const FLYERS_PREVIEW = 6;

/**
 * Ejemplos por necesidad (entrada al portafolio, #portafolio). Cada uno usa un flyer de FLYERS
 * y deja de mostrarse en la galería para no repetir la pieza. El texto describe lo que la pieza
 * muestra de verdad (revisado contra cada flyer).
 */
export const EXAMPLES = [
  {
    need: 'Anunciar una apertura',
    text: 'Un flyer para contar qué vende la tienda, el día y la hora de la apertura y dónde queda.',
    flyer: 'georgina-libreria-apertura',
  },
  {
    need: 'Promocionar una oferta',
    text: 'Una pieza para presentar el combo, su precio y cómo pedirlo por delivery.',
    flyer: 'fox-chicken-super-promo',
  },
  {
    need: 'Difundir un evento',
    text: 'Un flyer para comunicar la fecha, el lugar y quiénes pueden participar.',
    flyer: 'quichuay-concurso-gastronomico',
  },
];

const flyer = (file, client, title, rubro, w, h) => ({ file, client, title, rubro, w, h });

export const FLYERS = [
  flyer('novus-huaraz-planes', 'Novus Fibra Óptica', 'Planes de internet y TV en Huaraz', 'Telecomunicaciones', 1080, 1080),
  flyer('semsac-maiz-inia-619', 'SEMSAC', 'Semilla de maíz INIA 619', 'Agro', 1493, 2000),
  flyer('hipatia-reforzamiento-matematico', 'Hipatia Educación', 'Reforzamiento de matemática', 'Educación', 1600, 2000),
  flyer('ross-merys-botox-capilar', "Ross Mery's", 'Promoción de apertura en botox capilar', 'Belleza', 1600, 2000),
  flyer('quichuay-concurso-gastronomico', 'Municipalidad de Quichuay', 'Concurso gastronómico de aniversario', 'Sector público', 1600, 2000),
  flyer('qiao-xing-menu-chifa', 'Qiao Xing', 'Menú de chifa con precios', 'Gastronomía', 1125, 2000),
  flyer('bakan-focus-group', 'Bakan', 'Convocatoria a focus group de la app', 'Tecnología', 1080, 1080),
  flyer('yemi-limpieza-campanas', 'Servicios Generales YEMI', 'Limpieza de campanas industriales', 'Servicios', 2000, 2000),
  flyer('georgina-libreria-apertura', 'Georgina Librería Bazar', 'Gran apertura', 'Comercio', 1125, 2000),
  flyer('geminis-producciones-fiestas', 'Géminis Producciones', 'Shows para fiestas y quinceañeros', 'Eventos', 1080, 1080),
  flyer('misturas-al-fuego-apertura', 'Misturas al Fuego', 'Precios de apertura', 'Gastronomía', 1080, 1920),
  flyer('semsac-maiz-inia-619-cuadrado', 'SEMSAC', 'Semilla de maíz INIA 619, formato cuadrado', 'Agro', 1080, 1080),
  flyer('novus-500-mbps', 'Novus Fibra Óptica', 'Promoción de 500 Mbps', 'Telecomunicaciones', 1080, 1080),
  flyer('novus-vuelta-a-clases', 'Novus Fibra Óptica', 'Campaña de vuelta a clases', 'Telecomunicaciones', 1410, 2000),
  flyer('novus-instalacion-gratis', 'Novus Fibra Óptica', 'Instalación sin costo', 'Telecomunicaciones', 1054, 1492),
  flyer('novus-juega-sin-interrupciones', 'Novus Fibra Óptica', 'Planes para jugar sin cortes', 'Telecomunicaciones', 1080, 1080),
  flyer('novus-dia-de-la-madre', 'Novus Fibra Óptica', 'Saludo por el Día de la Madre', 'Telecomunicaciones', 1080, 1080),
  flyer('novus-dia-del-trabajador', 'Novus Fibra Óptica', 'Saludo por el Día del Trabajador', 'Telecomunicaciones', 1080, 1080),
  flyer('humberto-morales-informe-representacion', 'Senado de la República', 'Portada de informe de semana de representación', 'Sector público', 1414, 2000),
  flyer('humberto-morales-exitosa', 'Senador Humberto Morales', 'Anuncio de entrevista en Exitosa', 'Sector público', 1080, 1080),
  flyer('congreso-bancada-ayacucho', 'Congreso del Perú', 'Encuentro regional de la bancada Ayacucho', 'Sector público', 1080, 1080),
  flyer('fox-chicken-super-promo', 'Fox Chicken', 'Promoción familiar de pollo a la brasa', 'Gastronomía', 1410, 2000),
  flyer('el-burro-manoso-platos-tipicos', 'El Burro Mañoso', 'Platos típicos de Ica', 'Gastronomía', 1080, 1920),
  flyer('la-sazon-de-esther-carta-criolla', 'La Sazón de Esther', 'Carta criolla de fin de semana', 'Gastronomía', 2000, 1414),
  flyer('la-sazon-de-esther-carta-marina', 'La Sazón de Esther', 'Carta marina', 'Gastronomía', 2000, 1414),
  flyer('qiao-xing-pollo-a-la-brasa', 'Qiao Xing', 'Pollo a la brasa con chaufa', 'Gastronomía', 1125, 2000),
  flyer('casa-fusion-nuevos-ingresos', 'Casa Fusión Lounge Café', 'Nuevos productos en carta', 'Gastronomía', 1000, 1500),
  flyer('san-pedro-garden-desayunos', 'San Pedro Garden', 'Membresía de desayunos', 'Gastronomía', 1080, 1350),
  flyer('san-pedro-garden-alitas-bbq', 'San Pedro Garden', 'Promoción de alitas BBQ', 'Gastronomía', 1080, 1350),
  flyer('san-pedro-garden-dia-de-la-mujer', 'San Pedro Garden', 'Menú por el Día de la Mujer', 'Gastronomía', 1080, 1350),
  flyer('sazon-grill-combinados', 'Sazón Grill & Restaurant', 'Combinados a S/10', 'Gastronomía', 1080, 1350),
  flyer('moomba-restobar-3x2', 'Moomba Restobar', 'Promoción 3x2 en cócteles', 'Gastronomía', 1080, 1920),
  flyer('la-favorita-market-combo', 'La Favorita Market', 'Combo con delivery', 'Comercio', 1080, 1350),
  flyer('el-mero-de-mexico-mariachi', 'El Mero de México', 'Paquetes de mariachi', 'Eventos', 1493, 2000),
  flyer('julcamarca-festival-deportivo', 'Centro Social Julcamarca', 'Festival deportivo', 'Eventos', 1080, 1920),
  flyer('serenata-dia-de-la-madre-venezuela', 'Serenatas en Venezuela', 'Serenata por el Día de la Madre', 'Eventos', 1080, 1350),
  flyer('unsch-bautizo-cachimbos', 'Administración de Empresas UNSCH', 'Bautizo de cachimbos', 'Eventos', 1080, 1920),
];
