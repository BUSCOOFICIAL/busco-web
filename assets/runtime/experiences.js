(()=>{
 const modal=document.getElementById('experience'),intro=document.getElementById('buscoCinematicIntro');
 const path={search:'buscar.html',build:'servicios.html',radar:'radar-ia.html'};
 let active=null,source=null,bodyOverflow='',entry;
 function leave(action){
  if(!active)return;
  const previous=entry;
  active=null;source.remove();modal.querySelector(".experience-back")?.remove();source=null;modal.close();document.body.style.overflow=bodyOverflow;
  document.documentElement.classList.remove('experience-open');
  if(action==='home'){
    window.scrollTo({top:0,behavior:'instant'});previous?.focus({preventScroll:true});return
  }
  if(action==='ai'){window.buscoPortal();return}
  const build=action==='service';
  const dest=document.getElementById(build?'lo-hacemos':'comparador');
  const input=document.getElementById(build?'buildInput':'bcSearch');
  const top=dest.getBoundingClientRect().top+scrollY-document.querySelector('.nav-shell').offsetHeight-15;
  window.scrollTo({top:Math.max(0,top),behavior:'instant'});
  input.focus({preventScroll:true});
  if(input.getBoundingClientRect().bottom>innerHeight)input.scrollIntoView({block:'center',behavior:'instant'});
 }
 function open(kind){
  if(!Object.hasOwn(path,kind)||active)return;
  if(intro?.isConnected&&!intro.classList.contains('hide'))window.buscoDismissIntro?.();
  entry=document.querySelector(kind==='radar'?'.radar-link':'.nav-action-'+kind);
  document.querySelector('.nav-shell').classList.remove('mobile-open');
  bodyOverflow=document.body.style.overflow;document.body.style.overflow='hidden';document.documentElement.classList.add('experience-open');
  const lang=window.BUSCO_CURRENT_LANG||'es';
  source=document.createElement('iframe');source.title=entry.getAttribute('aria-label')||entry.innerText;
  modal.setAttribute('aria-label',source.title);active=kind;
  modal.append(source);const back=document.createElement("button");back.type="button";back.className="experience-back";back.textContent=({en:"← Back to BUSCO",ca:"← Tornar a BUSCO"})[lang]||"← Volver a BUSCO";back.onclick=()=>leave("home");modal.append(back);modal.showModal();
  const file=path[kind];
  if(window.buscoFile)window.buscoFile(file).then(doc=>{
    if(active===kind)source.srcdoc=doc.replace('new URLSearchParams(location.search)',"new URLSearchParams('lang="+lang+"')").replace("location.search.slice(1)","'lang="+lang+"'");
  });
  else source.src=file+'?lang='+lang;
  source.focus();
 }
 window.addEventListener('message',e=>{
  if(!source||e.source!==source.contentWindow||(e.origin!==location.origin&&!(location.protocol==="file:"&&e.origin==="null")))return;
  const dest=e.data?.buscoExperience;
  if(dest==='home'||dest===({search:'compare',build:'service',radar:'ai'})[active])leave(dest);
 });
 modal.addEventListener('cancel',e=>{e.preventDefault();leave('home')});
 window.openExperience=open;
 window.openRadar=()=>open('radar');
 const old=window.buscoNavFeature;
 window.buscoNavFeature=k=>Object.hasOwn(path,k)?open(k):old?.(k);
})();