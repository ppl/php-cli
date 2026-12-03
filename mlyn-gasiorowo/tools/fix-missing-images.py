"""Naprawia odwołania do obrazków, których brakowało już na starej stronie (404).
Szuka pliku o tej samej nazwie (lub bez sufiksu -WxH) w innych katalogach uploads;
jeśli nie znajdzie – usuwa odwołanie z treści / pole image z frontmattera."""
import re, os, glob, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
PUB = ROOT / 'public'
index = {}
for p in PUB.glob('wp-content/uploads/**/*'):
    if p.is_file(): index.setdefault(p.name, []).append('/' + str(p.relative_to(PUB)))
def find(path):
    name = os.path.basename(path)
    cands = [name, re.sub(r'-\d+x\d+(\.\w+)$', r'\1', name)]
    for c in cands:
        if c in index: return sorted(index[c])[-1]
    return None
fixed = dropped = 0
for f in list(ROOT.glob('src/content/**/*.md')):
    s = f.read_text(); orig = s
    for m in set(re.findall(r'/wp-content/uploads/[^\s)"\']+', s)):
        if (PUB / m.lstrip('/')).exists(): continue
        new = find(m)
        if new:
            s = s.replace(m, new); fixed += 1
        else:
            s = re.sub(r'^image: "' + re.escape(m) + r'"\n', '', s, flags=re.M)
            s = re.sub(r'\[!\[[^\]]*\]\(' + re.escape(m) + r'\)\]\([^)]*\)\n?', '', s)
            s = re.sub(r'!\[[^\]]*\]\(' + re.escape(m) + r'\)\n?', '', s)
            dropped += 1
    s = re.sub(r'\[([^\]]+)\]\(/wp-admin/[^)]*\)', r'\1', s)
    if s != orig: f.write_text(s)
print('podmienione', fixed, 'usunięte', dropped)
