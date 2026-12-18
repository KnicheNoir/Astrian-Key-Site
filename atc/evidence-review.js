(function(g){
"use strict";
const books=new Set("Gen Exod Lev Num Deut Josh Judg 1Sam 2Sam 1Kgs 2Kgs Isa Jer Ezek Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Ps Prov Job Song Ruth Lam Eccl Esth Dan Ezra Neh 1Chr 2Chr".split(" "));
const check=(x,m)=>{if(!x)throw Error(m)};
const own=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
function canonical(v,d=0){
 check(d<32,"Excess nesting");
 if(Array.isArray(v))return "["+v.map(x=>canonical(x,d+1)).join(",")+"]";
 if(v!==null&&typeof v==="object")return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k],d+1)).join(",")+"}";
 check(v===null||typeof v==="string"||typeof v==="boolean"||Number.isSafeInteger(v),"Invalid evidence value");return JSON.stringify(v);
}
function inspect(b){
 check(own(b,["schema","book","source","provenance","records"])&&b.schema==="atc.verse-inheritance/1"&&books.has(b.book),"Unsupported collection or book");
 check(own(b.source,["source","blob","policy","license"])&&own(b.provenance,["commit","auditGitBlob","auditPath"]),"Unexpected source or provenance fields");
 check(Array.isArray(b.records)&&b.records.length>0&&b.records.length<=10000,"Invalid collection size");
 for(const r of b.records){
  if(r?.kind==="book-null"){check(own(r,["kind","method","target","count"]),"Unexpected null fields");continue}
  check(r?.kind==="path"&&["signed-skip","word-edge"].includes(r.method),"Unsupported record");
  check(own(r,r.method==="signed-skip"?["kind","target","method","step","occupants"]:["kind","target","method","edge","direction","boundary","occupants"]),"Unexpected path fields");
  check(Array.isArray(r.occupants)&&r.occupants.every(x=>own(x,["c","verse","letter","word","wordLetter","verseGematria"])),"Unexpected witness fields");
 }
 return b.book;
}
function prepare(b,data,A,I){
 inspect(b);const model=I.admit(b,data,A),collection=model.exportCollection();
 check(canonical(b)===canonical(collection),"Collection differs from replay");
 const text=canonical(collection);
 return Object.freeze({collection,model,text,recordKeys:Object.freeze(collection.records.map(r=>canonical({book:collection.book,source:collection.source,record:r})))});
}
function queue(){
 const items=new Map();let size=0;
 function add(item){
  check(item&&typeof item.text==="string"&&item.model&&item.collection&&Array.isArray(item.recordKeys),"Prepared collection required");
  if(items.has(item.text))return "reused";
  check(items.size<20&&size+item.text.length<=5000000,"Session review queue limit");
  items.set(item.text,item);size+=item.text.length;return "added";
 }
 function remove(text){if(!items.has(text))return false;items.delete(text);size-=text.length;return true}
 function list(){return [...items.values()]}
 function summary(){const keys=new Set();let records=0;for(const x of items.values()){records+=x.recordKeys.length;for(const k of x.recordKeys)keys.add(k)}return {collections:items.size,records,uniqueRecords:keys.size,overlap:records-keys.size}}
 function lookup(verse,source){
  return list().filter(x=>x.collection.book===verse.split(".")[0]).map(x=>({item:x,result:x.model.lookup(verse,source)})).filter(x=>x.result.state!=="source-mismatch-or-unavailable");
 }
 return Object.freeze({add,remove,list,summary,lookup});
}
g.ATCReview=Object.freeze({canonical,inspect,prepare,queue});if(typeof module!=="undefined")module.exports=g.ATCReview;
})(globalThis);