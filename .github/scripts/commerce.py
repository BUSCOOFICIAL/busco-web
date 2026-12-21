"""Materializa los permisos SEO en el artefacto de Pages sin editar el repositorio."""
from pathlib import Path
from urllib.request import Request,urlopen
import json,re,html,os
from urllib.parse import urlsplit
def snapshot(rows):
 p=Path('assets/runtime/catalog-es.js')
 catalog=json.loads(p.read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
 if rows == []:
    print('::warning::Control returned no public destinations. Retaining the embedded catalogue and its existing affiliate links.')
    return
 lookup={x['id']:x for x in rows}
 if len(lookup)!=len(rows):raise ValueError('duplicate slug')
 for t in catalog:
    slug=t['id']
    if slug=='quillbot':continue
    if slug not in lookup:
        if slug in ('semrush','livechat-text'):
            print('REVIEW official URL: '+slug);continue
        raise ValueError('Control does not cover '+slug)
    x=lookup[slug]
    if slug in ('semrush','livechat-text') and len((x.get('official') or '').split('https://'))>2:
        print('REVIEW official URL: '+slug);continue
    for u in [x['official'],x.get('partner')]:
        if not u:continue
        parsed=urlsplit(u)
        if parsed.scheme!='https' or not parsed.hostname or parsed.username or parsed.password or re.search(r'[\s\\]',u):raise ValueError('invalid URL '+slug)
    if not x['official']:raise ValueError('no official URL')
    scopes=x.get('scopes')
    if scopes is None and (x.get('partner') or '')!=(t.get('affiliateUrl') or ''):raise ValueError('commercial change requires scopes '+slug)
    for folder in ('herramientas','en/tools','ca/eines'):
        f=Path(folder,slug,'index.html')
        markup=f.read_text(encoding='utf8')
        use=x.get('partner') and ('seo' in scopes if scopes is not None else bool(t.get('affiliateUrl')))
        def rewrite(m):
            tag=m[0]
            href=html.escape(x['partner'] if use else x['official'],quote=True)
            tag=re.sub(r'href="[^"]+"',lambda _:f'href="{href}"',tag)
            tag=re.sub(r' rel="[^"]+"','',tag)
            return tag[:-1]+' rel="'+('sponsored ' if use else '')+'noopener noreferrer">'
        text,n=re.subn(r'<a [^>]*class="seo-primary"[^>]*>',rewrite,markup)
        if n!=1:raise ValueError('Unexpected primary CTA '+slug)
        f.write_text(text,encoding='utf8')
 cfg=Path('config.js')
 cfg.write_text(cfg.read_text(encoding='utf8')+'\nwindow.BUSCO_CONFIG={...window.BUSCO_CONFIG,outboundControl:true};\n',encoding='utf8')
if __name__=='__main__':
 base=os.environ['BUSCO_URL'].rstrip('/')
 if not re.fullmatch(r'https://[a-z0-9-]+\.supabase\.co',base):raise ValueError('endpoint')
 req=Request(base+'/rest/v1/rpc/outbound_destinations',b'{}',{'apikey':os.environ['BUSCO_PUBLIC_KEY'],'Content-Type':'application/json'})
 with urlopen(req,timeout=20) as res:snapshot(json.load(res))
