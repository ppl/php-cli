// Generuje responsywne warianty WebP (640/1280 px) dla obrazów z public/wp-content/uploads
// oraz public/uploads (pliki dodawane przez CMS) i zapisuje manifest z wymiarami.
// Uruchamiane automatycznie przed `astro dev` i `astro build`.
import { readdir, stat, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const OUT = path.join(PUBLIC, '_img');
const SOURCES = ['wp-content/uploads', 'uploads'];
const WIDTHS = [640, 1280];
const EXT = /\.(jpe?g|png|webp)$/i;

async function* walk(dir) {
  let entries = [];
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (EXT.test(e.name)) yield p;
  }
}

const exists = async (p) => stat(p).then((s) => s, () => null);
const manifest = {};
let made = 0;
const jobs = [];

for (const src of SOURCES) {
  for await (const file of walk(path.join(PUBLIC, src))) {
    jobs.push(file);
  }
}

const limit = 6;
let i = 0;
async function worker() {
  while (i < jobs.length) {
    const file = jobs[i++];
    const rel = '/' + path.relative(PUBLIC, file).split(path.sep).join('/');
    try {
      const meta = await sharp(file).metadata();
      const w = meta.autoOrient?.width ?? meta.width;
      const h = meta.autoOrient?.height ?? meta.height;
      const entry = { w, h, v: [] };
      const srcStat = await stat(file);
      for (const width of WIDTHS) {
        if (width >= w) continue;
        const outRel = `/_img${rel.replace(EXT, '')}-${width}.webp`;
        const outAbs = path.join(PUBLIC, outRel);
        const o = await exists(outAbs);
        if (!o || o.mtimeMs < srcStat.mtimeMs) {
          await mkdir(path.dirname(outAbs), { recursive: true });
          await sharp(file).rotate().resize({ width }).webp({ quality: 74 }).toFile(outAbs);
          made++;
        }
        entry.v.push([width, encodeURI(outRel)]);
      }
      manifest[encodeURI(rel)] = entry;
      manifest[rel] = entry;
    } catch (e) {
      console.warn('[images] pominięto', rel, e.message);
    }
  }
}
await Promise.all(Array.from({ length: limit }, worker));
await mkdir(path.join(ROOT, 'src/data'), { recursive: true });
await writeFile(path.join(ROOT, 'src/data/images.json'), JSON.stringify(manifest));
console.log(`[images] ${jobs.length} obrazów, wygenerowano ${made} wariantów`);
