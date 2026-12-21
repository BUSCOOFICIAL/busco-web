(()=>{'use strict';
async function start(){
 if([...new URLSearchParams(location.search).keys()].some(k=>['q','categoria','filter','search'].includes(k)))document.querySelector('meta[name="robots"]')?.setAttribute('content','noindex,follow');
 let routes;try{const r=await buscoResource('seo-routes.json');if(!r.ok)return;routes=await r.json();}catch{return;}
const query=new URLSearchParams(location.search);if([...query.keys()].some(k=>['q','categoria','filter','search'].includes(k))){document.querySelector('meta[name="robots"]')?.setAttribute('content','noindex,follow');}
function seoToolHref(id){const l=window.BUSCO_CURRENT_LANG||'es';return (l==='en'?'en/tools/':l==='ca'?'ca/eines/':'herramientas/')+id+'/index.html'}function seoToolLabel(){const l=window.BUSCO_CURRENT_LANG||'es';return l==='en'?'Full profile ↗':(l==='ca'?'Fitxa completa ↗':'Ficha completa ↗')}function addLinks(){for(const card of document.querySelectorAll('#bcResults [data-tool]')){const id=card.dataset.tool;if(!routes.tools.includes(id)||card.querySelector('[data-seo-link]'))continue;const a=document.createElement('a');a.href=seoToolHref(id);a.textContent=seoToolLabel();a.dataset.seoLink=id;a.className='bc-web-link';/* redundant link intentionally omitted */}const detail=document.querySelector('#bcDetail [data-official-tool]');if(detail&&routes.tools.includes(detail.dataset.officialTool)&&!document.querySelector('#bcDetail [data-seo-link]')){const a=document.createElement('a');a.href=seoToolHref(detail.dataset.officialTool);a.textContent=seoToolLabel();a.dataset.seoLink=detail.dataset.officialTool;detail.parentNode.append(a);}}
const observer=new MutationObserver(addLinks);for(const id of ['bcResults','bcDetail']){const el=document.getElementById(id);if(el)observer.observe(el,{childList:true,subtree:true});}addLinks();
const c=query.get('categoria');if(c&&!query.get('q')&&Object.hasOwn(routes.categories[window.BUSCO_CURRENT_LANG||'es']||{},c))window.futureRoute?.(c);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* Favicon oficial BUSCO */
(function () {
  let icon = document.querySelector('link[rel="icon"]');
  if (!icon) {
    icon = document.createElement('link');
    icon.rel = 'icon';
    document.head.appendChild(icon);
  }
  icon.type = 'image/x-icon';
  icon.href = 'favicon.ico?v=20261011';
})();
