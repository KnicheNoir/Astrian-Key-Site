"use strict";
(function(g){
// Consume an explicit editorial release, never a private ledger or arbitrary artifact.
const dispositions=new Set(["CONVERGED","REJECTED","UNRESOLVED","RESOURCE_EXHAUSTED","NOT_EXECUTED"]);
const keys=["id","lab","title","scope","disposition","source","evidenceHash"];
function project(feed,registry){
 if(!feed||feed.schema!=="aes.institute.public-research/1"||feed.mode!=="reviewed-snapshot"||!Array.isArray(feed.records)||feed.records.length>500)throw Error("Invalid public feed");
 const labs=new Set(registry.labs.map(x=>x.id)),ids=new Set();
 return feed.records.map(r=>{
  if(!r||Object.keys(r).some(k=>!keys.includes(k))||keys.some(k=>!Object.hasOwn(r,k))||typeof r.id!=="string"||!/^[a-zA-Z0-9_-]{1,100}$/.test(r.id)||ids.has(r.id)||!labs.has(r.lab)||!dispositions.has(r.disposition)||typeof r.title!=="string"||!r.title.trim()||r.title.length>160||typeof r.scope!=="string"||!r.scope.trim()||r.scope.length>800||typeof r.source!=="string"||!/^https:\/\/github\.com\/KnicheNoir\/[A-Za-z0-9_.-]+\/blob\/[a-f0-9]{40}\/[A-Za-z0-9_.\/-]+$/.test(r.source)||r.source.includes("..")||!(r.evidenceHash===null||typeof r.evidenceHash==="string"&&/^[a-f0-9]{64}$/.test(r.evidenceHash))||(r.disposition==="CONVERGED"&&!r.evidenceHash))throw Error("Invalid public record");
  ids.add(r.id);return Object.fromEntries(keys.map(k=>[k,r[k]]));
 });
}
if(typeof module!=="undefined")module.exports={project};g.InstituteResearch={project};
})(globalThis);
