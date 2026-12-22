"use strict";
// Deterministic editorial draft generation from explicitly selected decision metadata.
// Never infer a scientific decision from commit titles, model prose, or a hash.
const {validate}=require("./changelog.js");
function appendDraft(feed,registry,decision){
 const fields=["id","lab","date","title","change","reason","evidence","limits","next","decision","previous"];
 if(!decision||Object.keys(decision).length!==fields.length||fields.some(k=>!Object.hasOwn(decision,k)))throw Error("Explicit decision record required");
 const old=validate(feed,registry);
 const next={schema:"aes.institute.changelog/1",mode:"editorial-snapshot",entries:[...old,Object.fromEntries(fields.map(k=>[k,decision[k]]))]};
 const entries=validate(next,registry);
 return {status:"DRAFT_REQUIRES_PUBLICATION_REVIEW",feed:{...next,entries}};
}
module.exports={appendDraft};
if(require.main===module){
 const fs=require("node:fs");
 const args=process.argv.slice(2);
 if(args.length!==3){console.error("Usage: node changelog-generator.cjs registry.json changelog.json decision.json");process.exitCode=2;}
 else{try{const [registry,feed,decision]=args.map(p=>JSON.parse(fs.readFileSync(p,"utf8")));process.stdout.write(JSON.stringify(appendDraft(feed,registry,decision),null,2)+"\n");}catch(e){console.error(e.message);process.exitCode=1;}}
}
