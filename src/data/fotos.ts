import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import type { PhotoGroup, PhotoItem } from '../components/PhotoGallery.astro';

const imageModules = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/fotos/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}',
  { eager: true }
);

function parseCaption(filename: string): string {
  const withoutExt = filename.replace(/\.[^.]+$/, '');
  const withoutDatePrefix = withoutExt.replace(/^\d{4}-\d{2}(?:-\d{2})?[_-]/, '');
  return withoutDatePrefix.replace(/[-_]+/g, ' ').trim();
}

export async function getPhotosByYear(): Promise<PhotoGroup[]> {
  const byYear = new Map<string, { sortKey: string; item: PhotoItem }[]>();

  for (const [path, mod] of Object.entries(imageModules)) {
    const match = path.match(/\/fotos\/(\d{4})\/([^/]+)$/);
    if (!match) continue;

    const [, year, filename] = match;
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
        caption: parseCaption(filename),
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