import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import type { PhotoGroup, PhotoItem } from '../components/PhotoGallery.astro';

const imageModules = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/fotos/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}',
  { eager: true }
);

// Opcional: agrega descripciones usando el nombre del archivo sin extensión
const descripciones: Record<string, string> = {
  //'albert-y-einstein':
    //'Ahi tan las nuevas criaturillas',
};

function getSlug(filename: string): string {
  const withoutExt = filename.replace(/\.[^.]+$/, '');
  return withoutExt.replace(/^\d{4}-\d{2}(?:-\d{2})?[_-]/, '');
}

function parseCaption(slug: string): string {
  return slug.replace(/[-_]+/g, ' ').trim();
}

export async function getPhotosByYear(): Promise<PhotoGroup[]> {
  const byYear = new Map<string, { sortKey: string; item: PhotoItem }[]>();

  for (const [path, mod] of Object.entries(imageModules)) {
    const match = path.match(/\/fotos\/(\d{4})\/([^/]+)$/);
    if (!match) continue;

    const [, year, filename] = match;
    const slug = getSlug(filename);
    const original = mod.default;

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
      sortKey: filename.toLowerCase(),
      item: {
        thumbSrc: thumb.src,
        fullSrc: full.src,
        caption: parseCaption(slug),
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
        .sort((a, b) => b.sortKey.localeCompare(a.sortKey))
        .map((e) => e.item),
    }));
}