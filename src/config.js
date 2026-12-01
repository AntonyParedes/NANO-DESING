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
 * `result` es la publicación original que abre el botón «Ver publicación original».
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

export const VIDEOS = [
  {
    client: 'SEMSAC',
    title: 'Del campo al pedido por WhatsApp',
    text: 'La semilla en acción y el número para pedir con envío a todo el Perú.',
    src: '/videos/semsac-maiz-inia-619.mp4',
    poster: '/videos/semsac-maiz-inia-619.webp',
    duration: '0:45',
    aspect: '9:16',
    result: { network: 'Facebook', url: 'https://www.facebook.com/reel/971902435723094' },
  },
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
  {
    client: 'Plaza Móvil',
    title: 'Campaña de Halloween',
    text: 'Celulares en escenas de Halloween creadas con IA que cierran con la tienda y su mensaje.',
    src: '/videos/plaza-movil-halloween.mp4',
    poster: '/videos/plaza-movil-halloween.webp',
    duration: '0:39',
    aspect: '9:16',
  },
  {
    client: 'Plaza Móvil',
    title: 'Fiestas Patrias en la tienda',
    text: 'Un saludo por Fiestas Patrias grabado entre los stands y firmado por la marca.',
    src: '/videos/plaza-movil-fiestas-patrias.mp4',
    poster: '/videos/plaza-movil-fiestas-patrias.webp',
    duration: '0:31',
    aspect: '9:16',
  },
  {
    client: 'Plaza Móvil',
    title: 'Contenido para redes del local',
    text: 'Escenas con el equipo y los clientes para mantener activas las redes de la tienda.',
    src: '/videos/plaza-movil-contenido.mp4',
    poster: '/videos/plaza-movil-contenido.webp',
    duration: '0:32',
    aspect: '9:16',
  },
  {
    client: 'Plaza Móvil',
    title: 'Otra tendencia, de la calle a la tienda',
    text: 'Una tendencia de redes que recorre la ciudad y termina en los stands.',
    src: '/videos/plaza-movil-trend.mp4',
    poster: '/videos/plaza-movil-trend.webp',
    duration: '0:55',
    aspect: '9:16',
  },
  {
    client: 'Tiendas de Productos Naturales Sosa',
    title: 'Trío de la Salud',
    text: 'Una presentadora habla a cámara y cierra con envíos a todo el Perú y el WhatsApp para pedir.',
    src: '/videos/sosa-trio-de-la-salud.mp4',
    poster: '/videos/sosa-trio-de-la-salud.webp',
    duration: '0:42',
    aspect: '9:16',
  },
  {
    client: 'Tiendas de Productos Naturales Sosa',
    title: 'Inkavit, del cansancio a la energía',
    text: 'Presenta el producto con escenas creadas con IA y cierra con envíos y el WhatsApp para pedir.',
    src: '/videos/sosa-inkavit.mp4',
    poster: '/videos/sosa-inkavit.webp',
    duration: '0:56',
    aspect: '9:16',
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
    name: 'Una pieza para tu promoción',
    text: 'Un video o un flyer para una oferta, una apertura o un evento puntual. Te ayudamos con la idea y el texto.',
    services: [
      { id: 'video-publicitario-ia', name: 'Videos publicitarios con IA' },
      { id: 'video-publicitario', name: 'Videos publicitarios' },
      { id: 'flyers-disenos', name: 'Flyers y diseños para anuncios' },
    ],
  },
  {
    name: 'Contenido y gestión de redes',
    text: 'Videos para publicar durante el mes y apoyo para organizar y gestionar tus redes.',
    services: [
      { id: 'contenido-redes', name: 'Videos de contenido para redes' },
      { id: 'gestion-redes', name: 'Gestión de redes sociales' },
    ],
  },
  {
    name: 'Anuncios y lanzamiento de campaña',
    text: 'Creamos el anuncio, configuramos la campaña en Facebook e Instagram y la lanzamos con el seguimiento acordado.',
    // id interno «meta» se conserva; el enlace lleva a la sección #facebook-ads
    services: [{ id: 'meta', name: 'Facebook Ads', anchor: '#facebook-ads' }],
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
  client('Qiao Xing, Gran Chifa Pollería Oriental', 'qiao-xing'),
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

/**
 * Landing de campaña /navidad/ (navidad/index.html + src/navidad.js).
 * Los dos anuncios usan la misma landing con ?variante=NAV-A o ?variante=NAV-B.
 * Solo esos dos códigos se aceptan; cualquier otro valor (o ninguno) usa el saludo sin código.
 */
export const NAVIDAD = {
  variantes: ['NAV-A', 'NAV-B'],
  mensajeConCodigo: (codigo) =>
    `Hola, NANO DESIGN. Vi su anuncio de Navidad [${codigo}]. Mi negocio es ___, quiero promocionar ___ y lo necesito para ___`,
  mensajeSinCodigo:
    'Hola, NANO DESIGN. Quiero cotizar mi video navideño. Mi negocio es ___, quiero promocionar ___ y lo necesito para ___',
  // Ejemplos: primero SEMSAC (video de producto); debajo, Plaza Móvil como «Campaña de Halloween».
  ejemplos: ['/videos/semsac-maiz-inia-619.mp4', '/videos/plaza-movil-halloween.mp4'],
};

/**
 * Meta Pixel de /navidad/: DESACTIVADO hasta tener las dos cosas:
 *   1. VITE_META_PIXEL_ID: el ID del píxel (Vercel → Environment Variables).
 *   2. VITE_META_PIXEL_CONSENT=granted: confirmar que ya está resuelto el consentimiento aplicable.
 * Sin ambas, no se carga el script de Meta ni se envía ningún evento; WhatsApp funciona igual.
 * Eventos: PageView al cargar, ViewContent al comenzar un video y Contact al pulsar WhatsApp
 * (marcado como clic). El texto del mensaje nunca se envía al píxel.
 */
export const META_PIXEL = {
  id: String(import.meta.env.VITE_META_PIXEL_ID || '').replace(/\D/g, ''),
  consent: import.meta.env.VITE_META_PIXEL_CONSENT === 'granted',
};

/**
 * Resultados de anuncios en la portada (sección #anuncios, carrusel en arco).
 * Capturas enteras del Administrador de anuncios (a pedido del cliente), sin la barra de estado del celular.
 * En /public/facebook-ads: «captura-<nombre>.webp» (720 px, se abre al tocar) y «-360.webp» (miniatura).
 */
const ad = (file, label, alt, w = 720, h = 1487, thumb = `/facebook-ads/${file}-360.webp`) => ({
  file: `/facebook-ads/${file}.webp`, thumb, label, alt, w, h,
});
export const ADS_RESULTS = [
  ad('anuncio-semsac', 'SEMSAC · el anuncio', 'Anuncio de SEMSAC en Facebook: semilla de maíz INIA 619 con botón de WhatsApp.', 294, 480, '/facebook-ads/anuncio-semsac.webp'),
  ad('captura-semsac-noviembre', 'SEMSAC · campaña de noviembre', 'Campaña de noviembre de SEMSAC: 307 conversaciones iniciadas, S/ 0,37 por conversación, 20.762 de alcance y 30.385 impresiones.'),
  ad('captura-sosa-trio', 'Tiendas Sosa · Trío de la Salud', 'Conjunto de anuncios del Trío de la Salud: 214 conversaciones iniciadas, S/ 1,10 por conversación, 17.944 de alcance y 36.302 impresiones.'),
  ad('captura-sosa-trio-anuncios', 'Tiendas Sosa · resultados por anuncio', 'Resultados por anuncio del Trío de la Salud: 148, 55 y 6 conversaciones iniciadas.'),
  ad('captura-video-octubre', 'Video de octubre · resultados por edad', 'Video de octubre: 18.837 personas alcanzadas y 271 conversaciones, con el detalle por edad.'),
  ad('captura-campana-ventas', 'Campaña de ventas por WhatsApp', 'Campaña de ventas: 128 conversaciones iniciadas, S/ 1,32 por conversación, 6.683 de alcance y 15.137 impresiones.'),
];

/** Mensaje del botón «Cotizar mi campaña» de la portada. */
export const WHATSAPP_ADS = 'Hola NANO DESIGN, quiero cotizar una campaña en Facebook e Instagram.';
