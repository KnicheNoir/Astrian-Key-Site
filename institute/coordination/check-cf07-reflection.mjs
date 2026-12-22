import assert from "node:assert/strict";
import {reflect} from "./cf07-reflection.mjs";
// Called with actual canonical integration cycles; no scientific novelty claim.
export function checkReflection(cycle,expected){
 const recordsBefore=cycle.protocol.canonicalStringify(cycle.records);
 const start=cycle.records.find(r=>r.type==="CYCLE_STARTED"&&r.payload.cycleId===cycle.cycleId);
 const prior=cycle.records.find(r=>r.type==="TEST_REGISTERED"&&r.payload.testId===start.payload.plannedTests[0].testId).payload.plan;
 const candidate={question:"Does the criterion survive a changed input?",uncertainty:"Only a frozen fixture was exercised",changedCondition:"A different input is introduced",predictions:[{explanation:"Generalizes",expected:"Passes changed fixture"},{explanation:"Fixture-specific",expected:"Fails changed fixture"}],plan:{...prior,inputRefs:[...prior.inputRefs,"fixture:reflection-holdout"]},acceptance:"Record new controls and criterion results without changing registered criteria",capabilities:["native-tests"]};
 const result=reflect({cycle,candidate});
 assert.equal(result.parent.scientificDisposition,expected);
 assert.equal(result.status,"PROPOSED_REQUIRES_INDEPENDENT_REVIEW");
 assert.equal(result.budget.paidCompute,false);
 assert.equal(result.budget.productionWrites,false);
 assert.equal(cycle.protocol.canonicalStringify(cycle.records),recordsBefore);
 assert.throws(()=>reflect({cycle,candidate:{...candidate,plan:prior}}));
 assert.throws(()=>reflect({cycle,candidate:{...candidate,predictions:[candidate.predictions[0]]}}));
 assert.throws(()=>reflect({cycle,candidate,maxRuns:4}));
 assert.throws(()=>reflect({cycle:{...cycle,expectedHead:"0".repeat(64)},candidate}));
 assert.throws(()=>reflect({cycle,candidate:{...candidate,plan:{...candidate.plan,controls:{null:"present"}}}}));
 return 10;
}
