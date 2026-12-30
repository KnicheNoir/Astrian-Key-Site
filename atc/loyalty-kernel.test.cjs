"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {quote,reconcile}=require("./loyalty-kernel.cjs");
for(const [tier,start,step,standard,founding] of [["researcher",999,10,769,649],["scholar",1999,20,1539,1299]]){
 for(const founder of [false,true])test(tier+" "+(founder?"founding":"standard")+" all 120 bills",()=>{
  const floor=founder?founding:standard;
  for(let n=0;n<120;n++){
   const q=quote(tier,founder,n);
   assert.equal(q.amountCents,Math.max(floor,start-step*n));
   assert.equal(q.floorBill,founder?36:24);
   assert.equal(q.nextReductionCents,Math.min(step,q.amountCents-floor));
  }
 });
}
const rec=(invoice,start,end,subtotalCents,state="settled")=>({invoice:"synthetic:"+invoice,start,end,currency:"USD",tier:"researcher",subtotalCents,state});
const a=rec("a",0,30,999),b=rec("b",30,60,989);
test("first paid bill and milestone",()=>{assert.equal(quote("researcher",true,0).amountCents,999);assert.equal(quote("researcher",true,6).nextMilestone,12)});
test("retry duplicate and out of order",()=>{const r=reconcile("researcher",true,[b,a,a]);assert.equal(r.completed,2);assert.equal(r.cumulativeSavingsCents,10);assert.equal(r.nextQuote.amountCents,979)});
test("unpaid period earns nothing; pause gaps allowed only in simulation",()=>{const r=reconcile("researcher",true,[a,rec("u",30,60,989,"unpaid"),rec("c",90,120,989)]);assert.equal(r.completed,2)});
test("different invoice overlapping paid period held",()=>assert.equal(reconcile("researcher",true,[a,rec("x",10,40,989)]).status,"REVIEW"));
test("incorrect subtotal held",()=>assert.equal(reconcile("researcher",true,[a,rec("x",30,60,999)]).nextQuote,null));
test("refund held",()=>assert.equal(reconcile("researcher",true,[{...a,state:"refunded"}]).status,"REVIEW"));
test("dispute held",()=>assert.equal(reconcile("researcher",true,[{...a,state:"disputed"}]).status,"REVIEW"));
test("conflicting duplicate rejected",()=>assert.throws(()=>reconcile("researcher",true,[a,{...a,subtotalCents:0}])));
test("foreign currency rejected",()=>assert.throws(()=>reconcile("researcher",true,[{...a,currency:"EUR"}])));
test("real-looking receipt rejected by synthetic boundary",()=>assert.throws(()=>reconcile("researcher",true,[{...a,invoice:"in_123"}])));
test("invalid inputs rejected",()=>{for(const args of [["x",true,0],["researcher",1,0],["scholar",true,-1],["scholar",true,1.5],["scholar",true,Infinity]])assert.throws(()=>quote(...args))});
