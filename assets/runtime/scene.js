// Used only inside the automatic first-visit sequence.
(()=>{
 if(parent===window||new URLSearchParams(location.search).get('intro')!=='1')return;
 paused=true;sync();
 const style=document.createElement('style');
 style.textContent=`
 html,body{overflow:hidden;height:100%;margin:0}
 body{display:grid;place-items:center}
 .explore,.controls,.brand,aside{display:none!important}
 .stage{margin:0 auto}
 @media(max-width:1050px) and (orientation:portrait),(max-width:880px){
   main{width:100%;padding:0}
   .stage{display:flex!important;flex-direction:column;justify-content:center;align-items:center;gap:2vh;padding:0 12px;width:100%;height:100dvh}
   .stage header{position:static;width:100%;padding:0}
   .stage h1{font-size:min(9vw,6.7vh);margin:0 auto 2vh}
   .stage .line{font-size:min(5.4vw,4vh);line-height:1.15;max-width:90%}
   .stage .desc,.stage .card{display:none}
   .stage .art{position:relative;inset:auto;transform:none;width:min(109vw,74vh);height:auto;aspect-ratio:802/526;flex:none;margin:0}
 }
 `;
 document.head.append(style);
 resize();paint(0);
 window.addEventListener('message',e=>{
   if(e.source!==parent||!Number.isFinite(e.data?.buscoTime))return;
   paint(e.data.buscoTime);
 });
 parent.postMessage('busco-ready','*');
})();
