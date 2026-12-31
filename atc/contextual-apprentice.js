/* Optional contextual assistance. Deterministic local planning, not an LLM. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else api.mount(root)})(globalThis,function(){
"use strict";
function plan(ctx){
 if(!ctx||typeof ctx.key!=="string"||!ctx.key||!ctx.source?.blob||!ctx.scope?.firstId||!ctx.scope?.lastId||!ctx.word||!Number.isSafeInteger(ctx.word.word)||ctx.word.word<1)return [];
 const w=ctx.word,out=[];
 const ids=Array.isArray(w.lexicalIds)?[...new Set(w.lexicalIds.filter(id=>typeof id==="string"&&/^[1-9]\d{0,3}$/.test(id)))]:[];
 for(const id of ids)out.push({id:"lexical:"+id,label:"Find other H"+id+" occurrences",kind:"lexical",value:id,target:"subject",description:"Prepare a search for this source annotation in the loaded passage. A shared identifier does not establish identical meaning."});
 if(typeof w.consonants==="string"&&/^[א-ת]{1,40}$/.test(w.consonants)){
  out.push({id:"pattern",label:"Follow these letters",kind:"pattern",value:w.consonants,target:"sequenceCartography",description:"Prepare the exact consonantal sequence "+w.consonants+" at step 1. Change the step yourself before searching if desired. Matches do not establish intentional encoding."});
 }
 out.push({id:"trace",label:"Explore eight directions",kind:"trace",description:"Open the Compass on this word to inspect spelling, annotation, grammar, value and other source-bound views."});
 return out;
}
function resolve(ctx,review){
 if(!review||ctx?.key!==review.key)return null;
 return plan(ctx).find(a=>a.id===review.id)||null;
}
function mount(w){
 const d=w.document,$=id=>d.getElementById(id),root=$("atcContextApprentice"),actions=$("atcContextActions"),reviewBox=$("atcContextReview"),confirm=$("atcContextApply");
 if(!root||!actions||!reviewBox||!confirm)return;
 let review=null,shownKey=null;
 const fresh=()=>w.ATCSelectedWordContext?.()||null;
 function clearReview(){review=null;reviewBox.hidden=true;confirm.disabled=true;$("atcContextPlan").textContent=""}
 function refresh(){
  const ctx=fresh();clearReview();actions.replaceChildren();root.hidden=!ctx;
  if(!ctx){shownKey=null;return}
  if(shownKey!==ctx.key)root.open=false;shownKey=ctx.key;
  $("atcContextWord").textContent=ctx.word.displaySpelling+" · "+ctx.word.verse+" · word "+ctx.word.word;
  $("atcContextScope").textContent="Current passage: "+ctx.scope.firstId+" – "+ctx.scope.lastId+".";
  $("atcContextValue").textContent="The traditional numerical value of this word is "+ctx.word.wordGematria+". A number is an observation, not a meaning.";
  for(const a of plan(ctx)){const b=d.createElement("button");b.type="button";b.textContent=a.label;b.addEventListener("click",()=>{const now=fresh();if(now?.key!==ctx.key){refresh();return}review={key:ctx.key,id:a.id};$("atcContextPlan").textContent=a.description+" The passage stays unchanged."+(a.kind==="trace"?"":" Existing results for the edited controls will be cleared. No search runs automatically.");reviewBox.hidden=false;confirm.disabled=false;confirm.focus()});actions.append(b)}
 }
 confirm.addEventListener("click",()=>{
  const ctx=fresh(),a=resolve(ctx,review);
  if(!a){refresh();return}
  try{
   if(a.kind==="trace"){clearReview();w.ATCOpenTraversal?.();return}
   if(a.kind==="lexical"){
    const preset=$("subjectPreset"),field=$("lexical");
    preset.value=[...preset.options].some(o=>o.value===a.value)?a.value:"";
    field.value=a.value;field.dispatchEvent(new Event("input",{bubbles:true}));
   }else if(a.kind==="pattern"){
    const preset=$("preset"),field=$("target"),stride=$("stride");
    preset.value=[...preset.options].some(o=>o.value===a.value)?a.value:"";
    preset.dispatchEvent(new Event("change",{bubbles:true}));
    field.value=a.value;stride.value="1";
    for(const n of [field,stride])n.dispatchEvent(new Event("input",{bubbles:true}));
   }else return;
   clearReview();w.ATCSpatialNavigate?.(a.target);
  }catch(e){$("atcContextPlan").textContent="Unable to prepare this instrument: "+e.message}
 });
 $("atcContextCancel").addEventListener("click",clearReview);
 d.addEventListener("atc:word-context",refresh);
 refresh();
}
return Object.freeze({plan,resolve,mount});
});
