import { PER_PAGE } from './content';

/** Paginacja w stylu WordPressa: /baza/, /baza/page/2/, /baza/page/3/ … */
export function wpPaginate<T, P extends Record<string, string>>(items: T[], params: P) {
  const lastPage = Math.max(1, Math.ceil(items.length / PER_PAGE));
  return Array.from({ length: lastPage }, (_, i) => ({
    params: { ...params, page: i === 0 ? undefined : `page/${i + 1}` },
    props: { page: { data: items.slice(i * PER_PAGE, (i + 1) * PER_PAGE), currentPage: i + 1, lastPage } },
  }));
}
