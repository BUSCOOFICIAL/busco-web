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
    ep=os.environ['BUSCO_URL'].rstrip('/')
    if not re.fullmatch(r'https://[a-z0-9-]+\.supabase\.co',ep):raise ValueError('URL')
    rows=[]
    for page in range(200):
        req=Request(ep+'/rest/v1/rpc/radar_feed',json.dumps({'page_no':page}).encode(),{'apikey':os.environ['BUSCO_PUBLIC_KEY'],'Content-Type':'application/json'})
        with urlopen(req,timeout=18) as res:batch=json.load(res)
        assert isinstance(batch,list)
        rows+=batch
        if len(batch)<50:return rows
    raise ValueError('page limit')
def urls_for(slug,available):
    return {langs[i]:BASE+routes[i]+slug for i in range(3) if langs[i] in available}
def render(rows):
    expected=set();entries=[];bylang={l:[] for l in langs}
    for r in rows:
        if not (r.get('status')=='published' and r.get('verified') and datetime.fromisoformat(r['published'])<=datetime.now(timezone.utc)):continue
        if not re.fullmatch('[a-f0-9-]{36}',r['id']):raise ValueError('id')
        u=urlsplit(r['url'])
        if u.scheme!='https' or not u.hostname or u.username or u.password:raise ValueError('url')
        texts={r['lang']:r,**(r.get('translations') or {})}
        for l,v in texts.items():
            if l not in langs:continue
            if not all(v.get(k) for k in ('title','summary','body','uses')):raise ValueError('incomplete')
            bylang[l].append(({**r,**v},texts.keys()))
    def page(i,slug,title,summary,body,available,schema,last=None):
        l=langs[i];paths=urls_for(slug,available);url=paths[l]
        if 'es' in paths:paths['x-default']=paths['es']
        links=''.join('<link rel="alternate" hreflang="'+k+'" href="'+v+'">' for k,v in paths.items())
        alternates=''.join('<a href="'+v+'">'+k.upper()+'</a> ' for k,v in paths.items() if k!='x-default')
        rel=Path(routes[i]+slug+'index.html')
        if rel.is_symlink() or not rel.resolve().is_relative_to(Path.cwd().resolve()):raise ValueError('path')
        rel.parent.mkdir(exist_ok=True,parents=True);expected.add(rel)
        schema.update({'@context':'https://schema.org','inLanguage':l,'url':url})
        schema.update(description=summary,mainEntityOfPage=url,publisher={'@type':'Organization','name':'BUSCO','url':BASE})
        if slug and schema.get('dateModified','')<schema.get('datePublished',''):schema['dateModified']=schema['datePublished']
        social='<meta property="og:type" content="'+('article' if slug else 'website')+'"><meta property="og:url" content="'+url+'"><meta property="og:title" content="'+E(title)+' | BUSCO"><meta property="og:description" content="'+E(summary[:165])+'"><meta property="og:locale" content="'+['es_ES','en_GB','ca_ES'][i]+'">'
        if schema.get('image'):social+='<meta property="og:image" content="'+E(schema['image'])+'">'
        data=json.dumps(schema,ensure_ascii=False).replace('<','\\u003c')
        markup='<!doctype html><html lang="'+l+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+E(title)+' | BUSCO</title><meta name="description" content="'+E(summary[:165])+'"><link rel="canonical" href="'+url+'">'+links+social+'<link rel="stylesheet" href="/assets/runtime/identity.css"><script type="application/ld+json">'+data+'</script><style>body{background:#000}main{max-width:950px;margin:auto;padding:5vw 5%}header{margin-bottom:42px}article{margin:18px 0}main p{font-size:18px;white-space:pre-line}main a{margin-right:12px}main img{max-width:100%;border-radius:22px}</style></head><body><!--BUSCO-RADAR-6--><main class="r5"><header class="row spread"><a href="/?lang='+l+'">← BUSCO</a><div>'+alternates+'</div></header><a class="over" href="/'+routes[i]+'">BUSCO / '+('AI Radar' if l=='en' else 'Radar IA')+'</a><h1>'+E(title)+'</h1>'+body+'<p><a class="rcta" href="/?lang='+l+'#comparador">'+['Abrir el comparador','Open comparison','Obre el comparador'][i]+'</a></p></main></body></html>'
        rel.write_text(markup,encoding='utf8')
        entries.append('<url><loc>'+url+'</loc>'+('<lastmod>'+escape(last)+'</lastmod>' if last else '')+links.replace('<link ','<xhtml:link ').replace('>','/>')+'</url>')
    for i,l in enumerate(langs):
        cards=[]
        for r,available in bylang[l]:
            slug=r['id']+'/'
            cards.append('<article class="rbox"><small>'+E(r['published'][:10])+'</small><h2><a href="/'+routes[i]+slug+'">'+E(r['title'])+'</a></h2><p>'+E(r['summary'])+'</p></article>')
            body='<p>'+E(r['summary'])+'</p><p><small>'+['Publicado','Published','Publicat'][i]+' · '+E(r['published'][:10])+' · '+['Actualizado','Updated','Actualitzat'][i]+' · '+E(r['updated'][:10])+' · '+['Verificado','Verified','Verificat'][i]+' · '+E(r['verified'][:10])+'</small></p>'
            if re.match('^https://[a-zA-Z0-9.-]+/',r.get('image') or ''):body+='<img referrerpolicy="no-referrer" alt="" src="'+E(r['image'])+'">'
            for k,hd in [('body',['Qué cambia','What changed','Què canvia']),('uses',['Cómo aplicarlo','How to use it','Com aplicar-ho']),('price',['Precio y condiciones','Pricing and terms','Preu i condicions']),('alternatives',['Alternativas','Alternatives','Alternatives'])]:
                if r.get(k):body+='<h2>'+hd[i]+'</h2><p>'+E(r[k])+'</p>'
            body+='<p>'+['Fuente original','Original source','Font original'][i]+' · '+E(r['original'][:10])+' · <a rel="noopener noreferrer" href="'+E(r['url'])+'">'+E(r['source'])+' ↗</a></p>'
            body+='<h2>'+['Comparar opciones','Compare options','Compara opcions'][i]+'</h2>'
            for t in r['tools']:
                if re.fullmatch('[a-z0-9-]+',t) and Path(tools[i]+t+'/index.html').is_file():body+='<a href="/'+tools[i]+t+'/">'+E(t)+'</a> '
            body+='<a href="/'+comp[i]+'">'+['Comparativas','Comparisons','Comparatives'][i]+'</a>'
            for other,_ in [z for z in bylang[l] if z[0]['id']!=r['id'] and (z[0]['category']==r['category'] or set(r['tools'])&set(z[0]['tools']))][:3]:
                body+='<p><a href="/'+routes[i]+other['id']+'/">'+E(other['title'])+'</a></p>'
            schema={'@type':'Article','headline':r['title'],'datePublished':r['published'],'dateModified':r['updated'],'author':{'@type':'Organization','name':'BUSCO','url':BASE},'citation':r['url'],'description':r['summary']}
            if r.get('image'):schema['image']=r['image']
            page(i,slug,r['title'],r['summary'],body,available,schema,r['updated'])
        intro=['Novedades verificadas sobre herramientas digitales, automatización, software empresarial e inteligencia artificial.','Verified updates on digital tools, automation, business software and AI.','Novetats verificades sobre eines digitals, automatització, programari empresarial i intel·ligència artificial.'][i]
        heading=['Radar IA · Noticias y herramientas digitales','AI Radar · News and digital tools','Radar IA · Notícies i eines digitals'][i]
        if not cards:
            empty_feed = '<p id="status" role="status">Todavía no hay publicaciones verificadas.</p><div id="results"></div><button class="soft" id="more" hidden>Cargar más</button><script src="/config.js"></script><script src="/assets/runtime/radar-empty.js"></script>'
            empty_feed=empty_feed.replace('Todavía no hay publicaciones verificadas.', ['Todavía no hay publicaciones verificadas.','No verified posts yet.','Encara no hi ha publicacions verificades.'][i]).replace('Cargar más',['Cargar más','Load more','Carrega’n més'][i])
        else:
            empty_feed = ''
        body='<p>'+intro+'</p>'+(''.join(cards) or empty_feed or '<p>'+['Todavía no hay publicaciones verificadas.','No verified posts yet.','Encara no hi ha publicacions verificades.'][i]+'</p>')+'<a href="/?lang='+l+'#radar">'+['Buscar y filtrar','Search and filter','Cerca i filtra'][i]+'</a>'
        page(i,'',heading,intro,body,langs,{'@type':'CollectionPage','name':heading,
            'mainEntity':{'@type':'ItemList','itemListElement':[{'@type':'ListItem','position':pos,'url':BASE+routes[i]+r['id']+'/','name':r['title']} for pos,(r,_) in enumerate(bylang[l],1)]}})
        hp=Path(['index.html','en/index.html','ca/index.html'][i])
        old=hp.read_text(encoding='utf8')
        assert '<!--radar-feed-->' in old
        new=re.sub('<!--radar-feed-->.*?<!--/radar-feed-->',lambda m:'<!--radar-feed-->'+''.join(cards[:3])+'<!--/radar-feed-->',old,count=1,flags=re.S)
        if old!=new:hp.write_text(new,encoding='utf8')
    for folder in routes:
        for f in Path(folder).glob('*/index.html'):
            if f not in expected and re.fullmatch('[a-f0-9-]{36}',f.parent.name) and not f.is_symlink() and f.resolve().is_relative_to(Path.cwd().resolve()) and '<!--BUSCO-RADAR-6-->' in f.read_text(encoding='utf8'):f.unlink()
    Path('radar-sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'+''.join(entries)+'</urlset>',encoding='utf8')
if __name__=='__main__':render(get())
