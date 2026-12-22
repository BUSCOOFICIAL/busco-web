// Seek from the last publication, even when newer articles arrive during a visit.
window.buscoArchive=function(){
 let rows=[],more=false,observer,retry;
 async function read(config,append,complete){
   observer?.disconnect();clearTimeout(retry);
   const target=complete?Infinity:append?rows.length+1:Math.max(rows.length,1);
   const data=append?rows.slice():[], ids=new Set(data.map(x=>x.id));
   let now=Date.now(),pending;
   try{
     do{
       const tail=data.at(-1),cursor=tail?{before_at:tail.published,before_id:tail.id}:{};
       const res=await fetch(config.supabaseUrl.replace(/\/$/,'')+'/rest/v1/rpc/radar_archive',{
         method:'POST',headers:{apikey:config.publishableKey,'Content-Type':'application/json'},
         body:JSON.stringify(cursor),cache:'no-store',signal:AbortSignal.timeout(10000)});
       if(!res.ok)throw Error('Radar');
       const page=await res.json();
       if(!Array.isArray(page))throw Error('Invalid archive');
       now=Date.parse(res.headers.get('date'))||Date.now();
       const start=data.length;
       for(const entry of page)if(!ids.has(entry.id)){ids.add(entry.id);data.push(entry)}
       pending=page.length===50;
       if(pending&&data.length===start)throw Error('Repeated cursor');
     }while(pending&&data.length<target);
     rows=data;more=pending;
   }catch(error){
     // The static build preserves all public stories if the live feed is unavailable.
     if(rows.length&&!append)throw error;
     const res=await fetch('/radar/latest.json',{cache:'no-cache',signal:AbortSignal.timeout(12000)});
     if(!res.ok)throw error;
     const backup=await res.json();
     if(!Array.isArray(backup))throw error;
     const missing=backup.filter(x=>!ids.has(x.id));
     if(append&&!missing.length)throw error;
     rows=data.concat(missing);more=false;
   }
   return {items:rows.slice(),now};
 }
 function watch(target,next,complete=false){
   observer?.disconnect();clearTimeout(retry);
   if(!more||!target)return;
   if(complete||!window.IntersectionObserver){retry=setTimeout(next,180);return}
   observer=new IntersectionObserver(entries=>{
     if(entries.some(e=>e.isIntersecting)){observer.disconnect();next()}
   },{rootMargin:'800px'});
   observer.observe(target);
 }
 return {read,watch};
};
