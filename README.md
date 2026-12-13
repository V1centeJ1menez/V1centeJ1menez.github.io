# v1cente.j1menez

Cuaderno digital y sitio personal hecho con Astro. Contenido gestionado como archivos planos, con modo claro/oscuro y cero JavaScript innecesario.

## Estructura

- `public/partituras/` — PDFs de partituras.
- `src/assets/articulos/<slug>/` — Imágenes organizadas por artículo.
- `src/assets/fotos/<AÑO>/` — Galería de fotos separada por año.
- `src/content/articulos/` — Entradas en formato `.md`.
- `src/data/` — Datos y utilidades de música (`musica.ts`), libros (`libros.ts` + snapshot), fotos (`fotos.ts`) y artículos/tags (`articulos.ts`).
- `src/pages/` — Rutas principales (`index`, `articulos`, `cv`, `proyectos`, `fotos`, `libros`, `musica`, `404`) y endpoints (`rss.xml.ts`, `robots.txt.ts`).
- `src/styles/global.css` — Hoja de estilos única con tokens para modo claro y oscuro.

## Cómo agregar contenido

### 1. Artículos

1. Crea `src/content/articulos/nombre-url.md` (los filtros y colores de `tag` se generan automáticamente):

```markdown
---
title: Título
date: 2026-12-12
excerpt: Resumen corto.
tag: experimentos
draft: false # opcional (true para ocultar)
---

Texto aquí.

![Descripción](../../assets/articulos/nombre-url/foto.jpg)
*Pie de foto opcional.*
```

2. Guarda las imágenes de esa entrada dentro de `src/assets/articulos/nombre-url/`.

### 2. Fotos

1. Sube el archivo (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`) a `src/assets/fotos/<AÑO>/`:
   - `nombre-foto.jpg` o `2026-12-12_nombre-foto.jpg` → El título se genera automáticamente desde el nombre (`nombre foto`).
2. *(Opcional)* Para agregar una descripción larga al abrir o ampliar la foto, añádela en `descripciones` dentro de `src/data/fotos.ts` usando el nombre del archivo sin extensión ni fecha:

```ts
const descripciones: Record<string, string> = {
  'nombre-foto': 'Historia o notas de la foto en el visor.',
};
```

### 3. Música

Todo se gestiona desde `src/data/musica.ts` en dos bloques:

**Práctica (agrupada por año):**
1. Guarda el PDF en `public/partituras/`.
2. Agrega la entrada en `src/data/musica.ts`:

```ts
{
  date: '12 dic',
  title: 'Pieza',
  composer: 'Compositor',
  category: 'guitarra clásica', // 'guitarra clásica' | 'daw'
  notes: 'Notas de práctica.',
  scoreUrl: '/partituras/archivo.pdf',
  youtubeUrl: 'https://youtu.be/...',
}
```

**Selección curada:**
Agrega la recomendación en el arreglo de selección dentro de `src/data/musica.ts`:

```ts
{
  title: 'Canción o álbum',
  artist: 'Artista',
  tag: 'ambient',
  notes: 'Por qué vale la pena escucharla.',
  url: 'https://...',
}
```

### 4. Libros

Se sincronizan desde **Hardcover** (estantería *Leídos*) al compilar (`npm run build`) y se guardan en `src/data/libros-snapshot.json` para no repetir llamadas en desarrollo. Para actualizar en producción sin subir código: **GitHub → Actions → Run workflow**.

### 5. Bio, CV y Proyectos

- **Bio:** `src/components/AboutIntro.astro`
- **CV / Proyectos:** `src/pages/cv.astro` y `src/pages/proyectos.astro`

## Comandos

```bash
npm run dev          # Servidor local
npx astro sync       # Regenerar tipos tras crear artículos
npm run sync:libros  # Forzar sincronización de libros en local
npm run build        # Compilar sitio estático
npm run preview      # Probar compilación real en local
```

## Variables y configuración

- `HARDCOVER_API_KEY` — Token de Hardcover (en `.env` y GitHub Secrets).
- `site` en `astro.config.mjs` — URL pública del sitio (usada por RSS, sitemap, `robots.txt` y Open Graph).