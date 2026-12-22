(()=>{
const $=s=>document.querySelector(s),dlg=$('#diagnose'),start=$('#start6 button'),E=v=>String(v??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';');
let values=[],interest='',busy=false,key='',pos=0,labels=[],options=[],model;
const lang=()=>document.documentElement.lang.split('-')[0];
const T=(s,e,c)=>({en:e,ca:c})[lang()]||s;
const b=(id,text,c='soft')=>'<button type="button" class="'+c+'" data-choice6="'+E(id)+'">'+E(text)+'</button>';
function build(){
 labels=T('¿Qué tipo de negocio tienes?|¿Cuál es tu prioridad?|¿Qué necesitas resolver?|¿Qué te frena hoy?|¿Qué herramientas utilizas?|¿Qué proceso quieres mejorar?|¿Qué quieres automatizar?|¿Qué presupuesto mensual tienes?','What type of business do you run?|What is your priority?|What do you need?|What is getting in the way?|Which tools do you use?|Which process needs work?|What should be automated?|What is your monthly budget?','Quin tipus de negoci tens?|Quina és la teva prioritat?|Què necessites resoldre?|Què et frena avui?|Quines eines fas servir?|Quin procés vols millorar?|Què vols automatitzar?|Quin pressupost mensual tens?').split('|');
 const opt=(...a)=>T(...a).split('|');
 options=[opt('Profesional independiente|Comercio|Empresa de servicios|Academia','Freelancer|Retail|Service business|Education','Professional independent|Comerç|Empresa de serveis|Acadèmia'),
 opt('Vender más|Atender mejor|Reducir trabajo manual|Crear contenido|Publicar una web|Formar','Increase sales|Customer support|Reduce manual work|Create content|Launch a website|Teach','Vendre més|Atendre millor|Reduir feina manual|Crear contingut|Publicar un web|Formar'),null,
 opt('Tareas repetidas|Datos dispersos|Falta de experiencia|Mi proceso no encaja en una herramienta estándar','Repeated tasks|Scattered data|Lack of experience|Standard tools do not fit my workflow','Tasques repetides|Dades disperses|Manca d’experiència|El meu procés no encaixa en una eina estàndard'),
 null,null,opt('Nada por ahora|Avisos y seguimiento|Sincronización de datos|Reglas propias y varios equipos','Nothing yet|Alerts and follow-up|Data sync|Custom rules across teams','Res per ara|Avisos i seguiment|Sincronització de dades|Regles pròpies i diversos equips'),
 opt('Solo plan gratuito|Hasta 50 €|Más de 50 €|Por definir','Free plan only|Up to €50|Over €50|Undecided','Només pla gratuït|Fins a 50 €|Més de 50 €|Per definir')];
 options[2]=[opt('CRM|Correo y campañas','CRM|Email campaigns','CRM|Correu i campanyes'),opt('Chat|WhatsApp','Chat|WhatsApp','Xat|WhatsApp'),opt('Conectar aplicaciones|Panel de indicadores','Connect apps|Reporting dashboard','Connectar aplicacions|Tauler d’indicadors'),opt('Vídeo|Textos','Video|Writing','Vídeo|Textos'),opt('Tienda|Web corporativa','Store|Business website','Botiga|Web corporatiu'),opt('Cursos|Comunidad','Courses|Community','Cursos|Comunitat')][values[1]||0];
}
function answer(i){return options[i]?options[i][values[i]]:values[i]}
const row=(a,c)=>'<div class="row spread">'+a+c+'</div>';
function draw(){
 build();const i=pos;
 const head=row('<span class="over">BUSCO / '+(i<8?(i+1)+' · 8':T('Informe','Report','Informe'))+'</span>',b('exit',T('Cerrar','Close','Tanca')+' ×'));
 const prev=i?b('prev','← '+T('Anterior','Back','Enrere')):'';
 if(i<8){
 const text=i===4?T('Nombres de aplicaciones, sin datos de clientes.','App names only, no customer details.','Noms d’aplicacions, sense dades de clients.'):T('Por ejemplo, pasar solicitudes a mi agenda.','For example, adding requests to my calendar.','Per exemple, afegir sol·licituds a l’agenda.');
 dlg.innerHTML='<form>'+head+'<h2 id="q6">'+E(labels[i])+'</h2>'+(i>1?'<p>'+E(answer(1))+(i>2?' · '+E(answer(2)):'')+'</p>':'')+(options[i]?'<div class="options">'+options[i].map((x,n)=>b('a'+n,x)).join('')+'</div>'+prev:'<p>'+text+'</p><input aria-labelledby="q6" name="value" maxlength="160" value="'+E(values[i])+'" '+(i===5?'required':'')+'>'+row(prev,'<button class="rcta">'+T('Continuar','Next','Continua')+' →</button>'))+'</form>';
 }else report(head);
 dlg.scrollTop=0;dlg.querySelector('input[name=value],.options button,h2')?.focus({preventScroll:true})
}
function report(head){
 const approach=T('Solución personalizada con PROYÉCTATE','Custom solution with PROYÉCTATE','Solució personalitzada amb PROYÉCTATE');
 const why=T('Ya has respondido las 8 preguntas. Escribe tus datos abajo y acepta el envío para descargar tu informe.','All 8 questions are complete. Enter your details below and give permission to share your report to download it.','Ja has respost les 8 preguntes. Escriu les teves dades a sota i accepta l’enviament per descarregar l’informe.');
 model={priority:values[1],answers:options.map((_,i)=>answer(i)||''),questions:labels.slice(),interest,approach,why,lang:lang()};
 const privacy=({es:'legal/privacidad/',en:'en/legal/privacy/',ca:'ca/legal/privacitat/'})[lang()]+'index.html';
 dlg.innerHTML='<form>'+head+'<h2 id="q6" tabindex="-1">'+approach+'</h2><p>'+why+'</p>'+b('continue',T('Ir a la descarga','Go to download','Ves a la descàrrega')+' ↓','rcta')+'<details><summary>'+T('Ver mis 8 respuestas','View my 8 answers','Veure les meves 8 respostes')+'</summary><div class="diagnosis-summary">'+model.answers.map((x,i)=>'<div><small>'+E(labels[i])+'</small><strong>'+E(x||'—')+'</strong></div>').join('')+'</div>'+b('prev',T('Cambiar mis respuestas','Change my answers','Canvia les meves respostes'))+'</details><h3 tabindex="-1" id="download6">'+T('Descarga tu informe en PDF','Download your PDF report','Descarrega el teu informe en PDF')+'</h3><input name="name" required minlength="2" maxlength="90" autocomplete="name" placeholder="'+T('Nombre','Name','Nom')+'"><input name="email" required type="email" maxlength="180" autocomplete="email" placeholder="'+T('Correo electrónico','Email','Correu electrònic')+'" ><input name="phone" type="tel" pattern="[+0-9 \\(\\)\\-]{7,25}" maxlength="25" autocomplete="tel" placeholder="'+T('Teléfono (opcional)','Phone (optional)','Telèfon (opcional)')+'"><input class="hp" autocomplete="off" tabindex="-1" name="fax" aria-hidden="true"><label><input type="checkbox" name="share" required><span>'+T('He leído la política de privacidad y autorizo a BUSCO a compartir mis datos de contacto y mi informe con PROYÉCTATE by Clara para valorar mi proyecto y contactar conmigo sobre esta solicitud.','I have read the privacy policy and authorise BUSCO to share my contact details and report with PROYÉCTATE by Clara to assess my project and contact me about this request.','He llegit la política de privacitat i autoritzo BUSCO a compartir les meves dades de contacte i el meu informe amb PROYÉCTATE by Clara per valorar el projecte i contactar amb mi sobre aquesta sol·licitud.')+'</span></label><a href="'+privacy+'" target="_blank" rel="noopener">'+T('Política de privacidad','Privacy policy','Política de privacitat')+'</a><button class="rcta" type="submit">'+T('Enviar y descargar PDF','Send and download PDF','Envia i descarrega el PDF')+'</button><output role="status"></output></form>';
}
const assets=new URL('.',document.currentScript.src);
let last='',request,libReady;
async function downloadReport(p){
 if(!p.share||!p.privacy)throw Error();
 if(!window.PDFLib){
  libReady??=new Promise((resolve,reject)=>{
   const tag=document.createElement('script');tag.src=new URL('pdf-lib.min.js',assets);
   tag.onload=resolve;tag.onerror=()=>{libReady=null;reject(Error())};document.head.append(tag)
  });
  await libReady;
 }
 const [{makePDF},paper]=await Promise.all([import(new URL('report.mjs',assets)),fetch(new URL('proyectate.pdf',assets))]);
 if(!paper.ok)throw Error();
 const bytes=await makePDF(window.PDFLib,p,await paper.arrayBuffer());
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));a.download='PROYECTATE.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),90000)
}
function next(x){if(values[pos]!==x){values[pos]=x;if(pos===1)values.length=2;key=crypto.randomUUID()}pos++;draw()}
dlg.onclick=async e=>{
 const k=e.target.closest('button')?.dataset.choice6;if(!k||busy)return;
 if(k==='continue'){
  const target=dlg.querySelector('#download6');
  target.focus({preventScroll:true});target.scrollIntoView({block:'start'});return
 }
 if(k==='again'){busy=true;e.target.disabled=true;
  try{await downloadReport(request)}catch{dlg.querySelector('output').textContent=T('Inténtalo de nuevo.','Please try again.','Torna-ho a provar.')}
  finally{busy=false;e.target.disabled=false}return
 }
 if(k==='home'){dlg.close();window.closeBuscoPortfolio?.();window.scrollTo({top:0,behavior:'smooth'})}else if(k==='exit')dlg.close();
 else if(k==='prev'){pos--;draw()}
 else if(k.startsWith('a'))next(Number(k.slice(1)));
 else if(k.startsWith('tool:')){dlg.close();window.buscoShowTool(k.slice(5),'diagnosis')}

};
dlg.onsubmit=async ev=>{
 ev.preventDefault();const f=ev.target,x=new FormData(f);
 if(pos<8)return next(x.get('value').trim());
 if(busy||x.get('fax'))return;
 const status=f.querySelector('output'),submit=f.querySelector('[type=submit]'),conf=window.BUSCO_CONFIG;
 if(!f.reportValidity()||!x.has('share'))return;
 const details={name:x.get('name').trim(),email:x.get('email').trim(),phone:x.get('phone').trim(),share:true,privacy:true,commercial:false,report:model,version:'proyectate-7'};
 if(details.name.length<2||!details.report.answers[5])return status.textContent=T('Revisa el nombre y el proceso.','Check your name and process.','Revisa el nom i el procés.');
 const signature=JSON.stringify(details);
 if(last!==signature){request={...details,id:crypto.randomUUID(),date:new Date().toISOString()};last=signature}
 const payload=request;
 busy=true;submit.disabled=true;
 status.textContent=T('Preparando informe…','Preparing report…','Preparant l’informe…');
 const send=async()=>{
  if(location.protocol==='file:'||!conf?.supabaseUrl)throw Error();
  const res=await fetch(conf.supabaseUrl.replace(/\/$/,'')+'/functions/v1/proyectate-diagnosis',{method:'POST',headers:{apikey:conf.publishableKey,'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(25000)});
  if(!res.ok)throw Error();
  const state=(await res.json()).status;
  if(state==='accepted'||state==='queued')return state;
  throw Error()
 };
 const [pdf,mail]=await Promise.allSettled([downloadReport(payload),send()]);
 busy=false;submit.disabled=false;
 if(!f.isConnected)return;
 if(pdf.status==='fulfilled'&&mail.status==='fulfilled'){
  const accepted=mail.value==='accepted';
  const notice=accepted?T('Hemos enviado tu solicitud a PROYÉCTATE.','We’ve sent your request to PROYÉCTATE.','Hem enviat la teva sol·licitud a PROYÉCTATE.'):T('Hemos guardado tu solicitud. El envío a PROYÉCTATE está pendiente.','Your request is saved. Delivery to PROYÉCTATE is pending.','Hem desat la teva sol·licitud. L’enviament a PROYÉCTATE està pendent.');
  dlg.innerHTML='<section class="thanks6"><span class="over">✓ BUSCO + PROYÉCTATE</span><h2 tabindex="-1" id="q6">'+T('¡Gracias por confiar en BUSCO y PROYÉCTATE!','Thank you for trusting BUSCO and PROYÉCTATE!','Gràcies per confiar en BUSCO i PROYÉCTATE!')+'</h2><p>'+T('Tu informe está listo. Si no se abre, búscalo en Descargas.','Your report is ready. If it doesn’t open, check Downloads.','El teu informe està a punt. Si no s’obre, mira a Descàrregues.')+'</p><p>'+notice+'</p>'+b('exit',T('Cerrar','Close','Tanca'),'rcta')+b('again',T('Descargar el PDF otra vez','Download PDF again','Torna a descarregar el PDF'))+'<output role="status"></output></section>';
  dlg.scrollTop=0;dlg.querySelector('h2').focus({preventScroll:true});return
 }
 status.textContent=(pdf.status==='fulfilled'?T('Descarga solicitada.','Download requested.','Descàrrega sol·licitada.'):T('No se pudo generar el PDF.','PDF generation failed.','No s’ha pogut generar el PDF.'))+' '+(mail.value==='accepted'?T('Solicitud enviada.','Request sent.','Sol·licitud enviada.'):mail.value==='queued'?T('Envío pendiente.','Delivery pending.','Enviament pendent.'):T('Envío sin confirmar. Vuelve a intentarlo.','Delivery unconfirmed. Please retry.','Enviament sense confirmar. Torna-ho a provar.'));
 status.style.display='block';status.scrollIntoView({block:'nearest'});
 submit.textContent=T('Volver a descargar o reintentar','Download again or retry','Torna a descarregar o reintenta');
};
window.analyze6=(hint='')=>{if(busy)return;last='';request=null;interest=hint;values=[];key=crypto.randomUUID();pos=0;dlg.showModal();draw()};
dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
start.onclick=()=>window.analyze6();
function syncTopics(){
 const root=$('#topics6');
 if(root){
 const i=['es','en','ca'].indexOf(lang()),pre=['','en/','ca/'][i];
 root.querySelector('h2').textContent=T('Comparador de herramientas digitales y novedades de IA','Digital tool comparison and AI updates','Comparador d’eines digitals i novetats d’IA');
 root.querySelector('p').textContent=T('BUSCO compara qué hace cada herramienta, sus límites y sus opciones gratuitas. Radar IA explica los cambios y enlaza las fuentes para que puedas decidir si merece la pena cambiar de plan.','BUSCO compares features, limitations and free options. AI Radar explains changes and links to original sources to help you decide when to switch plans.','BUSCO compara funcions, límits i opcions gratuïtes. Radar IA explica els canvis i enllaça les fonts perquè puguis decidir si et convé canviar de pla.');
 const labels=[T('Radar IA','AI Radar','Radar IA'),T('Comparativas','Comparisons','Comparatives'),T('Por necesidad','By use case','Per necessitat')];
 const paths=['radar',T('comparadores','comparisons','comparadors'),T('soluciones','use-cases','solucions')];
 root.querySelectorAll('.row a').forEach((a,n)=>{a.href=pre+(n<3?paths[n]:T('herramientas','tools','eines')+'/'+['make','n8n','hubspot','tidio'][n-3])+'/index.html';if(n<3)a.textContent=labels[n]});
 root.querySelectorAll('article').forEach(a=>a.hidden=i!==0)
 }
 document.querySelectorAll('[data-privacy6]').forEach(a=>a.href=T('legal/privacidad/index.html','en/legal/privacy/index.html','ca/legal/privacitat/index.html'));
}
new MutationObserver(syncTopics).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});syncTopics();
function sync(){start.textContent=T('Analizar mis necesidades','Assess my needs','Analitza les meves necessitats')+' →';const names=T('Todas|IA|Automatización|Contenido|Marketing|Ventas|Software|Analítica|Web|Atención|Formación','All|AI|Automation|Content|Marketing|Sales|Software|Analytics|Web|Support|Training','Totes|IA|Automatització|Contingut|Màrqueting|Vendes|Programari|Analítica|Web|Atenció|Formació').split('|');
 document.querySelectorAll('#bcCategories button').forEach(el=>{const i=['all','ia','automatizacion','contenido','marketing','ventas','software','analitica','web','atencion','formacion'].indexOf(el.dataset.cat);if(i>=0&&el.firstChild?.nodeType===3){el.firstChild.nodeValue=names[i]+' ';el.setAttribute('aria-pressed',el.classList.contains('active'))}});
 document.querySelectorAll('.bc-mini-filter').forEach(x=>x.setAttribute('aria-pressed',x.classList.contains('active')))
}
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});new MutationObserver(sync).observe($('#bcCategories'),{childList:true});sync()
})();