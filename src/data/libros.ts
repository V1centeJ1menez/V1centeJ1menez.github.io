import type { InfoItem } from '../components/InfoBlock.astro';

export interface BooksByYear {
  year: string;
  items: InfoItem[];
}

interface HardcoverUserBook {
  last_read_date: string | null;
  first_read_date: string | null;
  book: {
    title: string;
    slug: string;
    image: { url: string | null } | null;
    cached_image: { url?: string | null } | null;
    contributions: {
      author: {
        name: string;
      } | null;
    }[];
  };
}

const MESES = [
  'ene', 'feb', 'mar', 'abr', 'may', 'jun',
  'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
];

const QUERY = `
  query ReadBooks {
    me {
      user_books(
        where: { status_id: { _eq: 3 } }
        order_by: { last_read_date: desc }
      ) {
        last_read_date
        first_read_date
        book {
          title
          slug
          image {
            url
          }
          cached_image
          contributions {
            author {
              name
            }
          }
        }
      }
    }
  }
`;


export async function getBooksByYear(): Promise<BooksByYear[]> {
  const token = import.meta.env.HARDCOVER_API_KEY;
  if (!token) {
    console.warn('[libros] No se encontró HARDCOVER_API_KEY en .env');
    return [];
  }

  try {
    const res = await fetch('https://api.hardcover.app/v1/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token.startsWith('Bearer ') ? token : `Bearer ${token}`,
      },
      body: JSON.stringify({ query: QUERY }),
    });

    if (!res.ok) {
      console.error('[libros] Error HTTP de Hardcover:', res.status, await res.text());
      return [];
    }

    const json = await res.json();

    if (json.errors) {
      console.error('[libros] Error GraphQL de Hardcover:', JSON.stringify(json.errors, null, 2));
      return [];
    }

    const meNode = Array.isArray(json?.data?.me) ? json.data.me[0] : json?.data?.me;
    const userBooks: HardcoverUserBook[] = meNode?.user_books ?? [];

    console.log(`[libros] Libros leídos recibidos desde Hardcover: ${userBooks.length}`);

    const groups = new Map<string, { timestamp: number; item: InfoItem }[]>();

    for (const entry of userBooks) {
      const rawDate = entry.last_read_date || entry.first_read_date;
      const dateObj = rawDate ? new Date(`${rawDate}T00:00:00`) : null;
      const isValidDate = dateObj && !Number.isNaN(dateObj.getTime());

      const year = isValidDate ? String(dateObj.getFullYear()) : 'sin fecha';
      const period = isValidDate
        ? `${String(dateObj.getDate()).padStart(2, '0')} ${MESES[dateObj.getMonth()]}`
        : '—';

      const authors = entry.book.contributions
        .map((c) => c.author?.name)
        .filter(Boolean)
        .join(', ');
      const coverUrl =
        entry.book.image?.url || entry.book.cached_image?.url || undefined;
        
      const list = groups.get(year) ?? [];
      list.push({
        timestamp: isValidDate ? dateObj.getTime() : 0,
        item: {
          period,
          title: entry.book.title,
          place: authors || undefined,
          href: `https://hardcover.app/books/${entry.book.slug}`,
          image: coverUrl,
        },
      });
      groups.set(year, list);
    }

    return Array.from(groups.entries())
      .sort(([a], [b]) => {
        if (a === 'sin fecha') return 1;
        if (b === 'sin fecha') return -1;
        return Number(b) - Number(a);
      })
      .map(([year, entries]) => ({
        year,
        items: entries
          .sort((a, b) => b.timestamp - a.timestamp)
          .map((e) => e.item),
      }));
  } catch (error) {
    console.error('[libros] Error consultando Hardcover:', error);
    return [];
  }
}