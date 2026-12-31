/* Shared English-first research requests, independent of DOM and transport. */
(function(g,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else g.ATCResearch=api})(globalThis,function(){
"use strict";
const alphabet="אבגדהוזחטיכלמנסעפצקרשת",names=["Aleph","Bet","Gimel","Dalet","He","Vav","Zayin","Het","Tet","Yod","Kaf","Lamed","Mem","Nun","Samekh","Ayin","Pe","Tsadi","Qof","Resh","Shin","Tav"];
const letters=Object.freeze(Object.assign(Object.fromEntries([...alphabet].map((x,i)=>[x,names[i]])),{"ך":"Final Kaf","ם":"Final Mem","ן":"Final Nun","ף":"Final Pe","ץ":"Final Tsadi"}));
const terms=Object.freeze([
{aliases:["earth","land","eretz"],id:"776",form:"ארץ",label:"Eretz — earth, land, territory"},
{aliases:["ground","soil","adamah"],id:"127",form:"אדמה",label:"Adamah — soil, ground"},
{aliases:["heaven","heavens","sky","shamayim"],id:"8064",form:"שמים",label:"Shamayim — heavens, sky"},
{aliases:["expanse","firmament","raqia"],id:"7549",form:"רקיע",label:"Raqia — expanse, firmament"},
{aliases:["god","elohim"],id:"430",form:"אלהים",label:"Elohim — God, gods (context dependent)"},
{aliases:["aleph tav","aleph-tav","et"],id:"853",form:"את",label:"Et — direct-object marker in H853; exact spelling has other grammatical roles"},
{aliases:["water","waters","mayim"],id:"4325",form:"מים",label:"Mayim — water"},
{aliases:["dust","afar"],id:"6083",form:"עפר",label:"Afar — dust, loose earth"},
{aliases:["field","sadeh"],id:"7704",form:"שדה",label:"Sadeh — field"},
{aliases:["dry land","yabashah"],id:"3004",form:"יבשה",label:"Yabashah — dry land"}
]);
function spell(text){return [...String(text)].filter(c=>Object.hasOwn(letters,c)).map(c=>letters[c]).join("–")}
function describe(form,lemma=""){const s=String(form),ids=String(lemma).split("/").map(x=>x.match(/^\d+/)?.[0]);const known=terms.find(t=>ids.includes(t.id))||(!lemma?terms.find(t=>t.form===s||s==="ה"+t.form):null);return (known?known.label+"; ":"")+"letter spelling: "+(spell(s)||"unavailable")}
function keyLabel(key){const [mode,v]=String(key).split(":");if(mode==="base"){const t=terms.find(t=>t.id===v);return "H"+v+(t?" — "+t.label:" (dictionary identifier)")};if(mode==="form")return v+" ("+describe(v)+")";return String(key)}
function resolve(input,A,D){const text=String(input).trim();if(!text||text.length>400)throw Error("Enter one to eight terms");const chunks=text.split(/[,;]+/).map(s=>s.trim()).filter(Boolean);const tokens=chunks.flatMap(s=>terms.some(t=>t.aliases.includes(s.toLowerCase()))?[s]:s.split(/\s+/));if(tokens.length>8)throw Error("At most eight terms");const q=[],labels=[];for(const token of tokens){const t=terms.find(t=>t.aliases.includes(token.toLowerCase()));let x;if(t){x={mode:t.id==="853"&&token.toLowerCase()!=="et"?"form":"base",value:t.id==="853"&&token.toLowerCase()!=="et"?t.form:t.id};labels.push(t.label+(x.mode==="form"?" (exact spelling)":" (all annotated forms)"))}else if(/^H\d+$/i.test(token)){x={mode:"base",value:token};labels.push(keyLabel("base:"+token.slice(1)))}else if(A.letters(token)===token){x={mode:"form",value:token};labels.push(keyLabel("form:"+token))}else throw Error("Unknown term: "+token+". Use the dictionary or an exact Hebrew spelling / H identifier.");q.push(D.selector(x,A))}return {queries:[...new Map(q.map(x=>[x.mode+":"+x.value,x])).values()],labels}}
function execute(request,rows,selection,A,D,C){if(!request||request.schema!=="aes.atc.research-request/1"||request.action!=="coupled")throw Error("Unsupported research action");if(![null,"form","base"].includes(request.census))throw Error("Invalid census");return C.run(rows,selection,request.queries,A,D,{census:request.census})}
function prompt(text,A,D){const m=/^\/?atc(?:@\w+)?\s+(coupled|census)\s+(Gen|Exod|Lev|Num|Deut|Josh|Judg|Ruth|1Sam|2Sam|1Kgs|2Kgs|1Chr|2Chr|Ezra|Neh|Esth|Job|Ps|Prov|Eccl|Song|Isa|Jer|Lam|Ezek|Dan|Hos|Joel|Amos|Obad|Jonah|Mic|Nah|Hab|Zeph|Hag|Zech|Mal)\s+(.+)$/i.exec(String(text).trim());if(!m)throw Error("Use /atc coupled Gen earth, ground, heaven or /atc census Gen form");const book=["Gen","Exod","Lev","Num","Deut","Josh","Judg","Ruth","1Sam","2Sam","1Kgs","2Kgs","1Chr","2Chr","Ezra","Neh","Esth","Job","Ps","Prov","Eccl","Song","Isa","Jer","Lam","Ezek","Dan","Hos","Joel","Amos","Obad","Jonah","Mic","Nah","Hab","Zeph","Hag","Zech","Mal"].find(b=>b.toLowerCase()===m[2].toLowerCase());if(m[1].toLowerCase()==="census"){if(!["form","base"].includes(m[3]))throw Error("Choose form or base census");return {book,request:{schema:"aes.atc.research-request/1",action:"coupled",queries:[],census:m[3]},labels:[]}}const t=resolve(m[3],A,D);return {book,request:{schema:"aes.atc.research-request/1",action:"coupled",queries:t.queries,census:null},labels:t.labels}}
function summary(result){const c=result.counts;return c.groups+" groups; "+c.intervals+" intervals; "+c.primeOrdinal+" prime-index matches; "+c.repeatedPrimeOrdinal+" repeated prime-index matches; "+c.distinctVerseCoupled+" coupled three-verse paths; "+c.shiftedPaths+" shifted path windows. Descriptive results, not proof of encoding."}
return Object.freeze({letters,terms,spell,describe,keyLabel,resolve,execute,prompt,summary});
});
