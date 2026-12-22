export function plan(p){
 const r=p.report,a=r.answers,T=(s,e,c)=>({es:s,en:e,ca:c})[r.lang];
 const steps=[
 T('Registra una consulta de prueba y comprueba quién la recibe y cuándo se hace el seguimiento.','Log a test enquiry and check who receives it and when the follow-up takes place.','Registra una consulta de prova i comprova qui la rep i quan se’n fa el seguiment.'),
 T('Prueba una consulta habitual y otra que requiera ayuda humana. Revisa el tiempo de respuesta y el traspaso entre personas.','Test a common question and one that needs human help. Check response times and handoffs.','Prova una consulta habitual i una que requereixi ajuda humana. Revisa els temps de resposta i el traspàs entre persones.'),
 T('Dibuja el recorrido de un registro desde la entrada hasta el resultado. Prueba qué sucede si se recibe dos veces.','Map a record from input to output. Test what happens when the same record arrives twice.','Dibuixa el recorregut d’un registre fins al resultat. Prova què passa si arriba dos cops.'),
 T('Elige una pieza de contenido, define su público y revisa un borrador antes de decidir el formato definitivo.','Pick one piece of content, define the audience and review a draft before choosing the final format.','Tria una peça de contingut, defineix el públic i revisa un esborrany abans de decidir el format definitiu.'),
 T('Prepara una página de prueba. Comprueba en el móvil si una persona puede completar la acción principal sin ayuda.','Build a sample page. Check whether someone can complete the main action on a phone without help.','Prepara una pàgina de prova. Comprova al mòbil si una persona pot completar l’acció principal sense ajuda.'),
 T('Prepara una unidad breve con una tarea concreta. Pide a una persona que la complete y anota dónde necesita ayuda.','Prepare a short unit with one task. Ask a learner to complete it and note where help is needed.','Prepara una unitat breu amb una tasca concreta. Demana a una persona que la completi i anota on necessita ajuda.')];
 const service=T('Seguimiento comercial|Atención al cliente|Integración de procesos|Producción de contenidos|Diseño web|Formación digital','Sales follow-up|Customer service|Process integration|Content production|Web design|Digital training','Seguiment comercial|Atenció al client|Integració de processos|Producció de continguts|Disseny web|Formació digital').split('|')[r.priority];
 const next=T('Antes de contratar, valida el resultado con un caso real sin datos personales y compara el coste mensual completo con tu respuesta sobre presupuesto.','Before committing, validate the result with a real case stripped of personal data. Compare total monthly cost with your budget answer.','Abans de contractar, valida el resultat amb un cas real sense dades personals i compara el cost mensual total amb la resposta sobre pressupost.');
 return [
 T('Diagnóstico de necesidades','Needs assessment','Diagnòstic de necessitats'),
 T('Tu prioridad','Your priority','La teva prioritat')+' · '+a[1]+' / '+a[2],
 T('Como has señalado «'+a[3]+'», proponemos empezar por una prueba de alcance limitado en este proceso: «'+a[5]+'».','You identified “'+a[3]+'” as a barrier. Start with a small pilot for the process you described as “'+a[5]+'”.','Has indicat «'+a[3]+'» com a obstacle. Proposem començar per una prova limitada en aquest procés: «'+a[5]+'».'),
 T('Tus respuestas','Your answers','Les teves respostes'),service+' · PROYÉCTATE',steps[r.priority],T('Siguiente paso','Next step','Pas següent'),next]
}
export async function makePDF(lib,p,paper){
 if(p.share!==true||p.privacy!==true)throw Error('consent');
 const doc=await lib.PDFDocument.create({updateMetadata:false}),[bg]=await doc.embedPdf(paper,[0]);
 const normal=await doc.embedFont('Helvetica'),bold=await doc.embedFont('Helvetica-Bold');
 const ink=lib.rgb(.13,.12,.23),violet=lib.rgb(.40,.16,.71),blue=lib.rgb(.11,.29,.76);
 let page,y;
 const draw=(text,x,size,font,color)=>page.drawText(text,{x,y,size,font,color});
 function start(){
  page=doc.addPage([595,842]);page.drawPage(bg,{x:0,y:0,width:595,height:842});
  y=761;draw('PROYÉCTATE   /   '+String(doc.getPageCount()).padStart(2,'0'),405,10,bold,violet);
  y=741;draw(p.date.slice(0,10),405,11,normal,ink);y=654;
 }
 function block(text,size=11,font=normal,color=ink,gap=8,keep=0){
  const lines=[];let line='';
  for(const word of text.normalize('NFC').trim().split(/\s+/)){
   let temp=line?line+' '+word:word;
   if(font.widthOfTextAtSize(temp,size)>517&&line){lines.push(line);temp=word}
   line='';
   for(const ch of temp){
    if(font.widthOfTextAtSize(line+ch,size)>517){lines.push(line);line=''}
    line+=ch;
   }
  }
  lines.push(line);
  if(y-lines.length*(size+4)-keep<183)start();
  for(const t of lines){draw(t,39,size,font,color);y-=size+4}
  y-=gap;
 }
 const [title,need,summary,answers,service,advice,next,step]=plan(p);
 start();block(title,21,bold,violet);block(p.name,13,bold);block(need,12,bold,blue);block(summary);
 block(answers,13,bold,violet,5,45);
 p.report.questions.forEach((q,i)=>{
  const answer=p.report.answers[i]||'—';
  if(bold.widthOfTextAtSize(q,10)<237&&normal.widthOfTextAtSize(answer,11)<267){
   if(y<191)start();
   draw(q,39,10,bold,blue);draw(answer,287,11,normal,ink);y-=23;
  }else{block(q,10,bold,blue,0,35);block(answer,11,normal,ink,5)}
 });
 block(service,13,bold,violet,5,118);block(advice);block(next,12,bold,blue,4,50);block(step);
 return doc.save();
}
