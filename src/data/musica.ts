export interface MusicItem {
  date: string;
  title: string;
  composer?: string;
  category?: 'guitarra clásica' | 'daw';
  notes?: string;
  scoreUrl?: string;
  scoreLabel?: string;
  youtubeUrl?: string;
  audioUrl?: string;
}

export interface MusicByYear {
  year: string;
  items: MusicItem[];
}

export function extractYoutubeId(url?: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

export const musicaPorAnio: MusicByYear[] = [
  {
    year: '2026',
    items: [
      {
        date: '11 dic',
        title: 'Lágrima',
        composer: 'Francisco Tárrega',
        category: 'guitarra clásica',
        notes: 'Trabajando limpieza en los cambios de posición y el ligado de la segunda parte.',
        scoreUrl: '/partituras/lagrima-tarrega.pdf',
        scoreLabel: 'ver partitura (pdf)',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      },
      // A futuro, un track hecho en DAW se agrega exactamente igual:
      // {
      //   date: '20 dic',
      //   title: 'boceto ambiental 01',
      //   category: 'daw',
      //   notes: 'Grabado en Reaper con sintetizadores y guitarra limpia.',
      //   audioUrl: '/audio/boceto-01.mp3',
      // },
    ],
  },
];