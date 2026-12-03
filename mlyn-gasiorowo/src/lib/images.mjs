import { readFileSync } from 'node:fs';
import path from 'node:path';

let cache;
export function manifest() {
  if (!cache) {
    try {
      cache = JSON.parse(readFileSync(path.resolve('src/data/images.json'), 'utf8'));
    } catch {
      cache = {};
    }
  }
  return cache;
}

/** Zwraca atrybuty <img> (src, srcset, width, height) dla ścieżki z /public. */
export function imgAttrs(src, maxWidth = 1280) {
  const m = manifest()[src] || manifest()[decodeURI(src || '')];
  if (!m) return { src };
  const variants = m.v.filter(([w]) => w <= maxWidth);
  const srcset = [...variants.map(([w, u]) => `${u} ${w}w`), ...(m.w <= maxWidth || !variants.length ? [`${src} ${m.w}w`] : [])];
  const best = variants.length ? variants[variants.length - 1][1] : src;
  return { src: m.w <= maxWidth ? src : best, srcset: srcset.join(', '), width: m.w, height: m.h };
}
