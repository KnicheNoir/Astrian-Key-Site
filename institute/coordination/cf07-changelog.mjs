import {projectCycle} from "./cf07-projection.mjs";
import generator from "../changelog-generator.cjs";
// Trusted host supplies a pinned evidence source and explicit editorial metadata.
// This returns a private draft envelope, not a public feed or acceptance receipt.
export function draftFromCycle({cycle,feed,registry,editorial}){
 const projection=projectCycle(cycle);
 const keys=["id","lab","date","title","reason","limits","next","decision","previous","source","scope"];
 if(!editorial||Object.keys(editorial).length!==keys.length||keys.some(k=>!Object.hasOwn(editorial,k)))throw Error("Explicit editorial metadata required");
 if(typeof editorial.scope!=="string"||!editorial.scope.trim()||editorial.scope.length>800)throw Error("Explicit scope required");
 if(!["ELEVATE","DEMOTE","RECONSIDER","RETAIN"].includes(editorial.decision))throw Error("Explicit scientific revision decision required");
 if(projection.operationalStatus==="NOT_EXECUTED"&&editorial.decision!=="RECONSIDER")throw Error("Unexecuted cycle cannot support a revision verdict");
 if(["UNRESOLVED","RESOURCE_EXHAUSTED"].includes(projection.scientificDisposition)&&editorial.decision==="ELEVATE")throw Error("Unresolved or exhausted research cannot support elevation");
 const {source,scope,...meta}=editorial;
 const entry={...meta,change:"CF-07 disposition: "+projection.scientificDisposition+". Scope: "+scope,evidence:[source]};
 const draft=generator.appendDraft(feed,registry,entry);
 return {schema:"aes.institute.evidence-changelog-draft/1",status:"DRAFT_REQUIRES_PUBLICATION_REVIEW",projection,editorialEntry:draft.feed.entries.at(-1)};
}
