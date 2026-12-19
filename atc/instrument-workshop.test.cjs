const assert=require("node:assert/strict"),W=require("./instrument-workshop.js");
let calls=0;
const R={traverse(rows,q){calls++;return {matches:1,formCounts:[{form:"אור",count:1}],bookCounts:[{book:"Gen",hits:1}],completeWitnesses:true};}};
const reg=W.registry({},R),def={schema:"aes.instrument/1",id:"demo",steps:[{id:"paths",op:"relational-traverse",version:1,from:"territory",args:{offsets:[0,1,2]}},{id:"counts",op:"form-counts",version:1,from:"paths"}]};
const rows=[["Gen.1.1",[]]],source={edition:"fixture",digest:"a".repeat(64)};
const out=W.execute(def,reg,rows,source);
assert.equal(out.receipts[1].result.matches,1);assert.equal(out.status,"computed-not-admitted");assert.equal(calls,1);
for(const change of [s=>s.steps[1].version=2,s=>s.steps[0].from="counts",s=>s.steps[1].from="territory",s=>s.steps[0].args.offsets=[1,2],s=>s.steps[1].id="paths",s=>s.steps[0].op="constructor"]){const d=structuredClone(def);change(d);assert.throws(()=>W.execute(d,reg,rows,source));}
assert.equal(calls,1);assert.throws(()=>W.execute(def,reg,rows,{}));
assert.deepEqual(W.publication("layout",{name:"Study",panels:["reader"],privateNotes:"secret"}),{schema:"aes.layout/1",name:"Study",panels:["reader"],price:0});
assert.throws(()=>W.publication("knowledge",out));assert.throws(()=>W.publication("instrument",def));
console.log("Workshop fixture assertions passed; traversal mocked, not corpus verification.");
