#!/usr/bin/env python3
"""Contrôle des balises SEO et des données structurées (JSON-LD) de toutes les pages.

Usage :  python3 _outils/verifier-contenu.py [dossier_du_site] [--detail]

Erreurs (code de sortie 1) : titre, H1 ou description absents, plusieurs H1,
JSON-LD illisible, page sans aucune donnée structurée, lien interne cassé.
Avertissements (affichés, sans bloquer) : titre > 65 caractères, description hors
de 70-170 caractères, titres identiques sur plusieurs pages d'une même langue.
Sortie : un résumé par type de page (dossier) avec les types JSON-LD trouvés.
"""
import json, os, re, sys, collections, html

ROOT = os.path.abspath(next((a for a in sys.argv[1:] if not a.startswith('--')),
                            os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')))
DETAIL = '--detail' in sys.argv
SKIP = {'_outils', 'node_modules', '.git', '.github', 'assets', 'img', 'images'}


def pages():
    for d, ds, fs in os.walk(ROOT):
        ds[:] = [x for x in ds if x not in SKIP and not x.startswith('.')]
        for f in fs:
            if f.endswith('.html'):
                yield os.path.join(d, f)


def rel(p):
    return os.path.relpath(p, ROOT).replace(os.sep, '/')


def section(r):
    parts = r.split('/')
    lang = parts[0] if len(parts) > 1 and re.fullmatch(r'[a-z]{2}(-[A-Za-z]{2})?', parts[0]) else 'fr'
    rest = parts[1:] if lang != 'fr' or (len(parts) > 1 and parts[0] == 'fr') else parts
    return lang, (rest[0] if len(rest) > 1 else 'racine')


def types_of(node, out):
    if isinstance(node, list):
        for x in node:
            types_of(x, out)
    elif isinstance(node, dict):
        t = node.get('@type')
        if t:
            out.update(t if isinstance(t, list) else [t])
        for v in node.values():
            if isinstance(v, (dict, list)):
                types_of(v, out)


err, warn = [], []
by_section = collections.defaultdict(lambda: [0, collections.Counter()])
titles = collections.defaultdict(list)
files = {rel(p) for p in pages()}
n = 0
for p in sorted(pages()):
    r = rel(p)
    s = open(p, encoding='utf-8', errors='replace').read()
    if re.search(r'<meta[^>]+http-equiv=["\']refresh', s, re.I) or 'noindex' in s[:3000].lower():
        continue
    n += 1
    lang, sec = section(r)
    m = re.search(r'<title>(.*?)</title>', s, re.S | re.I)
    title = html.unescape(m.group(1).strip()) if m else ''
    desc = ''
    for tag in re.findall(r'<meta\b[^>]*>', s, re.I):
        if re.search(r'name=["\']description["\']', tag, re.I):
            c = re.search(r'content=(["\'])(.*?)\1', tag, re.S | re.I)
            if c:
                desc = html.unescape(c.group(2).strip())
                break
    h1 = len(re.findall(r'<h1[\s>]', s, re.I))
    if not title: err.append(f'{r} : titre absent')
    elif len(title) > 65: warn.append(f'{r} : titre de {len(title)} caractères')
    if not desc: err.append(f'{r} : description absente')
    elif not (30 if lang in ('zh','ja','ko') else 70) <= len(desc) <= 170: warn.append(f'{r} : description de {len(desc)} caractères')
    if h1 != 1: err.append(f'{r} : {h1} balises H1')
    titles[(lang, title)].append(r)
    ts = set()
    blocks = re.findall(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>', s, re.S | re.I)
    for b in blocks:
        try:
            types_of(json.loads(b), ts)
        except Exception as e:
            err.append(f'{r} : JSON-LD illisible ({str(e)[:40]})')
    if not blocks: err.append(f'{r} : aucune donnée structurée')
    by_section[(lang if lang == 'fr' else 'autres langues', sec)][0] += 1
    by_section[(lang if lang == 'fr' else 'autres langues', sec)][1].update(ts)
    # liens internes
    base = os.path.dirname(p)
    for href in re.findall(r'<a[^>]+href=["\']([^"\'#?]+)', s, re.I):
        if re.match(r'(https?:|mailto:|tel:|javascript:|data:|//)', href):
            if not href.startswith('https://lago-caisse.fr'):
                continue
            href = href[len('https://lago-caisse.fr'):] or '/'
        t = os.path.normpath(os.path.join(ROOT, href.lstrip('/')) if href.startswith('/') else os.path.join(base, href))
        if t.endswith(os.sep) or os.path.isdir(t):
            t = os.path.join(t, 'index.html')
        if not t.startswith(ROOT):
            continue
        if not os.path.exists(t) and not os.path.exists(t + '.html'):
            err.append(f'{r} : lien cassé vers {href}')

for (lang, t), rs in titles.items():
    if t and len(rs) > 1:
        warn.append(f'titre en double ({lang}) « {t[:50]} » : {", ".join(rs[:3])}')

print(f'{n} pages indexables contrôlées')
if DETAIL:
    for (lang, sec), (c, ts) in sorted(by_section.items()):
        print(f'  {lang:15} {sec:18} {c:4} pages  ' + ', '.join(f'{k}×{v}' for k, v in sorted(ts.items())))
print(f'{len(warn)} avertissement(s), {len(err)} erreur(s)')
for w in warn[:40]: print('  attention :', w)
for e in sorted(set(err))[:60]: print('  ERREUR :', e)
sys.exit(1 if err else 0)
