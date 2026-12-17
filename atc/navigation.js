(function(g){
"use strict";
function positive(v,name){if(typeof v==="string"&&!/^[1-9]\d*$/.test(v))throw Error("Invalid "+name);const n=Number(v);if(!Number.isSafeInteger(n)||n<1)throw Error("Invalid "+name);return n}
function parseId(id){const p=/^([A-Za-z0-9]+)\.([1-9]\d*)\.([1-9]\d*)$/.exec(id);if(!p)throw Error("Invalid source verse identifier");return {book:p[1],chapter:positive(p[2],"chapter"),verse:positive(p[3],"verse")}}
function selectRows(datasets,selection){
 if(!Array.isArray(datasets)||!datasets.length)throw Error("No source data");
 if(!["verse","chapter","range","all"].includes(selection.scope))throw Error("Unknown selection scope");
 const all=datasets.flatMap(d=>d.rows);
 if(!all.length)throw Error("No source verses");
 if(selection.scope==="all")return all;
 if(datasets.length!==1)throw Error("Choose a single book for chapter or verse ranges");
 const ch=positive(selection.chapter,"first chapter"),book=parseId(all[0][0]).book;
 if(selection.scope==="chapter"){const out=all.filter(r=>parseId(r[0]).chapter===ch);if(!out.length)throw Error("Chapter not present in this source edition");return out}
 const first=positive(selection.first,"first verse"),lastCh=selection.scope==="range"?positive(selection.lastChapter,"last chapter"):ch,last=selection.scope==="range"?positive(selection.last,"last verse"):first;
 const start=all.findIndex(r=>r[0]===book+"."+ch+"."+first),end=all.findIndex(r=>r[0]===book+"."+lastCh+"."+last);
 if(start<0||end<0)throw Error("One or both verse endpoints are absent in this edition");
 if(end<start)throw Error("Range ends before it starts");
 return all.slice(start,end+1);
}
function describeWord(row,index,engine){
 const [verse,words]=row;if(!Number.isInteger(index)||index<0||index>=words.length)throw Error("Unknown word occurrence");
 const w=words[index],prefix=words.slice(0,index).reduce((n,x)=>n+engine.letters(x[0]).length,0),consonants=engine.letters(w[0]);
 return {verse,word:index+1,sourceSpelling:w[0],displaySpelling:w[0].replaceAll("/",""),consonants,start:prefix+1,end:prefix+consonants.length,lemma:w[1],morph:w[2],lexicalIds:[...new Set(String(w[1]).split("/").map(s=>/^\s*(\d+)(?:\s+[a-z])?\s*$/i.exec(s)?.[1]).filter(Boolean))],wordGematria:engine.gematria(w[0]),verseGematria:engine.gematria(words.map(x=>x[0]).join(""))};
}
g.ATCNavigation={selectRows,describeWord,parseId};if(typeof module!=="undefined")module.exports=g.ATCNavigation;
})(globalThis);
