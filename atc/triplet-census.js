(function(g){
"use strict";
const final={"ך":"כ","ם":"מ","ן":"נ","ף":"פ","ץ":"צ"};
const norm=s=>[...s].map(c=>final[c]||c).join("");
function scan(data,columns,A){
 const ids=new Map(),pairs=new Map();
 for(const c of columns){const t=norm(c.sourceForm);if(!ids.has(t))ids.set(t,[]);ids.get(t).push(c.column)}
 for(let i=0;i+1<columns.length;i++){const t=norm(columns[i].sourceForm+columns[i+1].sourceForm);if(!pairs.has(t))pairs.set(t,[]);pairs.get(t).push(i+1)}
 const forms=[...ids.keys()],nameCounts=Object.fromEntries(forms.map(x=>[x,0])),methods={word:0,els:0,first:0,last:0},steps={},examples=[],orderedPairs=[],geometry=[],top=[],expected={els:0,first:0,last:0},opportunities={els:0,first:0,last:0};
 const book=data.rows[0][0].split(".")[0],skip=new Set(["Exod.14.19","Exod.14.20","Exod.14.21"]);
 let verses=0,letters=0,words=0,allTripletLetters=0,anyVerses=0;
 const prepared=data.rows.map(([id,w])=>({id,words:w.map(x=>norm(A.letters(x[0]))),gematria:A.gematria(w.map(x=>x[0]).join(""))}));
 function probability(seq){const n=seq.length;if(n<3)return 0;const f={};for(const c of seq)f[c]=(f[c]||0)+1;let sum=0;for(const t of forms){const [a,b,c]=t;sum+=(f[a]||0)*Math.max(0,(f[b]||0)-(b===a?1:0))*Math.max(0,(f[c]||0)-(c===a?1:0)-(c===b?1:0))}return sum/(n*(n-1)*(n-2))}
 for(const r of prepared){if(skip.has(r.id))continue;verses++;words+=r.words.length;const s=r.words.join("");letters+=s.length;let hits=0,ex=0;
 const record=(t,method,step,positions)=>{methods[method]++;nameCounts[t]++;hits++;if(examples.length<25)examples.push({verse:r.id,gematria:r.gematria,target:t,columns:ids.get(t),method,step,positions})};
 let pos=0;for(const w of r.words){if(ids.has(w))record(w,"word",1,[pos+1,pos+2,pos+3]);pos+=w.length}
 const q=probability(s);
 for(let abs=1;abs<=5;abs++){const n=Math.max(0,s.length-2*abs);expected.els+=2*n*q;opportunities.els+=2*n;ex+=2*n*q;
  for(let i=0;i+2*abs<s.length;i++){const a=s[i],b=s[i+abs],c=s[i+2*abs],f=a+b+c,rev=c+b+a;
   if(ids.has(f)){record(f,"els",abs,[i+1,i+abs+1,i+2*abs+1]);steps[abs]=(steps[abs]||0)+1}
   if(ids.has(rev)){record(rev,"els",-abs,[i+2*abs+1,i+abs+1,i+1]);steps[-abs]=(steps[-abs]||0)+1}
   if(i+5*abs<s.length){let p="";for(let j=0;j<6;j++)p+=s[i+j*abs];for(const [t,step,first] of [[p,abs,i],[p.split("").reverse().join(""),-abs,i+5*abs]])if(pairs.has(t))orderedPairs.push({verse:r.id,gematria:r.gematria,target:t,columns:pairs.get(t),step,positions:Array.from({length:6},(_,j)=>first+j*step+1)})}
  }
 }
 for(const edge of ["first","last"]){const t=r.words.map(w=>edge==="first"?w[0]:w.at(-1)).join("");const n=Math.max(0,t.length-2);expected[edge]+=2*n*probability(t);opportunities[edge]+=2*n;
  for(let i=0;i+2<t.length;i++){const p=t.slice(i,i+3),v=p.split("").reverse().join("");if(ids.has(p))record(p,edge,1,[i+1,i+2,i+3]);if(ids.has(v))record(v,edge,-1,[i+3,i+2,i+1])}}
 if(hits)anyVerses++;
 // Descriptive ELS residual, not a selected significance statistic.
 if(ex>0){const obs=(()=>{let n=0;for(let k=1;k<=5;k++)for(let i=0;i+2*k<s.length;i++){const t=s[i]+s[i+k]+s[i+2*k];n+=Number(ids.has(t))+Number(ids.has(t.split("").reverse().join("")))}return n})();top.push({verse:r.id,gematria:r.gematria,letters:s.length,observed:obs,expected:ex,residual:obs-ex})}
 }
 for(let i=0;i+2<prepared.length;i++){const a=prepared.slice(i,i+3);if(a.some(x=>skip.has(x.id)||x.words.join("").length!==72))continue;const s=a.map(x=>x.words.join(""));const cols=Array.from({length:72},(_,j)=>s[0][j]+s[1][71-j]+s[2][j]);geometry.push({verses:a.map(x=>x.id),sameColumn:cols.filter((t,j)=>t===norm(columns[j].sourceForm)).length,inSet:cols.filter(t=>ids.has(t)).length})}
 top.sort((a,b)=>b.residual-a.residual||a.verse.localeCompare(b.verse));
 return {book,sourceBlob:data.blob,verses,words,letters,anyVerses,methods,steps,nameCounts,expected,opportunities,examples,orderedPairs,geometry,top:top.slice(0,5)};
}
g.ATCTripletCensus={scan,norm};if(typeof module!=="undefined")module.exports=g.ATCTripletCensus;
})(globalThis);