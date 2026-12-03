import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '../lib/content';

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: 'Młyn Gąsiorowo',
    description: 'Aktualności i blog Ośrodka Młyn Gąsiorowo',
    site: context.site!,
    items: posts.map((p) => ({ title: p.data.title, pubDate: p.data.date, description: p.data.excerpt, link: `/${p.id}/` })),
  });
}
