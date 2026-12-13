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
  {
    year: '2026',
    items: [
      {
        date: '11 dic',
        title: 'Lágrima',
        composer: 'Francisco Tárrega',
        category: 'guitarra clásica',
        notes: 'Primera toma que no me dio vergüenza subir.',
        scoreUrl: '/partituras/lagrima-tarrega.pdf',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      },
      {
        date: '28 nov',
        title: 'Adelita',
        composer: 'Francisco Tárrega',
        category: 'guitarra clásica',
        notes: 'Mazurka corta, todavía peleando con los ligados.',
        scoreUrl: '/partituras/adelita-tarrega.pdf',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      },
      {
        date: '2 oct',
        title: 'Romance',
        composer: 'Anónimo',
        category: 'guitarra clásica',
        notes: 'Solo la partitura con mi digitación, el video viene después.',
        scoreUrl: '/partituras/romance-anonimo.pdf',
      },
    ],
  },
];

export const musicaSeleccionada: CuratedItem[] = [
  {
    title: 'Asturias (Leyenda)',
    artist: 'Isaac Albéniz · int. John Williams',
    tag: 'guitarra clásica',
    notes: 'Referencia obligada para entender el pulso y la limpieza en el trémolo.',
    url: 'https://www.youtube.com/watch?v=oEfFbuT3I6A',
  },
  {
    title: 'Cavatina',
    artist: 'Stanley Myers · int. Ana Vidović',
    tag: 'guitarra clásica',
    notes: 'Fraseo impecable sin apurar las transiciones.',
    url: 'https://www.youtube.com/watch?v=inBKFMB-yPg',
  },
];

export function getMusicPlatformLabel(url: string): string {
  if (url.includes('youtu.be') || url.includes('youtube.com')) return 'youtube';
  if (url.includes('spotify.com')) return 'spotify';
  if (url.includes('bandcamp.com')) return 'bandcamp';
  if (url.includes('soundcloud.com')) return 'soundcloud';
  return 'escuchar';
}