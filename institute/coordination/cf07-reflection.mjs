import {projectCycle} from "./cf07-projection.mjs";
// A proposal gate, not an autonomous discovery provider or execution authorization.
// Host supplies trusted cycle pins and a provider proposal; no original ledger mutation.
export function reflect({cycle, candidate, maxRuns=1}){
 const prior=projectCycle(cycle);
 const protocol=cycle.protocol;
 const fields=["question","uncertainty","changedCondition","predictions","plan","acceptance","capabilities"];
 const prose=(x,n)=>typeof x==="string"&&x.trim().length>0&&x.length<=n;
 if(!candidate||Object.keys(candidate).length!==fields.length||fields.some(k=>!Object.hasOwn(candidate,k)))throw Error("Explicit candidate required");
 if(!Number.isSafeInteger(maxRuns)||maxRuns<1||maxRuns>3)throw Error("Follow-up budget exceeds pilot bound");
 for(const k of ["question","uncertainty","changedCondition","acceptance"])if(!prose(candidate[k],1200))throw Error("Missing "+k);
 if(!Array.isArray(candidate.predictions)||candidate.predictions.length<2||candidate.predictions.length>6||candidate.predictions.some(p=>!p||Object.keys(p).length!==2||!prose(p.explanation,400)||!prose(p.expected,400))||new Set(candidate.predictions.map(p=>p.explanation.trim())).size!==candidate.predictions.length||new Set(candidate.predictions.map(p=>p.expected.trim())).size<2)throw Error("Discriminating predictions required");
 if(!Array.isArray(candidate.capabilities)||!candidate.capabilities.length||candidate.capabilities.length>12||candidate.capabilities.some(c=>typeof c!=="string"||!/^[a-z0-9-]{1,80}$/.test(c))||new Set(candidate.capabilities).size!==candidate.capabilities.length)throw Error("Invalid capability requirements");
 const p=candidate.plan;
 if(!p||!prose(p.command,500)||!prose(p.environment,500)||!Array.isArray(p.inputRefs)||!p.inputRefs.length||p.inputRefs.length>30||p.inputRefs.some(r=>!prose(r,500))||!prose(p.controls?.null,500)||!prose(p.controls?.negative,500))throw Error("Bounded plan and both controls required");
 const scratch=protocol.restoreHemisyncLedger(cycle.records);
 const before=scratch.snapshot();
 const start=before.find(r=>r.type==="CYCLE_STARTED"&&r.payload.cycleId===cycle.cycleId);
 const proposalId=start.payload.proposalId;
 const registration=protocol.registerTest(scratch,{proposalId,plan:p,budget:{maxRuns,maxIterations:maxRuns}});
 // Detect operational duplicates even if challenge annotations or proposal IDs differ.
 const operation=plan=>protocol.canonicalStringify({command:plan.command,inputRefs:plan.inputRefs,environment:plan.environment,controls:plan.controls});
 if(before.some(r=>r.type==="TEST_REGISTERED"&&operation(r.payload.plan)===operation(registration.payload.plan)))throw Error("Previously registered operation; change the experiment, not its annotation");
 return {schema:"aes.institute.reflection-proposal/1",status:"PROPOSED_REQUIRES_INDEPENDENT_REVIEW",parent:{cycleId:prior.cycleId,ledgerHead:prior.ledgerHead,finishHash:prior.finishHash,scientificDisposition:prior.scientificDisposition},proposalId,question:candidate.question,uncertainty:candidate.uncertainty,changedCondition:candidate.changedCondition,predictions:candidate.predictions.map(x=>({...x})),acceptance:candidate.acceptance,capabilities:[...candidate.capabilities].sort(),test:{fingerprint:registration.payload.fingerprint,plan:registration.payload.plan,criteria:registration.payload.criteria,budget:registration.payload.budget},authority:"read-only-or-isolated-branch",budget:{paidCompute:false,productionWrites:false,maxRuns}};
}
