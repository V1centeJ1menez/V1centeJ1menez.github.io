import type { CollectionEntry } from 'astro:content';

const TAG_PALETTE = [
  '#2563eb', // azul tinta
  '#16a34a', // verde bosque
  '#dc2626', // rojo editorial
  '#7c3aed', // violeta
  '#0891b2', // cian petróleo
  '#c026d3', // magenta
  '#4f46e5', // índigo
  '#0d9488', // verde azulado
] as const;

// Opcional: fija un color puntual si quieres que alguna etiqueta use uno específico
const FIXED_TAG_COLORS: Record<string, string> = {
  // linux: '#16a34a',
};

const MESES = [
  'ene', 'feb', 'mar', 'abr', 'may', 'jun',
  'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
];

export function formatArticleDate(date: Date): string {
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = MESES[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

export function estimateReadingTime(body?: string): string {
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min de lectura`;
}

export function getTagColor(tag: string): string {
  const key = tag.trim().toLowerCase();
  if (FIXED_TAG_COLORS[key]) return FIXED_TAG_COLORS[key];

  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }

  return TAG_PALETTE[hash % TAG_PALETTE.length];
}

export function getArticleTags(posts: CollectionEntry<'articulos'>[]): string[] {
  const unique = new Set(
    posts.map((post) => post.data.tag.trim().toLowerCase())
  );
  return Array.from(unique).sort((a, b) => a.localeCompare(b, 'es'));
}