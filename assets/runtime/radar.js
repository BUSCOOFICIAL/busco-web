(()=>{
'use strict';
const q=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const codes=['news','launch','feature','update','price','free','guide','analysis','trend','business','end',"new","automation","agents","enterprise","alternatives"];
const lang=()=>document.documentElement.lang.split('-')[0];
const T=(es,en,ca)=>({en,ca})[lang()]||es;
const categories=()=>T('Noticias|Lanzamientos|Funciones|Actualizaciones|Precios y planes|Gratis|Guías|Comparativas|Tendencias|Negocio|Retiradas|Nuevas herramientas|Automatización|Agentes IA|Software empresarial|Alternativas','News|Launches|Features|Updates|Pricing|Free tools|Guides|Comparisons|Trends|Business|Discontinued|New tools|Automation|AI agents|Business software|Alternatives','Notícies|Llançaments|Funcions|Actualitzacions|Preus i plans|Gratuïtes|Guies|Comparatives|Tendències|Negoci|Retirades|Eines noves|Automatització|Agents IA|Programari empresarial|Alternatives').split('|');
const label=c=>categories()[codes.indexOf(c)]||c;
const home=q('#busco-radar-destacado'),portal=q('#portal5'),partner=q('#partner5');
let rawRows=[],rows=[],error=false,filter='',term='',order='desc',featured=false,current='',busy=false,backTo,limit=9,position=0;
const date=s=>s?new Date(s).toLocaleString(lang(),{dateStyle:'medium',timeStyle:'short'}):'';
const href=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?esc(s):''}catch{return ''}};
const tools=()=>window.BUSCO_CATALOG||[];
const byId=id=>tools().find(t=>t.id===id);
const button=(key,value,text,cl='soft')=>'<button type="button" class="'+cl+'" data-r5="'+key+'" data-v="'+esc(value)+'">'+esc(text)+'</button>';
const go=()=>button('compare','',T('Ir al comparador','Open comparison','Ves al comparador'),'rcta');
const empty=()=>'<div class="empty"><h3>'+ (error?T('No se pudo consultar Radar IA','Radar is unavailable','No s’ha pogut consultar Radar IA'):T('Aún no hay publicaciones verificadas','No verified posts yet','Encara no hi ha publicacions verificades'))+'</h3><p>'+T('Aquí encontrarás cambios de planes, lanzamientos y guías con sus fuentes originales.','Plan changes, launches and guides will appear here with original sources.','Aquí trobaràs canvis de plans, llançaments i guies amb les fonts originals.')+'</p>'+(error?button('refresh','',T('Reintentar','Retry','Torna-ho a provar')):'')+'</div>';
function item(r){return '<article class="rbox item">'+(href(r.image)?'<img loading="lazy" referrerpolicy="no-referrer" alt="" src="'+href(r.image)+'">':'')+'<p class="over">'+(r.featured?'★ ':'')+esc(label(r.category))+'</p><h3>'+esc(r.title)+'</h3><p>'+esc(r.summary)+'</p><p><small>'+esc(date(r.published))+' · '+esc(r.lang.toUpperCase())+'</small></p>'+button('read',r.id,T('Leer análisis','Read more','Llegeix més')+' →')+'</article>'}
function drawHome(){
 rows=rawRows.filter(x=>x.lang===lang()||x.translations?.[lang()]).map(x=>({...x,...x.translations?.[lang()]}));
 partner.innerHTML='<div class="partner rbox"><img src="assets/media/proyectate.png" alt="PROYÉCTATE by Clara Melero"><small class="over">'+T('Socio tecnológico de BUSCO','BUSCO technology partner','Soci tecnològic de BUSCO')+'</small><h3>'+T('PROYÉCTATE by Clara','PROYÉCTATE by Clara','PROYÉCTATE by Clara')+'</h3><p>'+T('PROYÉCTATE by Clara Melero es un Laboratorio de Crecimiento Comercial. Unimos estrategia comercial, diseño, desarrollo, IA y automatización para crear herramientas a medida de tu negocio.','PROYÉCTATE by Clara Melero is a Commercial Growth Lab. Together we blend sales strategy, design, development, AI and automation to build tools for your business.','PROYÉCTATE by Clara Melero és un Laboratori de Creixement Comercial. Unim estratègia comercial, disseny, desenvolupament, IA i automatització per crear eines a mida del teu negoci.')+'</p>'+button('portfolio','',T('Descubre cómo lo hacemos','Discover how we work','Descobreix com ho fem'))+'</div>';
 const fields=home.querySelectorAll('.radar-destacado-eyebrow,h2,p,.radar-destacado-btn');
 fields.forEach((el,i)=>{
  if(!el.dataset.es)el.dataset.es=el.textContent;
  el.textContent=T(el.dataset.es,[
   'AI RADAR · NEWS','News about AI, robotics and digital tools.',
   'Discover new tools, advances and price changes. See what changed, who it affects and where to read the original story.',
   'EXPLORE AI RADAR →','GO TO THE COMPARISON TOOL ↓'
  ][i],[
   'RADAR IA · NOTÍCIES','Notícies d’intel·ligència artificial, robòtica i eines digitals.',
   'Descobreix noves eines, avenços i canvis de preu. T’expliquem què ha canviat, a qui afecta i on pots llegir la notícia original.',
   'EXPLORA RADAR IA →','VES AL COMPARADOR ↓'
  ][i]);
 });

}
const norm=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function results(){
 const list=rows.filter(r=>(!filter||r.category===filter)&&(!featured||r.featured)&&norm([r.title,r.summary,r.body,r.source,...r.tools.map(id=>byId(id)?.name)]).includes(norm(term)));
 if(order==='asc')list.reverse();
 q('#feed5').innerHTML=busy&&!rows.length?'':!rows.length?empty():!list.length?'<p>'+T('Sin coincidencias','No matches','Sense coincidències')+'</p>':'<div class="cards">'+list.slice(0,limit).map(item).join('')+'</div>'+(limit<list.length?button('more','',T('Mostrar más','Show more','Mostra’n més')):'');
}
function permalink(id){
 const prefix=lang()==='es'?'':lang()+'/';
 return indexed.has(id)?'/'+prefix+'radar/'+id+'/':'/?lang='+lang()+'#radar/'+id;
}
function render(){
 const r=rows.find(x=>x.id===current);
 portal.innerHTML='<div class="inner"><div class="row spread rbar">'+button('close','','← BUSCO')+'<b>'+T('RADAR IA','AI RADAR','RADAR IA')+'</b>'+(r?button('list','',T('Novedades','Updates','Novetats')):go())+'</div><div id="body5"></div></div>';
 const host=q('#body5');
 if(r){
  const pair=(k,v)=>v?'<h3>'+k+'</h3><p>'+esc(v)+'</p>':'';
  const similar=rows.filter(o=>o!==r&&(o.category===r.category||o.tools.some(t=>r.tools.includes(t)))).slice(0,3);
  host.innerHTML='<article class="article"><p class="over">'+esc(label(r.category))+' · '+esc(r.lang.toUpperCase())+'</p><h1>'+esc(r.title)+'</h1><p>'+esc(r.summary)+'</p><p><small>'+T('Original','Original','Original')+' · '+esc(date(r.original))+'<br>'+T('Verificado','Verified','Verificat')+' · '+esc(date(r.verified))+'</small></p>'+(href(r.image)?'<img alt="" referrerpolicy="no-referrer" src="'+href(r.image)+'">':'')+'<p>'+esc(r.body)+'</p>'+pair(T('Aplicaciones','Applications','Aplicacions'),r.uses)+pair(T('Precios y condiciones','Pricing and terms','Preus i condicions'),r.price)+pair(T('Alternativas','Alternatives','Alternatives'),r.alternatives)+'<p><a rel="noopener noreferrer" target="_blank" href="'+href(r.url)+'">'+esc(r.source)+' ↗</a></p><div class="row">'+r.tools.filter(byId).map(id=>button('tool',id,byId(id).name+' →')).join('')+go()+'</div></article>'+((r.lang===lang()||r.translations?.[lang()])&&location.protocol!=='file:'?'<p><a href="'+esc(permalink(r.id))+'">'+T('Enlace permanente','Permalink','Enllaç permanent')+'</a></p>':'')+(similar.length?'<h2>'+T('Relacionado','Related','Relacionat')+'</h2><div class="cards">'+similar.map(item).join('')+'</div>':'');
 }else{
 host.innerHTML='<div class="strip"><div class="signal"><i class="radar-beam"></i></div><div><p class="over">BUSCO / '+T('Noticias','News','Notícies')+'</p><h1>'+(lang()==='en'?'<em>A<span class="radar-i">I</span></em> Radar':'Radar <em><span class="radar-i">I</span>A</em>')+'</h1><p>'+T('Novedades de inteligencia artificial, robótica y herramientas digitales.','News about AI, robotics and digital tools.','Novetats d’intel·ligència artificial, robòtica i eines digitals.')+'</p></div></div><div class="row"><input type="search" id="find5" aria-label="Radar IA" placeholder="'+T('Buscar por herramienta, tema o fuente','Search by tool, topic or source','Cerca per eina, tema o font')+'" value="'+esc(term)+'"><select id="sort5" aria-label="'+T('Orden','Sort','Ordre')+'"><option value="desc">'+T('Más recientes','Newest first','Més recents')+'</option><option value="asc">'+T('Más antiguas','Oldest first','Més antigues')+'</option></select>'+button('featured','','★ '+T('Destacadas','Featured','Destacades'))+'</div><div class="topics">'+['',...codes].map(k=>button('filter',k,k?label(k):T('Todo','All','Tot'))).join('')+'</div><div id="feed5" aria-live="polite"></div>';
 q('#sort5').value=order;q('#sort5').onchange=e=>{order=e.target.value;results()};
 q('#find5').oninput=e=>{term=e.target.value;limit=9;results()};
 q('[data-r5="featured"]').setAttribute('aria-pressed',featured);
 portal.querySelectorAll('[data-r5="filter"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===filter));results()
 }
}
function track(type,action,id){window.BUSCO_TRACK?.(type,{surface:'radar',action:action+(current?'/'+current:''),tool_slug:id})}
function open(id=''){
 if(!portal.open&&!id){term='';filter='';featured=false;order='desc';limit=9;position=0}
 if(!busy)load();
 if(!portal.open){backTo=document.activeElement;portal.showModal()}
 current=id;render();portal.scrollTop=0;q('#portal5 button').focus({preventScroll:true});track('guide_open',id?'read':'portal')
}
window.buscoPortal=open;
for(const el of [home,portal,partner])el.addEventListener('click',e=>{
 const b=e.target.closest('[data-r5]');if(!b)return;
 if(b.closest('#busco-radar-destacado'))e.preventDefault();
 const {r5:k,v}=b.dataset;
 if(k==='portfolio')return window.openBuscoPortfolio();
 if(k==='close')return portal.close();
 if(k==='refresh')return load();
 if(k==='portal'||k==='read'){position=portal.open?portal.scrollTop:0;return open(v)}
 if(k==='list'){open();portal.scrollTop=position;return}
 if(k==='more'){limit+=9;results();return}
 if(k==='filter'||k==='featured'){
  if(k==='filter'){filter=v;portal.querySelectorAll('[data-r5="filter"]').forEach(x=>x.setAttribute('aria-pressed',x===b))}
  else{featured=!featured;b.setAttribute('aria-pressed',featured)}
  limit=9;results();return
 }
 track('guide_apply',k,v||undefined);portal.close();
 if(k==='tool'&&byId(v))window.buscoShowTool(v,'radar');
 else {q('#comparador').scrollIntoView({behavior:'instant'});q('#bcSearch').focus({preventScroll:true})}
});
portal.onclose=()=>{if(!q('.bc-modal.open')&&document.activeElement===document.body)backTo?.focus({preventScroll:true})};
let indexed=new Set();
function applyFeed(all,now){
 const visible=all.filter(x=>x.id!=='49613e13-2e8c-4417-8ecd-5f1dae9c55d1'&&x.status==='published'&&Date.parse(x.verified)<=now&&Date.parse(x.published)<=now&&href(x.url)&&Array.isArray(x.tools));
 rawRows=[...new Map(visible.map(x=>[x.id,x])).values()].sort((a,b)=>Date.parse(b.published)-Date.parse(a.published)||Date.parse(b.original)-Date.parse(a.original));
}
async function load(){
 if(busy)return;busy=true;
 try{
  const c=window.BUSCO_CONFIG;
  if(c?.supabaseUrl&&c?.publishableKey&&window.BUSCO_RADAR_ENABLED===true){
    if(location.protocol!=='file:'){
      fetch('/radar/status.json',{cache:'no-cache',signal:AbortSignal.timeout(6000)})
        .then(res=>res.ok?res.json():null).then(info=>{
          indexed=new Set(info?.ids||[]);
          const link=q('#portal5 a[href*="#radar/"]');
          if(link&&current)link.href=permalink(current);
        }).catch(()=>{});
    }
    let all=[],now=Date.now();
    for(let page=0;page<20;page++){
      const res=await fetch(c.supabaseUrl.replace(/\/$/,'')+'/rest/v1/rpc/radar_feed',{method:'POST',headers:{apikey:c.publishableKey,'Content-Type':'application/json'},body:JSON.stringify({page_no:page}),signal:AbortSignal.timeout(10000)});
      if(!res.ok)throw Error();const data=await res.json();if(!Array.isArray(data))throw Error();
      now=Date.parse(res.headers.get('date'))||Date.now();all.push(...data);if(data.length<50)break;
    }
    applyFeed(all,now);
  }
  error=false;
 }catch{
  error=true;
  if(!rawRows.length&&location.protocol!=='file:'){
   try{
    const res=await fetch('/radar/latest.json',{cache:'no-cache',signal:AbortSignal.timeout(6000)});
    if(res.ok)applyFeed(await res.json(),Date.parse(res.headers.get('date'))||Date.now());
   }catch{/* leave the retry control available */}
  }
 }finally{busy=false;drawHome();if(portal.open){if(current){if(!rows.some(x=>x.id===current))current='';render()}else results()}}
}
new MutationObserver(()=>{drawHome();if(portal.open){if(current&&!rows.some(x=>x.id===current))current='';render()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
drawHome();
function route(){
 if(location.hash==='#comparador'){
  window.buscoDismissIntro?.();
  const target=q('#comparador');
  if(target)requestAnimationFrame(()=>requestAnimationFrame(()=>target.scrollIntoView({behavior:'instant',block:'start'})));
  return;
 }
 const story=location.hash.match(/^#radar[/]([a-f0-9-]{36})$/);
 if(story){window.buscoDismissIntro?.();open(story[1]);return}
 if(location.hash==='#radar'&&!portal.open){window.buscoDismissIntro?.();open()}
}
window.addEventListener('hashchange',route);
window.addEventListener('load',route,{once:true});
if(location.protocol!=='file:'&&window.BUSCO_RADAR_ENABLED===true){
 window.addEventListener('pageshow',e=>{if(e.persisted&&portal.open)load()});
 setInterval(()=>{if(portal.open&&!document.hidden)load()},300000);
 document.addEventListener('visibilitychange',()=>{if(portal.open&&!document.hidden)load()});
}
})();
