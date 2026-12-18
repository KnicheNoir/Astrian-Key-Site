(function(){
"use strict";
let current=null,generation=0;
const out=$("translationStatus"), button=$("translationExport");
function show(){
 const reader=$("reader");
 for(const node of reader.querySelectorAll(".translationVerse"))node.remove();
 button.disabled=true;
 if(!current){out.textContent="No translation edition loaded.";return}
 const {model,identity}=current;
 if(loading||!rows.length){out.textContent="Edition loaded. Load Hebrew territory to compare.";return}
 try{
  const c=ATCTranslation.coverage(model,rows);
  out.textContent=model.edition.title+" · "+model.edition.credit+" · "+model.edition.license+" · "+c.reviewed.length+" reviewed-label, "+c.proposed.length+" proposed, "+c.missing.length+" missing of "+c.selected+" selected verses. Imported alignment; not independently verified. SHA-256 "+identity.sha256+" ("+(identity.pinMatched?"supplied pin matched":"fingerprinted only")+")";
  const selected=rows.slice(page*100,page*100+100);
  Array.from(reader.children).forEach((node,i)=>{
   const r=selected[i];if(!r)return;
   const t=model.index.get(r[0]),p=el("div");p.className="translationVerse";p.dir="auto";
   if(t){p.append(el("small",model.edition.title+" · "+t.sourceRef+" · "+t.alignment+" alignment (supplier label)"),el("p",t.text));if(t.note)p.append(el("small","Alignment note: "+t.note));}
   else p.append(el("small","No translation aligned to "+r[0]+" in this edition."));
   node.append(p);
  });
  button.disabled=false;
 }catch(e){out.textContent=e.message}
}
function clear(){generation++;current=null;show()}
$("translationFile").onchange=clear;
$("translationPin").oninput=clear;
$("translationClear").onclick=()=>{$("translationFile").value="";$("translationPin").value="";clear()};
$("translationImport").onclick=async()=>{
 clear();const token=generation;
 try{
  const f=$("translationFile").files[0],pin=$("translationPin").value.trim().toLowerCase();
  if(!f)throw Error("Select an alignment JSON file.");
  if(f.size>20000000)throw Error("Translation import exceeds 20 MB.");
  if(pin&&!/^[0-9a-f]{64}$/.test(pin))throw Error("Expected SHA-256 must be 64 hexadecimal characters.");
  if(!globalThis.crypto?.subtle)throw Error("Translation fingerprinting requires HTTPS or localhost.");
  out.textContent="Reading and validating edition…";
  const bytes=await f.arrayBuffer(),hash=await crypto.subtle.digest("SHA-256",bytes);
  const sha256=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
  if(pin&&pin!==sha256)throw Error("Translation package SHA-256 mismatch.");
  const model=ATCTranslation.validate(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes)));
  if(token!==generation)return;
  current={model,identity:{sha256,pinMatched:Boolean(pin),filename:f.name,bytes:bytes.byteLength}};
  show();
 }catch(e){if(token===generation){current=null;out.textContent=e.message;button.disabled=true}}
};
button.onclick=()=>{
 if(!current||loading||!rows.length)return;
 const record=ATCTranslation.evidence(current.model,rows,sources,current.identity);
 const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)+"\n"],{type:"application/json"}));
 const a=el("a");a.href=url;a.download="atc-translation-evidence.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
globalThis.ATCTranslationUI={render:show};
for(const id of ["book","scope","chapter","first","lastChapter","last","load"])$(id).addEventListener(id==="load"?"click":"change",()=>{button.disabled=true;if(current)out.textContent="Translation coverage will update after the Hebrew passage loads."});
show();
})();