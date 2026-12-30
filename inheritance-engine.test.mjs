// Run from repository root: node --test inheritance-engine.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import {NODES,route,audit} from "./witness-engine.mjs";
import {qualifyReceipt,inheritPair} from "./inheritance-engine.mjs";
test("receipts qualify and preserve all physical pair queries under every supported configuration",()=>{
 let checks=0;
 for(const bridge of [true,false])for(const transfer of [null,0,1,2]){
  const receipt=audit(bridge,transfer);
  assert.deepEqual(qualifyReceipt(receipt),receipt);checks++;
  for(const from of NODES)for(const to of NODES){
   const result=inheritPair(receipt,from,to),physical=route(bridge,null,from,to);
   assert.equal(result.distance,physical.distance);assert.deepEqual(result.path,physical.path);checks++;
   assert.equal(inheritPair(receipt,from,to,true).source,"physical");checks++;
  }
 }
 assert.equal(checks,408);
});
test("positive inheritance, negative shortcuts, and source revocation",()=>{
 assert.equal(inheritPair(audit(true,null),"A","B").source,"qualified-model");
 assert.equal(inheritPair(audit(true,0),"A","B").source,"physical");
 assert.equal(inheritPair(audit(false,0),"A","B").distance,null);
 assert.equal(inheritPair(audit(true,null),"A","B",true).source,"physical");
});
test("tampered receipt values and invalid scope are rejected",()=>{
 const tamperers=[r=>r.pairs[0].baseline.distance=99,r=>r.falseReachability=99,r=>r.parameters.transfer=3];
 for(const modify of tamperers){const receipt=audit(false,0);modify(receipt);assert.throws(()=>qualifyReceipt(receipt))}
 assert.throws(()=>inheritPair(audit(true,0),"unknown","B"));
});
