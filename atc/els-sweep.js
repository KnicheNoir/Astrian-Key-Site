(function(g){
"use strict";
const LIMIT=50000000;
function sweep(rows,target,min,max,direction,A,sampleLimit=250){
 if(typeof target!=="string"||target.length<2||target.length>32||A.letters(target)!==target)throw Error("Enter 2–32 exact Hebrew consonants.");
 if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||min<1||max<min||max>1000||!["both","forward","reverse"].includes(direction))throw Error("Choose a skip interval from 1 to 1000 and direction.");
 if(!Number.isSafeInteger(sampleLimit)||sampleLimit<0||sampleLimit>250)throw Error("Invalid sample limit");
 const books=new Map();
 for(const row of rows){const [id,words]=row,b=id.split(".")[0];if(!books.has(b))books.set(b,{parts:[],bounds:[],length:0});const x=books.get(b);const total=A.gematria(words.map(w=>w[0]).join(""));let pos=0;
 words.forEach((w,i)=>{const letters=A.letters(w[0]);if(!letters.length)return;x.bounds.push({start:x.length,end:x.length+letters.length,verse:id,verseStart:pos,word:i+1,lemma:w[1],morph:w[2],verseGematria:total});x.parts.push(letters);x.length+=letters.length;pos+=letters.length;});}
 if(!books.size)throw Error("Load a passage first.");
 let starts=0;
 for(const b of books.values()){b.text=b.parts.join("");delete b.parts;b.positions=[];for(let i=b.text.indexOf(target[0]);i>=0;i=b.text.indexOf(target[0],i+1))b.positions.push(i);starts+=b.positions.length;}
 const steps=[];for(let s=min;s<=max;s++){if(direction!=="reverse")steps.push(s);if(direction!=="forward")steps.push(-s);}
 const bound=starts*steps.length*target.length;if(bound>LIMIT)throw Error("Sweep exceeds bounded work budget. Narrow the passage or skip interval.");
 function occupant(b,k){let l=0,r=b.bounds.length;while(l<r){const m=(l+r)>>1;if(b.bounds[m].end<=k)l=m+1;else r=m;}const w=b.bounds[l];if(!w||k<w.start)throw Error("Coordinate index mismatch");return {c:b.text[k],verse:w.verse,letter:w.verseStart+k-w.start+1,word:w.word,wordLetter:k-w.start+1,lemma:w.lemma,morph:w.morph,verseGematria:w.verseGematria}}
 const counts=[],samples=[];let totalHits=0;
 for(const step of steps){let count=0;const byBook=[];for(const [book,b] of books){let hits=0;for(const i of b.positions){const end=i+(target.length-1)*step;if(end<0||end>=b.length)continue;let ok=true;for(let j=1;j<target.length;j++)if(b.text[i+j*step]!==target[j]){ok=false;break}if(!ok)continue;hits++;if(samples.length<sampleLimit)samples.push({book,step,occupants:Array.from({length:target.length},(_,j)=>occupant(b,i+j*step))});}count+=hits;byBook.push({book,count:hits});}counts.push({step,count,byBook});totalHits+=count;}
 return {schema:"atc.els-sweep/1",target,min,max,direction,selection:rows.map(r=>r[0]),counts,totalHits,sampleLimit,samples,completeCounts:true,completeWitnesses:samples.length===totalHits,workUpperBound:bound,method:"exact source consonants; book-local signed skips; counts include nulls; witness sample in skip/book/start order"};
}
g.ATCSweep={sweep,LIMIT};if(typeof module!=="undefined")module.exports=g.ATCSweep;
})(globalThis);
