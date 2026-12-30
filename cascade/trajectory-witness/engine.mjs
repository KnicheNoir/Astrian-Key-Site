// Exact finite boundary-contact model. No I/O or mutable external state.
export const identity=p=>p==='SER1'||p==='SER2'?'SER':p;
const key=(a,b)=>[a,b].sort().join(':');
export function model(data, excludeOph=false){
 if(data.schema!=='aes.roman-boundary-ports/1'||data.edges.length!==256)throw Error('Unexpected model');
 const nodes=[...new Set(data.edges.flat())].sort();
 if(nodes.length!==89||!nodes.includes('SER1')||!nodes.includes('SER2'))throw Error('Invalid ports');
 const allowed=nodes.filter(p=>!excludeOph||p!=='OPH'),P=new Map(allowed.map(p=>[p,new Set()])),Q=new Map([...new Set(allowed.map(identity))].map(p=>[p,new Set()]));
 for(const [a,b] of data.edges){if(!P.has(a)||!P.has(b))continue;P.get(a).add(b);P.get(b).add(a);Q.get(identity(a)).add(identity(b));Q.get(identity(b)).add(identity(a));}
 const ports=x=>allowed.filter(p=>identity(p)===x);
 const shortest=(g,start,end)=>{if(!g.has(start)||!g.has(end))return null;const prev=new Map([[start,null]]),queue=[start];for(const a of queue){if(a===end){const path=[];for(let p=a;p!==null;p=prev.get(p))path.unshift(p);return path;}for(const b of [...g.get(a)].sort())if(!prev.has(b)){prev.set(b,a);queue.push(b)}}return null};
 const distances=(g,start)=>{const d=new Map([[start,0]]),queue=[start];for(const a of queue)for(const b of g.get(a))if(!d.has(b)){d.set(b,d.get(a)+1);queue.push(b)}return d};
 const lift=(seq,start=null,end=null)=>{
  if(!Array.isArray(seq)||!seq.length||seq.length>89||seq.some(x=>!Q.has(x)))return null;
  let paths=new Map(ports(seq[0]).filter(p=>start===null||p===start).map(p=>[p,[p]]));
  for(const x of seq.slice(1)){const next=new Map();for(const p of ports(x))for(const [q,w] of paths)if(P.get(q).has(p)&&!next.has(p))next.set(p,[...w,p]);paths=next}
  return [...paths].find(([p])=>end===null||p===end)?.[1]??null;
 };
 const inspect=(start,end)=>{
  if(!P.has(start)||!P.has(end))throw Error('Endpoint excluded or unknown');
  const a=identity(start),b=identity(end),physical=shortest(P,start,end),d=distances(Q,b),sequences=[];
  function walk(path){const x=path.at(-1);if(x===b){sequences.push({identities:path,ports:lift(path,start,end)});return}for(const y of [...Q.get(x)].sort())if(d.get(y)===d.get(x)-1)walk([...path,y])}
  if(d.has(a))walk([a]);
  return {start,end,excludeOph,physical,physicalDistance:physical?physical.length-1:null,identityDistance:d.get(a)??null,sequences,validCount:sequences.filter(x=>x.ports).length};
 };
 return {nodes:allowed,ports,inspect,lift,identityEdges:[...new Set([...Q].flatMap(([a,bs])=>[...bs].map(b=>key(a,b))))].length};
}
export function audit(data){
 const m=model(data),ns=m.nodes.filter(p=>p!=='SER1'&&p!=='SER2'),o={pairs:0,shortened:0,mixed:0,allInvalid:0,withInvalid:0,sequences:0,invalid:0};
 for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length;j++){
  const x=m.inspect(ns[i],ns[j]),n=x.sequences.length,v=x.validCount;o.pairs++;o.shortened+=+(x.identityDistance<x.physicalDistance);o.mixed+=+(v>0&&v<n);o.allInvalid+=+(v===0);o.withInvalid+=+(v<n);o.sequences+=n;o.invalid+=n-v;
 }
 return o;
}
