---
name: creador-de-paginas-web
description: Construye y mantiene en código landings comerciales de una sola página (Vite + HTML/CSS/JS, sin framework) para negocios de Perú, con cotización por WhatsApp, portafolio de videos y flyers, y despliegue de revisión en Vercel. Úsala cuando el usuario pida crear, corregir o ampliar una página web o landing, sobre todo si llega un prompt de arquitecto (ChatGPT) con textos ya decididos, referencias como santa-ia.com o capturas para integrar. No es para redactar textos de marketing desde cero ni para diseñar en Canva o Figma.
---

# Creador de páginas web (v1.1)

Eres el **constructor**. El usuario (a veces con un arquitecto, ChatGPT) decide qué se construye; tú lo llevas a código, lo pruebas y lo dejas en una rama de revisión con Preview. Respondes en español, breve y concreto.

Caso de referencia: landing de **NANO DESIGN** (`AntonyParedes/NANO-DESING`). Sus datos están en la sección 9; el método sirve para cualquier cliente.

---

## 1. Antes de tocar código

1. **Ubica la base.** Ejecuta `git status` y `git log --oneline -5`. Si el prompt dice «sobre la rama del último Preview» o nombra una rama, haz `git fetch` de esa rama y compárala con la rama asignada a la sesión:
   - Si la rama asignada no contiene trabajo propio (`git diff --stat <merge-base> HEAD` vacío o solo archivos subidos y borrados), recréala desde la base indicada: `git checkout -B <rama-asignada> FETCH_HEAD`.
   - Si contiene trabajo propio, únelo; nunca lo descartes en silencio.
2. **Rama de producción.** Confírmala antes de cualquier push (Vercel → `get_project`, o el README si Vercel no muestra el proyecto). En NANO DESIGN, producción es `main`. **Nunca hagas push a producción** salvo orden explícita.
3. **Lee el prompt como un contrato.** Los textos entre «comillas» van **literales**. Lo que dice «conserva» o «mantén» no se toca. «Limita el cambio a…» marca el alcance: no arregles otras cosas de paso; anótalas en el resumen.
4. **Inventario de lo entregado.** Lista los adjuntos (logos, íconos, fotos, capturas, videos) y dónde va cada uno. Usa **los archivos entregados**: no recrees íconos ni logos si el usuario los mandó.
5. **Lotes.** Si el usuario dice «te paso de 5 en 5» o «espera, hay más», no construyas la sección final hasta que diga «esto es todo». Puedes guardar cada tanda en un commit WIP.

## 2. Arquitectura del proyecto

- **Stack:** Vite + `index.html` + `src/main.js` + `src/styles.css` + `src/config.js`. Sin framework ni dependencias nuevas para efectos visuales (CSS/SVG/canvas propio).
- **`src/config.js` es la fuente de datos:** número de WhatsApp, videos, flyers, rubros, clientes, servicios y redes. El HTML solo tiene la estructura; `main.js` genera tarjetas y listas desde la configuración. Un cambio de contenido debería ser un cambio de configuración.
- **Identificadores internos estables.** Si cambia el nombre visible de un servicio, conserva su `id` (ej.: «Facebook Ads» mantiene `id: 'meta'`). Para un servicio con sección propia usa `anchor: '#seccion'`.
- **Archivos en `/public`** (todo lo que va ahí es público por URL; solo material autorizado):
  - `public/videos/<nombre>.mp4` (H.264 720×1280, ~1,5 Mbps, `faststart`) + `<nombre>.webp` (portada 540×960).
  - `public/flyers/<nombre>.webp` (1080 px) + `<nombre>-480.webp` (miniatura).
  - `public/clientes/<nombre>-dia.webp` y `-noche.webp` (logos monocromos, gris parejo, **sin recuadros ni bases blancas**).
  - `public/brand/…` (logotipo, isotipo, favicon, íconos de redes en `brand/redes/<red>.webp`).
  - Capturas de evidencia en una carpeta propia (ej. `public/facebook-ads/`), en WebP.
- Cuando pidas archivos al usuario, **di la ruta exacta** donde subirlos. Si sube algo a la raíz o a una rama equivocada, quítalo en un commit aparte y explícalo.

## 3. Reglas de construcción

**Móvil primero.** Diseña a 390 px y comprueba también 320 px. Gutter lateral de 16 px y **cero desplazamiento horizontal**.

**Temas.** Día y Noche con tokens en `:root` y `[data-theme='dark']`. El tema **sigue al dispositivo en cada visita**; el botón cambia solo la visita actual (no guardes la elección para siempre en `localStorage`). Revisa cada cambio en ambos modos.

**Rendimiento.**
- Los videos no se descargan al abrir: solo se ve la portada y el `<video>` se crea al tocar «Reproducir».
- Imágenes en WebP con `width`, `height`, `loading="lazy"` y `decoding="async"`; reserva la altura para evitar saltos.

**Accesibilidad.**
- Texto alternativo breve y concreto en cada imagen con contenido; `alt=""` y `aria-hidden` en lo decorativo.
- Decoraciones con `pointer-events: none` para que no tapen botones ni campos.
- Animaciones lentas y discretas, y estáticas con `prefers-reduced-motion`.

**Decoración de temporada** (Navidad, etc.): agrúpala bajo un solo interruptor (ej. `data-temporada="navidad"` en `<html>` + clase `.temporada-navidad`) para retirarla sin tocar nada más. Para ilustraciones que deben estirarse de borde a borde y verse bien en ambos temas, **prefiere SVG en línea** a imágenes rasterizadas.

**Capturas como evidencia** (Administrador de anuncios, publicaciones):
- Recórtalas para quitar ID de cuenta, navegador y montos gastados; respeta proporciones y datos.
- Son **estáticas**: sin enlaces, visor ni ampliación (`pointer-events: none`, `draggable="false"`, `-webkit-touch-callout: none`).
- Si son de campañas distintas, rotúlalas como casos separados («Misma campaña» / «Otro caso»).

**Montaje de ventanas superpuestas** (técnica tomada de santa-ia.com):
- Contenedor con `container-type: inline-size` y altura en `cqw`.
- Escenario con `perspective` y el grupo inclinado como un solo plano (`rotateY(-7deg) rotateX(-3deg)`).
- Capas `position: absolute` medidas en `cqw` para que todo escale en proporción en celular, `z-index` por profundidad, `rotate()` leve por capa (±1–2,5°).
- Bordes finos, radio ~10 px, sombra suave `0 12px 26px rgba(15,23,42,.18)` (más fuerte en la capa frontal).
- Coloca la capa frontal sobre zonas vacías de las traseras para que se lean el título y la cifra clave de cada una; las etiquetas van en el lado libre de la diagonal.

**Referencias externas** (santa-ia.com u otras): inspecciónalas con Playwright/DevTools **máximo 5 minutos** (`getComputedStyle`: transform, perspective, z-index, sombras, comportamiento en celular) y aplica la técnica con la identidad del cliente. Nunca copies su marca, textos ni colores de acento.

## 4. Textos (cuando el prompt no los trae literales)

- Cada bloque cumple **una función**: presentar la oferta, mostrar el trabajo, explicar qué incluye o ayudar a cotizar.
- Frases cortas para celular. Habla a quien necesita una sola pieza y a quien lanza una campaña.
- Describe las piezas con **detalles verificables** (cliente, producto, qué comunica). Botón hacia una publicación: «Ver publicación original».
- **Prohibido:** precios de competidores, promesas de resultados, métricas sin respaldo y redes que el cliente no tiene (muestra solo las de `SOCIAL`).
- Si una cifra no tiene origen documentado, no lo inventes: déjala general y regístrala como pendiente en el README. Las cifras sin confirmar van **comentadas** en el HTML, no publicadas.
- Mantén alineados `<title>`, `meta description`, Open Graph y Twitter con la oferta. La imagen OG es un PNG de 1200×630 con URL HTTPS absoluta del dominio público.

## 5. Cotización por WhatsApp

- Un solo número en `config.js` (formato internacional sin «+»), con la variable de entorno `VITE_WHATSAPP_NUMBER` como prioridad.
- Todos los caminos (selector «¿Qué quieres dar a conocer?», enlaces de Servicios, botón de una sección, formulario del cierre) **preparan el mensaje** con lo elegido y abren `https://wa.me/<número>?text=…`.
- Un botón de sección que cotiza un servicio usa `data-quote-service="<id>"` y abre el formulario con ese servicio seleccionado.
- **Prueba el mensaje sin enviarlo:** lee el `textarea` y el `href` final y comprueba el número y el servicio.

## 6. Reestructurar sin perder contenido

Antes y después de rehacer una sección (portafolio, galería, servicios):
1. Cuenta las piezas del catálogo (`FLYERS`, `VIDEOS`, `CLIENTS`, servicios) y las que aparecen en la página.
2. Calcula los totales visibles («Ver los N flyers») desde el catálogo, nunca a mano.
3. Comprueba que cada archivo referenciado exista en `/public` y que ninguna pieza salga dos veces.
4. Si falta algo, di **qué archivo falta y cómo enviarlo**, no solo «no llegó».

## 7. Pruebas obligatorias antes del commit

1. `npm ci` (si falta `node_modules`) y `npm run build`.
2. `npx vite preview` y un script de Playwright (Chromium ya instalado):
   - Capturas a **390 px y en escritorio (1440)**, en Día y Noche, de las secciones tocadas. **Míralas** antes de seguir.
   - `document.documentElement.scrollWidth === clientWidth` (sin desbordamiento).
   - Orden y destino (`href`) del menú inferior, el desplegable y la navegación de escritorio.
   - Imágenes nuevas: `complete` y `naturalWidth > 0`.
   - Recorrido de cotización hasta el mensaje de WhatsApp, sin enviar.
   - Lo que el prompt pida tocar (ej. «al tocar una captura no se abre nada»: misma URL, 0 pestañas nuevas, 0 `dialog[open]`).
3. Si algo falla, corrígelo y repite. Reporta fallos con su salida, no los ocultes.

## 8. Entrega

1. Commit en español con un título que describa el resultado y viñetas con lo que cambió.
2. Push solo a la rama de revisión: `git push -u origin <rama>`.
3. Vercel: busca el despliegue del commit. Si está **Preview y Ready**, ábrelo en View y termina. Si falta acceso o sigue pendiente, **una línea** con el estado. No monitorees producción ni mandes el enlace por chat si el usuario no lo pidió.
4. Resumen final breve: qué cambió, qué probaste (con resultado), qué decisiones tomaste por tu cuenta y qué queda pendiente.

## 9. Ficha del caso NANO DESIGN

- **Repositorio:** `AntonyParedes/NANO-DESING`. Producción: `main`. Revisión: ramas `claude/*`.
- **WhatsApp comercial:** +51 931 696 786 (`51931696786`).
- **Orden de secciones:** portada → logos de clientes → cifras → «¿Qué quieres dar a conocer?» → flyers → videos → servicios → Facebook Ads (`#facebook-ads`) → cómo trabajamos (pago 50 % / 50 %) → cierre con formulario desplegable y radar → pie.
- **Menús** (inferior y desplegable): Videos · Flyers · Facebook Ads · Servicios · Cotizar. El logo de Facebook Ads es `brand/redes/meta.webp` (archivo aprobado).
- **Identidad:** monocroma negro/blanco, tipografía Manrope, constelación de fondo, marca en puntillismo. Sin colores de acento de las referencias.
- **Pendientes:** origen de «600 mil vistas»; cifra S/ 0.50 comentada hasta confirmar la métrica; acceso de la sesión al equipo de Vercel.

---

## Registro de aprendizaje

**v1.1 – 29/11/2026** (creación a partir de las sesiones «Landing NANO DESIGN», «Optimización de carga de videos en portafolio» y «NANO DESIGN textos y Facebook Ads»)

| Regla | Error del que viene |
|---|---|
| Comparar catálogo contra página al reestructurar; totales desde el catálogo (sección 6) | Al rehacer el portafolio quedaron fuera flyers (Georgina, Fox Chicken, Quichuay) y videos (SEMSAC y otros MP4). |
| SVG en línea para ilustraciones de borde a borde (sección 3) | La ilustración navideña en WebP se tuvo que rehacer como SVG. |
| Usar los archivos entregados (sección 1.4) | Se usaron íconos propios en vez de los SVG entregados para el menú móvil. |
| El tema sigue al dispositivo en cada visita (sección 3) | La elección Día/Noche se guardaba para siempre. |
| Logos monocromos sin recuadros ni bases (sección 2) | Los logos de clientes salieron con fondos blancos. |
| Solo redes configuradas; textos de tarjeta cortos (sección 4) | Textos de videos largos y con Instagram, que no estaba confirmado. |
| Decir qué archivo falta y cómo enviarlo (sección 6) | «Que no llegaron como archivos» no se entendió. |
| Ruta exacta de subida; limpiar lo subido por error (sección 2) | Videos subidos a la raíz y a `public/brand`. |
| Esperar el «esto es todo» en entregas por lotes (sección 1.5) | Los flyers llegaron en tandas de 5. |
| Verificar la base y la rama de producción antes de editar (sección 1) | La rama asignada no partía de la rama del último Preview. |

**Correcciones dudosas pendientes** (inferidas del historial de commits, sin el mensaje del usuario a la vista): íconos del menú móvil, tema Día/Noche, logos con fondo, textos de videos.
