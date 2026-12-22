"""Static publishing from the public projection. Run from Web/ only."""
import os,html,re,json,sys
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.parse import urlsplit
from datetime import datetime,timezone
from xml.sax.saxutils import escape
BASE='https://buscooficial.com/'
langs=['es','en','ca']
routes=['radar/','en/radar/','ca/radar/']
tools=['herramientas/','en/tools/','ca/eines/']
comp=['comparadores/','en/comparisons/','ca/comparadors/']
E=lambda x:html.escape(str(x or ''),quote=True)
def get():
    ep=os.getenv('BUSCO_URL')
    key=os.getenv('BUSCO_PUBLIC_KEY')
    if not ep and not key:
        config=Path('config.js').read_text(encoding='utf8')
        ep=re.search(r'supabaseUrl:\s*"([^"]+)"',config)[1]
        key=re.search(r'publishableKey:\s*"(sb_publishable_[a-zA-Z0-9_-]+)"',config)[1]
    if not ep or not key:raise ValueError('Incomplete public configuration')
    ep=ep.rstrip('/')
    if not re.fullmatch(r'https://[a-z0-9-]+\.supabase\.co',ep):raise ValueError('URL')
    rows=[]
    cursor={}; fetched=set()
    while True:
        req=Request(ep+'/rest/v1/rpc/radar_archive',json.dumps(cursor).encode(),{'apikey':key,'Content-Type':'application/json'})
        with urlopen(req,timeout=18) as res:batch=json.load(res)
        assert isinstance(batch,list)
        for item in batch:
            if item['id'] not in fetched:rows.append(item);fetched.add(item['id'])
        if len(batch)<50:return rows
        previous=cursor
        cursor={'before_at':batch[-1]['published'],'before_id':batch[-1]['id']}
        if cursor==previous:raise ValueError('Repeated cursor')
def urls_for(slug,available):
    return {langs[i]:BASE+routes[i]+slug for i in range(3) if langs[i] in available}
from urllib.parse import quote
import time
def stamp(value):
    dt=datetime.fromisoformat(value.replace('Z','+00:00'))
    if dt.tzinfo is None: raise ValueError('Missing timezone')
    return dt.astimezone(timezone.utc)

def render(rows):
    expected=set();entries=[];bylang={l:[] for l in langs}
    catalog=json.loads(Path('assets/runtime/catalog-es.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
    names={x['id']:x['name'] for x in catalog}
    seen=set()
    for r in rows:
        # Keep the old internal n8n update notice out of the public editions.
        if r.get('id')=='49613e13-2e8c-4417-8ecd-5f1dae9c55d1':continue
        if r.get('status')!='published' or not r.get('verified') or stamp(r['verified'])>datetime.now(timezone.utc) or stamp(r['published'])>datetime.now(timezone.utc):continue
        if not re.fullmatch('[a-f0-9-]{36}',r['id']):raise ValueError('id')
        u=urlsplit(r['url'])
        if u.scheme!='https' or not u.hostname or u.username or u.password:raise ValueError('url')
        if r['id'] in seen:continue
        texts={**(r.get('translations') or {}),r['lang']:r}
        usable={l:v for l,v in texts.items() if l in langs and isinstance(v,dict) and v.get('lang')==l and all(isinstance(v.get(k),str) and v[k].strip() for k in ('title','summary','body','uses'))}
        if r['lang'] not in usable:raise ValueError('Incomplete primary article')
        seen.add(r['id'])
        for l,v in usable.items():
            local={k:v[k] for k in ('title','summary','body','uses','price','alternatives') if v.get(k)}
            if l!=r['lang']:
                for k in ('price','alternatives'):local.setdefault(k,None)
            bylang[l].append(({**r,**local,'lang':l},usable.keys()))
    def page(slug,title,summary,body,available,schema,last=None):
        paths=urls_for(slug,available);url=paths[l]
        if 'es' in paths:paths['x-default']=paths['es']
        links=''.join(f'<link rel="alternate" hreflang="{k}" href="{v}">' for k,v in paths.items())
        alternates=''.join('<a lang="'+k+'" href="'+v+'"'+(' aria-current="page"' if k==l else '')+'>'+k.upper()+'</a>' for k,v in paths.items() if k!='x-default')
        rel=Path(routes[i]+slug+'index.html')
        if rel.is_symlink() or not rel.resolve().is_relative_to(Path.cwd().resolve()):raise ValueError('path')
        rel.parent.mkdir(exist_ok=True,parents=True);expected.add(rel)
        schema.update({'@context':'https://schema.org','inLanguage':l,'url':url,'description':summary,'publisher':org})
        crumbs=[('BUSCO',BASE+['','en/','ca/'][i]),(label,BASE+routes[i])]
        if slug:crumbs.append((title,url))
        trail={'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':pos,'name':k,'item':v} for pos,(k,v) in enumerate(crumbs,1)]}
        data=json.dumps([schema,trail],ensure_ascii=False).replace('<','\\u003c')
        desc=summary if len(summary)<=164 else summary[:160].rsplit(' ',1)[0]+'…'
        social='article' if slug else 'website'
        home='/?lang='+l
        markup=f"""<!doctype html><html lang="{l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)} | BUSCO</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{url}">{links}
<meta property="og:type" content="{social}"><meta property="og:title" content="{E(title)} | BUSCO"><meta property="og:url" content="{url}"><meta property="og:description" content="{E(desc)}"><meta property="og:image" content="{E(schema.get('image',BASE+'assets/busco-social.png'))}">
<link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/assets/runtime/identity.css"><link rel="stylesheet" href="/assets/runtime/radar.css">
<script type="application/ld+json">{data}</script><script defer src="/config.js"></script><script defer src="/busco-tracker.js"></script><script defer src="/assets/runtime/archive.js?v=arc1"></script><script defer src="/assets/runtime/radar-empty.js?v=arc1"></script></head>
<body><!--BUSCO-RADAR-6--><div class="radar r5"><a href="#main" class="skip">{T('Saltar al contenido','Skip to content','Ves al contingut')}</a>
<nav class="mast" aria-label="BUSCO"><a class="brand" href="{home}"><img width="142" height="46" alt="BUSCO" src="/assets/media/6054e7be17a982400b79.webp"></a>
<a class="section-link" href="/{routes[i]}">{label}</a><a class="rcta" data-action="compare" href="{home}#comparador">{T('Comparador','Compare tools','Comparador')} ↗</a>
<div class="languages">{alternates}</div></nav><main id="main">{body}</main>
<footer class="actions"><a href="/{comp[i]}">{T('Comparativas','Comparisons','Comparatives')}</a><a href="/{['metodologia','en/methodology','ca/metodologia'][i]}/">{T('Metodología','Methodology','Metodologia')}</a><a href="{home}">← BUSCO</a></footer></div></body></html>"""
        if not slug and l=='es':
            # Keep the approved Spanish layout. Only metadata and published cards change.
            template=rel.read_text(encoding='utf8')
            metadata=markup.split('<link rel="icon"',1)[0]
            markup=metadata+'<meta property="og:locale" content="es_ES">'+template[template.index('<link rel="stylesheet"'):]
            def replace_one(pattern,value):
                nonlocal markup
                markup,count=re.subn(pattern,lambda _:value,markup,flags=re.S)
                if count!=1:raise ValueError('Unexpected Spanish Radar template')
            replace_one(r'<script type="application/ld\+json">.*?</script>',f'<script type="application/ld+json">{data}</script>')
            replace_one(r'<div id="results">(?:<!--entries-->.*?<!--/entries-->)?</div>',
                        '<div id="results">'+('<!--entries-->'+''.join(cards[:50])+'<!--/entries-->' if cards else '')+'</div>')
            replace_one(r'<p id="status" role="status">.*?</p>', '<p id="status" role="status">'+
                        ('' if cards else 'Todavía no hay publicaciones verificadas.')+'</p>')
        rel.write_text(markup,encoding='utf8')
        entries.append('<url><loc>'+url+'</loc>'+('<lastmod>'+escape(last)+'</lastmod>' if last else '')+links.replace('<link ','<xhtml:link ').replace('>','/>')+'</url>')
    org={'@type':'Organization','name':'BUSCO','url':BASE}
    for i,l in enumerate(langs):
        def T(*vs):return vs[i]
        label=T('Radar IA','AI Radar','Radar IA')
        kinds=dict(zip('news launch feature update price free guide analysis trend business end new automation agents enterprise alternatives'.split(),T('Noticias|Lanzamientos|Funciones|Actualizaciones|Precios|Gratis|Guías|Comparativas|Tendencias|Negocio|Retiradas|Productos|Automatización|Agentes|Empresa|Alternativas','News|Launches|Features|Updates|Pricing|Free plans|Guides|Comparisons|Trends|Business|Discontinuations|Products|Automation|Agents|Enterprise|Alternatives','Notícies|Llançaments|Funcions|Actualitzacions|Preus|Gratuït|Guies|Comparatives|Tendències|Negoci|Retirades|Productes|Automatització|Agents|Empresa|Alternatives').split('|')))
        cards=[]
        bylang[l].sort(key=lambda x:(stamp(x[0]['published']),stamp(x[0]['original'])),reverse=True)
        for r,available in bylang[l]:
            slug=r['id']+'/'
            text=' '.join((r['category'],r['title'],r['summary'])).lower()
            topic=T('Automatización','Automation','Automatització') if re.search('n8n|automat|workflow',text) else T('Agentes','Agents','Agents') if 'agent' in text else T('Inteligencia artificial','AI','Intel·ligència artificial') if re.search(r'\b(ai|ia|llm|models?|claude|gpt|openai|gemini)\b',text) else T('Software y empresa','Business software','Programari i empresa')
            kind=kinds.get(r['category'],kinds['news'])
            if r['category'] in ('automation','agents','enterprise'):kind=kinds['update']
            def date(k):
                day=stamp(r[k]).date()
                return '<time datetime="'+day.isoformat()+'">'+day.strftime('%Y-%m-%d' if l=='en' else '%d/%m/%Y')+'</time>'
            meta=E(r['source'])+' · '+date('original')+'<br>'+T('Publicado','Published','Publicat')+' '+date('published')
            if stamp(r['updated'])>stamp(r['published']):meta+=' · '+T('Actualizado','Updated','Actualitzat')+' '+date('updated')
            tag='<span class="topic">'+topic+' · '+kind+'</span>'
            featured=bool(r.get('featured'))
            cards.append(f"""<article class="rbox item" data-updated="{r['updated']}" data-topic="{topic}" data-kind="{kind}" data-star="{int(featured)}">{tag}<h3><a href="/{routes[i]}{slug}">{E(r['title'])}</a></h3><p>{E(r['summary'])}</p><div class="meta">{meta}</div></article>""")
            body=f"""<article class="story">{tag}<h1>{E(r['title'])}</h1><p class="lead">{E(r['summary'])}</p><div class="meta">{meta}</div><p class="byline">{T('Redacción BUSCO','BUSCO editorial team','Redacció BUSCO')} · {T('Verificado','Verified','Verificat')} {date('verified')}</p>"""
            if re.match('^https://[a-zA-Z0-9.-]+/',r.get('image') or ''):body+='<img referrerpolicy="no-referrer" alt="" src="'+E(r['image'])+'">'
            for k,hd in [('body',T('Qué cambia y a quién afecta','What changes and who is affected','Què canvia i a qui afecta')),('uses',T('Cómo aprovecharlo','How to use it','Com aprofitar-ho')),('price',T('Precio y condiciones','Pricing and terms','Preu i condicions')),('alternatives',T('Alternativas','Alternatives','Alternatives'))]:
                if r.get(k):body+='<h2>'+hd+'</h2><p>'+E(r[k])+'</p>'
            body+='<p>'+T('Fuente original','Original source','Font original')+' · '+date('original')+' · <a rel="noopener noreferrer" target="_blank" href="'+E(r['url'])+'">'+E(r['source'])+' ↗</a></p>'
            body+='<h2>'+T('Comparar opciones','Compare options','Compara opcions')+'</h2><div class="actions">'
            for t in r['tools']:
                if t in names and Path(tools[i]+t+'/index.html').is_file():
                    body+=f'<a data-action="profile" data-tool="{t}" href="/{tools[i]}{t}/">{E(names[t])}</a><a class="rcta" data-action="tool" data-tool="{t}" href="/?lang={l}&amp;q={quote(names[t])}#comparador">{T("Comparar","Compare","Compara")} {E(names[t])} ↗</a>'
            body+='<a data-action="alternatives" href="/'+comp[i]+'">'+T('Explorar alternativas','Explore alternatives','Explora alternatives')+'</a></div>'
            for other,_ in [z for z in bylang[l] if z[0]['id']!=r['id'] and (z[0]['category']==r['category'] or set(r['tools'])&set(z[0]['tools']))][:3]:
                body+='<p><a href="/'+routes[i]+other['id']+'/">'+E(other['title'])+'</a></p>'
            body+='</article>'
            schema={'@type':'Article','headline':r['title'],'datePublished':r['published'],'dateModified':r['updated'],'author':org,'citation':r['url'],'mainEntityOfPage':BASE+routes[i]+slug}
            if r.get('image'):schema['image']=r['image']
            page(slug,r['title'],r['summary'],body,available,schema,r['updated'])
        intro=T('Noticias de inteligencia artificial, robótica y herramientas digitales. Te contamos qué ha cambiado y a quién le afecta.','News about AI, robotics and digital tools. See what changed and who it affects.','Notícies d’intel·ligència artificial, robòtica i eines digitals. T’expliquem què ha canviat i a qui afecta.')
        heading=T('Radar IA · Noticias de inteligencia artificial y herramientas digitales','AI Radar · AI news and digital tools','Radar IA · Notícies d’intel·ligència artificial i eines digitals')
        all_label=T('Todas','All','Totes')
        body=f"""<header class="intro"><div class="topic">BUSCO / {T('Noticias','News','Notícies')}</div><h1>{label.upper()}</h1><p class="lead">{intro}</p></header>
<div id="filters" class="filters" hidden><label>{T('Buscar por herramienta, tema o fuente','Search by tool, topic or source','Cerca per eina, tema o font')}<input id="query" type="search"></label>
<label>{T('Categoría','Category','Categoria')}<select id="topic"><option value="">{all_label}</option></select></label>
<label>{T('Tipo de novedad','Update type','Tipus de novetat')}<select id="kind"><option value="">{all_label}</option></select></label>
<label>{T('Orden','Sort','Ordre')}<select id="order"><option value="new">{T('Recientes','Newest','Recents')}</option><option value="old">{T('Anteriores','Oldest','Antigues')}</option></select></label></div>
<p role="status" id="status"></p><section class="featured" hidden><h2>{T('Destacadas','Highlights','Destacades')}</h2><div class="cards" id="stars"></div></section>
<section id="recent"><h2>{T('Noticias recientes','Recent news','Notícies recents')}</h2><div class="cards" id="results">{''.join(cards[:50])}</div></section>
<button class="soft" id="more" hidden>{T('Mostrar más','Load more','Mostra’n més')}</button>"""
        page('',heading,intro,body,langs,{'@type':'CollectionPage','name':heading,'mainEntity':{'@type':'ItemList','itemListElement':[{'@type':'ListItem','position':pos,'url':BASE+routes[i]+r['id']+'/','name':r['title']} for pos,(r,_) in enumerate(bylang[l][:50],1)]}})
        hp=Path(['index.html','en/index.html','ca/index.html'][i])
        old=hp.read_text(encoding='utf8')
        new=re.sub('<!--radar-feed-->.*?<!--/radar-feed-->','',old,flags=re.S)
        if old!=new:hp.write_text(new,encoding='utf8')
    for folder in routes:
        for f in Path(folder).glob('*/index.html'):
            if f not in expected and re.fullmatch('[a-f0-9-]{36}',f.parent.name) and not f.is_symlink() and f.resolve().is_relative_to(Path.cwd().resolve()) and '<!--BUSCO-RADAR-6-->' in f.read_text(encoding='utf8'):f.unlink()
    Path('radar-sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'+''.join(entries)+'</urlset>',encoding='utf8')
    # Same public entries as the rendered pages, in BUSCO publication order.
    snapshot=sorted((r for r in rows if r.get('id') in seen),key=lambda r:(stamp(r['published']),stamp(r['original'])),reverse=True)
    Path('radar/latest.json').write_text(json.dumps(snapshot,ensure_ascii=False),encoding='utf8')
    Path('radar/status.json').write_text(json.dumps({'built':datetime.now(timezone.utc).isoformat(),'ids':sorted(seen)}),encoding='utf8')
if __name__=='__main__':
    for attempt in range(3):
        try:
            rows=get()
            break
        except (OSError,ValueError):
            if attempt==2:raise
            time.sleep(2**attempt)
    render(rows)

