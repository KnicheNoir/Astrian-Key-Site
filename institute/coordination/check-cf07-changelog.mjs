// Run with the canonical checkout using the existing CF-07 integration harness.
import assert from "node:assert/strict";
import {draftFromCycle} from "./cf07-changelog.mjs";
export function checkChangelog(input,expected){
 const registry={labs:[{id:"hemisync"}]};
 const feed={schema:"aes.institute.changelog/1",mode:"editorial-snapshot",entries:[]};
 const editorial={id:"fixture-"+expected.toLowerCase(),lab:"hemisync",date:"2026-12-21",title:"Synthetic integration fixture",reason:"Exercise reviewed evidence propagation",limits:"Synthetic fixture, no scientific generalization",next:"Independent publication review",decision:"RECONSIDER",previous:null,source:"https://github.com/KnicheNoir/Astrian-Key-Site/blob/9f3bddac5b73a945267813c2ebf52fe7eb580409/institute/coordination/cf07-projection.mjs",scope:"Frozen integration fixture only"};
 const args={cycle:input,feed,registry,editorial};
 const draft=draftFromCycle(args);
 assert.equal(draft.projection.scientificDisposition,expected);
 assert.equal(draft.status,"DRAFT_REQUIRES_PUBLICATION_REVIEW");
 assert.ok(draft.editorialEntry.change.includes(expected));
 assert.equal(feed.entries.length,0);
 assert.equal(draft.editorialEntry.decision,"RECONSIDER");
 assert.throws(()=>draftFromCycle({...args,editorial:{...editorial,scientificDisposition:"CONVERGED"}}));
 assert.throws(()=>draftFromCycle({...args,cycle:{...input,expectedHead:"0".repeat(64)}}));
 assert.throws(()=>draftFromCycle({...args,editorial:{...editorial,source:"https://example.org"}}));
 return 8;
}
