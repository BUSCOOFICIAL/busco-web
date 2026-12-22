// The first visit plays the same three documents as the navigation buttons.
(()=>{
 const root=document.getElementById('buscoCinematicIntro'), skip=document.getElementById('buscoIntroSkip');
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),key='busco_intro_seen_v1';
 const query=new URLSearchParams(location.search);
 const allowed=['es','en','ca'];
 let lang=query.get('lang');
 try{if(!allowed.includes(lang))lang=localStorage.getItem('buscoLang')}catch{}
 if(!allowed.includes(lang))lang='es';
 const release=()=>{root.classList.add('hide');document.body.classList.remove('busco-intro-lock')};
 if(motion.matches||location.hash||[...query.keys()].some(k=>k!=='intro'&&k!=='lang'&&!k.startsWith('utm_'))||document.documentElement.classList.contains('busco-intro-seen')){release();return}
 const scenes=['buscar.html','servicios.html','radar-ia.html'];
 const dots=[...root.querySelectorAll('.busco-intro-progress i')];
 let stopped=false,current=-1,elapsed=0,last=0,raf,started=false;
 const frames=[],ready=new Set();
 const timer=setTimeout(()=>{if(ready.size!==3)end(false)},12500);
 function remember(){try{localStorage.setItem(key,'1')}catch{}}
 function end(seen=true){
   if(stopped)return;
   stopped=true;clearTimeout(timer);cancelAnimationFrame(raf);
   if(seen)remember();
   release();
   window.removeEventListener('message',receive);
   window.removeEventListener('keydown',escape);
   window.removeEventListener('hashchange',dismiss);
   motion.removeEventListener('change',dismiss);
   skip.removeEventListener('click',dismiss);
   setTimeout(()=>{frames.forEach(f=>f.remove());root.classList.remove('reel')},430);
 }
 function dismiss(){end()}
 function escape(e){if(e.key==='Escape'&&!document.querySelector('#buscoConsent'))dismiss()}
 function show(i){
   if(current>=0)frames[current].classList.remove('playing');
   current=i;elapsed=0;
   frames[i].classList.add('playing');
   dots.forEach((d,j)=>d.classList.toggle('on',i===j));
 }
 function tick(clock){
   if(stopped)return;
   const paused=document.hidden||document.getElementById('buscoConsent')?.getClientRects().length;
   if(!paused){
     if(!started){started=true;remember()}
     elapsed+=last?Math.min(clock-last,150):0;
     if(elapsed>=[3300,3300,4000][current]){
       if(current===2){end();return}
       show(current+1);
     }
     frames[current].contentWindow.postMessage({buscoTime:elapsed*.00215},'*');
   }
   last=paused?0:clock;
   raf=requestAnimationFrame(tick);
 }
 function receive(e){
   const i=frames.findIndex(f=>f.contentWindow===e.source);
   if(i<0||e.data!=='busco-ready'||ready.has(i)||stopped)return;
   ready.add(i);
   if(ready.size===3){clearTimeout(timer);show(0);raf=requestAnimationFrame(tick)}
 }
 window.buscoDismissIntro=dismiss;
 skip.textContent=({es:'OMITIR →',en:'SKIP →',ca:'OMET →'})[lang];
 root.classList.add('reel');document.body.classList.add('busco-intro-lock');
 skip.addEventListener('click',dismiss);
 window.addEventListener('keydown',escape);
 window.addEventListener('hashchange',dismiss);
 motion.addEventListener('change',dismiss);
 window.addEventListener('message',receive);
 for(const file of scenes){
   const f=document.createElement('iframe');f.tabIndex=-1;f.setAttribute('aria-hidden','true');
   f.src=file+'?intro=1&lang='+lang;frames.push(f);root.append(f);
 }
})();
