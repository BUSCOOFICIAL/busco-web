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
 }else report(head,prev);
 dlg.scrollTop=0;dlg.querySelector('input[name=value],.options button,h2')?.focus({preventScroll:true})
}
function report(head,prev){
 const ids=[['hubspot zoho pipedrive','brevo activecampaign beehiiv'],['tidio liveagent livechat-text','wati manychat'],['make n8n','databox'],['descript fliki pictory','rytr jasper'],['shopify wix','framer webflow wix'],['thinkific coursebox','mighty-networks kajabi']][values[1]][values[2]].split(' ');
 const free=values[7]===0,existing=String(values[4]||'').toLowerCase(),process=String(values[5]||'').toLowerCase();
 const custom=values[3]===3||values[6]===3;
 const integrate=values[6]>0||values[3]===1;
 const catalog=window.BUSCO_CATALOG||[];
 const find=key=>catalog.find(t=>t.id===key&&(!free||t.hasFree===true));
 const rank=t=>(existing.includes(t.name.toLowerCase())?20:0)+(process.includes(t.name.toLowerCase())?10:0)+(values[7]===1&&t.hasFree?2:0);
 const list=ids.map(find).filter(Boolean).sort((a,b)=>rank(b)-rank(a));
 const choice=list[0],bridge=integrate&&choice&&!['make','n8n'].includes(choice.id)?find('make'):null;
 const rec=[choice,bridge||list[1]].filter(Boolean);
 const approach=custom?T('Diseño a medida con PROYÉCTATE','Custom design with PROYÉCTATE','Disseny a mida amb PROYÉCTATE'):integrate?T('Configuración e integración','Setup and integration','Configuració i integració'):values[3]===2?T('Configuración guiada','Guided setup','Configuració guiada'):T('Prueba una herramienta existente','Try an existing tool','Prova una eina existent');
 const why=custom?T('Define primero qué reglas propias quedan fuera de las herramientas estándar. Prueba las opciones de referencia antes de encargar desarrollo.','Document unsupported rules first. Test the reference options before commissioning development.','Defineix quines regles pròpies no cobreixen les eines. Prova les opcions abans d’encarregar el desenvolupament.'):bridge?T('Prueba la primera opción con un caso real y la segunda como conector. Verifica compatibilidad y coste de ambas antes de contratar.','Test the first option with one real case and the second as a connector. Check compatibility and costs first.','Prova la primera opció amb un cas real i la segona com a connector. Comprova compatibilitat i costos.'):T('Compara las opciones con una tarea real. Comprueba límites, permisos y coste por usuario antes de decidir.','Compare options on one real task. Check limits, permissions and cost per user before deciding.','Compara les opcions amb una tasca real. Comprova límits, permisos i cost per usuari.');
 const summary=options.map((_,i)=>answer(i)).filter(Boolean).join(' · ');
 model={answers:options.map((_,i)=>answer(i)||''),interest,approach,tools:rec.map(x=>x.id),lang:lang()};
 const privacy=({es:'legal/privacidad/',en:'en/legal/privacy/',ca:'ca/legal/privacitat/'})[lang()]+'index.html';
 const check=(name,text,req='')=>'<label><input type="checkbox" name="'+name+'" '+req+'><span>'+text+'</span></label>';
 dlg.innerHTML='<form>'+head+'<h2 tabindex="-1" id="q6">'+approach+'</h2><p>'+E(summary)+'</p><p>'+why+'</p><div class="row">'+(rec.map(t=>b('tool:'+t.id,t.name+' ↗')).join('')||T('Sin coincidencia confirmada con tu presupuesto.','No confirmed match within budget.','Sense coincidència confirmada amb el pressupost.'))+'</div><small>'+T('Orientación inicial. El precio final y las integraciones requieren confirmación.','Initial guidance. Verify pricing and integrations.','Orientació inicial. Cal confirmar preus i integracions.')+'</small>'+row(prev,b('download',T('Guardar informe','Save report','Desa l’informe')))+'<h3>'+T('¿Quieres que te contactemos?','Would you like us to contact you?','Vols que et contactem?')+'</h3><input name="name" required minlength="2" maxlength="90" autocomplete="name" aria-label="'+T('Nombre','Name','Nom')+'" placeholder="'+T('Nombre','Name','Nom')+'"><input name="email" required type="email" maxlength="180" autocomplete="email" aria-label="Email" placeholder="Email"><input class="hp" autocomplete="off" tabindex="-1" name="fax" aria-hidden="true">'+check('privacy',T('Autorizo a BUSCO a tratar mis datos y respuestas para atender mi solicitud.','I authorise BUSCO to process my details and answers to respond to my request.','Autoritzo BUSCO a tractar les dades i respostes per atendre la sol·licitud.'),'required')+'<a href="'+privacy+'" target="_blank" rel="noopener">'+T('Política de privacidad','Privacy policy','Política de privacitat')+'</a>'+check('commercial',T('Deseo recibir comunicaciones comerciales de BUSCO.','Send me BUSCO marketing messages.','Vull rebre comunicacions comercials de BUSCO.'))+check('share',T('Autorizo compartir estos datos con PROYÉCTATE by Clara para valorar mi proyecto.','Share these details with PROYÉCTATE by Clara to assess my project.','Autoritzo compartir les dades amb PROYÉCTATE by Clara per valorar el projecte.'))+'<button class="rcta" type="submit">'+T('Solicitar contacto','Request contact','Sol·licita contacte')+'</button><output role="status"></output></form>';
}
function next(x){if(values[pos]!==x){values[pos]=x;if(pos===1)values.length=2;key=crypto.randomUUID()}pos++;draw()}
dlg.onclick=e=>{
 const k=e.target.closest('button')?.dataset.choice6;if(!k||busy)return;
 if(k==='exit')dlg.close();
 else if(k==='prev'){pos--;draw()}
 else if(k.startsWith('a'))next(Number(k.slice(1)));
 else if(k.startsWith('tool:')){dlg.close();window.buscoShowTool(k.slice(5),'diagnosis')}
 else if(k==='download'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['BUSCO\n'+model.approach+'\n'+model.answers.map((x,i)=>labels[i]+' '+x).join('\n')+'\n'+model.tools.join(' · ')+'\n'+dlg.querySelectorAll('p')[1].textContent],{type:'text/plain;charset=utf-8'}));a.download='BUSCO.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
};
dlg.onsubmit=async ev=>{
 ev.preventDefault();const f=ev.target,x=new FormData(f);
 if(pos<8)return next(x.get('value').trim());
 if(busy||x.get('fax'))return;
 const status=f.querySelector('output'),submit=f.querySelector('[type=submit]'),conf=window.BUSCO_CONFIG;
 if(location.protocol==='file:'||!conf?.supabaseUrl)return status.textContent=T('Vista local. No se envían datos.','Local preview. No data sent.','Vista local. No s’envien dades.');
 busy=true;submit.disabled=true;
 try{
 const payload={id:key,name:x.get('name').trim(),email:x.get('email').trim(),privacy:x.has('privacy'),commercial:x.has('commercial'),share:x.has('share'),report:model};
 const res=await fetch(conf.supabaseUrl.replace(/\/$/,'')+'/rest/v1/rpc/busco_diagnosis',{method:'POST',headers:{apikey:conf.publishableKey,'Content-Type':'application/json'},body:JSON.stringify({payload}),signal:AbortSignal.timeout(14000)});
 if(!res.ok||await res.json()!==true)throw Error();
 status.textContent=T('Solicitud registrada.','Request received.','Sol·licitud registrada.');f.reset();window.BUSCO_TRACK?.('implementation_request',{surface:'diagnosis'})
 }catch{submit.disabled=false;status.textContent=T('No se pudo confirmar. Vuelve a intentarlo.','Could not confirm. Please retry.','No s’ha pogut confirmar. Torna-ho a provar.')}finally{busy=false}
};
window.analyze6=(hint='')=>{interest=hint;values=[];key=crypto.randomUUID();pos=0;dlg.showModal();draw()};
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