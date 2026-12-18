(function(){
"use strict";
const catalog=Object.freeze({Esth:"data/knowledge/Esth-v01.json"});
const cacheByData=new WeakMap();
function getModel(book,data){
 if(!cacheByData.has(data)){
  const task=(async()=>{
   const res=await fetch(catalog[book]);if(!res.ok)throw Error("Evidence collection unavailable");
   const raw=await res.text();if(raw.length>5000000)throw Error("Evidence collection exceeds size limit");
   const bundle=JSON.parse(raw);
   if(bundle.book!==book)throw Error("Evidence collection book mismatch");
   return ATCInheritance.admit(bundle,data,ATC);
  })();
  cacheByData.set(data,task);task.catch(()=>{if(cacheByData.get(data)===task)cacheByData.delete(data)});
 }
 return cacheByData.get(data);
}
function button(label,fn){const b=el("button",label);b.type="button";b.onclick=fn;return b}
function renderPath(path){
 const card=el("article");card.className="inheritancePath";
 const method=path.method==="signed-skip"?"Signed skip "+(path.step>0?"+":"")+path.step:"Word "+path.edge+" letters · "+path.direction;
 card.append(el("h4",path.target+" · "+method),el("small","Exact coordinates replayed · significance not evaluated"));
 for(const o of path.occupants){const line=el("p",o.c+" · "+o.verse+" letter "+o.letter+" · word "+o.word+" · "+o.sourceSpelling.replaceAll("/","")+" · verse gematria "+o.verseGematria);card.append(line)}
 return card;
}
function panel(verse,source,data){
 const p=el("article");p.className="verseLens inheritanceLens";p.append(el("h3","Inherited research evidence"));
 const book=verse.split(".")[0];
 if(!Object.hasOwn(catalog,book)){p.append(el("p","No indexed research collection for this source book. This does not mean no findings exist."));return p}
 const body=el("div");p.append(body);
 async function populate(){
  body.replaceChildren(el("p","Checking source-bound evidence…"));
  try{
   const model=await getModel(book,data),r=model.lookup(verse,source);
   if(r.state==="source-mismatch-or-unavailable"){body.replaceChildren(el("p","No matching evidence for this exact source edition and policy."));return}
   body.replaceChildren(el("p",model.size+" retained records in this collection · "+model.verseCount+" source verses. Lookup reuses admitted evidence without repeating the original sweep."));
   body.append(el("p",r.touching.length+" paths with occupants in this verse · "+r.crossing.length+" paths spanning this verse without an occupant."));
   if(r.state==="no-indexed-paths")body.append(el("p","No retained path touches or spans this verse. The collection is not an exhaustive search of all possible relationships."));
   for(const [label,paths] of [["Occupant evidence",r.touching],["Spanning context (no occupant in this verse)",r.crossing]]){
    if(!paths.length)continue;const details=el("details");details.open=label==="Occupant evidence";details.append(el("summary",label+" · "+paths.length));for(const path of paths)details.append(renderPath(path));body.append(details);
   }
   if(r.bookContext.length){const details=el("details");details.append(el("summary","Book-wide observations (not verse-level claims)"));for(const c of r.bookContext)details.append(el("p",c.target+" · "+c.count+" explicit whole-word occurrences in the supplied book. Replayed against loaded corpus; not an absence of all traversals."));body.append(details)}
   const provenance=el("details");provenance.append(el("summary","Source and verification limits"),el("p","Source blob "+model.source.blob),el("p","Original audit "+model.provenance.commit+" · "+model.provenance.auditPath+" · Git blob "+model.provenance.auditGitBlob),el("p","Catalog witnesses replayed against loaded book data. Metadata identifies the claimed edition; browser has not independently authenticated source bytes or audit commit. No statistical or theological inference. No private journal data is included."));body.append(provenance);
   body.append(button("Export this evidence collection",()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(model.exportCollection(),null,2)+"\n"],{type:"application/json"}));const a=el("a");a.href=url;a.download="atc-inherited-"+book+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}));
  }catch(e){body.replaceChildren(el("p","Evidence not admitted: "+e.message),button("Retry evidence check",populate))}
 }
 populate();return p;
}
globalThis.ATCInheritanceUI=Object.freeze({panel});
})();