"use strict";
(function(g){
const fields=["id","lab","date","title","change","reason","evidence","limits","next","decision","previous"];
const decisions=new Set(["ELEVATE","DEMOTE","RECONSIDER","RETAIN","IMPLEMENTATION"]);
const validId=x=>typeof x==="string"&&/^[a-z0-9-]{1,80}$/.test(x);
const prose=(x,n)=>typeof x==="string"&&!!x.trim()&&x.length<=n;
function validate(feed,registry){
 if(!feed||feed.schema!=="aes.institute.changelog/1"||feed.mode!=="editorial-snapshot"||!Array.isArray(feed.entries)||feed.entries.length>1000)throw Error("Invalid changelog");
 const labs=new Set(registry.labs.map(x=>x.id)),seen=new Map();
 return feed.entries.map(e=>{
 if(!e||Object.keys(e).length!==fields.length||fields.some(k=>!Object.hasOwn(e,k))||!validId(e.id)||seen.has(e.id)||!labs.has(e.lab)||!/^\d{4}-\d{2}-\d{2}$/.test(e.date)||!Number.isFinite(Date.parse(e.date))||new Date(e.date).toISOString().slice(0,10)!==e.date||!prose(e.title,160)||["change","reason","limits","next"].some(k=>!prose(e[k],1200))||!decisions.has(e.decision)||!Array.isArray(e.evidence)||!e.evidence.length||e.evidence.length>12||e.evidence.some(u=>typeof u!=="string"||!/^https:\/\/github\.com\/KnicheNoir\/[A-Za-z0-9_.-]+\/(?:commit\/[a-f0-9]{40}|blob\/[a-f0-9]{40}\/[A-Za-z0-9_.\/-]+)$/.test(u)||u.includes(".."))||!(e.previous===null||seen.has(e.previous)&&seen.get(e.previous).lab===e.lab&&seen.get(e.previous).date<=e.date)||(["ELEVATE","DEMOTE","RETAIN"].includes(e.decision)&&e.previous===null))throw Error("Invalid changelog entry");
 const clean=Object.fromEntries(fields.map(k=>[k,k==="evidence"?e[k].slice():e[k]]));seen.set(e.id,clean);return clean;
 });
}
function challenge(entry,question,argument){if(!validId(entry)||!prose(question,240)||!prose(argument,2400))throw Error("Provide a bounded question and supporting argument.");return {schema:"aes.institute.challenge-draft/1",entry,question:question.trim(),argument:argument.trim(),status:"LOCAL_DRAFT_NOT_SUBMITTED"};}
const api={validate,challenge};if(typeof module!=="undefined")module.exports=api;g.InstituteChangelog=api;
})(globalThis);
