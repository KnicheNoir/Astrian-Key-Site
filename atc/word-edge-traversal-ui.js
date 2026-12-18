(function(){
"use strict";
let evidence=null;
function clear(){evidence=null;$("edgeExport").disabled=true;$("edgeStatus").textContent="";$("edgeWitnesses").replaceChildren()}
for(const id of ["book","scope","chapter","first","lastChapter","last","edgeTarget","edgeSide","edgeDirection","edgeBoundary"])$(id).addEventListener(id==="edgeTarget"?"input":"change",clear);
$("load").addEventListener("click",clear);
$("edgeRun").onclick=()=>{
 clear();try{
  if(loading||!loadedTerritory||!rows.length)throw Error("Load a passage first.");
  const r=ATCWordEdges.scan(rows,$("edgeTarget").value.trim(),$("edgeSide").value,$("edgeDirection").value,$("edgeBoundary").value,ATC);
  evidence={...r,sources:sources.map(s=>({...s}))};
  $("edgeStatus").textContent=r.totalHits+" exact paths; "+r.samples.length+" witnesses displayed. "+r.counts.map(c=>c.edge+" / "+c.direction+": "+c.count).join(" · ")+(r.completeWitnesses?" · All witnesses retained.":" · Witness sample only.");
  for(const s of r.samples){
   const card=el("article");card.className="journalEntry";card.append(el("h3",s.edge+" letters · "+s.direction));
   for(const w of s.occupants){const p=el("p",w.c+" · "+w.verse+" letter "+w.letter+" · word "+w.word+" · "+w.sourceSpelling+" · verse gematria "+w.verseGematria);card.append(p)}
   $("edgeWitnesses").append(card);
  }
  $("edgeExport").disabled=false;
 }catch(e){$("edgeStatus").textContent=e.message}
};
$("edgeExport").onclick=()=>{if(!evidence||loading)return;const u=URL.createObjectURL(new Blob([JSON.stringify(evidence,null,2)+"\n"],{type:"application/json"}));const a=el("a");a.href=u;a.download="atc-word-edge-traversal.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
clear();
})();