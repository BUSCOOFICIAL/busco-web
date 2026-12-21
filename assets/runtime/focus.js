(()=>{
 const stack=[],focusable='button:not([disabled]),a[href],input:not([disabled]),select,textarea,[tabindex="0"]';
 function sync(){
  for(const el of document.querySelectorAll('.bc-modal,.info-modal,.kit-modal,.busco-partner-modal')){
   const i=stack.findIndex(x=>x.el===el);
   if(el.classList.contains('open')&&i<0){
    stack.push({el,from:document.activeElement});
    if(!document.querySelector('#buscoConsent'))el.querySelector(focusable)?.focus({preventScroll:true});
   }else if(!el.classList.contains('open')&&i>=0){
    const [{from}]=stack.splice(i,1);if(from?.isConnected)from.focus({preventScroll:true});
   }
  }
 }
 const observer=new MutationObserver(sync);
 for(const el of document.querySelectorAll('.bc-modal,.info-modal,.kit-modal,.busco-partner-modal'))observer.observe(el,{attributes:true,attributeFilter:['class']});
 document.addEventListener('keydown',e=>{
  if(e.key!=='Tab'||document.querySelector('#buscoConsent,#buscoChoiceDialog.open'))return;
  const top=stack.at(-1)?.el;if(!top)return;
  const a=[...top.querySelectorAll(focusable)].filter(x=>x.getClientRects().length);
  if(a.length&&(!top.contains(document.activeElement)||document.activeElement===(e.shiftKey?a[0]:a.at(-1)))){
   e.preventDefault();(e.shiftKey?a.at(-1):a[0]).focus();
  }
 });
})();