import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

export interface PhotoItem {
  id: string;
  caption: string;
  date: string;
  thumbUrl: string;
  fullUrl: string;
}

export interface PhotosByYear {
  year: string;
  photos: PhotoItem[];
}

const MESES = [
  'ene', 'feb', 'mar', 'abr', 'may', 'jun',
  'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
];

const imageModules = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/fotos/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}',
  { eager: true }
);

function parseFilename(filename: string): {
  caption: string;
  date: string;
  sortKey: string;
} {
  const withoutExt = filename.replace(/\.[^/.]+$/, '');
  const match = withoutExt.match(/^(\d{4})-(\d{2})-(\d{2})[_-](.+)$/);

  if (match) {
    const [, year, month, day, rawTitle] = match;
    const monthLabel = MESES[Number(month) - 1] ?? month;

    return {
      caption: rawTitle.replace(/[-_]+/g, ' ').trim(),
      date: `${day} ${monthLabel}`,
      sortKey: `${year}-${month}-${day}`,
    };
  }

  return {
    caption: withoutExt.replace(/[-_]+/g, ' ').trim(),
    date: '',
    sortKey: withoutExt,
  };
}

export async function getPhotosByYear(): Promise<PhotosByYear[]> {
  const entries = Object.entries(imageModules);
  console.log(`[fotos] Imágenes detectadas: ${entries.length}`);

  const groups = new Map<string, { sortKey: string; item: PhotoItem }[]>();

  for (const [filePath, mod] of entries) {
    // Si está en .../fotos/2026/foto.jpeg toma "2026"; si está suelta en .../fotos/foto.jpeg usa "2026"
    const withYear = filePath.match(/\/fotos\/([^/]+)\/([^/]+)$/);
    const withoutYear = filePath.match(/\/fotos\/([^/]+)$/);

    const year = withYear ? withYear[1] : '2026';
    const filename = withYear ? withYear[2] : withoutYear?.[1];
    if (!filename) continue;

    const { caption, date, sortKey } = parseFilename(filename);

    const thumb = await getImage({ src: mod.default, width: 800, format: 'webp' });
    const full = await getImage({ src: mod.default, width: 1600, format: 'webp' });

    const list = groups.get(year) ?? [];
    list.push({
      sortKey,
      item: {
        id: filePath,
        caption,
        date,
        thumbUrl: thumb.src,
        fullUrl: full.src,
      },
    });
    groups.set(year, list);
  }

  return Array.from(groups.entries())
    .sort(([yearA], [yearB]) => Number(yearB) - Number(yearA))
    .map(([year, items]) => ({
      year,
      photos: items
        .sort((a, b) => b.sortKey.localeCompare(a.sortKey))
        .map((e) => e.item),
    }));
}