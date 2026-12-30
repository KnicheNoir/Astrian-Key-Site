// AES Cascade · qualified receipt inheritance · synthetic five-node v1
import {NODES,audit} from "./witness-engine.mjs";
export function qualifyReceipt(receipt){
 if(!receipt||receipt.schema!=="aes.traversal-audit/1"||receipt.model!=="synthetic-five-node")throw Error("Unsupported receipt");
 const p=receipt.parameters;if(!p||typeof p.bridge!=="boolean"||![null,0,1,2].includes(p.transfer))throw Error("Invalid parameters");
 const expected=audit(p.bridge,p.transfer);
 if(JSON.stringify(receipt)!==JSON.stringify(expected))throw Error("Receipt differs from independently recalculated evidence");
 return expected;
}
export function inheritPair(receipt,from,to,revoked=false){
 if(!NODES.includes(from)||!NODES.includes(to))throw Error("Out-of-scope node");
 if(typeof revoked!=="boolean")throw Error("Revocation state invalid");
 const validated=qualifyReceipt(receipt);
 if(from===to)return {source:"physical",verdict:"identity",distance:0,path:[from],reason:"Trivial identity path."};
 const a=NODES.indexOf(from),b=NODES.indexOf(to),entry=validated.pairs.find(q=>q.from===NODES[Math.min(a,b)]&&q.to===NODES[Math.max(a,b)]);
 if(!entry)throw Error("Pair absent");
 const flip=a>b;
 const base=entry.baseline,model=entry.modeled;
 const used= !revoked && base.distance!==null && model.distance===base.distance && JSON.stringify(model.path)===JSON.stringify(base.path);
 const winner=used?model:base;
 return {source:used?"qualified-model":"physical",verdict:entry.verdict,distance:winner.distance,path:flip?[...winner.path].reverse():[...winner.path],reason:revoked?"Inherited model revoked; physical baseline used.":used?"Qualified model path exactly matches physical witness.":"Model not an admissible physical witness; baseline retained."};
}
