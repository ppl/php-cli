import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export async function getPosts(category?: string): Promise<Post[]> {
  const all = await getCollection('posts', (p) => !p.data.draft);
  return all
    .filter((p) => !category || p.data.categories.includes(category))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

const fmt = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
export const fmtDate = (d: Date) => fmt.format(d);

export const PER_PAGE = 10;
