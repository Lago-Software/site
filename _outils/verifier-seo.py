#!/usr/bin/env python3
# Audit SEO du site : canoniques, hreflang (doublons, auto-référence, réciprocité, pages existantes) et sitemap.
# Usage : python3 _outils/verifier-seo.py [racine]   (racine par défaut : le dépôt). Code de sortie 1 si un problème est trouvé.
import re,os,sys,glob,collections
R=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
H='https://lago-caisse.fr'
pages=[p for p in glob.glob(R+'/**/*.html',recursive=True) if '/_outils/' not in p and '/node_modules/' not in p]
def url(p):
    r=os.path.relpath(p,R).replace(os.sep,'/')
    r=re.sub(r'(^|/)index\.html$',r'\1',r)
    return H+'/'+r
iss=collections.defaultdict(list); info={}
for p in sorted(pages):
    s=open(p,encoding='utf-8',errors='ignore').read()
    if re.search(r'<meta[^>]*name="robots"[^>]*noindex',s) or 'googled6f' in p: continue
    u=url(p)
    can=re.findall(r'<link[^>]*rel="canonical"[^>]*>',s)
    cu=[re.search(r'href="([^"]*)"',c).group(1) for c in can]
    if len(cu)!=1: iss['canonique absente/multiple'].append((u,len(cu)))
    elif cu[0]!=u: iss['canonique ≠ URL'].append((u,cu[0]))
    alts=re.findall(r'<link\b[^>]*hreflang="([^"]+)"[^>]*>',s)
    hs=[]
    for t in re.findall(r'<link\b[^>]*hreflang=[^>]*>',s):
        if 'alternate' not in t: continue
        l=re.search(r'hreflang="([^"]+)"',t).group(1); h=re.search(r'href="([^"]+)"',t).group(1); hs.append((l,h))
    c=collections.Counter(l for l,_ in hs)
    d=[l for l,n in c.items() if n>1]
    if d: iss['hreflang en double'].append((u,d))
    info[u]=dict(h=dict(hs),canon=cu[0] if cu else None)
    if hs and u not in dict(((h,h) for _,h in hs)).values(): iss['hreflang sans auto-référence'].append(u)
# symétrie + cibles existantes
for u,i in info.items():
    for l,h in i['h'].items():
        if h not in info and not os.path.exists(R+h.replace(H,'')): iss['hreflang vers page inexistante'].append((u,l,h))
        elif h in info and info[h]['h'] and u not in info[h]['h'].values(): iss['hreflang non réciproque'].append((u,h))
# sitemap
sm=open(R+'/sitemap.xml',encoding='utf-8').read()
locs=re.findall(r'<loc>([^<]+)</loc>',sm)
dup=[k for k,n in collections.Counter(locs).items() if n>1]
if dup: iss['sitemap: loc en double'].append(dup)
for l in locs:
    if l not in info and not os.path.exists(R+l.replace(H,'')+('index.html' if l.endswith('/') else '')): iss['sitemap: page inexistante'].append(l)
for u,i in info.items():
    if u not in locs and not re.search(r'/(404|telecharger-merci)',u): iss['page indexable absente du sitemap'].append(u)
for m in re.finditer(r'<url><loc>([^<]+)</loc>(.*?)</url>',sm,re.S):
    al=re.findall(r'hreflang="([^"]+)"',m.group(2)); c=collections.Counter(al)
    d=[l for l,n in c.items() if n>1]
    if d: iss['sitemap: hreflang en double'].append((m.group(1),d))
print('pages indexables:',len(info),'| entrées sitemap:',len(locs))
if len(info)<50: print('ERREUR : trop peu de pages trouvées, racine incorrecte ?'); sys.exit(2)
for k,v in iss.items(): print(f'- {k}: {len(v)}',v[:4])
if not iss: print('OK : aucun problème')
sys.exit(1 if iss else 0)
