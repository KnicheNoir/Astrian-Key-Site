"use strict";
(function(g){
function plan(board,registry,completed=[]){
 if(!board||board.schema!=="aes.institute.workboard/1"||board.mode!=="planning-snapshot"||!Array.isArray(board.tasks)||board.tasks.length>500)throw Error("Invalid workboard");
 const labs=new Set(registry.labs.map(x=>x.id)),ids=new Map(),outputs=new Set();
 for(const t of board.tasks){
  if(!t||typeof t.id!=="string"||!/^[a-z0-9-]{1,80}$/.test(t.id)||ids.has(t.id)||!labs.has(t.lab)||t.status!=="PROPOSED"||t.authority!=="read-only-or-isolated-branch"||t.budget?.paidCompute!==false||t.budget?.productionWrites!==false||!Array.isArray(t.dependsOn)||new Set(t.dependsOn).size!==t.dependsOn.length||!Array.isArray(t.outputs)||!t.outputs.length||[t.title,t.objective,t.acceptance].some(x=>typeof x!=="string"||!x.trim()))throw Error("Invalid work item");
  for(const o of t.outputs){if(typeof o!=="string"||!/^[a-z0-9-]{1,100}$/.test(o)||outputs.has(o))throw Error("Conflicting output");outputs.add(o);}
  ids.set(t.id,t);
 }
 for(const t of ids.values())if(t.dependsOn.some(d=>!ids.has(d)))throw Error("Unknown dependency");
 const visiting=new Set(),visited=new Set();function visit(id){if(visiting.has(id))throw Error("Dependency cycle");if(visited.has(id))return;visiting.add(id);for(const d of ids.get(id).dependsOn)visit(d);visiting.delete(id);visited.add(id);}
 for(const id of ids.keys())visit(id);
 if(!Array.isArray(completed)||completed.some(id=>!ids.has(id))||new Set(completed).size!==completed.length)throw Error("Invalid completion input");
 const done=new Set(completed);for(const id of done)if(ids.get(id).dependsOn.some(d=>!done.has(d)))throw Error("Completion missing prerequisite");
 return board.tasks.map(t=>({id:t.id,lab:t.lab,title:t.title,objective:t.objective,acceptance:t.acceptance,outputs:t.outputs.slice(),waitingFor:t.dependsOn.filter(d=>!done.has(d)),state:done.has(t.id)?"CALLER_REPORTED_COMPLETE":t.dependsOn.every(d=>done.has(d))?"DEPENDENCY_READY":"DEPENDENCY_BLOCKED"}));
}
const api={plan};if(typeof module!=="undefined")module.exports=api;g.InstituteWorkboard=api;
})(globalThis);
