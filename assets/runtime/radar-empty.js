/* Enhance the static Radar. Published HTML remains usable if the public feed is offline. */
(() => {
  const q = id => document.getElementById(id);
  const lang = document.documentElement.lang;
  const t = (es,en,ca) => ({es,en,ca})[lang];
  const track = (type,action,tool_slug) => window.BUSCO_TRACK?.(type,{surface:'radar',action,tool_slug});
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-action]');
    if(a)track('guide_apply',a.dataset.action,a.dataset.tool);
  });
  const results=q('results');
  track('guide_open',results?'portal':'read');
  if(!results)return;
  const status=q('status'),stars=q('stars'),more=q('more');
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const rows=Array.from(results.children);
  const published=new Map(rows.map(row=>[row.querySelector('a[href]')?.pathname.split('/').at(-2),row]));
  let limit=12;
  function refresh(){
    if(!q('filters')){render();return}

    for(const id of ['topic','kind']){
      const select=q(id),v=select.value;
      select.length=1;
      for(const value of new Set(rows.map(r=>r.dataset[id])))select.add(new Option(value,value));
      select.value=v;
    }
    q('filters').hidden=!rows.length;
    render();
  }
  function render(){
    if(!q('filters')){
      results.replaceChildren(...rows.slice(0,limit));
      more.hidden=rows.length<=limit;
      status.textContent=rows.length?'':t('Todavía no hay noticias.','No news yet.','Encara no hi ha notícies.');
      return;
    }
    const terms=norm(q('query').value).trim().split(/\s+/);
    const matches=rows.filter(r=>['topic','kind'].every(k=>!q(k).value||q(k).value===r.dataset[k])&&terms.every(w=>norm(r.textContent).includes(w)));
    if(q('order').value==='old')matches.reverse();
    const top=matches.filter(r=>r.dataset.star==='1').slice(0,3);
    const rest=matches.filter(r=>!top.includes(r));
    stars.replaceChildren(...top);stars.parentElement.hidden=!top.length;
    results.replaceChildren(...rest.slice(0,limit));q('recent').hidden=!rest.length;
    more.hidden=rest.length<=limit;
    status.textContent=matches.length?t('Resultados','Results','Resultats')+' · '+matches.length:
      rows.length?t('Sin coincidencias','No matches','Sense coincidències'):t('Todavía no hay noticias verificadas.','No verified news yet.','Encara no hi ha notícies verificades.');
  }
  q('filters')?.addEventListener('input',()=>{limit=12;render()});
  more.onclick=()=>{limit+=12;render()};
  if(rows.length)refresh();
  // Fallback for an index deployed before the first successful static build.
  const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
  const date=v=>new Date(v).toLocaleDateString(lang,{timeZone:'UTC'});
  const categories='news launch feature update price free guide analysis trend business end new automation agents enterprise alternatives'.split(' ');
  const labels=t('Noticias|Lanzamientos|Funciones|Actualizaciones|Precios|Gratis|Guías|Comparativas|Tendencias|Negocio|Retiradas|Productos|Automatización|Agentes|Empresa|Alternativas','News|Launches|Features|Updates|Pricing|Free plans|Guides|Comparisons|Trends|Business|Discontinuations|Products|Automation|Agents|Enterprise|Alternatives','Notícies|Llançaments|Funcions|Actualitzacions|Preus|Gratuït|Guies|Comparatives|Tendències|Negoci|Retirades|Productes|Automatització|Agents|Empresa|Alternatives').split('|');
  function add(item,next,now){
    if(item.id==='49613e13-2e8c-4417-8ecd-5f1dae9c55d1')return;
    const text=item.translations?.[lang]||(item.lang===lang&&item);
    if(!text||text.lang!==lang||!text.body||!text.title||!text.summary||!text.uses||
       item.status!=='published'||!(Date.parse(item.verified)<=now)||!(Date.parse(item.published)<=now)||!item.url?.startsWith('https://'))return;
    const existing=published.get(item.id);
    if(existing && existing.querySelector('h3')?.textContent===text.title &&
       existing.querySelector('p')?.textContent===text.summary){
      next.set(item.id,existing);
      return;
    }
    const card=el('article','');card.className='rbox item';
    card.dataset.topic=labels[categories.indexOf(item.category)]||labels[0];
    card.dataset.kind=item.category==='guide'?labels[6]:item.category==='analysis'?labels[7]:labels[3];
    card.dataset.star=item.featured?'1':'0';
    const detail=el('details',''),src=el('a',item.source+' ↗');src.href=item.url;src.rel='noopener noreferrer';
    detail.append(el('summary',t('Leer análisis','Read analysis','Llegeix l’anàlisi')),el('p',text.body),el('p',text.uses),src);
    for(const key of ['price','alternatives'])if(text[key])detail.append(el('p',text[key]));
    for(const id of item.tools||[])if(/^[a-z0-9-]+$/.test(id)){
      const a=el('a',id+' ↗');a.href='/'+t('herramientas','en/tools','ca/eines')+'/'+id+'/';a.dataset.action='profile';a.dataset.tool=id;detail.append(' ',a);
    }
    card.append(el('small',card.dataset.topic+' · '+date(item.original)),el('h3',text.title),el('p',text.summary),el('small',item.source+' · '+t('Publicado','Published','Publicat')+' '+date(item.published)+' · '+t('Actualizado','Updated','Actualitzat')+' '+date(item.updated)),detail);
    next.set(item.id,card);
  }
  let loading=false, last=0;
  async function load(){
    if(loading)return;
    loading=true;last=Date.now();
    const c=window.BUSCO_CONFIG;
    if(!rows.length)status.textContent=t('Consultando Radar…','Loading Radar…','Consultant el Radar…');
    try{
      const next=new Map(), incoming=[];
      let now=Date.now();
      for(let page=0;page<200;page++){
        const res=await fetch(c.supabaseUrl.replace(/\/$/,'')+'/rest/v1/rpc/radar_feed',{method:'POST',headers:{apikey:c.publishableKey,'Content-Type':'application/json'},body:JSON.stringify({page_no:page}),signal:AbortSignal.timeout(10000)});
        if(!res.ok)throw Error();
        const data=await res.json();if(!Array.isArray(data))throw Error();
        now=Date.parse(res.headers.get('date'))||Date.now();
        incoming.push(...data);
        if(data.length<50)break;
      }
      incoming.sort((a,b)=>Date.parse(b.published)-Date.parse(a.published)||Date.parse(b.original)-Date.parse(a.original));
      incoming.forEach(item=>add(item,next,now));
      rows.splice(0,rows.length,...next.values());
      refresh();
    }catch{if(rows.length)return;status.textContent=t('No se pudo consultar Radar.','Radar is unavailable.','No s’ha pogut consultar el Radar.');const retry=el('button',t('Reintentar','Retry','Torna-ho a provar'));retry.className='soft';retry.onclick=load;status.append(' ',retry)}finally{loading=false}
  }
  load();
  const poll=()=>{if(!document.hidden && Date.now()-last>=285000)load()};
  setInterval(poll,300000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>15000)load()});
  window.addEventListener('pageshow',e=>{if(e.persisted)load()});
})();
