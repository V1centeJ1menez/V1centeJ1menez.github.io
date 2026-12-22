import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import type { PhotoGroup, PhotoItem } from '../components/PhotoGallery.astro';

// Opcional: notas o historia por foto (usa el nombre del archivo sin extensión ni prefijos)
const descripciones: Record<string, string> = {
  // 'nombre-foto': 'Historia o notas de la foto en el visor.',
  'luces': 'Que buena tarde, que buen show, que buen día..',
  'santiago-arriba': 'Bajando el carbón',
  'el-gordo':'Descansa compañero, te voy a extrañar mucho'
};

const imageModules = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/fotos/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}',
  { eager: true }
);

function parseFilename(filename: string): {
  slug: string;
  caption: string;
  manualOrder: number | null;
  manualDateTimestamp: number | null;
  hideDate: boolean;
} {
  const withoutExt = filename.replace(/\.[^.]+$/, '');

  // 1. Prefijo de fecha exacta: 2025-08-14_nombre-foto.jpg
  const dateMatch = withoutExt.match(/^(\d{4})-(\d{2})-(\d{2})[_-](.+)$/);
  if (dateMatch) {
    const [, y, m, d, rawTitle] = dateMatch;
    const slug = rawTitle.trim().toLowerCase();
    const ts = new Date(`${y}-${m}-${d}T12:00:00-03:00`).getTime();
    return {
      slug,
      caption: rawTitle.replace(/[-_]+/g, ' ').trim(),
      manualOrder: ts,
      manualDateTimestamp: ts,
      hideDate: false,
    };
  }

  // 2. Guion bajo inicial (_nombre-foto.jpg): oculta DD/MM aunque sea del año actual
  if (withoutExt.startsWith('_')) {
    const rawTitle = withoutExt.slice(1);
    return {
      slug: rawTitle.trim().toLowerCase(),
      caption: rawTitle.replace(/[-_]+/g, ' ').trim(),
      manualOrder: null,
      manualDateTimestamp: null,
      hideDate: true,
    };
  }

  // 3. Prefijo numérico (01_nombre-foto.jpg): desempata subidas del mismo día
  const seqMatch = withoutExt.match(/^(\d+)[_-](.+)$/);
  if (seqMatch) {
    const [, seq, rawTitle] = seqMatch;
    const slug = rawTitle.trim().toLowerCase();
    return {
      slug,
      caption: rawTitle.replace(/[-_]+/g, ' ').trim(),
      manualOrder: Number(seq),
      manualDateTimestamp: null,
      hideDate: false,
    };
  }

  return {
    slug: withoutExt.trim().toLowerCase(),
    caption: withoutExt.replace(/[-_]+/g, ' ').trim(),
    manualOrder: null,
    manualDateTimestamp: null,
    hideDate: false,
  };
}

function getUploadTimestamp(vitePath: string): number {
  const relPath = vitePath.replace(/^\//, '');

  try {
    const gitOut = execFileSync(
      'git',
      ['log', '--diff-filter=A', '--follow', '--format=%at', '-1', '--', relPath],
      { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] }
    ).trim();

    if (gitOut) {
      const lastLine = gitOut.split('\n').pop() ?? '';
      const seconds = Number(lastLine);
      if (!Number.isNaN(seconds) && seconds > 0) {
        return seconds * 1000;
      }
    }
  } catch {
    // Fallback si la foto todavía no tiene commit
  }

  try {
    const stats = fs.statSync(path.resolve(relPath));
    return stats.birthtimeMs || stats.mtimeMs;
  } catch {
    return 0;
  }
}

function formatDayMonthIfSameYear(timestamp: number, folderYear: string): string {
  if (!timestamp) return '';

  const parts = new Intl.DateTimeFormat('es-CL', {
    timeZone: 'America/Santiago',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(new Date(timestamp));

  const day = parts.find((p) => p.type === 'day')?.value ?? '';
  const month = parts.find((p) => p.type === 'month')?.value ?? '';
  const commitYear = parts.find((p) => p.type === 'year')?.value ?? '';

  // Si subiste hoy una foto a una carpeta de otro año (ej. 2025), no muestra DD/MM
  if (commitYear !== folderYear) return '';

  return day && month ? `${day}/${month}` : '';
}

export async function getPhotosByYear(): Promise<PhotoGroup[]> {
  const byYear = new Map<
    string,
    {
      uploadedAt: number;
      manualOrder: number | null;
      filename: string;
      item: PhotoItem;
    }[]
  >();

  for (const [filePath, mod] of Object.entries(imageModules)) {
    const match = filePath.match(/\/fotos\/(\d{4})\/([^/]+)$/);
    if (!match) continue;

    const [, year, filename] = match;
    const original = mod.default;
    const { slug, caption, manualOrder, manualDateTimestamp, hideDate } =
      parseFilename(filename);
    const uploadedAt = manualDateTimestamp ?? getUploadTimestamp(filePath);
    const date = hideDate ? '' : formatDayMonthIfSameYear(uploadedAt, year);

    const [thumb, full] = await Promise.all([
      getImage({
        src: original,
        width: Math.min(600, original.width),
        format: 'webp',
      }),
      getImage({
        src: original,
        width: Math.min(1800, original.width),
        format: 'webp',
      }),
    ]);

    const list = byYear.get(year) ?? [];
    list.push({
      uploadedAt,
      manualOrder,
      filename: filename.toLowerCase(),
      item: {
        thumbSrc: thumb.src,
        fullSrc: full.src,
        caption,
        date,
        description: descripciones[slug],
        width: thumb.attributes.width,
        height: thumb.attributes.height,
      },
    });
    byYear.set(year, list);
  }

  return Array.from(byYear.entries())
    .sort(([a], [b]) => Number(b) - Number(a))
    .map(([year, entries]) => ({
      year,
      photos: entries
        .sort((a, b) => {
          if (a.manualOrder !== null && b.manualOrder !== null && a.manualOrder !== b.manualOrder) {
            return b.manualOrder - a.manualOrder;
          }

          if (a.uploadedAt !== b.uploadedAt) {
            return b.uploadedAt - a.uploadedAt;
          }

          return a.filename.localeCompare(b.filename);
        })
        .map((e) => e.item),
    }));
}