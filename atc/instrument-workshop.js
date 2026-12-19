(function(g){
"use strict";
const clone=x=>JSON.parse(JSON.stringify(x));
const id=x=>typeof x==="string"&&/^[a-z][a-z0-9-]{0,63}$/.test(x)&&!["constructor","prototype"].includes(x);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function compile(def,registry){
 if(!def||def.schema!=="aes.instrument/1"||!id(def.id)||!Array.isArray(def.steps)||!def.steps.length||def.steps.length>16)throw Error("Invalid instrument");
 const types=new Map([["territory","rows"]]), plan=[];
 for(const s of def.steps){
  if(!s||!id(s.id)||types.has(s.id)||!id(s.op)||!own(registry,s.op)||!types.has(s.from))throw Error("Invalid step or dependency");
  const op=registry[s.op];
  if(op.version!==s.version||op.input!==types.get(s.from))throw Error("Incompatible capability");
  const args=clone(s.args??{});op.validate(args);
  types.set(s.id,op.output);plan.push({id:s.id,op:s.op,version:s.version,from:s.from,args});
 }
 return {schema:def.schema,id:def.id,steps:plan};
}
function registry(A,R){
 return Object.freeze({
  "relational-traverse":{version:1,input:"rows",output:"paths",validate(q){if(!q||!Array.isArray(q.offsets)||q.offsets.length<2||q.offsets.length>64||q.offsets[0]!==0||q.offsets.some(x=>!Number.isSafeInteger(x)||Math.abs(x)>1000000))throw Error("Invalid offsets");},run(rows,q){return R.traverse(rows,q,A,250);}},
  "form-counts":{version:1,input:"paths",output:"counts",validate(q){if(Object.keys(q).length)throw Error("Unexpected arguments");},run(p){return {matches:p.matches,forms:p.formCounts,books:p.bookCounts,completeWitnesses:p.completeWitnesses};}}
 });
}
function execute(def,reg,rows,source){
 if(!source||typeof source.edition!=="string"||!source.edition.trim()||typeof source.digest!=="string"||!/^[a-f0-9]{64}$/.test(source.digest))throw Error("Pinned source required");
 if(!Array.isArray(rows)||!rows.length)throw Error("Empty territory");
 const plan=compile(def,reg),values=new Map([["territory",rows]]),receipts=[];
 for(const s of plan.steps){const out=reg[s.op].run(values.get(s.from),clone(s.args));values.set(s.id,out);receipts.push({step:s.id,capability:s.op,version:s.version,result:clone(out)});}
 return {schema:"aes.instrument-receipt/1",source:clone(source),territory:rows.map(r=>r[0]),instrument:plan,receipts,status:"computed-not-admitted"};
}
// Publication is a projection, not a copy of the workspace.
function publication(kind,payload){
 if(!payload||typeof payload!=="object")throw Error("Invalid publication");
 if(kind==="layout"){
  if(typeof payload.name!=="string"||!Array.isArray(payload.panels)||payload.panels.some(p=>!id(p)))throw Error("Invalid layout");
  return {schema:"aes.layout/1",name:payload.name,panels:[...payload.panels],price:0};
 }
 if(kind==="instrument")throw Error("Instrument publication requires explicit review of embedded arguments");
 if(kind==="knowledge")throw Error("Knowledge requires ARERA admission; computation is not admission");
 throw Error("Unknown publication kind");
}
const api={compile,registry,execute,publication};
g.ATCWorkshop=api;if(typeof module!=="undefined")module.exports=api;
})(globalThis);
