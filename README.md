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
| Número comercial de WhatsApp | variable `VITE_WHATSAPP_NUMBER` (`.env.local` o Vercel → Environment Variables) | Pendiente |
| Showreel, demo apertura (16:9), demo temporada (9:16) | `VIDEOS[...].src` → archivo en `public/videos/` | Pendiente |
| Enlaces de TikTok, Facebook, Instagram | `SOCIAL` | Pendiente |

Mientras falte un dato, la página muestra la barra «Vista previa» y marcas «Pendiente».
Sin número, los botones abren WhatsApp y piden elegir el chat (`https://wa.me/?text=…`).

## Apariencia

Sistema (predeterminado, sigue al dispositivo), Día o Noche. La elección manual se guarda en
`localStorage` (`nano-theme`); volver a «Sistema» la borra.

## Marca

- Logotipo e isotipo en `public/brand/`, generados desde los archivos oficiales (fondo transparente).
  Se aplican como máscara para heredar el color del tema; nunca se recomponen con una fuente.
- Manrope autoalojada (`@fontsource-variable/manrope`). Pesos según Brand Kit V2.0: títulos 300, subtítulos 400, botones 500.
