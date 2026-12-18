(function(g){
"use strict";
const LIMIT=20000000, MAX_OFFSETS=64;
const fields=["letterForm","verse","word","letter","lemmaSegment","morphSegment"];
function predicate(p){
 if(p===null||p===undefined)return {};
 if(typeof p!=="object"||Array.isArray(p)||Object.keys(p).some(k=>!fields.includes(k)))throw Error("Unknown occurrence constraint");
 for(const [k,v] of Object.entries(p)){
  if(k==="word"||k==="letter"){if(!Number.isSafeInteger(v)||v<1)throw Error("Invalid coordinate");}
  else if(typeof v!=="string"||!v.length||v.length>128)throw Error("Invalid occurrence constraint");
 }
 if(p.letterForm!==undefined&&!/^[\u05d0-\u05ea]$/.test(p.letterForm))throw Error("Use one exact consonant");
 return {...p};
}
function accepts(x,p){
 return Object.entries(p).every(([k,v])=>k==="letterForm"?x.c===v:k==="lemmaSegment"?String(x.lemma).split("/").some(s=>s.trim()===v):k==="morphSegment"?String(x.morph).split("/").some(s=>s.trim()===v):x[k]===v);
}
// All roles are constraints on actual textual occurrences, not inferred meanings.
// An offset list is ordered, not a set: reversals and revisits are retained.
function traverse(rows,query,A,sampleLimit=250){
 if(!query||typeof query!=="object"||!Array.isArray(rows)||!rows.length)throw Error("Source selection and query required");
 const offsets=query.offsets;
 if(!Array.isArray(offsets)||offsets.length<2||offsets.length>MAX_OFFSETS||offsets[0]!==0||offsets.some(x=>!Number.isSafeInteger(x)||Math.abs(x)>1000000))throw Error("Supply 2–64 ordered offsets starting at zero");
 if(!Number.isSafeInteger(sampleLimit)||sampleLimit<0||sampleLimit>250)throw Error("Invalid witness limit");
 const origin=predicate(query.origin),terminal=predicate(query.terminal),through=(query.through??[]);
 if(!Array.isArray(through)||through.length>MAX_OFFSETS)throw Error("Invalid through constraints");
 const middle=through.map(x=>{if(!x||!Number.isSafeInteger(x.ordinal)||x.ordinal<2||x.ordinal>=offsets.length)throw Error("Through constraint must identify an interior path ordinal");return {ordinal:x.ordinal,predicate:predicate(x.predicate)}});
 const pattern=query.pattern??null;
 if(pattern!==null&&(typeof pattern!=="string"||pattern.length!==offsets.length||[...pattern].some(c=>c!=="?"&&A.letters(c)!==c)))throw Error("Pattern must be exact consonants or ? masks, one per ordinal");
 const books=new Map(), ids=new Set(), totals=new Map();
 for(const row of rows){const id=row[0],b=id.split(".")[0];if(ids.has(id))throw Error("Duplicate verse occurrence");ids.add(id);if(!books.has(b))books.set(b,[]);books.get(b).push(row);totals.set(id,A.gematria(row[1].map(w=>w[0]).join("")));}
 const countLetters=rows.reduce((n,r)=>n+r[1].reduce((s,w)=>s+A.letters(w[0]).length,0),0);
 if(countLetters*offsets.length>LIMIT)throw Error("Traversal exceeds bounded work budget; narrow the territory");
 let anchors=0,geometric=0,matches=0,bookCounts=[],samples=[],terminalForms=new Map();
 for(const [book,rs] of books){const a=A.stream(rs);let hitCount=0;
 for(let i=0;i<a.length;i++){if(!accepts(a[i],origin))continue;anchors++;
 const indices=offsets.map(o=>i+o);if(indices.some(k=>k<0||k>=a.length))continue;geometric++;
 const path=indices.map(k=>a[k]);if(!accepts(path.at(-1),terminal)||middle.some(m=>!accepts(path[m.ordinal-1],m.predicate))||(pattern!==null&&path.some((x,j)=>pattern[j]!=="?"&&pattern[j]!==x.c)))continue;
 matches++;hitCount++;const form=path.map(x=>x.c).join("");terminalForms.set(form,(terminalForms.get(form)||0)+1);
 if(samples.length<sampleLimit)samples.push({book,anchor:i+1,form,occupants:path.map((x,j)=>({...x,ordinal:j+1,offset:offsets[j],role:j===0?"origin":j===path.length-1?"terminal":"through",verseGematria:totals.get(x.verse)})),pathKey:JSON.stringify([book,path.map(x=>[x.verse,x.letter])])});
 }
 bookCounts.push({book,hits:hitCount});
 }
 return {schema:"atc.els-relational-path/1",query:{offsets:[...offsets],origin,through:middle,terminal,pattern},selection:rows.map(r=>r[0]),anchors,admissibleGeometry:geometric,matches,bookCounts,formCounts:[...terminalForms].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0).map(([form,count])=>({form,count})),samples,completeWitnesses:samples.length===matches,scope:"Offsets measured in selected book-local consonant stream; through refers only to visited ordinals; lexical/morphology constraints are source annotations, not verified semantic interpretations."};
}
g.ATCRelationalELS={traverse,accepts,LIMIT};if(g.ATC)g.ATC.traverse=traverse;if(typeof module!=="undefined")module.exports=g.ATCRelationalELS;
})(globalThis);
