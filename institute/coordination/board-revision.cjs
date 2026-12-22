"use strict";
// Offline append-only revision draft. The host authenticates independent reviewers.
// A draft is not a live board migration or an execution grant.
const {plan}=require("../workboard.js");
function appendReflection({board,registry,requirements,boardBlob,proposal,review,history,parentTask}){
 plan(board,registry);
 const hex=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
 if(!/^[a-f0-9]{40}$/.test(boardBlob)||requirements.boardBlob!==boardBlob||requirements.schema!=="aes.institute.capability-requirements/1")throw Error("Wrong base revision");
 if(!Array.isArray(history)||history.some(x=>!hex(x.fingerprint)))throw Error("Invalid admission history");
 if(proposal.schema!=="aes.institute.reflection-proposal/1"||proposal.status!=="PROPOSED_REQUIRES_INDEPENDENT_REVIEW"||!hex(proposal.test?.fingerprint)||!hex(proposal.parent?.finishHash)||!hex(proposal.parent?.ledgerHead)||proposal.budget?.paidCompute!==false||proposal.budget?.productionWrites!==false||!Number.isSafeInteger(proposal.budget?.maxRuns)||proposal.budget.maxRuns<1||proposal.budget.maxRuns>3)throw Error("Invalid reflection proposal");
 if(!review||review.status!=="APPROVED_FOR_PLANNING"||review.fingerprint!==proposal.test.fingerprint||review.parentFinish!==proposal.parent.finishHash||typeof review.author!=="string"||!review.author.trim()||typeof review.reviewer!=="string"||!review.reviewer.trim()||review.author===review.reviewer||typeof review.reason!=="string"||!review.reason.trim())throw Error("Independent review required");
 if(history.some(x=>x.fingerprint===proposal.test.fingerprint))throw Error("Already admitted");
 const parent=board.tasks.find(t=>t.id===parentTask);
 if(!parent)throw Error("Unknown parent assignment");
 const id="reflection-"+proposal.test.fingerprint.slice(0,40);
 if(board.tasks.some(t=>t.id===id))throw Error("Duplicate assignment");
 const keys=Object.keys(requirements.requirements);
 if(keys.length!==board.tasks.length||board.tasks.some(t=>!Object.hasOwn(requirements.requirements,t.id)))throw Error("Incomplete capability requirements");
 if(!Array.isArray(proposal.capabilities)||!proposal.capabilities.length||proposal.capabilities.some(c=>typeof c!=="string"||!/^[a-z0-9-]{1,80}$/.test(c))||new Set(proposal.capabilities).size!==proposal.capabilities.length)throw Error("Invalid capabilities");
 const task={id,lab:parent.lab,title:proposal.question,objective:proposal.uncertainty+" Changed condition: "+proposal.changedCondition,acceptance:proposal.acceptance,dependsOn:[parentTask],outputs:[id+"-receipt"],status:"PROPOSED",authority:"read-only-or-isolated-branch",budget:{paidCompute:false,productionWrites:false}};
 const next={...board,tasks:[...board.tasks,task]};
 plan(next,registry);
 return {schema:"aes.institute.board-revision-draft/1",status:"REQUIRES_TRUSTED_MIGRATION",baseBoardBlob:boardBlob,board:next,requirements:{schema:requirements.schema,boardBlob:null,requirements:{...requirements.requirements,[id]:[...proposal.capabilities]}},admission:{fingerprint:proposal.test.fingerprint,parentTask,task:id,proposal:JSON.parse(JSON.stringify(proposal)),review:JSON.parse(JSON.stringify(review))}};
}
module.exports={appendReflection};
