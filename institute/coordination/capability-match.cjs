"use strict";
// Advisory matching only. Profiles and states must come from trusted services.
function match(board, requirements, profiles, states, now, boardBlob){
 if(requirements.schema!=="aes.institute.capability-requirements/1"||requirements.boardBlob!==boardBlob||!Number.isSafeInteger(now))throw Error("Invalid requirements revision");
 const ids=new Set(board.tasks.map(t=>t.id));
 if(ids.size!==board.tasks.length||Object.keys(requirements.requirements).length!==ids.size||Object.keys(requirements.requirements).some(k=>!ids.has(k)))throw Error("Requirements coverage");
 const seen=new Set();
 for(const p of profiles){if(typeof p.id!=="string"||!p.id||seen.has(p.id)||!Array.isArray(p.roles)||!Array.isArray(p.labs)||!Array.isArray(p.capabilities))throw Error("Invalid profile");seen.add(p.id);}
 return board.tasks.map(t=>{
  const needs=requirements.requirements[t.id];
  if(!Array.isArray(needs)||!needs.length||needs.some(x=>typeof x!=="string"))throw Error("Missing requirements");
  const state=states[t.id]||"UNCLAIMED";
  const waiting=t.dependsOn.filter(d=>states[d]!=="ACCEPTED");
  const eligible=["UNCLAIMED","EXPIRED","REJECTED"].includes(state)&&!waiting.length;
  const candidates=eligible?profiles.filter(p=>p.roles.includes("worker")&&p.labs.includes(t.lab)&&needs.every(n=>p.capabilities.some(c=>c.id===n&&typeof c.receipt==="string"&&/^[a-f0-9]{64}$/.test(c.receipt)&&Number.isSafeInteger(c.expires)&&c.expires>now))).map(p=>p.id).sort():[];
  return {task:t.id,state,waiting,needs,candidates,disposition:!eligible?"NOT_AVAILABLE":candidates.length?"CANDIDATES_FOUND":"CAPABILITY_GAP"};
 });
}
module.exports={match};
