"use strict";
// Pure deterministic billing arithmetic, not a payment processor or auth boundary.
// A future server adapter must authenticate and reconcile all receipt fields.
const TIERS=Object.freeze({researcher:Object.freeze({start:999,step:10,standard:769,founding:649}),scholar:Object.freeze({start:1999,step:20,standard:1539,founding:1299})});
const MILESTONES=Object.freeze([6,12,24,36,48]);
function quote(tier,founding,completed){
  if(!Object.hasOwn(TIERS,tier)||typeof founding!=="boolean"||!Number.isSafeInteger(completed)||completed<0||completed>100000)throw Error("Invalid loyalty inputs");
  const t=TIERS[tier],floor=founding?t.founding:t.standard;
  const reductions=Math.min(completed,(t.start-floor)/t.step);
  const amount=t.start-reductions*t.step;
  return Object.freeze({currency:"USD",tier,founding,completed,nextBill:completed+1,
    amountCents:amount,originalCents:t.start,floorCents:floor,savingsCents:t.start-amount,
    nextReductionCents:Math.min(t.step,amount-floor),floorBill:1+(t.start-floor)/t.step,
    nextMilestone:MILESTONES.find(n=>n>completed)||null});
}
// Synthetic per-account ledger: one qualifying receipt per non-overlapping period.
// Only server-verified settled monthly invoices belong here. Refunds, transfers,
// disputed payments, plan changes and reinstatements require separate reconciliation.
function reconcile(tier,founding,receipts){
  quote(tier,founding,0);
  if(!Array.isArray(receipts)||receipts.length>100000)throw Error("Invalid receipt list");
  const unique=new Map();
  for(const r of receipts){
    if(!r||typeof r.invoice!=="string"||!/^synthetic:[A-Za-z0-9_-]{1,80}$/.test(r.invoice)||
       !Number.isSafeInteger(r.start)||!Number.isSafeInteger(r.end)||r.start<0||r.end<=r.start||
       r.currency!=="USD"||r.tier!==tier||!Number.isSafeInteger(r.subtotalCents)||r.subtotalCents<0||
       !["settled","unpaid","refunded","disputed"].includes(r.state))throw Error("Invalid synthetic receipt");
    const normalized={invoice:r.invoice,start:r.start,end:r.end,currency:r.currency,tier:r.tier,subtotalCents:r.subtotalCents,state:r.state};
    if(unique.has(r.invoice)&&JSON.stringify(unique.get(r.invoice))!==JSON.stringify(normalized))throw Error("Conflicting receipt; reconcile with processor");
    unique.set(r.invoice,normalized);
  }
  const rows=[...unique.values()].sort((a,b)=>a.start-b.start||a.end-b.end||a.invoice.localeCompare(b.invoice));
  if(rows.some(r=>r.state==="refunded"||r.state==="disputed"))return {status:"REVIEW",reason:"Refund/dispute policy and processor reconciliation required",nextQuote:null};
  let count=0,end=-1,savings=0;
  for(const r of rows){
    if(r.state!=="settled")continue;
    if(r.start<end)return {status:"REVIEW",reason:"Overlapping paid periods",nextQuote:null};
    const q=quote(tier,founding,count);
    if(r.subtotalCents!==q.amountCents)return {status:"REVIEW",reason:"Unexpected subscription subtotal",nextQuote:null};
    savings+=q.savingsCents;count++;end=r.end;
  }
  return {status:"SIMULATED",completed:count,cumulativeSavingsCents:savings,nextQuote:quote(tier,founding,count)};
}
module.exports=Object.freeze({quote,reconcile});
