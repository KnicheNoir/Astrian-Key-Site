// Native integration test against an explicitly supplied canonical AES checkout.
// Run: node institute/coordination/test-cf07-projection.mjs /path/to/Astrian-Ecosystem
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import {projectCycle} from "./cf07-projection.mjs";
import {checkChangelog} from "./check-cf07-changelog.mjs";
import {checkReflection} from "./check-cf07-reflection.mjs";
const root=resolve(process.argv[2]||".");
const pins={
 "packages/hemisync/protocol.mjs":"1eff9e7160f4d71a73040816a188e82113e967a7",
 "packages/hemisync/cycle-coordinator.mjs":"457844b49d640e459e6f6b597c123dbf34a121b1"
};
for(const [path,pin] of Object.entries(pins)){
 const b=await readFile(resolve(root,path));
 assert.equal(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),pin);
}
const protocol=await import(pathToFileURL(resolve(root,"packages/hemisync/protocol.mjs")));
const {runBoundedCycle}=await import(pathToFileURL(resolve(root,"packages/hemisync/cycle-coordinator.mjs")));
const ledger=protocol.createHemisyncLedger();
const artifacts=new Map();
const artifactStore={
 put(s){const ref="sha256:"+protocol.sha256Hex(s);artifacts.set(ref,s);return ref;},
 get(ref){if(!artifacts.has(ref))throw Error("missing artifact");return artifacts.get(ref);},
 verify(ref){const sha256=protocol.sha256Hex(this.get(ref));return {valid:ref==="sha256:"+sha256,sha256};}
};
for(const [id,value,expected] of [["normal","1","CONVERGED"],["fault","999","REJECTED"]]){
 protocol.propose(ledger,{proposalId:id,claim:"100 cm resolves to 1 m",scope:"Synthetic integration fixture only",assumptions:["Fixed conversion"],alternatives:["Wrong conversion"],criteria:[{id:"exact",description:"Matches 1"}],nullControl:"unknown stays unresolved",negativeControl:"mass mismatch rejected",budget:{maxRuns:1,maxIterations:1}});
 const test=protocol.registerTest(ledger,{proposalId:id,plan:{command:"in-process:fixture-"+id,inputRefs:["fixture:"+id],environment:"native Node test",controls:{null:"unknown",negative:"dimension"}},budget:{maxRuns:1,maxIterations:1}});
 await runBoundedCycle({ledger,artifactStore,cycleId:id+"-cycle",proposalId:id,testIds:[test.payload.testId],budget:{maxRuns:1,maxIterations:1},selectionRationales:["Projection integration fixture"],runner:{id:"runner",version:"1",async execute(){return {rawArtifact:JSON.stringify({value,unknown:"UNRESOLVED",mass:"REJECTED"}),exitCode:0,environmentDigest:"fixture",resourceExhausted:false};}},verifier:{id:"reviewer",version:"1",async review({rawArtifact}){const r=JSON.parse(rawArtifact);return {reviewArtifact:JSON.stringify(r),criterionResults:{exact:r.value==="1"?"PASS":"FAIL"},nullControlResult:r.unknown==="UNRESOLVED"?"PASS":"FAIL",negativeControlResult:r.mass==="REJECTED"?"PASS":"FAIL"};}},stopReason:"Fixture complete"});
 const input={records:ledger.snapshot(),expectedHead:ledger.verify().headHash,cycleId:id+"-cycle",protocol,artifactStore};
 const result=projectCycle(input);
 assert.equal(result.scientificDisposition,expected);
 assert.equal(result.status,"REVIEW_REQUIRED");
 assert.throws(()=>projectCycle({...input,expectedHead:"0".repeat(64)}));
 const e=input.records.find(r=>r.type==="EVIDENCE"&&r.payload.testId===test.payload.testId);
 const ref=e.payload.rawArtifactRef,original=artifacts.get(ref);
 artifacts.set(ref,"corrupted");assert.throws(()=>projectCycle(input));
 artifacts.delete(ref);assert.throws(()=>projectCycle(input));artifacts.set(ref,original);
 const changelogChecks=checkChangelog(input,expected);
 const reflectionChecks=checkReflection(input,expected);
 console.log(JSON.stringify({cycle:id,result:expected,head:input.expectedHead,checks:5+changelogChecks+reflectionChecks}));
}
