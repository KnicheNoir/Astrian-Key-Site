"use strict";
// Offline event reducer. Trusted synthetic events only; not an authentication or billing service.
function replay(events){
 const state={active:false,founding:false,months:0,points:0,earned:[],pedigree:[],publicPedigree:false};
 const seen=new Map(),periods=new Set(),awards=new Set(),achievements=new Set();
 const valid=x=>typeof x==="string"&&/^[a-zA-Z0-9:_-]{1,100}$/.test(x);
 for(const e of events){
  if(!e||!valid(e.id)||typeof e.type!=="string")throw Error("Invalid event");
  const signature=JSON.stringify(e);
  if(seen.has(e.id)){if(seen.get(e.id)!==signature)throw Error("Conflicting event");continue;}
  switch(e.type){
   case "activate": if(typeof e.founding!=="boolean")throw Error("Invalid founding status");if(state.active)throw Error("Already active");if(seen.size===0||!events.some(x=>x.type==="activate"&&seen.has(x.id)))state.founding=e.founding;else if(state.founding!==e.founding)throw Error("Founding status immutable");state.active=true;break;
   case "cancel": state.active=false;break;
   case "eligible-period": if(!state.active||!/^\d{4}-(0[1-9]|1[0-2])$/.test(e.period)||periods.has(e.period))throw Error("Ineligible or duplicate period");periods.add(e.period);state.months++;break;
   case "award": if(!valid(e.evidence)||awards.has(e.evidence)||!Number.isSafeInteger(e.points)||e.points<=0||!Number.isSafeInteger(state.points+e.points))throw Error("Invalid award");awards.add(e.evidence);state.points+=e.points;break;
   case "redeem": if(!Number.isSafeInteger(e.points)||e.points<=0||e.points>state.points||!valid(e.feature)||state.earned.includes(e.feature))throw Error("Invalid redemption");state.points-=e.points;state.earned.push(e.feature);break;
   case "earned-access": if(!valid(e.feature)||!valid(e.evidence)||awards.has(e.evidence)||state.earned.includes(e.feature))throw Error("Invalid earned access");awards.add(e.evidence);state.earned.push(e.feature);break;
   case "pedigree": if(!valid(e.evidence)||!valid(e.achievement)||achievements.has(e.evidence))throw Error("Invalid achievement");achievements.add(e.evidence);state.pedigree.push({achievement:e.achievement,evidence:e.evidence});break;
   case "pedigree-visibility": if(typeof e.public!=="boolean")throw Error("Invalid visibility");state.publicPedigree=e.public;break;
   default: throw Error("Unknown event");
  }
  seen.set(e.id,signature);
 }
 return state;
}
function publicProjection(state){return state.publicPedigree?{achievements:state.pedigree.map(x=>x.achievement)}:{achievements:[]};}
const api={replay,publicProjection};if(typeof module!=="undefined")module.exports=api;
