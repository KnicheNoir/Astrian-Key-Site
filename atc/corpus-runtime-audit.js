(function(g){
"use strict";
const specs=[["תורה",50],["תורה",-50],["אור",1],["אור",-1]];
function auditBook(d,b,blob,A,N){
 if(blob!==b.derived||d.blob!==b.source||d.rows.length!==b.verses)throw Error("source metadata mismatch");
 const rows=d.rows,coords=[],chapters=new Map(),ids=new Set();let words=0,total=0,prev=[0,0];
 for(const row of rows){const id=N.parseId(row[0]);if(id.book!==b.book||ids.has(row[0])||id.chapter<prev[0]||(id.chapter===prev[0]&&id.verse<=prev[1])||!row[1].length)throw Error("verse identity/order");
 ids.add(row[0]);prev=[id.chapter,id.verse];chapters.set(id.chapter,(chapters.get(id.chapter)||0)+1);let pos=0,vg=0;
 for(let i=0;i<row[1].length;i++){const w=row[1][i];if(!Array.isArray(w)||w.length!==3||w.some(v=>typeof v!=="string"))throw Error("word shape "+row[0]);const cs=(w[0].match(/[\u05d0-\u05ea]/g)||[]).join("");if(!cs||cs!==A.letters(w[0]))throw Error("consonant mismatch");
 const desc=N.describeWord(row,i,A);if(desc.start!==pos+1||desc.end!==pos+cs.length||desc.consonants!==cs||desc.verse!==row[0]||desc.word!==i+1)throw Error("word identity");
 for(const c of cs)coords.push({c,verse:row[0],letter:++pos,word:i+1});vg+=desc.wordGematria;words++;}
 if(vg!==A.gematria(row[1].map(w=>w[0]).join("")))throw Error("verse value mismatch");total+=vg;}
 if(coords.length!==b.letters)throw Error("letter count mismatch");
 for(const [ch,count] of chapters)if(N.selectRows([d],{scope:"chapter",chapter:ch}).length!==count)throw Error("chapter selection");
 if(N.selectRows([d],{scope:"all"}).length!==rows.length)throw Error("whole book");
 const stream=coords.map(x=>x.c).join(""),matches=[];
 for(const [target,step] of specs){const actual=A.search(rows,target,step);let count=0;for(let i=0;i<stream.length;i++){let ok=true;for(let j=0;j<target.length;j++)if(stream[i+j*step]!==target[j]){ok=false;break}if(!ok)continue;
 const hit=actual[count++];if(!hit||hit.some((x,j)=>{const y=coords[i+j*step];return x.c!==y.c||x.verse!==y.verse||x.letter!==y.letter||x.word!==y.word}))throw Error("ELS witness mismatch");}
 if(count!==actual.length)throw Error("ELS count mismatch");matches.push(count);}
 return {book:b.book,blob,verses:rows.length,chapters:chapters.size,words,letters:coords.length,gematria:total,els:matches};
}
g.ATCAudit={auditBook,specs};if(typeof module!=="undefined")module.exports=g.ATCAudit;
})(globalThis);
