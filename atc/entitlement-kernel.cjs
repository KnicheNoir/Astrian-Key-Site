"use strict";
// Deterministic authorization decision for a FUTURE trusted server adapter.
// This module does not authenticate users, verify processor events, or issue grants.
// Never populate principal or snapshot from a request body, URL or localStorage.
const PUBLIC=new Set(["guided-preview","source-notices","public-support"]);
const PAID=new Set(["researcher-release","researcher-updates","researcher-support"]);
const EARNED=new Set(["earned-recognition","earned-research-privilege"]);
function decision(principal,snapshot,capability,now){
  const deny=reason=>Object.freeze({allow:false,reason});
  const allow=reason=>Object.freeze({allow:true,reason});
  if(PUBLIC.has(capability))return allow("PUBLIC");
  if(!PAID.has(capability)&&!EARNED.has(capability))return deny("UNKNOWN_CAPABILITY");
  if(!Number.isSafeInteger(now)||now<0)return deny("INVALID_CLOCK");
  if(!principal||principal.verified!==true||typeof principal.account!=="string"||!principal.account)return deny("AUTH_REQUIRED");
  if(!snapshot||snapshot.account!==principal.account)return deny("ACCOUNT_MISMATCH");
  if(snapshot.schema!=="aes.entitlement.snapshot/1"||snapshot.environment!=="synthetic")return deny("UNQUALIFIED_SNAPSHOT");
  if(!Array.isArray(snapshot.earned))return deny("INVALID_SNAPSHOT");
  if(EARNED.has(capability)){
    return snapshot.earned.some(g=>g&&g.capability===capability&&g.status==="verified-permanent")?allow("EARNED"):deny("NO_EARNED_GRANT");
  }
  const g=snapshot.subscription;
  if(!g||g.tier!=="researcher"||!["paid","cancel_at_period_end"].includes(g.status))return deny("NO_QUALIFYING_SUBSCRIPTION");
  if(!Number.isSafeInteger(g.start)||!Number.isSafeInteger(g.end)||g.start<0||g.end<=g.start||now<g.start||now>=g.end)return deny("OUTSIDE_PAID_PERIOD");
  if(g.reconciliation!=="verified"||g.currency!=="USD")return deny("RECONCILIATION_REQUIRED");
  return allow("PAID_PERIOD");
}
module.exports=Object.freeze({decision});
