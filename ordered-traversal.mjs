// Synthetic finite permutation fixture, not the original musical or Hebrew experiment.
export const operations=Object.freeze(["A","B","C"]);
export function step(x,op,inverse=false){
 if(!Number.isInteger(x)||x<0||x>7)throw Error("Invalid state");
 if(op==="A")return (x+(inverse?7:1))%8;
 if(op==="B")return x^3;
 if(op==="C")return (3*x)%8;
 throw Error("Unknown operation");
}
export function trace(start,ops,inverse=false){
 if(!Array.isArray(ops)||ops.length>8)throw Error("Invalid sequence");
 if(!Number.isInteger(start)||start<0||start>7)throw Error("Invalid state");
 const order=inverse?[...ops].reverse():ops;
 const states=[start];for(const op of order)states.push(step(states.at(-1),op,inverse));
 return states;
}
export function classes(start,depth){
 if(!Number.isInteger(depth)||depth<0||depth>5)throw Error("Invalid depth");
 let paths=[[]];for(let i=0;i<depth;i++)paths=paths.flatMap(p=>operations.map(op=>[...p,op]));
 const endpoints=new Map();
 for(const path of paths){const states=trace(start,path),end=states.at(-1),signature=JSON.stringify(states);if(!endpoints.has(end))endpoints.set(end,new Map());const group=endpoints.get(end);if(!group.has(signature))group.set(signature,[]);group.get(signature).push(path)}
 return endpoints;
}
