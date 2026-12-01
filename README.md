# NANO DESIGN · Landing comercial

Landing estática (Vite, sin framework) basada en la maqueta de Stitch y el Brand Kit V2.0.

## Comandos

```bash
npm install
npm run dev      # vista previa local con recarga
npm run build    # genera dist/
npm run preview  # sirve dist/ en http://localhost:4173
```

## Datos por confirmar (todo en `src/config.js`)

| Dato | Dónde | Estado |
|---|---|---|
| Número comercial de WhatsApp (+51 931 696 786) | `VITE_WHATSAPP_NUMBER=51931696786` en Vercel; respaldo en `src/config.js` | Confirmado |
| Video de portada (SEMSAC) y videos del portafolio (9:16) | `HERO_VIDEO` y `VIDEOS` → archivos en `public/videos/` | Confirmados |
| TikTok y Facebook | `SOCIAL` | Confirmados |
| Cifras: «+600 mil vistas» (¿un solo video o acumuladas?) | `#cifras` en `index.html` | Por validar el alcance |
| Cifras: «10 marcas y organizaciones» (¿más de diez?) | `#cifras` en `index.html` | Por confirmar si pasa a «+10» |
| Cifras: «S/ 0.50» en Meta Ads (moneda, métrica y si es máximo) | Tarjeta comentada en `#cifras` | Pendiente: no se muestra |

Los videos pendientes se marcan como «Video pendiente». El pie solo muestra redes con enlace configurado.

## Videos

Cada video va en `public/videos/` como `nombre.mp4` y `nombre.webp` (portada), y se registra en `VIDEOS`
(`src/config.js`) con su publicación original en `result`, que abre el botón «Ver resultado».
Al abrir la página no se descarga ningún video: el `<video>` se crea solo al tocar «Reproducir».

- MP4: H.264, 720x1280, 30 fps, ~1,5 Mbps (en CapCut: 720P, VBR, 1500 Kbps), AAC; menos de 25 MB.
- Índice al inicio, sin recomprimir: `ffmpeg -i entrada.mp4 -map 0 -c copy -movflags +faststart nombre.mp4`
- Portada: `ffmpeg -ss 1.5 -i nombre.mp4 -frames:v 1 -vf scale=540:960 -c:v libwebp -quality 70 nombre.webp` (≤ 45 KB).
- Solo videos autorizados: todo lo que está en `public/` queda accesible por URL.
Todos los botones de WhatsApp y la cotización usan `https://wa.me/51931696786?text=…`.

## Apariencia

Cada visita empieza con el modo del dispositivo (Día o Noche) y lo sigue si cambia con la página
abierta. El botón cambia el modo solo durante esa visita: no se guarda, y al recargar vuelve el del
dispositivo. La elección que versiones anteriores guardaban en `localStorage` (`nano-theme`) se borra.

## Marca

- Logotipo: PNG originales incrustados en el Brand Kit V2.0 (blanco de la página 5 para Noche,
  negro de la página 6 para Día). Solo se recortó el margen transparente; nunca se recompone con una fuente.
- Isotipo: versión con degradado original (aprobada) para la marca de agua de los videos y los íconos.
  El isotipo plano para favicon sigue pendiente de aprobación; cuando se apruebe, reemplaza
  `public/brand/favicon-32.png`, `apple-touch-icon.png` e `icon-512.png`.
- Manrope autoalojada (`@fontsource-variable/manrope`). Pesos según Brand Kit V2.0: títulos 300, subtítulos 400, botones 500.

## Ramas y despliegue

- `main`: producción. Solo recibe cambios cuando se confirman número, videos y plan de Vercel.
- `claude/nano-design-landing-v2x9gf`: rama de revisión; cada push genera una vista previa en Vercel.

## Empresas con las que he trabajado

Logos autorizados en `public/clientes/`, registrados en `CLIENTS` (`src/config.js`) con nombre, versión para Día (`logo`) y, si existe, para Noche (`logoDark`). Sin logos, la sección se oculta.

## Landing de campaña `/navidad/`

- Archivos: `navidad/index.html`, `src/navidad.js`, `src/navidad.css` (los estilos de Navidad solo se cargan aquí).
  `vite.config.js` la compila como segunda página (`dist/navidad/index.html`), así abre directo y funciona al recargar;
  `vercel.json` (`trailingSlash: true`) lleva `/navidad` a `/navidad/`.
- Anuncios: `?variante=NAV-A` o `?variante=NAV-B` (solo esos dos). El botón prepara para el +51 931 696 786:
  «Hola, NANO DESIGN. Vi su anuncio de Navidad [NAV-A]. Mi negocio es ___, quiero promocionar ___ y lo necesito para ___».
  Sin variante válida usa el saludo de Navidad sin código (`NAVIDAD` en `src/config.js`).
- Ejemplos: SEMSAC (video de producto) y debajo Plaza Móvil como «Campaña de Halloween». El MP4 se descarga al pulsar «Reproducir».
- Duración, revisiones y plazo del paquete navideño: **pendientes**; se agregan en «Qué incluye» solo cuando estén confirmados.

### Meta Pixel (desactivado)

Se activa solo con estas dos variables en Vercel (Environment Variables):

| Variable | Valor |
|---|---|
| `VITE_META_PIXEL_ID` | ID del píxel |
| `VITE_META_PIXEL_CONSENT` | `granted`, una vez resuelto el consentimiento aplicable |

Sin ambas no se carga el script de Meta ni se envía nada. Eventos: `PageView` al cargar, `ViewContent` al comenzar un video
y `Contact` al pulsar WhatsApp (`contact_method: click`, `content_name: Clic en WhatsApp`), con `variante` cuando existe.
El texto del mensaje nunca se envía al píxel y el botón funciona igual con el píxel apagado.

## Acento de marca (prueba)

Verde pino como único acento en la web principal: `--accent` / `--on-accent` en `src/styles.css`
(Día `#1d5c3f` con texto blanco; Noche `#7fc9a0` con texto negro). Solo en `.btn-primary`, casillas marcadas de
«¿Qué quieres dar a conocer?», su resumen y los chips de rubro. Para volver al monocromo, iguala esos tokens a `--inverse-bg` / `--inverse-fg`.

## Temporada de Navidad en la web principal

Todo depende de `data-temporada="navidad"` en `<html>` (`index.html`); al borrarlo se retira sin tocar nada más:

- Guirnalda de la portada y escena navideña del pie.
- Constelación con luces doradas, rojas y verdes que titilan (`LUCES` en `src/fondo-motion.js`).
- Nieve que cae por la página (`src/nieve.js`), sin acumularse en los botones.
- Botón regalo: cinta y lazo rojo en los botones `[data-regalo]` (`src/regalo.js`); al tocar, el lazo sale volando
  y la acción (WhatsApp o formulario) ocurre al instante.
- Estilos de estos efectos en `src/efectos-navidad.css`. Con «reducir movimiento», sin nieve ni animaciones.

## Noche: negro con partes grises

Se mantiene el negro con texto blanco. Las tarjetas son gris `#1c1c1e` y las secciones Cifras, Servicios y
Cotización van en una franja gris (`--band`, ≈ `#141414`) con tarjetas `#262628`, para que no todo sea oscuro.
En `/navidad/` la base es verde pino profundo y «Qué incluye» va en una franja gris verdosa.

## Portada visual (desde dic. 2026)

Técnica tomada de agrumeafarm.it (inspeccionada, sin copiar marca ni textos), hecha sin librerías:

- `index.html` + `src/home.js` + `src/home.css`: videos en arco (sin pantalla de carga: la portada aparece de inmediato), «Videos y flyers que venden», sello «Coticemos» (WhatsApp),
  marcas en movimiento, flyers en arco y cierre.
- `src/carrusel.js`: carrusel en arco. Cada pieza crece al acercarse al centro, se inclina y baja en arco; avanza solo,
  se arrastra con el dedo y respeta «reducir movimiento». Solo carga las imágenes cercanas.
- Videos: el del centro reproduce sin sonido un clip de 6 s de `public/videos/clips/` (110–410 KB). Al tocarlo se abre el
  MP4 completo con sonido. Clips: `ffmpeg -ss 1 -t 6 -i video.mp4 -an -vf "scale=360:640:force_original_aspect_ratio=increase,crop=360:640,fps=24" -c:v libx264 -crf 31 -movflags +faststart clips/video.mp4`
- Menú discreto: en celular, una tarjeta pequeña de vidrio bajo el botón «Menú» (se cierra al tocar fuera, con Esc o al
  desplazarse); en escritorio, enlaces en línea en la cabecera y «Cotizar» como píldora verde. «Sobre nosotros» muestra quiénes somos, sectores,
  logos de clientes y redes (texto general, sin cifras ni datos sin confirmar).
- Menú con paneles (`src/paneles.js`): Flyers (galería completa con filtro por rubro), Servicios, Cómo trabajamos,
  Cotizar (selector + negocio + rubro → WhatsApp) y Facebook Ads se abren encima de la portada, sin cambiar de página.
  La dirección pasa a `/?panel=nombre`: «Atrás» cierra el panel y el enlace abre el panel directo.
- `servicios/index.html` solo redirige: `/servicios/` → `/?panel=servicios`, `#proceso` → `como-trabajamos`,
  `#cotizacion` → `cotizar`, `#facebook-ads` y `#flyers` a sus paneles. Las cifras quedaron fuera (600 mil sin origen confirmado).
- Al final: radar con el isotipo en el cierre y la marca en puntillismo en el pie (se arma al llegar; al tocarla se repite).
- Sección «Anuncios que traen mensajes» (`#anuncios`): capturas enteras del Administrador de anuncios en el mismo arco
  (`ADS_RESULTS` en `src/config.js`; archivos `public/facebook-ads/captura-*.webp` y miniaturas `-360.webp`).
  A pedido del cliente se publican enteras (con gasto y presupuesto); solo se quitó la barra de estado del celular.
  La del centro se abre en grande al tocarla. Botón «Cotizar mi campaña» con mensaje propio (`WHATSAPP_ADS`).
- WhatsApp flotante en la portada: aparece cuando el sello «Coticemos» sale de la vista.
- Pendiente: captura de Plaza Móvil (rifa navideña, visitas y mascota). Subirla como `public/facebook-ads/captura-plaza-movil.webp`.
