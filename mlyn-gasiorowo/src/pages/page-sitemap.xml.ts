import { pageUrls, urlset } from '../lib/sitemap';
export const GET = async () => urlset(await pageUrls());
