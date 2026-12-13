export interface PracticeItem {
  date: string;
  title: string;
  composer?: string;
  category?: string;
  notes?: string;
  scoreUrl?: string;
  youtubeUrl?: string;
}

export interface PracticeByYear {
  year: string;
  items: PracticeItem[];
}

export interface CuratedItem {
  title: string;
  artist: string;
  tag?: string;
  notes?: string;
  url: string;
}

export function extractYoutubeId(url?: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

export const practicaPorAnio: PracticeByYear[] = [
  
];

export const musicaSeleccionada: CuratedItem[] = [
 
];

export function getMusicPlatformLabel(url: string): string {
  if (url.includes('youtu.be') || url.includes('youtube.com')) return 'youtube';
  if (url.includes('spotify.com')) return 'spotify';
  if (url.includes('bandcamp.com')) return 'bandcamp';
  if (url.includes('soundcloud.com')) return 'soundcloud';
  return 'escuchar';
}