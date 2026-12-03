import { getCollection } from 'astro:content';
import { getPosts } from './content';
import { SITE } from '../site.config';

const xml = (body: string) => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
const iso = (d?: Date) => (d ? d.toISOString() : new Date().toISOString());

export async function pageUrls() {
  const pages = (await getCollection('pages')).filter((p) => !p.data.noindex);
  return pages.map((p) => ({ loc: `${SITE.url}${p.id === 'index' ? '/' : `/${p.id}/`}`, lastmod: undefined as Date | undefined, image: p.data.hero }));
}
export async function postUrls() {
  return (await getPosts()).map((p) => ({ loc: `${SITE.url}/${p.id}/`, lastmod: p.data.modified ?? p.data.date, image: p.data.image }));
}

export function urlset(urls: { loc: string; lastmod?: Date; image?: string }[]) {
  const items = urls.map((u) => `\t<url>\n\t\t<loc>${u.loc}</loc>${u.lastmod ? `\n\t\t<lastmod>${iso(u.lastmod)}</lastmod>` : ''}${u.image ? `\n\t\t<image:image><image:loc>${encodeURI(SITE.url + u.image)}</image:loc></image:image>` : ''}\n\t</url>`).join('\n');
  return xml(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${items}\n</urlset>`);
}

export async function sitemapIndex() {
  const posts = await postUrls();
  const last = posts.reduce((m, p) => (p.lastmod! > m ? p.lastmod! : m), new Date(0));
  return xml(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n\t<sitemap>\n\t\t<loc>${SITE.url}/post-sitemap.xml</loc>\n\t\t<lastmod>${iso(last)}</lastmod>\n\t</sitemap>\n\t<sitemap>\n\t\t<loc>${SITE.url}/page-sitemap.xml</loc>\n\t\t<lastmod>${iso(new Date())}</lastmod>\n\t</sitemap>\n</sitemapindex>`);
}
