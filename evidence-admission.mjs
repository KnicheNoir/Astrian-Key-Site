// Evidence admission policy; eligibility is not mathematical verification.
export function admit(record, observations) {
 if (!record || record.schema !== "aes.evidence-policy/1") return "INVALID";
 if (record.state === "withdrawn") return "WITHDRAWN";
 if (record.state !== "qualified") return "NOT_TESTED";
 if (!Array.isArray(record.conditions) || !record.conditions.length || !observations || typeof observations !== "object") return "NOT_TESTED";
 for (const c of record.conditions) {
  if (!c || typeof c.key !== "string" || !["eq","lte","gte"].includes(c.op) || !Number.isSafeInteger(c.value)) return "INVALID";
  if (!Object.prototype.hasOwnProperty.call(observations,c.key) || !Number.isSafeInteger(observations[c.key])) return "NOT_TESTED";
  const v=observations[c.key];
  if (!(c.op==="eq"?v===c.value:c.op==="lte"?v<=c.value:v>=c.value)) return "OUTSIDE_SCOPE";
 }
 return "ELIGIBLE";
}
