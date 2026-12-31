/* Consecutive occurrence intervals: preserve ordered, book-local witnesses. */
(function(g,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else g.ATCGapDiscovery=api})(globalThis,function(){
"use strict";
function measure(rows,query,metric,A,D){
 const q=D.selector(query,A),key={word:"bookWord",letter:"bookLetter",verse:"bookVerse"}[metric];
 if(!key)throw Error("Choose a distance unit");
 const books=[];
 for(const [book,data] of D.index(rows,A)){
  const hits=data.words.filter(w=>D.matches(w,q)),gaps=[];
  for(let i=1;i<hits.length;i++){const a=hits[i-1],b=hits[i];gaps.push({from:{verse:a.verse,word:a.word,position:a[key]},to:{verse:b.verse,word:b.word,position:b[key]},gap:b[key]-a[key]})}
  books.push({book,occurrences:hits.length,gaps});
 }
 return {schema:"aes.atc.occurrence-gaps/1",query:q,metric,selection:rows.map(r=>r[0]),books,method:"Consecutive matching occurrences, forward start-to-start differences within each selected book stream. Zero verse gaps retained; word gaps are not intervening-word counts. No cross-book pairs."};
}
function primes(limit=100000){if(!Number.isSafeInteger(limit)||limit<3||limit>100000)throw Error("Unsupported prime bound");const composite=new Uint8Array(limit+1),p=[];for(let i=2;i<=limit;i++)if(!composite[i]){p.push(i);if(i*i<=limit)for(let j=i*i;j<=limit;j+=i)composite[j]=1}return p}
function analyze(xs){
 if(!Array.isArray(xs)||xs.some(n=>!Number.isSafeInteger(n)||n<0)||xs.length>500000)throw Error("Invalid gap sequence");
 const n=xs.length;if(!n)return {count:0,patterns:[],primeMatches:null};
 const sum=xs.reduce((a,b)=>a+b,0),patterns=[];
 if(n>=4){
  if(xs.every(x=>x===xs[0]))patterns.push("Constant spacing");
  const d=xs[1]-xs[0];if(d!==0&&xs.every((x,i)=>i===0||x-xs[i-1]===d))patterns.push("Arithmetic progression (difference "+d+")");
  if(xs[0]>0&&xs[1]>0&&xs[0]!==xs[1]&&xs.every((x,i)=>i===0||BigInt(x)*BigInt(xs[0])===BigInt(xs[i-1])*BigInt(xs[1])))patterns.push("Geometric progression (ratio "+xs[1]+"/"+xs[0]+")");
  if(n>=5&&xs.some(x=>x!==0)&&xs.every((x,i)=>i<2||x===xs[i-1]+xs[i-2]))patterns.push("Additive recurrence (sum of previous two)");
  for(let k=2;k<=Math.min(16,Math.floor(n/2));k++)if(xs.every((x,i)=>x===xs[i%k])){patterns.push("Repeating block of length "+k);break}
 }
 let primeMatches=null;
 if(n>=4){
  const p=primes(),g=p.slice(1).map((x,i)=>x-p[i]),starts=[];let count=0;
  for(let i=0;i+n<=g.length;i++){let j=0;while(j<n&&xs[j]===g[i+j])j++;if(j===n){count++;if(starts.length<10)starts.push(p[i])}}
  primeMatches={limit:100000,windows:Math.max(0,g.length-n+1),count,starts};
 }
 return {count:n,mean:sum/n,min:xs.reduce((a,b)=>Math.min(a,b),Infinity),max:xs.reduce((a,b)=>Math.max(a,b),-Infinity),patterns,primeMatches};
}
function intent(s){s=String(s).toLowerCase();if(/\b(science|scientific|practical|application|applications|elsewhere|mathematics|mathematical|sequence|pattern|similar|prime|compare|where|other)\b/.test(s))return "compare";return null}
function editSelection(value,start,end,action,limit=Infinity){
 const bounds=typeof Intl.Segmenter==="function"?[...Array.from(new Intl.Segmenter(undefined,{granularity:"grapheme"}).segment(value),x=>x.index),value.length]:Array.from(value).reduce((a,x)=>[...a,a.at(-1)+x.length],[0]);
 if(!bounds.includes(start)||!bounds.includes(end)||start>end)throw Error("Invalid character boundary");
 let text="";if(action==="delete"){if(start===end)end=bounds.find(x=>x>end)??end}else if(action==="enter")text="\n";else throw Error("Unknown operator");
 const next=value.slice(0,start)+text+value.slice(end);if(next.length>limit)throw Error("Field length limit reached");return {value:next,caret:start+text.length}
}
return Object.freeze({measure,analyze,primes,intent,editSelection});
});
