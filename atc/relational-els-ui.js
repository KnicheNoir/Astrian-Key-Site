(function(){
"use strict";let evidence=null;
function reset(){evidence=null;$("relExport").disabled=true;for(const id of ["relForms","relWitnesses"])$(id).replaceChildren();$("relStatus").textContent="";}
for(const id of ["relOffsets","relPattern","relOrigin","relOrdinal","relThrough","relTerminal"])$(id).addEventListener("input",reset);
for(const id of ["book","scope","chapter","first","lastChapter","last","load"])$(id).addEventListener(id==="load"?"click":"change",reset);
$("relRun").onclick=()=>{reset();try{
 if(loading||!rows.length)throw Error("Load a passage first.");
 const pieces=$("relOffsets").value.split(",").map(x=>x.trim());if(pieces.some(x=>!/^[-+]?\d+$/.test(x)))throw Error("Enter comma-separated integer offsets.");
 const o=$("relOrigin").value.trim(),t=$("relTerminal").value.trim(),mid=$("relThrough").value.trim();
 const q={offsets:pieces.map(Number),pattern:$("relPattern").value.trim()||null,origin:o?{lemmaSegment:o}:{},terminal:t?{lemmaSegment:t}:{},through:mid?[{ordinal:Number($("relOrdinal").value),predicate:{letterForm:mid}}]:[]};
 const r=ATC.traverse(rows,q,ATC,100);evidence={...r,sources};$("relStatus").textContent=r.matches+" matching paths · "+r.anchors+" candidate origins · "+r.admissibleGeometry+" geometrically admissible · "+r.formCounts.length+" distinct forms. Complete counts; "+(r.completeWitnesses?"complete witnesses":"sampled witnesses")+".";
 for(const x of r.formCounts.slice(0,100))$("relForms").append(el("p",x.form+" · "+x.count+" paths"));
 for(const s of r.samples){const div=el("div");div.append(el("strong",s.form));for(const x of s.occupants)div.append(el("p",x.role+" · "+x.ordinal+" · "+x.c+" · "+x.verse+" letter "+x.letter+" word "+x.word+" · annotation "+x.lemma+" · full verse "+x.verseGematria));$("relWitnesses").append(div);}
 $("relExport").disabled=false;
 }catch(e){$("relStatus").textContent=e.message;}};
$("relExport").onclick=()=>{if(!evidence)return;const u=URL.createObjectURL(new Blob([JSON.stringify(evidence,null,2)+"\n"],{type:"application/json"}));const a=el("a");a.href=u;a.download="atc-relational-els.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
})();
