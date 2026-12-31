/* Local, bounded prediction over known vocabulary; exact articulation remains separate. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.ATCArticulation=api})(globalThis,function(){
"use strict";
const VOCAB=Object.freeze({
 englishLex:Object.freeze(["beginning","light","gold","water","earth","heaven","heavens","peace","word","wisdom","knowledge","understanding","day","night","life","spirit","create","creation","king","name","tree","fire","stone","house","love","truth"]),
 aesQuery:Object.freeze(["read","hebrew","dictionary","gematria","letters","patterns","distance","journal","art","music","evidence","sources","translation","triplets","tools","observatory"]),
 atcCommand:Object.freeze(["open","genesis","exodus","chapter","find","light","gold","water","compare","heavens","earth","show","gematria","journal","help","search","torah","skip","compass"])
});
const normalize=s=>String(s).normalize("NFC").toLowerCase();
const collapse=s=>Array.from(normalize(s)).filter((v,i,a)=>i===0||v!==a[i-1]).join("");
function distance(a,b){a=Array.from(a);b=Array.from(b);let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=0;i<a.length;i++){const next=[i+1];for(let j=0;j<b.length;j++)next.push(Math.min(next[j]+1,row[j+1]+1,row[j]+(a[i]!==b[j]?1:0)));row=next}return row[b.length]}
function candidates(field,raw,mode,learn={}){
 if(!Object.hasOwn(VOCAB,field)||!["prefix","trace"].includes(mode)||typeof raw!=="string"||!/^[a-z]{1,48}$/i.test(raw))return [];
 const q=normalize(raw);return VOCAB[field].flatMap(word=>{
  let score;if(mode==="prefix"){if(!word.startsWith(q)||word===q)return [];score=0}
  else {const a=collapse(q),b=collapse(word);if(a[0]!==b[0]||a.at(-1)!==b.at(-1))return [];score=distance(a,b);if(score>Math.min(2,Math.floor(b.length/3)))return []}
  const learned=Math.min(8,Math.max(0,Number(learn[field+":"+word])||0));
  return [{word,score,learned,reason:mode==="prefix"?"Vocabulary completion":score===0?"Matching key sequence":"Nearby key sequence"}]
 }).sort((a,b)=>a.score-b.score||b.learned-a.learned||a.word.length-b.word.length||a.word.localeCompare(b.word)).slice(0,4)
}
function accept(learn,field,word){if(!Object.hasOwn(VOCAB,field)||!VOCAB[field].includes(word))throw Error("Unknown vocabulary");const key=field+":"+word;return {...learn,[key]:Math.min(8,(Number(learn[key])||0)+1)}}
function replaceSelection(value,start,end,text,max=Infinity){if(typeof value!=="string"||typeof text!=="string"||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<start||end>value.length)throw Error("Invalid selection");const seg=typeof Intl.Segmenter==="function"?new Intl.Segmenter(undefined,{granularity:"grapheme"}):null;const bounds=seg?[...Array.from(seg.segment(value),x=>x.index),value.length]:Array.from(value).reduce((a,x)=>[...a,a.at(-1)+x.length],[0]);if(!bounds.includes(start)||!bounds.includes(end))throw Error("Place cursor between characters");const next=value.slice(0,start)+text+value.slice(end);if(next.length>max)throw Error("Field length limit reached");return {value:next,caret:start+text.length}}
function prefix(value,start,end){if(start!==end)return null;const m=value.slice(0,start).match(/[A-Za-z]+$/);if(!m||m[0].length>48||/[A-Za-z]/.test(value[start]||""))return null;return {raw:m[0],start:start-m[0].length,end:start}}
return Object.freeze({VOCAB,candidates,accept,replaceSelection,prefix,distance,collapse});
});
