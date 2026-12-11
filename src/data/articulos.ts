export type ArticleTag = 'experimentos' | 'aprendizajes' | 'personal';

export const ARTICLE_TAGS: ArticleTag[] = [
  'experimentos',
  'aprendizajes',
  'personal',
];

export const TAG_COLORS: Record<ArticleTag, string> = {
  experimentos: '#f97316',
  aprendizajes: '#38bdf8',
  personal: '#f472b6',
};

const MESES = [
  'ene', 'feb', 'mar', 'abr', 'may', 'jun',
  'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
];

export function formatArticleDate(date: Date): string {
  const day = date.getUTCDate();
  const month = MESES[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

export function estimateReadingTime(markdownBody?: string): string {
  if (!markdownBody) return '1 min de lectura';
  const words = markdownBody.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min de lectura`;
}