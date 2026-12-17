(function(g){
"use strict";
function build(rows,A){
 const ids=["Exod.14.19","Exod.14.20","Exod.14.21"];
 const lines=ids.map(id=>{const found=rows.filter(r=>r[0]===id);if(found.length!==1)throw Error("Required source verse missing or duplicated: "+id);const s=A.stream(found);if(s.length!==72)throw Error(id+" has "+s.length+" consonants; expected 72");return {id,gematria:A.gematria(s.map(x=>x.c).join("")),letters:s}});
 const final={"ך":"כ","ם":"מ","ן":"נ","ף":"פ","ץ":"צ"};
 const columns=Array.from({length:72},(_,i)=>{const occupants=[lines[0].letters[i],lines[1].letters[71-i],lines[2].letters[i]];return {column:i+1,sourceForm:occupants.map(x=>x.c).join(""),normalizedForm:occupants.map(x=>final[x.c]||x.c).join(""),gematria:A.gematria(occupants.map(x=>x.c).join("")),occupants}});
 return {schema:"atc.exodus-triplets/1",method:"Exodus 14:19–21; source consonants; forward/reverse/forward; normalized final forms separate",verses:lines.map(x=>({id:x.id,gematria:x.gematria,consonants:x.letters.map(y=>y.c).join("")})),columns};
}
g.ATCTriplets={build};if(typeof module!=="undefined")module.exports=g.ATCTriplets;
})(globalThis);
