"""Pages de base du site (accueil, tarifs, télécharger, pourquoi, aperçu) dans de nouvelles langues, à partir des pages anglaises.
usage (traductions : dict_LANG.json = {anglais: traduction}) :  xl.py dump            -> écrit strings.json (chaînes anglaises uniques) et affiche leur nombre
        xl.py chunk N [size]  -> affiche les chaînes N..N+size avec leur numéro
        xl.py build LANG      -> lit dict_LANG.json et écrit /LANG/*.html ; xl.py missing LANG -> chaînes sans traduction
        xl.py links           -> met à jour hreflang, pied de page et sitemap sur TOUTES les pages de base"""
import sys,re,json,html,os,copy
from bs4 import BeautifulSoup,NavigableString,Comment,Tag
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')); W=os.path.dirname(os.path.abspath(__file__))
CORE=['index.html','tarifs.html','telecharger.html','pourquoi-lago.html','apercu.html']
INLINE={'a','strong','em','b','i','span','br','sup','sub','small','code','u','mark','abbr'}
NAMES={'pt':('Português','pt_PT'),'nl':('Nederlands','nl_NL'),'pl':('Polski','pl_PL'),'sv':('Svenska','sv_SE'),'da':('Dansk','da_DK'),'no':('Norsk','nb_NO'),'fi':('Suomi','fi_FI'),'ca':('Català','ca_ES'),'tr':('Türkçe','tr_TR'),'ro':('Română','ro_RO'),'cs':('Čeština','cs_CZ'),'el':('Ελληνικά','el_GR'),'hu':('Magyar','hu_HU'),'ja':('日本語','ja_JP'),'ko':('한국어','ko_KR'),'zh':('中文','zh_CN'),'ar':('العربية','ar_AR'),'pt-BR':('Português (Brasil)','pt_BR'),'id':('Bahasa Indonesia','id_ID'),'hi':('हिन्दी','hi_IN'),'uk':('Українська','uk_UA'),'he':('עברית','he_IL'),'vi':('Tiếng Việt','vi_VN')}
BASE=['fr','en','es','de','it']
RTL={'ar','he'}
DOTDEC={'ja','ko','zh','hi'}  # langues à point décimal : prix écrits €14.00 (comme en anglais)
def done_langs():
    return [l for l in NAMES if os.path.exists(f'{R}/{l}/index.html')]
def url(l,p):
    d={'fr':'','':''}.get(l,l+'/')
    if p=='index.html': return f'https://lago-caisse.fr/{d}'
    return f'https://lago-caisse.fr/{d}{p}'
def is_unit(e):
    if not isinstance(e,Tag): return False
    if e.name in('script','style','svg','path','noscript'): return False
    direct=any(isinstance(c,NavigableString) and not isinstance(c,Comment) and c.strip() for c in e.children)
    if not direct: return False
    return all(d.name in INLINE for d in e.find_all(True))
def collect(soup):
    """renvoie [(clé, kind, objet)] ; kind: unit | text | attr:<nom> | json:<clé>"""
    out=[]
    for e in soup.find_all(True):
        if e.name in('script','style','svg','path','noscript'): continue
        if e.name=='title' and e.string:
            out.append((e.string.strip(),'unit',e)); continue
        if any(p.name in('script','style','svg','noscript') for p in e.parents): continue
        # ne pas redescendre dans une unité déjà prise par un parent
        if any(is_unit(p) for p in e.parents): continue
        if is_unit(e):
            out.append((e.decode_contents().strip(),'unit',e))
        else:
            for c in list(e.children):
                if isinstance(c,NavigableString) and not isinstance(c,Comment) and c.strip():
                    out.append((str(c).strip(),'text',c))
        for a in('alt','title','aria-label','placeholder','data-n'):
            if e.has_attr(a) and e[a].strip(): out.append((e[a].strip(),'attr:'+a,e))
        if e.name=='meta' and e.get('content') and (e.get('name') in('description','twitter:title','twitter:description') or e.get('property') in('og:title','og:description')):
            out.append((e['content'].strip(),'attr:content',e))
        if e.has_attr('data-i18n'):
            try: d=json.loads(e['data-i18n'])
            except Exception: d={}
            for k,v in d.items():
                if k not in('loc','fmt') and isinstance(v,str): out.append((v,'json:'+k,e))
    return out
def load(p): return BeautifulSoup(open(f'{R}/en/{p}',encoding='utf-8').read(),'lxml')
def all_strings():
    seen={}; order=[]
    for p in CORE:
        for k,kind,o in collect(load(p)):
            if re.fullmatch(r'[\W\d_]*',k): continue
            if k not in seen: seen[k]=len(order); order.append(k)
    return order
def tagsig(s): return sorted(re.findall(r'<(?:a|strong|em|b|i|span|br|sup|sub|small|code|u|mark|abbr)\b',s))
def build(lang):
    order=all_strings(); T=json.load(open(f'{W}/dict_{lang}.json',encoding='utf-8'))
    miss=[k for k in order if k not in T]
    if miss: print('NON TRADUITES',len(miss),[m[:50] for m in miss[:8]])
    bad=[k for k in order if k in T and tagsig(k)!=tagsig(T[k])]
    assert not bad,('balises différentes',[ (k[:60],T[k][:60]) for k in bad[:5]])
    name,loc=NAMES[lang]
    for p in CORE:
        soup=load(p)
        items=collect(soup)
        jsonparts={}
        for k,kind,o in items:
            t=T.get(k)
            if t is None: continue
            if kind=='unit':
                if o.name=='title': o.string=t
                else:
                    o.clear(); frag=BeautifulSoup('<x>'+t+'</x>','lxml').find('x')
                    for c in list(frag.children): o.append(c)
            elif kind=='text':
                lead=str(o)[:len(str(o))-len(str(o).lstrip())]; trail=str(o)[len(str(o).rstrip()):]
                o.replace_with(NavigableString(lead+t+trail))
            elif kind.startswith('attr:'): o[kind[5:]]=t
            elif kind.startswith('json:'): jsonparts.setdefault(id(o),(o,{}))[1][kind[5:]]=t
        for o,upd in jsonparts.values():
            d=json.loads(o['data-i18n']); d.update(upd); d['loc']=lang if lang!='pt-BR' else 'pt'; o['data-i18n']=json.dumps(d,ensure_ascii=False)
        for sp in soup.select('span.pr'):
            m=re.fullmatch(r'€\s*(\d+)[.,](\d\d)',sp.get_text().strip())
            if m: sp.string=(f'€{m.group(1)}.{m.group(2)}' if lang in DOTDEC else f'{m.group(1)},{m.group(2)} €')
        h=soup.html; h['lang']=lang
        if lang in RTL: h['dir']='rtl'
        # liens internes : pages de base -> langue ; le reste reste en anglais
        corepaths={'/en/'}|{'/en/'+c for c in CORE if c!='index.html'}
        for a in soup.find_all('a',href=True):
            hr=a['href']
            if hr.startswith('/en/'):
                path=hr.split('#')[0]; frag=hr[len(path):]
                if path in corepaths: a['href']='/'+lang+path[3:]+frag
        for a in soup.find_all('a',href=True):
            hr=a['href']
            if not re.match(r'^(https?:|mailto:|tel:|/|#)',hr):
                tgt=hr.split('#')[0]
                if tgt and not os.path.exists(f'{R}/{lang}/{tgt}'): a['href']='/en/'+hr
        for s in soup.find_all('script',src=True):
            if s['src']=='/en/lago.js': s['src']=f'/{lang}/lago.js'
        for l in soup.find_all('link'):
            if l.get('rel')==['canonical']: l['href']=url(lang,p)
        for m in soup.find_all('meta'):
            if m.get('property')=='og:url': m['content']=url(lang,p)
            if m.get('property')=='og:locale': m['content']=loc
        for s in soup.find_all('script',type='application/ld+json'):
            j=s.string or ''
            j=j.replace('https://lago-caisse.fr/en/','https://lago-caisse.fr/%s/'%lang).replace('"inLanguage": "en"','"inLanguage": "%s"'%lang)
            def tr_json(o):
                if isinstance(o,dict): return {k:tr_json(v) for k,v in o.items()}
                if isinstance(o,list): return [tr_json(v) for v in o]
                if isinstance(o,str): return T.get(o.strip(),o) if o not in('Organization',) and not o.startswith('http') else o
                return o
            try: s.string=json.dumps(tr_json(json.loads(j)),ensure_ascii=False)
            except Exception: s.string=j
        os.makedirs(f'{R}/{lang}',exist_ok=True)
        open(f'{R}/{lang}/{p}','w',encoding='utf-8').write(str(soup))
    src=open(f'{R}/en/lago.js',encoding='utf-8').read()
    open(f'{R}/{lang}/lago.js','w',encoding='utf-8').write(src)
    print('construit',lang,len(CORE),'pages')
# Pages qui n'existent que dans certaines langues (hreflang limité aux langues où la page existe).
EXTRA=['nouveautes.html']
ALT=re.compile(r'[ \t]*<link\b(?=[^>]*\bhreflang=")(?=[^>]*\brel="alternate")[^>]*>')
def page_file(l,p): return f'{R}/{(l+"/") if l!="fr" else ""}{p}'
def links():
    langs=BASE+done_langs()
    def has(l,p): return os.path.exists(page_file(l,p))
    def block(p):
        ls=[l for l in langs if has(l,p)]
        hs=''.join(f'<link href="{url(l,p)}" hreflang="{l}" rel="alternate"/>' for l in ls)
        return hs+(f'<link href="{url("en",p)}" hreflang="x-default" rel="alternate"/>' if has('en',p) else '')
    def put_hreflang(s,p):
        """Retire TOUTES les balises hreflang existantes (collées ou séparées par des retours à la ligne),
        puis écrit un seul bloc à la place de la première. Résultat identique si on relance (idempotent)."""
        tags=list(ALT.finditer(s))
        if not tags:
            pos=s.find('</head>')
            return s if pos<0 else s[:pos]+block(p)+'\n'+s[pos:]
        pos,end=tags[0].start(),tags[-1].end()
        ws=re.match(r'\s*',s[end:]).group(0)
        autres=ALT.sub('',s[pos:end]).strip()   # d'éventuelles autres balises prises entre deux hreflang
        return s[:pos]+block(p)+('\n' if '\n' in ws else '')+((autres+'\n') if autres else '')+s[end+len(ws):]
    def nav(cur,p,lab):
        parts=[]
        for l in [x for x in langs if has(x,p)]:   # jamais de lien vers une version qui n'existe pas
            n={'fr':'Français','en':'English','es':'Español','de':'Deutsch','it':'Italiano'}.get(l) or NAMES[l][0]
            if l==cur: parts.append(f'<strong aria-current="true" style="color:inherit">{n}</strong>')
            else: parts.append(f'<a href="{url(l,p)}" hreflang="{l}" lang="{l}" style="color:inherit;text-decoration:underline">{n}</a>')
        return ''.join(parts)
    n=0
    for l in langs:
        for p in CORE+EXTRA:
            f=page_file(l,p)
            if not os.path.exists(f): continue
            s=open(f,encoding='utf-8').read()
            s2=put_hreflang(s,p)
            # nav langues : on remplace tout ce qui suit le libellé jusqu'à </nav>
            m=re.search(r'(<nav[^>]*class="lg-langs"[^>]*>.*?<span style="font-weight:600">[^<]*</span>)(.*?)(</nav>)',s2,re.S)
            if m: s2=s2[:m.start(2)]+nav(l,p,'')+s2[m.end(2):]
            if s2!=s: open(f,'w',encoding='utf-8').write(s2); n+=1
    # sitemap
    sm=open(f'{R}/sitemap.xml',encoding='utf-8').read()
    def alt_block(p): return ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{url(l,p)}"/>' for l in langs if has(l,p))+(f'<xhtml:link rel="alternate" hreflang="x-default" href="{url("en",p)}"/>' if has('en',p) else '')
    for l in langs:
        for p in CORE+EXTRA:
            if not has(l,p): continue
            u=url(l,p)
            m=re.search(r'<url><loc>'+re.escape(u)+r'</loc>(.*?)</url>',sm,re.S)
            if m:
                body=re.sub(r'<xhtml:link[^>]*/>','',m.group(1))+alt_block(p)
                sm=sm[:m.start()]+f'<url><loc>{u}</loc>{body}</url>'+sm[m.end():]
            else:
                lastmod=__import__('datetime').date.today().isoformat()
                sm=sm.replace('</urlset>',f'  <url><loc>{u}</loc><lastmod>{lastmod}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority>{alt_block(p)}</url>\n</urlset>')
    open(f'{R}/sitemap.xml','w',encoding='utf-8').write(sm)
    print('pages mises à jour',n,'| langues',langs)
if __name__=='__main__':
    c=sys.argv[1]
    if c=='dump':
        o=all_strings(); json.dump(o,open(f'{W}/strings.json','w',encoding='utf-8'),ensure_ascii=False); print(len(o),'chaînes',sum(map(len,o)),'caractères')
    elif c=='chunk':
        o=json.load(open(f'{W}/strings.json',encoding='utf-8')); a=int(sys.argv[2]); n=int(sys.argv[3]) if len(sys.argv)>3 else 100
        for i in range(a,min(a+n,len(o))): print(i,o[i])
    elif c=='build': build(sys.argv[2])
    elif c=='links': links()
    elif c=='missing':
        T=json.load(open(f'{W}/dict_{sys.argv[2]}.json',encoding='utf-8'))
        for i,k in enumerate(all_strings()):
            if k not in T: print(k)
