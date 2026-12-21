(()=>{'use strict';
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');if(!a||a.origin!==location.origin||!/(?:\/|\/index\.html)$/.test(a.pathname)||e.defaultPrevented)return;
 const lang=document.documentElement.lang.split('-')[0];
 if(['es','en','ca'].includes(lang))try{localStorage.setItem('buscoLang',lang)}catch{}
});
if([...new URLSearchParams(location.search).keys()].some(k=>['q','filter','search','categoria'].includes(k)))document.querySelector('meta[name="robots"]')?.setAttribute('content','noindex,follow');
const normalizeQuery=value=>value.toLocaleLowerCase(document.documentElement.lang)
 .normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const filter=document.querySelector('[data-seo-filter]');
if(filter){
 const index=[...document.querySelectorAll('[data-seo-card]')].map(card=>[card,normalizeQuery(card.dataset.seoCard+' '+card.textContent)]);
 filter.addEventListener('input',()=>{
  const terms=normalizeQuery(filter.value).split(' ');
  for(const [card,text] of index)card.hidden=!terms.every(term=>text.includes(term));
 });
}
const tool=location.pathname.match(/^\/(?:herramientas|en\/tools|ca\/eines)\/([a-z0-9-]+)\/(?:index\.html)?$/);
let recorded=false;
function detail(){if(tool&&!recorded&&window.BUSCO_GET_ANON_VISITOR?.()){recorded=true;window.BUSCO_TRACK?.('tool_detail',{tool_slug:tool[1]})}}
detail();document.addEventListener('busco:accepted',detail);
const form=document.getElementById('seoRequest');if(form)form.addEventListener('submit',async e=>{e.preventDefault();const status=document.getElementById('requestStatus'),cfg=window.BUSCO_CONFIG||{},button=form.querySelector('button');if(location.protocol==='file:'){status.textContent=({"es": "Vista local. No se env\u00edan datos.", "en": "Local preview. No data will be sent.", "ca": "Vista local. No s\u2019envien dades."})[document.documentElement.lang];return;}if(!cfg.supabaseUrl||!cfg.publishableKey){status.textContent=({"es": "El env\u00edo todav\u00eda no est\u00e1 conectado. Contacta con BUSCO desde la p\u00e1gina de contacto.", "en": "Submission unavailable. Please use the contact page.", "ca": "Enviament no disponible. Fes servir la p\u00e0gina de contacte."})[document.documentElement.lang];return;}const request=Object.fromEntries(new FormData(form));if(request.fax)return;button.disabled=true;status.textContent=({"es": "Enviando solicitud\u2026", "en": "Sending\u2026", "ca": "Enviant\u2026"})[document.documentElement.lang];try{const r=await fetch(cfg.supabaseUrl.replace(/\/$/,'')+'/rest/v1/rpc/submit_tool_request',{method:'POST',headers:{apikey:cfg.publishableKey,'Content-Type':'application/json'},body:JSON.stringify({request}),signal:AbortSignal.timeout(10000)});if(!r.ok||await r.json()!==true)throw Error();form.reset();status.textContent=({"es": "Solicitud recibida. BUSCO la revisar\u00e1 antes de incorporar la herramienta.", "en": "Request received. BUSCO will review it before listing your tool.", "ca": "Sol\u00b7licitud rebuda. BUSCO la revisar\u00e0 abans d\u2019incorporar l\u2019eina."})[document.documentElement.lang];}catch{status.textContent=({"es": "No se pudo confirmar el env\u00edo. Int\u00e9ntalo de nuevo o contacta con BUSCO.", "en": "Could not confirm submission. Please try again or contact BUSCO.", "ca": "No s\u2019ha pogut confirmar l\u2019enviament. Torna-ho a provar o contacta amb BUSCO."})[document.documentElement.lang];}finally{button.disabled=false;}});
})();
