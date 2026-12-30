// Bounded piano-key traversal. No wraparound or inferred Hebrew assignment.
export function pianoTrace(start, intervals) {
 if(!Number.isInteger(start)||start<1||start>88||!Array.isArray(intervals)||intervals.length>12||intervals.some(n=>!Number.isInteger(n)||Math.abs(n)>87))throw Error("Invalid piano path");
 const states=[start];
 for(let i=0;i<intervals.length;i++){
  const next=states.at(-1)+intervals[i];
  if(next<1||next>88)return {status:"OUTSIDE_KEYBOARD",states,failedStep:i,attempted:next};
  states.push(next);
 }
 return {status:"COMPLETE",states};
}
export function pianoInverse(start,intervals){
 const f=pianoTrace(start,intervals);
 if(f.status!=="COMPLETE")return {forward:f,inverse:null};
 return {forward:f,inverse:pianoTrace(f.states.at(-1),[...intervals].reverse().map(n=>-n))};
}
