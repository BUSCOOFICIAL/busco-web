(()=>{
'use strict';
window.buscoResource=async (name,options)=>{
 if(location.protocol!=='file:')return fetch(name,options);
 const [file,key]=name.endsWith('.bin')?['maps','MAPS']:name.endsWith('languages.json')?['languages','DATA']:['routes','ROUTES'];
 return new Promise((ok,fail)=>{
   const el=document.createElement('script'),id='BUSCO_FILE_'+key;
   let timer;
   function cleanup(){clearTimeout(timer);el.remove();delete window[id]}
   function failed(){cleanup();fail(Error('No se pudo leer el recurso local '+file))}
   timer=setTimeout(failed,15000);
   window[id]=payload=>{cleanup();ok({ok:true,json:async()=>payload,arrayBuffer:async()=>{const str=atob(payload),b=new Uint8Array(str.length);for(let i=0;i<str.length;i++)b[i]=str.charCodeAt(i);return b.buffer}})};
   el.src='assets/runtime/file-'+file+'.js';el.onerror=failed;document.head.append(el);
 });
};
})();