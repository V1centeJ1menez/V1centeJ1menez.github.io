export interface BookItem {
  title: string;
  author?: string;
  coverUrl?: string;
  url?: string;
}

export interface BooksByYear {
  year: string;
  items: BookItem[];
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

    const groups = new Map<string, { timestamp: number; item: BookItem }[]>();

    for (const entry of userBooks) {
      const rawDate = entry.last_read_date || entry.first_read_date;
      const dateObj = rawDate ? new Date(`${rawDate}T00:00:00`) : null;
      const isValidDate = Boolean(dateObj && !Number.isNaN(dateObj.getTime()));

      const year = isValidDate && dateObj ? String(dateObj.getFullYear()) : 'sin fecha';
      const author =
        entry.book.contributions
          .map((c) => c.author?.name)
          .filter(Boolean)
          .join(', ') || undefined;
      const coverUrl =
        entry.book.image?.url || entry.book.cached_image?.url || undefined;

      const list = groups.get(year) ?? [];
      list.push({
        timestamp: isValidDate && dateObj ? dateObj.getTime() : 0,
        item: {
          title: entry.book.title,
          author,
          coverUrl,
          url: `https://hardcover.app/books/${entry.book.slug}`,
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