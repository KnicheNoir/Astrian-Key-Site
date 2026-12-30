// AES research annex · pure synthetic traversal model · v1
export const NODES=["A","C1","M","C2","B"];
export function route(bridge,transfer,from,to){
 if(!NODES.includes(from)||!NODES.includes(to))throw Error("Unknown node");
 if(typeof bridge!=="boolean"||![null,0,1,2].includes(transfer))throw Error("Invalid model");
 const edges=[["A","C1",1],["C2","B",1]];
 if(bridge)edges.push(["C1","M",1],["M","C2",1]);
 if(transfer!==null)edges.push(["C1","C2",transfer]);
 const dist=new Map(NODES.map(x=>[x,Infinity])),prev=new Map(),left=new Set(NODES);dist.set(from,0);
 while(left.size){const u=[...left].sort((a,b)=>dist.get(a)-dist.get(b))[0];if(!Number.isFinite(dist.get(u)))break;left.delete(u);if(u===to)break;for(const [a,b,w] of edges){const v=a===u?b:b===u?a:null;if(v!==null&&left.has(v)&&dist.get(u)+w<dist.get(v)){dist.set(v,dist.get(u)+w);prev.set(v,u)}}}
 if(!Number.isFinite(dist.get(to)))return {distance:null,path:[]};
 const path=[to];while(path[0]!==from){const p=prev.get(path[0]);if(!p)throw Error("Missing predecessor");path.unshift(p)}
 return {distance:dist.get(to),path};
}
export function witness(bridge,transfer){return {schema:"aes.traversal-witness/1",model:"synthetic-five-node",parameters:{bridge,transfer},physical:route(bridge,null,"A","B"),modeled:route(bridge,transfer,"A","B")}}
export function verify(input){
 if(!input||typeof input!=="object"||input.schema!=="aes.traversal-witness/1"||input.model!=="synthetic-five-node")throw Error("Unsupported capsule");
 const p=input.parameters;if(!p||typeof p.bridge!=="boolean"||![null,0,1,2].includes(p.transfer))throw Error("Invalid parameters");
 const expected=witness(p.bridge,p.transfer);
 if(JSON.stringify(input.physical)!==JSON.stringify(expected.physical)||JSON.stringify(input.modeled)!==JSON.stringify(expected.modeled))throw Error("Witness distance or path mismatch");
 return expected;
}
export function audit(bridge,transfer){
 const pairs=[];let falseReachability=0,shortcuts=0;
 for(let i=0;i<NODES.length;i++)for(let j=i+1;j<NODES.length;j++){
  const from=NODES[i],to=NODES[j],baseline=route(bridge,null,from,to),modeled=route(bridge,transfer,from,to);
  let verdict="unchanged";
  if(baseline.distance===null&&modeled.distance!==null){verdict="false reachability";falseReachability++}
  else if(baseline.distance!==null&&modeled.distance!==null&&modeled.distance<baseline.distance){verdict="shortened";shortcuts++}
  else if(baseline.distance!==modeled.distance)verdict="changed";
  pairs.push({from,to,baseline,modeled,verdict});
 }
 return {schema:"aes.traversal-audit/1",model:"synthetic-five-node",parameters:{bridge,transfer},checkedPairs:pairs.length,falseReachability,shortcuts,pairs};
}
