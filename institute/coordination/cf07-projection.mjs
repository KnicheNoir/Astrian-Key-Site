// Read-only CF-07 projection. Host must supply trusted canonical protocol and pinned ledger head.
// No publication, assignment acceptance, or capability grants are performed.
export function projectCycle({records, expectedHead, cycleId, protocol, artifactStore}) {
 const fail=message=>{throw new Error(message)};
 if(!/^[a-f0-9]{64}$/.test(expectedHead)||typeof cycleId!=="string"||!cycleId)fail("Missing trusted pin");
 const ledger=protocol.restoreHemisyncLedger(records);
 const verification=ledger.verify();
 if(!verification.valid||verification.headHash!==expectedHead)fail("Ledger pin mismatch");
 const rows=ledger.snapshot();
 const one=(type,pred)=>{const found=rows.filter(r=>r.type===type&&pred(r.payload));if(found.length!==1)fail("Missing or duplicate "+type);return found[0]};
 const start=one("CYCLE_STARTED",p=>p.cycleId===cycleId);
 const finish=one("CYCLE_FINISHED",p=>p.cycleId===cycleId);
 const steps=rows.filter(r=>r.type==="CYCLE_STEP"&&r.payload.cycleId===cycleId);
 if(start.sequence>=finish.sequence||finish.payload.runs!==steps.length||finish.payload.iterations!==steps.length)fail("Cycle count mismatch");
 const evidence=steps.map((step,i)=>{
  const p=step.payload;
  if(p.iteration!==i+1||step.sequence<=start.sequence||step.sequence>=finish.sequence||start.payload.plannedTests[i]?.testId!==p.testId||p.nextAction!==(i===steps.length-1?"STOP":"CONTINUE"))fail("Cycle step mismatch");
  const e=one("EVIDENCE",x=>x.testId===p.testId);
  const d=one("DISPOSITION",x=>x.testId===p.testId);
  const run=one("RUN_CAPTURED",x=>x.testId===p.testId);
  const review=one("REVIEW_CAPTURED",x=>x.testId===p.testId);
  if(run.sequence>=review.sequence||review.sequence>=e.sequence||e.sequence>=d.sequence||d.sequence>=step.sequence||p.evidenceHash!==e.hash||p.dispositionHash!==d.hash||e.payload.runCaptureHash!==run.hash||e.payload.reviewCaptureHash!==review.hash||!e.payload.runner||!e.payload.verifierId||e.payload.runner===e.payload.verifierId)fail("Evidence lineage mismatch");
  const {testId,...stored}=d.payload;
  const current=protocol.evaluate(ledger,testId);
  if(protocol.canonicalStringify(stored)!==protocol.canonicalStringify(current)||p.disposition!==current.disposition)fail("Stale disposition");
  for(const [ref,hash] of [[e.payload.rawArtifactRef,e.payload.rawArtifactHash],[e.payload.reviewArtifactRef,e.payload.reviewArtifactHash]]){
   if(!/^[a-f0-9]{64}$/.test(hash)||ref!=="sha256:"+hash)fail("Invalid artifact reference");
   const content=artifactStore.get(ref);
   const v=artifactStore.verify(ref);
   if(typeof content!=="string"||protocol.sha256Hex(content)!==hash||!v?.valid||v.sha256!==hash)fail("Missing or corrupt artifact");
  }
  return {testId,evidenceHash:e.hash,disposition:current.disposition};
 });
 const last=steps.at(-1);
 const outcome=finish.payload.finalDisposition;
 if(!last){if(outcome!=="NOT_EXECUTED"||finish.payload.lastStepHash!==null)fail("Invalid empty cycle");}
 else {
  if(finish.payload.lastStepHash!==last.hash)fail("Finish lineage mismatch");
  const d=last.payload.disposition;
  if(d==="UNRESOLVED"?outcome!=="UNRESOLVED"&&outcome!=="RESOURCE_EXHAUSTED":outcome!==d)fail("Invalid final disposition");
 }
 return {schema:"aes.institute.cf07-projection/1",status:"REVIEW_REQUIRED",cycleId,ledgerHead:expectedHead,finishHash:finish.hash,scientificDisposition:outcome,operationalStatus:steps.length?"EXECUTED":"NOT_EXECUTED",evidence};
}
