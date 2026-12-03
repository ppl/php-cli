import { postUrls, urlset } from '../lib/sitemap';
export const GET = async () => urlset(await postUrls());
