(function(){
"use strict";
const A=ATCObservatory,$id=id=>document.getElementById(id),status=$id("observatoryStatus"),root=$id("observatoryContent");
let generation=0,model=null,busy=false;
const inputs=["observatoryManifest","observatoryReport","observatoryManifestPin","observatoryReportPin"];
const controlNames={letter_inventory:"Letter inventory",word_inventory:"Word inventory",morphology_slots:"Morphology slots"};
const featureNames={adjacent_difference_permille:"Adjacent difference",mirror_difference_permille:"Mirror difference",triangular_prefix_permille:"Triangular prefix"};
function clear(){generation++;model=null;busy=false;$id("observatoryLoad").disabled=false;$id("observatoryExport").disabled=true;root.replaceChildren();status.textContent="Choose a manifest and its matching report.";}
for(const id of inputs)$id(id).addEventListener("change",clear);
for(const id of ["observatoryManifestPin","observatoryReportPin"])$id(id).addEventListener("input",clear);
$id("observatoryClear").onclick=()=>{for(const id of inputs)$id(id).value="";clear()};
async function read(id,pinId){
 const file=$id(id).files[0],pin=$id(pinId).value.trim().toLowerCase();
 if(!file)throw Error("Choose both JSON files.");
 if(file.size>5000000)throw Error("JSON file exceeds 5 MB.");
 if(pin&&!/^[a-f0-9]{64}$/.test(pin))throw Error("Expected file fingerprint must be 64 hexadecimal characters.");
 const bytes=await file.arrayBuffer(),digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
 if(pin&&pin!==digest)throw Error("File fingerprint mismatch: "+id);
 return {value:JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes)),digest,pinMatched:!!pin};
}
function node(tag,value){const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);return n}
function table(headers,rows){
 const wrap=node("div");wrap.className="observatoryTableWrap";wrap.tabIndex=0;wrap.setAttribute("role","region");wrap.setAttribute("aria-label","Research evidence table");
 const t=node("table"),head=node("thead"),tr=node("tr");for(const h of headers){const th=node("th",h);th.scope="col";tr.append(th)}head.append(tr);t.append(head);
 const body=node("tbody");for(const r of rows){const tr=node("tr");for(const c of r)tr.append(node("td",c));body.append(tr)}t.append(body);wrap.append(t);return wrap;
}
const num=n=>n.toFixed(2),pval=n=>n.toPrecision(4);
function render(){
 root.replaceChildren();if(!model)return;
 const v=model.view;
 const intro=node("div");intro.className="observatorySummary";
 intro.append(node("h3",v.complete?"Completed supplier report":"Partial supplier report"),node("p",v.books.join(", ")+" · "+v.completedVerses+" / "+v.plannedVerses+" verses · "+v.completedShards+" / "+v.plannedShards+" shards · "+v.trials+" trials per eligible control"));
 intro.append(node("p",v.inferenceReady?v.adjustedBelow05+" / "+v.tests.length+" reported pooled tests have Holm-adjusted p < 0.05. This is a supplier-reported statistical result, not independently replicated.":"No confirmatory count displayed: partial report, incomplete test family, or unknown coverage."));
 intro.append(node("p","Holdout books in this experiment: "+(v.holdoutBooks.join(", ")||"none")));
 root.append(intro,node("h3","Coverage by control"),table(["Split","Control","Tested","Ineligible","Unknown"],v.coverage.map(x=>[x.split,controlNames[x.control],x.tested,x.ineligible,x.unknown])));
 const tests=v.tests.filter(t=>($id("observatorySplit").value==="all"||t.split===$id("observatorySplit").value)&&($id("observatoryControl").value==="all"||t.control===$id("observatoryControl").value));
 root.append(node("h3","Pooled statistics — conditional permutation nulls"),node("p","Observed and null means are in permille. Bars compare means on the same 0–1000 scale. Null min/max are reported simulated pooled extrema, not confidence intervals."));
 for(const t of tests){
  const card=node("article");card.className="observatoryTest";
  card.append(node("h4",featureNames[t.feature]+" · "+controlNames[t.control]+" · "+t.split));
  for(const [label,x,klass] of [["Observed",t.observed_mean,"observed"],["Null mean",t.null_mean,"null"]]){
   const row=node("div");row.className="observatoryBarRow";row.append(node("span",label+" "+num(x)));
   const track=node("div");track.className="observatoryBarTrack";const bar=node("div");bar.className=klass;bar.style.width=(x/10)+"%";track.append(bar);row.append(track);card.append(row);
  }
  card.append(node("p","Difference "+num(t.difference)+" · null extrema "+num(t.null_min_mean)+" to "+num(t.null_max_mean)+" · "+t.eligible_verses+" eligible verses"));
  card.append(node("p",v.inferenceReady?"Raw p "+pval(t.p_two_sided)+" · Holm p "+pval(t.p_holm):"Supplier raw p "+pval(t.p_two_sided)+" · supplier adjusted p "+pval(t.p_holm)+" (descriptive only)"));
  root.append(card);
 }
 if(!tests.length)root.append(node("p","No tests match the selected filters."));
 const details=node("details");details.append(node("summary","Evidence provenance and limits"),node("p",v.qualification),node("p","Experiment: "+v.experimentId),node("p","Engine: "+v.engine),node("p","Source commit: "+v.sourceCommit),node("p","Source archive SHA-256: "+v.sourceArchive),node("p","Text policy: "+v.policy),node("p","Reported record SHA-256 (not verified): "+v.recordsDigest),node("p","Manifest file SHA-256: "+model.manifestDigest+(model.manifestPinMatched?" · expected pin matched":" · fingerprinted only")),node("p","Report file SHA-256: "+model.reportDigest+(model.reportPinMatched?" · expected pin matched":" · fingerprinted only")),node("p","Not linked to ATC verse-level receipts: source equivalence and underlying per-verse records have not been verified. Morphology-slot constraints are not full syntax. No private journal data included."));
 root.append(details);
}
for(const id of ["observatorySplit","observatoryControl"])$id(id).onchange=render;
$id("observatoryLoad").onclick=async()=>{
 if(busy)return;clear();busy=true;const token=generation;$id("observatoryLoad").disabled=true;status.textContent="Checking source identities, coverage and statistics…";
 try{
  if(!globalThis.crypto?.subtle)throw Error("Local file fingerprinting requires HTTPS or localhost.");
  const [m,r]=await Promise.all([read("observatoryManifest","observatoryManifestPin"),read("observatoryReport","observatoryReportPin")]);
  const view=A.validate(m.value,r.value);
  if(token!==generation)return;
  model={view,manifestDigest:m.digest,reportDigest:r.digest,manifestPinMatched:m.pinMatched,reportPinMatched:r.pinMatched};
  render();$id("observatoryExport").disabled=false;status.textContent="Report internally consistent within supported schema. Source, shard and record bytes are not independently verified.";
 }catch(e){if(token===generation){model=null;root.replaceChildren();status.textContent=e.message}}
 finally{if(token===generation){busy=false;$id("observatoryLoad").disabled=false}}
};
$id("observatoryExport").onclick=()=>{
 if(!model||busy)return;
 const receipt={schema:"atc.observatory-report-view/1",...model,qualification:"Local read-only report view; not a verified research receipt or admission to AES knowledge inheritance."};
 const u=URL.createObjectURL(new Blob([JSON.stringify(receipt,null,2)+"\n"],{type:"application/json"}));const a=node("a");a.href=u;a.download="atc-observatory-report-view.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
};
clear();
})();