(function(g){
"use strict";
// Local exchange adapter, not a live Cascade or constellation-storage service.
const schema="atc.constellation/0.1";
function validate(d){
 if(!d||d.schema!==schema||!Array.isArray(d.entities)||!Array.isArray(d.claims))throw Error("Unsupported constellation envelope");
 const ids=new Set(), claims=new Set();
 for(const e of d.entities){if(!e||typeof e.id!=="string"||!e.id.trim()||typeof e.label!=="string"||ids.has(e.id))throw Error("Invalid or duplicate entity");ids.add(e.id)}
 for(const c of d.claims){if(!c||typeof c.id!=="string"||!c.id.trim()||claims.has(c.id)||!ids.has(c.subject)||typeof c.predicate!=="string"||!c.predicate.trim()||typeof c.modality!=="string"||!c.modality.trim()||!["observed","attributed","derived","hypothesis"].includes(c.status)||!c.source||typeof c.source.reference!=="string"||!c.source.reference.trim())throw Error("Invalid claim or missing provenance");
 const o=c.object;if(!o||!["entity","text","number"].includes(o.kind)||(o.kind==="entity"&&!ids.has(o.value))||(o.kind==="text"&&typeof o.value!=="string")||(o.kind==="number"&&(typeof o.value!=="number"||!Number.isFinite(o.value))))throw Error("Invalid claim object");claims.add(c.id)}
 return JSON.parse(JSON.stringify(d));
}
function neighborhood(d,id){const m=validate(d);return {entity:m.entities.find(e=>e.id===id)||null,claims:m.claims.filter(c=>c.subject===id||(c.object.kind==="entity"&&c.object.value===id))}}
function evidence(d,id,observations){const m=validate(d);if(!m.entities.some(e=>e.id===id))throw Error("Unknown subject");return {schema:"atc.evidence/0.1",subject:id,constellation:m,observations:JSON.parse(JSON.stringify(observations)),status:"unreviewed",producer:"ATC"}}
g.ATCExchange={schema,validate,neighborhood,evidence};if(typeof module!=="undefined")module.exports=g.ATCExchange;
})(globalThis);
