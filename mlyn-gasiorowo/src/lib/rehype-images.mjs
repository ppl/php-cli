// Dodaje do obrazków z treści Markdown: lazy-loading, wymiary (brak CLS) i srcset WebP.
import { visit } from 'unist-util-visit';
import { imgAttrs } from './images.mjs';

export default function rehypeImages() {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'img') return;
      const src = node.properties?.src;
      if (typeof src !== 'string' || !src.startsWith('/')) return;
      const a = imgAttrs(src);
      node.properties.loading = 'lazy';
      node.properties.decoding = 'async';
      if (a.width) {
        node.properties.width = a.width;
        node.properties.height = a.height;
        node.properties.srcSet = a.srcset;
        node.properties.sizes = '(min-width: 900px) 760px, 100vw';
        node.properties.dataFull = src;
      }
    });
  };
}
