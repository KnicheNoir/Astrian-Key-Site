(function journalCore(g){
"use strict";
const MAX=2500000, LIMIT=250;
const books=new Set("Gen Exod Lev Num Deut Josh Judg 1Sam 2Sam 1Kgs 2Kgs Isa Jer Ezek Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Ps Prov Job Song Ruth Lam Eccl Esth Dan Ezra Neh 1Chr 2Chr".split(" "));
const sections=new Set(["Tanakh","Torah","Prophets","Writings"]);
const schemas=new Set(["atc.els-sweep/1","atc.els-relational-path/1","atc.lexical-distance/1","atc.exodus-triplets/1","atc.investigation/0.3","atc.relationships/0.1","atc.lexical-observation/0.1","atc.translation-observation/1","atc.verse-profile/1"]);
function str(v,max,allowEmpty=false){if(typeof v!=="string"||v.length>max||(!allowEmpty&&!v.trim()))throw Error("Invalid journal text");return v}
function integer(v,max=100000){if(!Number.isSafeInteger(v)||v<1||v>max)throw Error("Invalid journal number");return v}
function coord(v){if(typeof v!=="string"||!/^([A-Za-z0-9]+)\.[1-9]\d*\.[1-9]\d*$/.test(v)||!books.has(v.split(".")[0]))throw Error("Invalid verse coordinate");return v}
function territory(t){
 if(t===null)return null;
 if(!t||!(books.has(t.book)||sections.has(t.book))||!["all","chapter","verse","range"].includes(t.scope)||(sections.has(t.book)&&t.scope!=="all"))throw Error("Invalid territory");
 const q={book:t.book,scope:t.scope,chapter:null,first:null,lastChapter:null,last:null};
 if(q.scope!=="all"){q.chapter=integer(t.chapter);if(q.scope!=="chapter")q.first=integer(t.first);if(q.scope==="range"){q.lastChapter=integer(t.lastChapter);q.last=integer(t.last);if(q.lastChapter<q.chapter||(q.lastChapter===q.chapter&&q.last<q.first))throw Error("Reversed range")}}
 const firstId=coord(t.firstId),lastId=coord(t.lastId),count=integer(t.count,100000);
 if(books.has(q.book)&&(firstId.split(".")[0]!==q.book||lastId.split(".")[0]!==q.book))throw Error("Book mismatch");
 if(q.scope==="verse"&&(count!==1||firstId!==`${q.book}.${q.chapter}.${q.first}`||lastId!==firstId))throw Error("Verse mismatch");
 if(q.scope==="range"&&(firstId!==`${q.book}.${q.chapter}.${q.first}`||lastId!==`${q.book}.${q.lastChapter}.${q.last}`))throw Error("Range mismatch");
 if(q.scope==="chapter"&&(!firstId.startsWith(`${q.book}.${q.chapter}.`)||!lastId.startsWith(`${q.book}.${q.chapter}.`)))throw Error("Chapter mismatch");
 if(!Array.isArray(t.sources)||!t.sources.length||t.sources.length>39)throw Error("Missing source identity");
 const sources=t.sources.map(s=>{if(!s||typeof s.blob!=="string"||!(/^[a-f0-9]{40}$|^[a-f0-9]{64}$/).test(s.blob))throw Error("Invalid source blob");return {source:str(s.source,1000),blob:s.blob,license:str(s.license,1000),policy:str(s.policy,2000)}});
 if(new Set(sources.map(s=>s.blob)).size!==sources.length)throw Error("Duplicate source blob");
 return {...q,firstId,lastId,count,sources};
}
function entry(e){
 if(!e||typeof e.id!=="string"||!(/^[a-zA-Z0-9_-]{16,80}$/).test(e.id)||typeof e.created!=="string"||!Number.isFinite(Date.parse(e.created))||new Date(e.created).toISOString()!==e.created)throw Error("Invalid entry identity");
 if(!["question","observation","null","counterexample"].includes(e.kind))throw Error("Invalid journal category");
 const t=territory(e.territory);
 let receipt=null;
 if(e.receipt!==null){
  if(!e.receipt||!(/^[a-f0-9]{64}$/).test(e.receipt.sha256))throw Error("Invalid receipt fingerprint");
  const raw=str(e.receipt.raw,1500000),parsed=JSON.parse(raw);
  if(!parsed||!schemas.has(parsed.schema)||parsed.schema!==e.receipt.schema)throw Error("Unsupported receipt schema");
  receipt={schema:parsed.schema,sha256:e.receipt.sha256,raw};
 }
 if(!t&&!receipt)throw Error("A source territory or evidence receipt is required");
 return {id:e.id,created:e.created,kind:e.kind,title:str(e.title,200),note:str(e.note,20000,true),territory:t,receipt};
}
function validate(j){
 if(!j||j.schema!=="atc.research-journal/1"||!Array.isArray(j.entries)||j.entries.length>LIMIT)throw Error("Unsupported or oversized journal");
 const entries=j.entries.map(entry);
 if(new Set(entries.map(e=>e.id)).size!==entries.length)throw Error("Duplicate journal entry");
 const result={schema:"atc.research-journal/1",entries};
 if(JSON.stringify(result).length>MAX)throw Error("Journal storage limit reached; export a backup before removing entries");
 return result;
}
function empty(){return {schema:"atc.research-journal/1",entries:[]}}
function merge(a,b){
 const left=validate(a),right=validate(b),entries=new Map(left.entries.map(e=>[e.id,e]));
 for(const e of right.entries){if(entries.has(e.id)&&JSON.stringify(entries.get(e.id))!==JSON.stringify(e))throw Error("Conflicting journal entry "+e.id);entries.set(e.id,e)}
 return validate({schema:left.schema,entries:[...entries.values()].sort((a,b)=>b.created.localeCompare(a.created)||a.id.localeCompare(b.id))});
}
function remove(j,id){const v=validate(j);if(!v.entries.some(e=>e.id===id))throw Error("Entry unavailable");return validate({...v,entries:v.entries.filter(e=>e.id!==id)})}
function sameTerritory(a,b){return JSON.stringify(territory(a))===JSON.stringify(territory(b))}
g.ATCJournal={empty,entry,territory,validate,merge,remove,sameTerritory,MAX,LIMIT};if(typeof module!=="undefined")module.exports=g.ATCJournal;
})(globalThis);
