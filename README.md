# v1cente.j1menez

Cuaderno digital y sitio personal hecho con Astro. Contenido gestionado como archivos planos.

## Estructura

* `public/partituras/` — PDFs de partituras.
* `src/assets/articulos/` — Imágenes dentro de artículos.
* `src/assets/fotos/<AÑO>/` — Galería de fotos separada por año.
* `src/content/articulos/` — Entradas en formato `.md`.
* `src/data/` — Datos de música (`musica.ts`), libros (`libros.ts`), fotos (`fotos.ts`) y tags (`articulos.ts`).
* `src/pages/` — Rutas principales (`index`, `articulos`, `cv`, `proyectos`, `fotos`, `libros`, `musica`).
* `src/styles/global.css` — Hoja de estilos única.

---

## Cómo agregar contenido

### 1. Artículos
Crea `src/content/articulos/nombre-url.md`:

```markdown
---
title: Título
date: 2026-12-12
excerpt: Resumen corto.
tag: experimentos # experimentos | aprendizajes | personal
---

Texto aquí.

![Descripción](../../assets/articulos/foto.jpg)
*Pie de foto opcional.*
```

### 2. Fotos
Sube el archivo a `src/assets/fotos/<AÑO>/`:
* `2026-12-12_nombre-foto.jpg` → Muestra título y fecha (`12 dic`).
* `nombre-foto.jpg` → Muestra solo el título.

### 3. Música
1. Guarda el PDF en `public/partituras/`.
2. Agrega el objeto en `src/data/musica.ts`:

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

### 4. Libros
Se sincronizan desde **Hardcover** (estantería *Leídos*) al compilar. Para actualizar sin subir código: **GitHub → Actions → Run workflow**.

### 5. Bio, CV y Proyectos
* **Bio:** `src/components/AboutIntro.astro`
* **CV / Proyectos:** `src/pages/cv.astro` y `src/pages/proyectos.astro`

---

## Comandos

```bash
npm run dev       # Servidor local
npx astro sync    # Regenerar tipos tras crear artículos
npm run build     # Probar compilación
```

## Variables (`.env` y GitHub Secrets)
* `HARDCOVER_API_KEY` — Token de Hardcover.