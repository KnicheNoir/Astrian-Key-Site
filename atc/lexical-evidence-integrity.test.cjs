// Run: node --test atc/lexical-evidence-integrity.test.cjs
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
async function runEvidenceTests(source){
 const nodes=new Map(), pending=[], downloads=[];
 class N {
  constructor(){this.value="";this.disabled=false;this.children=[];this.handlers={};this._text="";this.href="";this.hidden=false;this.style={}}
  get textContent(){return this._text+this.children.map(x=>x.textContent).join("")}
  set textContent(v){this._text=String(v);this.children=[]}
  append(...a){this.children.push(...a)}
  replaceChildren(...a){this._text="";this.children=a}
  removeAttribute(k){delete this[k]}
  addEventListener(k,f){(this.handlers[k]??=[]).push(f)}
  async emit(k){const p=this["on"+k]?.();for(const f of this.handlers[k]??[])f();return p}
  click(){return this.emit("click")}
  scrollIntoView(){}
 }
 const get=id=>{if(!nodes.has(id))nodes.set(id,new N());return nodes.get(id)};
 Object.assign(get("book"),{value:"Gen"});Object.assign(get("scope"),{value:"verse"});
 const row=["Gen.1.1",[["אב","1","N"],["גד","2","N"]]];
 const ds={rows:[row],source:"test",blob:"fixture",policy:"test",license:"test"};
 const A={letters:s=>s,gematria:s=>s.length,search:()=>[]};
 const nav={selectRows:()=>[row],describeWord:()=>({verse:"Gen.1.1",word:1,start:1,end:2,sourceSpelling:"אב",consonants:"אב",lemma:"1",morph:"N",wordGematria:2,verseGematria:4,lexicalIds:["1"]})};
 const lex={lookup:id=>new Promise((resolve,reject)=>pending.push({kind:"lookup",id,resolve,reject})),search:id=>new Promise((resolve,reject)=>pending.push({kind:"search",id,resolve,reject}))};
 const doc={getElementById:get,createElement:()=>new N()};
 const URLmock={createObjectURL:b=>{downloads.push(b.parts);return "blob:test"},revokeObjectURL(){}};
 const Blobmock=class{constructor(parts){this.parts=parts}};
 Function("document","fetch","ATC","ATCNavigation","ATCLexicon","URL","Blob","setTimeout",source)(doc,async()=>({ok:true,json:async()=>ds}),A,nav,lex,URLmock,Blobmock,()=>{});
 for(let i=0;i<32;i++)await Promise.resolve();
 if(!get("status").textContent.startsWith("Loaded"))throw Error("Fixture load failed: "+get("status").textContent);
 const check=(name,pass)=>results.push({name,pass:!!pass}),results=[];
 const entry=id=>({entry:{id},provenance:{credit:"fixture",license:"test",sha256:"fixture"}});
 get("lexical").value="1";await get("lexFind").click();check("valid lexical search enables export",!get("lexExport").disabled);
 await get("lexExport").click();check("export contains searched identifier",JSON.parse(downloads.at(-1)[0]).lexical==="H1");
 get("lexical").value="2";await get("lexical").emit("input");check("editing lexical ID invalidates old evidence",get("lexExport").disabled&&!get("lexHits").children.length);
 const before=downloads.length;await get("lexExport").click();check("stale export blocked at handler",downloads.length===before);
 await get("lexFind").click();check("new search recovers valid evidence",!get("lexExport").disabled);
 get("subjectPreset").value="1";await get("subjectPreset").emit("change");check("preset invalidates prior evidence",get("lexExport").disabled);
 get("lexical").value="1";const a=get("dictionaryFind").click();get("lexical").value="2";const b=get("dictionaryFind").click();pending.at(-1).resolve(entry("H2"));await b;pending.at(-2).resolve(entry("H1"));await a;check("old success cannot overwrite newer result",get("dictionaryEntry").textContent.includes("H2")&&!get("dictionaryEntry").textContent.includes("H1"));
 get("lexical").value="1";const c=get("dictionaryFind").click();get("lexical").value="2";const d=get("dictionaryFind").click();pending.at(-1).resolve(entry("H2"));await d;pending.at(-2).reject(Error("stale failure"));await c;check("old error cannot overwrite newer result",get("dictionaryEntry").textContent.includes("H2"));
 get("lexical").value="1";const e=get("dictionaryFind").click();get("lexical").value="2";await get("lexical").emit("input");pending.at(-1).resolve(entry("H1"));await e;check("editing ID invalidates pending dictionary response",!get("dictionaryEntry").textContent.includes("H1"));
 get("lexical").value="1";await get("lexFind").click();get("englishLex").value="light";const h=get("englishFind").click();pending.at(-1).resolve({entries:[{id:"H2",headword:"fixture",definition:"test"}]});await h;check("English result changes ID and invalidates prior evidence",get("lexical").value==="2"&&get("lexExport").disabled);
 get("englishLex").value="first";const x=get("englishFind").click();get("englishLex").value="second";await get("englishLex").emit("input");const y=get("englishFind").click();pending.at(-1).resolve({entries:[{id:"H2",headword:"second"}]});await y;pending.at(-2).resolve({entries:[{id:"H1",headword:"first"}]});await x;check("older English search cannot overwrite newer result",get("lexical").value==="2"&&get("englishResults").children.length===1);
 return results;
}
test("Cartographer lexical evidence and asynchronous request integrity",async()=>{const source=fs.readFileSync(path.join(__dirname,"app.js"),"utf8");const results=await runEvidenceTests(source);for(const r of results)assert.ok(r.pass,r.name);});
