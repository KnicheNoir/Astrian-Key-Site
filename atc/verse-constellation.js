(function(g){
"use strict";
const alphabet="אבגדהוזחטיכלמנסעפצקרשת",values=[1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,200,300,400];
const val=new Map([...alphabet].map((c,i)=>[c,values[i]]));
for(const [c,v] of [["ך",20],["ם",40],["ן",50],["ף",80],["ץ",90]])val.set(c,v);
const coord=/^[A-Za-z0-9]+\.[1-9]\d*\.[1-9]\d*$/;
function triangular(n){if(!Number.isSafeInteger(n)||n<1)return null;const k=Math.floor(Math.sqrt(2*n));return k*(k+1)/2===n?k:null}
function factors(n){const p=[];for(let i=1;i*i<=n;i++)if(n%i===0)p.push([i,n/i]);return p}
function group(words,key){const m=new Map();for(const w of words){const k=w[key];if(!m.has(k))m.set(k,[]);m.get(k).push(w.ordinal)}return [...m].filter(([,a])=>a.length>1).map(([value,ordinals])=>({value,ordinals}));}
function profile(row){
 if(!Array.isArray(row)||!coord.test(row[0])||!Array.isArray(row[1])||!row[1].length)throw Error("Expected a source verse");
 let position=0,total=0;const words=[],prefixes=[];
 for(const w of row[1]){
  if(!Array.isArray(w)||typeof w[0]!=="string")throw Error("Invalid source word");
  const consonants=[...w[0]].filter(c=>val.has(c)).join("");
  if(!consonants)throw Error("Source word has no Hebrew consonants");
  const gematria=[...consonants].reduce((s,c)=>s+val.get(c),0),start=position+1;
  position+=consonants.length;total+=gematria;
  words.push({ordinal:words.length+1,sourceSpelling:w[0],consonants,lemma:String(w[1]??""),morph:String(w[2]??""),start,end:position,gematria,triangularIndex:triangular(gematria)});
  const k=triangular(total);if(k!==null)prefixes.push({throughWord:words.length,throughLetter:position,value:total,triangularIndex:k});
 }
 return {verse:row[0],letters:position,gematria:total,wordCount:words.length,triangularIndex:triangular(total),factorPairs:factors(total),words,prefixes,repeatedForms:group(words,"consonants"),equalValues:group(words,"gematria")};
}
function sameSource(a,b){return Boolean(a&&b&&["source","blob","license","policy"].every(k=>typeof a[k]==="string"&&a[k]===b[k]));}
function parts(id){return id.split(".").slice(1).map(Number)}
function cmp(a,b){const x=parts(a),y=parts(b);return x[0]-y[0]||x[1]-y[1]}
function related(entries,verse,source){
 if(!coord.test(verse)||!source)return [];
 const book=verse.split(".")[0];
 return entries.filter(e=>{const t=e.territory;return t&&t.book===book&&Array.isArray(t.sources)&&t.sources.length===1&&sameSource(t.sources[0],source)&&coord.test(t.firstId)&&coord.test(t.lastId)&&t.firstId.split(".")[0]===book&&t.lastId.split(".")[0]===book&&cmp(t.firstId,verse)<=0&&cmp(verse,t.lastId)<=0;});
}
function observation(row,source){
 if(!source||!sameSource(source,source)||!/^[0-9a-f]{40}$|^[0-9a-f]{64}$/.test(source.blob))throw Error("Source identity required");
 return {schema:"atc.verse-profile/1",source:{source:source.source,blob:source.blob,license:source.license,policy:source.policy},policy:"Hebrew consonants, standard gematria including final forms; source word boundaries retained",profile:profile(row),qualification:"Exact descriptive observations, not statistical significance or proof of intentional encoding."};
}
g.ATCVerseConstellation=Object.freeze({profile,related,observation,triangular});if(typeof module!=="undefined")module.exports=g.ATCVerseConstellation;
})(globalThis);