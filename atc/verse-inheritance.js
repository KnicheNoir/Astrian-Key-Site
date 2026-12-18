(function(g){
"use strict";
const SCHEMA="atc.verse-inheritance/1",MAX=10000;
const assert=(v,m)=>{if(!v)throw Error(m)};
const hex=(v,n)=>typeof v==="string"&&v.length===n&&/^[a-f0-9]+$/.test(v);
const idOK=v=>typeof v==="string"&&/^[A-Za-z0-9]+\.[1-9]\d*\.[1-9]\d*$/.test(v);
const sourceKeys=["source","blob","policy","license"];
const sourceOf=s=>Object.fromEntries(sourceKeys.map(k=>[k,s[k]]));
const sameSource=(a,b)=>!!a&&!!b&&sourceKeys.every(k=>typeof a[k]==="string"&&a[k]===b[k]);
function freeze(o){if(o&&typeof o==="object"&&!Object.isFrozen(o)){for(const v of Object.values(o))freeze(v);Object.freeze(o)}return o}
function admit(bundle,data,A){
 assert(bundle&&bundle.schema===SCHEMA&&typeof bundle.book==="string","Unsupported evidence collection");
 assert(data&&Array.isArray(data.rows)&&data.rows.length>0&&sameSource(bundle.source,data)&&hex(data.blob,40),"Source edition or policy mismatch");
 const p=bundle.provenance;
 assert(p&&hex(p.commit,40)&&hex(p.auditGitBlob,40)&&typeof p.auditPath==="string"&&/^atc\/audit\/[a-z0-9-]+\.json$/.test(p.auditPath),"Invalid provenance");
 assert(Array.isArray(bundle.records)&&bundle.records.length<=MAX,"Invalid evidence collection size");
 const verseOrder=[],verseMap=new Map(),letterMap=new Map(),wordMap=new Map(),allLetters=[],allWords=[];
 for(const [id,ws] of data.rows){
  assert(idOK(id)&&id.split(".")[0]===bundle.book&&!verseMap.has(id),"Invalid corpus territory");
  const v={id,index:verseOrder.length,gematria:A.gematria(ws.map(w=>w[0]).join("")),start:allLetters.length,end:0};
  verseOrder.push(id);verseMap.set(id,v);let pos=0;
  ws.forEach((w,i)=>{const s=A.letters(w[0]);assert(s.length>0,"Empty source word");
   const word={index:allWords.length,verse:id,ordinal:i+1,sourceSpelling:w[0],start:pos+1,end:pos+s.length};allWords.push(word);wordMap.set(id+":"+(i+1),word);
   [...s].forEach((c,j)=>{const x={index:allLetters.length,c,verse:id,letter:++pos,word:i+1,wordLetter:j+1,sourceSpelling:w[0],verseGematria:v.gematria};allLetters.push(x);letterMap.set(id+":"+pos,x);});
  });v.end=allLetters.length-1;
 }
 const records=[],keys=new Set(),touch=new Map(),cross=new Map(),scope=[];
 function push(map,k,r){if(!map.has(k))map.set(k,[]);map.get(k).push(r)}
 for(const r of bundle.records){
  assert(r&&typeof r.target==="string"&&r.target.length>=2&&r.target.length<=32&&A.letters(r.target)===r.target,"Invalid target");
  let record,key;
  if(r.kind==="path"){
   assert(Array.isArray(r.occupants)&&r.occupants.length===r.target.length,"Invalid path length");
   const occ=r.occupants.map((x,i)=>{assert(x&&idOK(x.verse)&&Number.isSafeInteger(x.letter),"Invalid coordinate");const a=letterMap.get(x.verse+":"+x.letter);
    assert(a&&a.c===r.target[i]&&x.c===a.c&&x.word===a.word&&x.wordLetter===a.wordLetter&&x.verseGematria===a.verseGematria,"Path witness does not match source");return {...a};});
   let traversal;
   if(r.method==="signed-skip"){
    assert(Number.isSafeInteger(r.step)&&r.step!==0&&occ.every((x,i)=>x.index===occ[0].index+i*r.step),"Inconsistent signed skip");
    traversal={method:r.method,step:r.step};
   }else if(r.method==="word-edge"){
    assert(["first","last"].includes(r.edge)&&["forward","reverse"].includes(r.direction)&&["verse","book"].includes(r.boundary),"Invalid word traversal");
    const words=occ.map(x=>wordMap.get(x.verse+":"+x.word));
    assert(words.every((w,i)=>w&&w.index===words[0].index+i*(r.direction==="forward"?1:-1)&&occ[i].letter===(r.edge==="first"?w.start:w.end)),"Not consecutive word edges");
    assert(r.boundary!=="verse"||occ.every(x=>x.verse===occ[0].verse),"Verse boundary violated");
    traversal={method:r.method,edge:r.edge,direction:r.direction,boundary:r.boundary};
   }else throw Error("Unsupported traversal");
   key=JSON.stringify([r.target,traversal,occ.map(x=>[x.verse,x.letter])]);
   record={kind:"path",target:r.target,...traversal,occupants:occ.map(({index,...x})=>x),evidenceStatus:"source-replayed",significance:"not-evaluated"};
   const verses=new Set(occ.map(x=>x.verse));const indices=occ.map(x=>verseMap.get(x.verse).index);
   for(const v of verses)push(touch,v,record);
   for(let i=Math.min(...indices);i<=Math.max(...indices);i++)if(!verses.has(verseOrder[i]))push(cross,verseOrder[i],record);
  }else if(r.kind==="book-null"){
   assert(r.method==="explicit-word"&&r.count===0,"Unsupported null claim");
   assert(!allWords.some(w=>A.letters(w.sourceSpelling)===r.target),"Explicit-word null contradicted");
   key=JSON.stringify([r.kind,r.method,r.target]);record={kind:r.kind,method:r.method,target:r.target,count:0,scope:"complete supplied book",evidenceStatus:"source-replayed",significance:"not-evaluated"};scope.push(record);
  }else throw Error("Unsupported evidence kind");
  assert(!keys.has(key),"Duplicate evidence identity");keys.add(key);records.push(record);
 }
 freeze(records);freeze(scope);const source=freeze(sourceOf(data)),provenance=freeze({...p});
 return Object.freeze({book:bundle.book,source,provenance,size:records.length,verseCount:verseOrder.length,lookup:(verse,s)=>{
  if(!sameSource(source,s)||!verseMap.has(verse))return freeze({state:"source-mismatch-or-unavailable",touching:[],crossing:[],bookContext:[]});
  const a=touch.get(verse)||[],b=cross.get(verse)||[];
  return freeze({state:a.length||b.length?"observations-present":"no-indexed-paths",touching:a.slice(),crossing:b.slice(),bookContext:scope.slice()});
 },exportCollection:()=>freeze({schema:SCHEMA,book:bundle.book,source,provenance,records:records.map(r=>r.kind==="path"?{kind:r.kind,target:r.target,method:r.method,...(r.method==="signed-skip"?{step:r.step}:{edge:r.edge,direction:r.direction,boundary:r.boundary}),occupants:r.occupants.map(({c,verse,letter,word,wordLetter,verseGematria})=>({c,verse,letter,word,wordLetter,verseGematria}))}:{kind:r.kind,target:r.target,method:r.method,count:r.count})})});
}
g.ATCInheritance=Object.freeze({admit,sameSource});if(typeof module!=="undefined")module.exports=g.ATCInheritance;
})(globalThis);