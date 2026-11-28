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
| Showreel, demo apertura (16:9), demo temporada (9:16) | `VIDEOS[...].src` → archivo en `public/videos/` | Pendiente |
| TikTok y Facebook | `SOCIAL` | Confirmados |
| Instagram | `SOCIAL` | Opcional |

Los videos pendientes se marcan como «Video pendiente». El pie solo muestra redes con enlace configurado.
Todos los botones de WhatsApp y la cotización usan `https://wa.me/51931696786?text=…`.

## Apariencia

Sistema (predeterminado, sigue al dispositivo), Día o Noche. La elección manual se guarda en
`localStorage` (`nano-theme`); volver a «Sistema» la borra.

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
