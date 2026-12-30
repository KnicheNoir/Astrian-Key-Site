"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {decision}=require("./entitlement-kernel.cjs");
const alice={verified:true,account:"synthetic:alice"},bob={verified:true,account:"synthetic:bob"};
const snapshot={schema:"aes.entitlement.snapshot/1",environment:"synthetic",account:alice.account,earned:[{capability:"earned-recognition",status:"verified-permanent"}],subscription:{tier:"researcher",status:"paid",start:100,end:200,reconciliation:"verified",currency:"USD"}};
const cases=[
["public preview",null,null,"guided-preview",0,true],
["anonymous membership",null,snapshot,"researcher-release",150,false],
["account isolation",bob,snapshot,"researcher-release",150,false],
["unverified identity",{...alice,verified:false},snapshot,"researcher-release",150,false],
["before period",alice,snapshot,"researcher-release",99,false],
["start inclusive",alice,snapshot,"researcher-release",100,true],
["last paid instant",alice,snapshot,"researcher-release",199,true],
["expired period",alice,snapshot,"researcher-release",200,false],
["cancel retains paid time",alice,{...snapshot,subscription:{...snapshot.subscription,status:"cancel_at_period_end"}},"researcher-release",150,true],
["unpaid denied",alice,{...snapshot,subscription:{...snapshot.subscription,status:"unpaid"}},"researcher-release",150,false],
["refund held",alice,{...snapshot,subscription:{...snapshot.subscription,status:"refunded"}},"researcher-release",150,false],
["unverified invoice",alice,{...snapshot,subscription:{...snapshot.subscription,reconciliation:"pending"}},"researcher-release",150,false],
["permanent accomplishment after expiry",alice,{...snapshot,subscription:null},"earned-recognition",500,true],
["unknown earned benefit",alice,snapshot,"earned-research-privilege",150,false],
["unknown tier capability",alice,snapshot,"scholar-release",150,false],
["live mode deliberately refused",alice,{...snapshot,environment:"live"},"researcher-release",150,false],
["invalid time",alice,snapshot,"researcher-release",NaN,false],
["wrong currency",alice,{...snapshot,subscription:{...snapshot.subscription,currency:"EUR"}},"researcher-release",150,false]
];
for(const [name,p,s,c,n,expected] of cases)test(name,()=>assert.equal(decision(p,s,c,n).allow,expected));
