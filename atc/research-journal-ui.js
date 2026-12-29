(function(){
"use strict";
const J=ATCJournal,KEY="aes.atc.research-journal.v1";
let journal=J.empty(),baseline, busy=false,dirty=false;
const status=$("journalStatus"),list=$("journalEntries");
const controlIds=["journalAdd","journalOpen","journalSave","journalImport","journalExport","journalForget"];
function message(s){status.textContent=s}
function setBusy(value){busy=value;for(const id of controlIds)$(id).disabled=value;for(const b of list.querySelectorAll("button"))b.disabled=value}
function summary(e){return e.territory?e.territory.firstId+" – "+e.territory.lastId+" · "+e.territory.count+" verses":e.receipt.schema+" · attached receipt"}
async function sha(raw){
 if(!globalThis.crypto?.subtle)throw Error("Receipt fingerprinting requires a secure context.");
 const bytes=new TextEncoder().encode(raw);
 if(new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(bytes)!==raw)throw Error("Receipt contains invalid Unicode");
 const h=await crypto.subtle.digest("SHA-256",bytes);
 return Array.from(new Uint8Array(h),x=>x.toString(16).padStart(2,"0")).join("");
}
async function checked(value){
 const j=J.validate(value);
 for(const e of j.entries)if(e.receipt&&await sha(e.receipt.raw)!==e.receipt.sha256)throw Error("Receipt fingerprint mismatch: "+e.id);
 return j;
}
function render(){
 list.replaceChildren();
 $("journalCount").textContent=journal.entries.length+" / "+J.LIMIT+" entries · "+(dirty?"Unsaved session changes":"No unsaved session changes");
 if(!journal.entries.length){list.append(el("p","No investigations saved in this session."));return}
 for(const e of journal.entries){
  const card=el("article");card.className="journalEntry";
  card.append(el("small",e.kind+" · "+e.created),el("h3",e.title),el("p",summary(e)),el("p",e.note));
  if(e.receipt)card.append(el("small","Receipt SHA-256: "+e.receipt.sha256+" · byte integrity only; research not verified"));
  if(e.territory){const b=el("button","Reopen source territory");b.onclick=()=>act(async()=>{
   if(loading)throw Error("A passage is loading.");
   const t=e.territory;
   $("book").value=t.book;$("scope").value=t.scope;
   for(const [id,v] of [["chapter",t.chapter],["first",t.first],["lastChapter",t.lastChapter],["last",t.last]])if(v!==null)$(id).value=String(v);
   selectionChanged();await load();
   if(!loadedTerritory||!J.sameTerritory(t,loadedTerritory))throw Error("Current corpus does not reproduce the saved source territory. No investigation was run.");
   message("Source territory reopened. No investigation was run.");if(globalThis.ATCRevealInstrument)ATCRevealInstrument("territory",{block:"start"});else $("territory").scrollIntoView({block:"start"});
  });card.append(b);}
  const remove=el("button","Remove from journal");remove.onclick=()=>act(async()=>{
   if(!confirm("Remove this entry from the session journal? Save explicitly to update the session checkpoint."))return;
   journal=J.remove(journal,e.id);dirty=true;message("Removed from session. Session checkpoint unchanged until Save.");
  });card.append(remove);list.append(card);
 }
}
async function act(fn){if(busy)return;setBusy(true);try{await fn()}catch(e){message(e.message)}finally{render();setBusy(false);globalThis.ATCVerseConstellationUI?.render()}}
function readFile(input,max){const f=$(input).files[0];if(!f)throw Error("Choose a JSON file first.");if(f.size>max)throw Error("File exceeds the allowed size.");return f}
async function readUTF8(file){return new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer())}
$("journalAdd").onclick=()=>act(async()=>{
 const title=$("journalTitle").value,note=$("journalNote").value,kind=$("journalKind").value;
 const f=$("journalReceipt").files[0];let receipt=null,t=null;
 if(f){if(f.size>1500000)throw Error("Receipt exceeds 1.5 MB.");const raw=await readUTF8(f),parsed=JSON.parse(raw);receipt={raw,schema:parsed.schema,sha256:await sha(raw)};}
 else{if(loading||!loadedTerritory)throw Error("Load a Hebrew territory or attach an exported receipt first.");t=J.territory(loadedTerritory);}
 if(!globalThis.crypto?.randomUUID)throw Error("Journal identity requires a secure context.");
 const e=J.entry({id:crypto.randomUUID(),created:new Date().toISOString(),kind,title,note,territory:t,receipt});
 journal=J.merge(journal,{schema:"atc.research-journal/1",entries:[e]});dirty=true;
 $("journalTitle").value="";$("journalNote").value="";$("journalReceipt").value="";
 message("Added to the private session journal. Export a backup to retain it after this session.");
});
$("journalOpen").onclick=()=>act(async()=>{
 const raw=ATCPrivateStore.getItem(KEY);
 const saved=raw===null?J.empty():await checked(JSON.parse(raw));
 journal=J.merge(journal,saved);baseline=raw;dirty=raw!==JSON.stringify(journal)&&journal.entries.length>0;
 message(raw===null?"No stored session checkpoint. Session entries retained.":"Session checkpoint opened and merged. Attached receipt fingerprints checked; findings are not scientifically verified.");
});
$("journalSave").onclick=()=>act(async()=>{
 const current=ATCPrivateStore.getItem(KEY);
 if((baseline===undefined&&current!==null)||(baseline!==undefined&&current!==baseline))throw Error("A session checkpoint exists or changed elsewhere. Open it before saving; conflicts are never overwritten.");
 const verified=await checked(journal),raw=JSON.stringify(verified);
 if(ATCPrivateStore.getItem(KEY)!==current)throw Error("Session checkpoint changed during validation. Open it again.");
 ATCPrivateStore.setItem(KEY,raw);baseline=raw;dirty=false;
 message("Checkpoint created in page memory. Export a backup to retain it after closing this page.");
});
$("journalForget").onclick=()=>act(async()=>{
 if(!confirm("Delete the in-memory journal checkpoint? Session entries remain until the page closes or you remove them."))return;
 ATCPrivateStore.removeItem(KEY);baseline=null;dirty=journal.entries.length>0;message("Session checkpoint removed. Session journal retained.");
});
$("journalImport").onclick=()=>act(async()=>{
 const f=readFile("journalBackup",8000000),raw=await readUTF8(f),incoming=await checked(JSON.parse(raw));
 journal=J.merge(journal,incoming);dirty=true;$("journalBackup").value="";
 message("Backup merged into session. Duplicate IDs deduplicated; conflicts reject the entire merge. Export a backup to retain it after this session.");
});
$("journalExport").onclick=()=>act(async()=>{
 const value=await checked(journal),url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)+"\n"],{type:"application/json"}));
 const a=el("a");a.href=url;a.download="atc-research-journal.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 message("Backup export requested. It may contain private research; share only deliberately.");
});
globalThis.ATCJournalUI=Object.freeze({related:(verse,source)=>(globalThis.ATCVerseConstellation?.related(journal.entries,verse,source)||[]).map(e=>({kind:e.kind,title:e.title}))});
render();
})();