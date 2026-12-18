(function(g){
"use strict";
function scan(rows,target,edge,direction,boundary,A,limit=250){
 if(typeof target!=="string"||target.length<2||target.length>32||A.letters(target)!==target)throw Error("Enter 2–32 exact Hebrew consonants.");
 if(!["first","last","both"].includes(edge)||!["forward","reverse","both"].includes(direction)||!["verse","book"].includes(boundary)||!Number.isSafeInteger(limit)||limit<0||limit>250)throw Error("Invalid word-edge traversal parameters.");
 const groups=new Map(),seen=new Set();
 for(const [verse,ws] of rows){
  if(seen.has(verse))throw Error("Duplicate verse");seen.add(verse);
  const book=verse.split(".")[0],key=boundary==="verse"?verse:book;
  if(!groups.has(key))groups.set(key,[]);
  const total=A.gematria(ws.map(w=>w[0]).join(""));let pos=0;
  ws.forEach((w,i)=>{const s=A.letters(w[0]);if(!s.length)throw Error("Word without consonants");
   groups.get(key).push({verse,word:i+1,sourceSpelling:w[0],consonants:s,start:pos+1,end:pos+s.length,lemma:w[1],morph:w[2],verseGematria:total});pos+=s.length;});
 }
 if(!groups.size)throw Error("Load a passage first.");
 const counts=[],samples=[];let totalHits=0;
 for(const side of edge==="both"?["first","last"]:[edge])for(const dir of direction==="both"?["forward","reverse"]:[direction]){
  let count=0;
  for(const words of groups.values())for(let i=0;i+target.length<=words.length;i++){
   const range=words.slice(i,i+target.length),ordered=dir==="reverse"?range.reverse():range;
   if(!ordered.every((w,j)=>(side==="first"?w.consonants[0]:w.consonants.at(-1))===target[j]))continue;
   count++;if(samples.length<limit)samples.push({edge:side,direction:dir,occupants:ordered.map(w=>({...w,c:side==="first"?w.consonants[0]:w.consonants.at(-1),letter:side==="first"?w.start:w.end,wordLetter:side==="first"?1:w.consonants.length}))});
  }
  counts.push({edge:side,direction:dir,count});totalHits+=count;
 }
 return {schema:"atc.word-edge-traversal/1",target,edge,direction,boundary,selection:rows.map(r=>r[0]),counts,totalHits,samples,completeCounts:true,completeWitnesses:samples.length===totalHits,qualification:"Consecutive source w-token boundaries; exact consonants; no inference of intentional encoding. Book scope may cross verse boundaries in the loaded contiguous territory."};
}
g.ATCWordEdges=Object.freeze({scan});if(typeof module!=="undefined")module.exports=g.ATCWordEdges;
})(globalThis);