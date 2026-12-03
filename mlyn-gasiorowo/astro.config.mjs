// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import rehypeImages from './src/lib/rehype-images.mjs';

export default defineConfig({
  site: 'https://mlyn-gasiorowo.pl',
  // WordPress używał adresów zakończonych ukośnikiem: /kontakt/ – zachowujemy to 1:1.
  trailingSlash: 'always',
  build: { format: 'directory' },
  image: { service: { entrypoint: 'astro/assets/services/noop' } },
  markdown: { processor: unified({ smartypants: false, rehypePlugins: [rehypeImages] }) },
});
