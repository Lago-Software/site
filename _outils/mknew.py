#!/usr/bin/env python3
# Génère la page « Nouveautés » en 5 langues à partir de _outils/nouveautes.json.
# Usage : python3 _outils/mknew.py   (depuis n'importe où ; écrit dans la racine du site)
import re,html,json,os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+'/'
CHK='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#206EA8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>'
L=json.load(open(os.path.join(ROOT,'_outils','nouveautes.json'),encoding='utf8'))
e=html.escape
def build(code):
    d=L[code]; shell=open(ROOT+d['dir']+'tarifs.html',encoding='utf8').read()
    head=shell[:shell.index('<main')]; foot=shell[shell.index('</main>'):]
    band=re.search(r'<section class="wrap"><div class="band">.*?</section>',shell,re.S).group(0)
    url='https://lago-caisse.fr/'+d['dir']+'nouveautes.html'
    swap=lambda s:s.replace('tarifs.html','nouveautes.html')
    head=re.sub(r'<script type="application/ld\+json">.*?</script>\s*','',head,flags=re.S)
    head=re.sub(r'<title>[^<]*</title>','<title>'+e(d['title'])+'</title>',head)
    def setmeta(h,attr,key,val):
        tag='<meta %s="%s" content="%s"/>'%(attr,key,e(val,True))
        return re.sub(r'<meta\b[^>]*\b%s="%s"[^>]*>'%(attr,re.escape(key)),lambda m:tag,h,count=1)
    head=setmeta(head,'name','description',d['desc'])
    head=setmeta(head,'property','og:title',d['title'])
    head=setmeta(head,'property','og:description',d['desc'])
    head=setmeta(head,'property','og:url',url)
    head=re.sub(r'<link\b[^>]*rel="canonical"[^>]*>',lambda m:'<link rel="canonical" href="'+url+'"/>',head,count=1)
    head=re.sub(r'<link\b[^>]*rel="alternate"[^>]*hreflang[^>]*>|<link\b[^>]*hreflang[^>]*rel="alternate"[^>]*>',lambda m:m.group(0).replace('tarifs.html','nouveautes.html'),head)
    # hreflang : uniquement les langues où la page Nouveautés existe (les autres pointeraient vers des pages absentes)
    def _keep(m):
        t=m.group(0); l=re.search(r'hreflang="([^"]+)"',t).group(1)
        return t if (l=='x-default' and 'en' in L) or l in L else ''
    head=re.sub(r'<link\b(?=[^>]*\bhreflang=")(?=[^>]*\brel="alternate")[^>]*>',_keep,head)
    head=re.sub(r'<meta\b[^>]*\b(twitter:title|twitter:description)"[^>]*>',lambda m:m.group(0),head)
    foot=re.sub(r'<a\b[^>]*hreflang[^>]*>',lambda m:m.group(0).replace('tarifs.html','nouveautes.html'),foot)
    head=head.replace(' aria-current="page"','')
    ld='<script type="application/ld+json">'+('{"@context":"https://schema.org","@type":"WebPage","name":%s,"url":"%s","description":%s,"inLanguage":"%s","dateModified":"2026-12-05","isPartOf":{"@id":"https://lago-caisse.fr/#website"}}'%(__import__('json').dumps(d['title'].replace(' | Lago',''),ensure_ascii=False),url,__import__('json').dumps(d['desc'],ensure_ascii=False),code))+'</script>\n'
    head=head.replace('</head>',ld+'</head>')
    # footer & header: no change (the footer link is added separately)
    cards=''
    for it in d['E']:
        date,t,bl=it['date'],it['title'],it['points']
        cards+='<article class="card" style="gap:12px"><span class="eyebrow" style="width:fit-content">'+e(date)+'</span><h2 style="font-size:clamp(22px,2.4vw,28px);margin:0">'+e(t)+'</h2><ul class="bul">'+''.join('<li>'+CHK+'<span>'+e(x)+'</span></li>' for x in bl)+'</ul></article>'
    main=('<main id="contenu"><section class="sec"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="./">'+e(d['home'])+'</a> › <span aria-current="page">'+e(d['cur'])+'</span></nav>'
      '<div class="head"><div class="eyebrow">'+e(d['eb'])+'</div><h1>'+e(d['h1'])+'</h1><p class="lead">'+e(d['lead'])+'</p></div>'
      '<div class="grid" style="grid-template-columns:1fr;max-width:860px">'+cards+'</div><p class="cap" style="margin-top:18px">'+e(d['upd'])+'</p></div></section>'+band+'\n')
    open(ROOT+d['dir']+'nouveautes.html','w',encoding='utf8').write(head+main+foot)
for c in L: build(c)
print('built')
