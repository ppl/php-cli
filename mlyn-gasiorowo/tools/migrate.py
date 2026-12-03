"""Jednorazowa migracja treści z WordPressa (REST API + HTML) do plików Markdown.

Użycie: python3 tools/migrate.py <katalog_z_dumpem>
Dump zawiera: posts_*.json, pages_1.json, categories_1.json, tags_1.json,
media_map.json, meta.json (title/description/canonical wyciągnięte z HTML).
"""
import json, re, sys, glob, html as H, pathlib
from bs4 import BeautifulSoup
from markdownify import markdownify as md

DUMP = pathlib.Path(sys.argv[1])
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_POSTS = ROOT / 'src/content/posts'
OUT_PAGES = ROOT / 'src/content/pages'
OUT_POSTS.mkdir(parents=True, exist_ok=True)
OUT_PAGES.mkdir(parents=True, exist_ok=True)
DOMAIN = re.compile(r'^https?://(www\.)?mlyn-gasiorowo\.pl')
IMAGES = set()

def load(pattern):
    out = []
    for f in sorted(DUMP.glob(pattern)):
        d = json.load(open(f))
        if isinstance(d, list): out += d
    return out

posts = load('posts_*.json')
pages = load('pages_*.json')
cats = {c['id']: c['slug'] for c in load('categories_*.json')}
tags = {t['id']: t['slug'] for t in load('tags_*.json')}
media = json.load(open(DUMP / 'media_map.json'))
meta = json.load(open(DUMP / 'meta.json'))

def fix_url(u):
    if not u: return u
    u = H.unescape(u.strip())
    if u.startswith('http://tel:'): return 'tel:+48' + u.split(':')[-1]
    u = DOMAIN.sub('', u) or '/'
    # mod_pagespeed: /x<nazwa>.pagespeed.ic.<hash>.webp -> /<nazwa>
    u = re.sub(r'/x([^/]+?)\.pagespeed\.ic[._][^/]*\.webp$', r'/\1', u)
    if u.startswith('/wp-content/uploads/'):
        IMAGES.add(u.split('?')[0])
    return u

def imgsrc(i):
    return fix_url(i.get('data-lazy-src') or i.get('data-src') or i.get('src') or '')

def clean_md(text):
    text = re.sub(r'\\\\?\n', '\n', text)
    text = re.sub(r'[ \t]+\n', '\n', text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    return text.strip() + '\n'

def html_to_md(fragment):
    s = BeautifulSoup(fragment, 'lxml')
    for t in s.find_all(['script', 'style', 'noscript']): t.decompose()
    for a in s.find_all('a'):
        if a.get('href'): a['href'] = fix_url(a['href'])
    for i in s.find_all('img'):
        src = imgsrc(i)
        new = s.new_tag('img', src=src, alt=(i.get('alt') or '').strip())
        i.replace_with(new)
    out = md(str(s), heading_style='ATX', bullets='-', escape_underscores=False)
    out = out.replace(' ', ' ')
    return clean_md(out)

def yaml(d):
    lines = ['---']
    for k, v in d.items():
        if v is None or v == [] or v == '': continue
        lines.append(f'{k}: {json.dumps(v, ensure_ascii=False)}')
    lines.append('---')
    return '\n'.join(lines) + '\n'

def elementor_blocks(fragment):
    """Zwraca listę bloków (typ, dane) z treści Elementora, w kolejności."""
    s = BeautifulSoup(fragment, 'lxml')
    blocks = []
    for el in s.select('section[id], .elementor-widget'):
        if el.name == 'section':
            blocks.append(('anchor', el['id'])); continue
        if el.find_parent(class_='elementor-widget'): continue
        t = (el.get('data-widget_type') or '?').split('.')[0]
        if t == 'heading':
            h = el.find(re.compile('^h[1-6]$'))
            blocks.append(('heading', (int(h.name[1]) if h else 2, el.get_text(' ', strip=True))))
        elif t in ('text-editor',):
            blocks.append(('text', html_to_md(el.decode_contents())))
        elif t == 'image':
            for i in el.find_all('img'):
                a = i.find_parent('a')
                blocks.append(('image', (imgsrc(i), (i.get('alt') or '').strip(), fix_url(a['href']) if a else None)))
        elif t in ('button', 'wpr-button'):
            a = el.find('a')
            blocks.append(('button', (el.get_text(' ', strip=True), fix_url(a.get('href')) if a else '')))
        elif t == 'image-gallery':
            items = []
            for i in el.find_all('img'):
                items.append({'src': imgsrc(i), 'alt': (i.get('alt') or '').strip()})
            blocks.append(('gallery', items))
        elif t == 'icon-list':
            items = [li.get_text(' ', strip=True) for li in el.find_all('li')]
            blocks.append(('list', items))
        else:
            txt = html_to_md(el.decode_contents()).strip()
            imgs = [{'src': imgsrc(i), 'alt': (i.get('alt') or '').strip()} for i in el.find_all('img')]
            blocks.append(('other', (t, txt, imgs)))
    return blocks

def blocks_to_md(blocks):
    out = []
    for kind, data in blocks:
        if kind == 'anchor': out.append(f'<a id="{data}"></a>')
        elif kind == 'heading': out.append('#' * max(2, data[0]) + ' ' + data[1])
        elif kind == 'text': out.append(data)
        elif kind == 'image':
            src, alt, href = data
            out.append(f'[![{alt}]({src})]({href})' if href else f'![{alt}]({src})')
        elif kind == 'button': out.append(f'<p class="cta"><a class="btn" href="{data[1]}">{data[0]}</a></p>')
        elif kind == 'list': out.append('\n'.join('- ' + x for x in data))
        elif kind == 'gallery':
            out.append('\n'.join(f'![{g["alt"]}]({g["src"]})' for g in data))
        elif kind == 'other' and data[1]: out.append(data[1])
    return clean_md('\n\n'.join(out))

def seo(link):
    key = DOMAIN.sub('', link).strip('/').replace('/', '__') or 'index'
    m = meta.get(key, {})
    return m.get('title'), m.get('desc')

# ---------- wpisy ----------
for p in posts:
    title, desc = seo(p['link'])
    html = p['content']['rendered']
    body = blocks_to_md(elementor_blocks(html)) if 'elementor-widget' in html else html_to_md(html)
    fm = media.get(str(p['featured_media'])) if p['featured_media'] else None
    excerpt = BeautifulSoup(p['excerpt']['rendered'], 'lxml').get_text(' ', strip=True)
    excerpt = re.sub(r'\s*\[…\]|\s*\[&hellip;\]', '…', excerpt)
    front = {
        'title': H.unescape(p['title']['rendered']).strip(),
        'seoTitle': title,
        'description': desc,
        'excerpt': excerpt[:300],
        'date': p['date'],
        'modified': p['modified'],
        'categories': [cats[c] for c in p['categories'] if c in cats],
        'tags': [tags[t] for t in p['tags'] if t in tags],
        'image': fix_url(fm['url']) if fm else None,
        'imageAlt': (fm or {}).get('alt') or None,
        'sticky': p.get('sticky') or None,
    }
    (OUT_POSTS / f"{p['slug']}.md").write_text(yaml(front) + '\n' + body, encoding='utf-8')

# ---------- strony ----------
for p in pages:
    title, desc = seo(p['link'])
    blocks = elementor_blocks(p['content']['rendered'])
    h1 = next((d[1] for k, d in blocks if k == 'heading' and d[0] == 1), H.unescape(p['title']['rendered']))
    gallery = [g for k, d in blocks if k == 'gallery' for g in d]
    rest = [(k, d) for k, d in blocks if k != 'gallery' and not (k == 'heading' and d[0] == 1)]
    lead = None
    if rest and rest[0][0] == 'text':
        lead = re.sub(r'\s*\n\s*', ' ', rest.pop(0)[1]).strip()
    hero = next((d[0] for k, d in rest if k == 'image'), None)
    front = {
        'title': h1, 'seoTitle': title, 'description': desc, 'lead': lead,
        'hero': hero, 'gallery': gallery,
        'noindex': True if p['slug'] == 'podziekowanie' else None,
    }
    slug = 'index' if p['slug'] == 'strona-glowna' else p['slug']
    (OUT_PAGES / f'{slug}.md').write_text(yaml(front) + '\n' + blocks_to_md(rest), encoding='utf-8')

for m in media.values(): fix_url(m['url'])
(ROOT / 'tools/images.txt').write_text('\n'.join(sorted(IMAGES)) + '\n')
print(len(posts), 'wpisów,', len(pages), 'stron,', len(IMAGES), 'obrazków')
