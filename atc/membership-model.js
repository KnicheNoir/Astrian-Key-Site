(function(g){
"use strict";
// Pure integer-cent quote model. No checkout, payment, account or entitlement authority.
const money=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000000;
function quote(plan,member){
 if(!plan||!money(plan.monthly)||!money(plan.floor)||!money(plan.foundingFloor)||!money(plan.loyaltyStep)||plan.foundingFloor>plan.floor||plan.floor>plan.monthly)throw Error("Invalid plan");
 if(!member||typeof member.founding!=="boolean"||!Number.isSafeInteger(member.eligibleMonths)||member.eligibleMonths<0||member.eligibleMonths>1200)throw Error("Invalid membership");
 const floor=member.founding?plan.foundingFloor:plan.floor;
 const reduction=Math.min(plan.monthly-floor,member.eligibleMonths*plan.loyaltyStep);
 return {schema:"aes.subscription-quote/1",monthly:plan.monthly,floor,loyaltyReduction:reduction,due:plan.monthly-reduction,founding:member.founding,eligibleMonths:member.eligibleMonths,mode:"illustrative-not-payable"};
}
function access(feature,member){
 if(!feature||typeof feature.id!=="string"||typeof feature.free!=="boolean"||typeof feature.knowledgeEligible!=="boolean"||!member||!Array.isArray(member.paid)||!Array.isArray(member.earned))throw Error("Invalid access model");
 if(feature.free)return "free";
 if(member.paid.includes(feature.id))return "paid";
 if(feature.knowledgeEligible&&member.earned.includes(feature.id))return "earned";
 return "not-entitled";
}
const api={quote,access};g.AESMembership=api;if(typeof module!=="undefined")module.exports=api;
})(globalThis);
