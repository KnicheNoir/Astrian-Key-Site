(function(g){const alphabet="אבגדהוזחטיכלמנסעפצקרשת",v=Object.fromEntries([...alphabet].map((c,i)=>[c,[1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,200,300,400][i]]));Object.assign(v,{ך:20,ם:40,ן:50,ף:80,ץ:90});const letters=s=>[...s].filter(c=>Object.hasOwn(v,c)).join("");const gematria=s=>[...s].reduce((a,c)=>a+(v[c]||0),0);function stream(rows){const a=[];for(const [id,words] of rows){let pos=0;words.forEach((w,i)=>[...letters(w[0])].forEach((c,j)=>a.push({c,verse:id,letter:++pos,word:i+1,wordLetter:j+1,lemma:w[1],morph:w[2]})))}return a}function search(rows,target,step){if(!target||letters(target)!==target||!Number.isSafeInteger(step)||!step)throw Error("Enter Hebrew letters and a nonzero integer skip.");const a=stream(rows),hits=[];for(let i=0;i<a.length;i++){const e=i+(target.length-1)*step;if(e<0||e>=a.length||a[i].verse.split(".")[0]!==a[e].verse.split(".")[0]||a[i].c!==target[0])continue;let ok=true;for(let j=1;j<target.length;j++)if(a[i+j*step].c!==target[j]){ok=false;break}if(ok)hits.push([...target].map((_,j)=>a[i+j*step]))}return hits}g.ATC={letters,gematria,stream,search};
// Exact shared textual occupants; screen coordinates are never identifiers.
function intersections(rows,queries){
 if(!Array.isArray(queries)||queries.length<2)throw Error("At least two traversals required.");
 const totals=new Map(rows.map(([id,words])=>[id,gematria(words.map(w=>w[0]).join(""))]));
 const occupants=new Map(), traversals=[];
 queries.forEach((q,qi)=>{
  const hits=q.coordinates!==undefined?gridPaths(rows,q.target,q.coordinates,q.width):q.offsets!==undefined?searchPath(rows,q.target,q.offsets):search(rows,q.target,q.step);
  traversals.push({query:qi,target:q.target,step:q.step,offsets:q.offsets,coordinates:q.coordinates,width:q.width,hitCount:hits.length});
  hits.forEach((hit,hi)=>hit.forEach((x,ordinal)=>{
   const key=x.verse+":"+x.letter;
   if(!occupants.has(key))occupants.set(key,{...x,verseGematria:totals.get(x.verse),members:[]});
   occupants.get(key).members.push({query:qi,hit:hi,ordinal:ordinal+1,step:q.step,offset:x.offset});
  }));
 });
 return {schema:"atc.intersections/0.1",traversals,intersections:[...occupants.values()].filter(x=>new Set(x.members.map(m=>m.query)).size>=2)};
}
g.ATC.intersections=intersections;

// Explicit ordered offsets are a mechanism, not a canonical traversal law.
// Offset zero anchors the first occupant; revisits and reversals are preserved.
function searchPath(rows,target,offsets){
 if(!target||letters(target)!==target||!Array.isArray(offsets)||offsets.length!==target.length||offsets[0]!==0||!offsets.every(Number.isSafeInteger))throw Error("Supply one integer offset per Hebrew letter, starting at zero.");
 const a=stream(rows),hits=[];
 for(let i=0;i<a.length;i++){
  if(a[i].c!==target[0])continue;
  const book=a[i].verse.split(".")[0],path=[];
  for(let j=0;j<offsets.length;j++){
   const k=i+offsets[j],x=a[k];
   if(!Number.isSafeInteger(k)||!x||x.verse.split(".")[0]!==book||x.c!==target[j])break;
   path.push({...x,offset:offsets[j],ordinal:j+1});
  }
  if(path.length===target.length)hits.push(path);
 }
 return hits;
}
g.ATC.searchPath=searchPath;

// Experimental topology projection: explicit row-major coordinates, no implicit wrap.
// Not a recovered canonical ATC traversal law.
function gridPaths(rows,target,coordinates,width){
 if(!Number.isSafeInteger(width)||width<1||!target||letters(target)!==target||!Array.isArray(coordinates)||coordinates.length!==target.length||!coordinates.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isSafeInteger))||coordinates[0].some(x=>x!==0))throw Error("Invalid grid traversal specification.");
 const books=new Map();for(const x of stream(rows)){const b=x.verse.split(".")[0];if(!books.has(b))books.set(b,[]);books.get(b).push(x)}
 const hits=[];
 for(const [book,a] of books)for(let i=0;i<a.length;i++){
  if(a[i].c!==target[0])continue;
  const origin=[Math.floor(i/width),i%width],path=[];
  for(let j=0;j<coordinates.length;j++){
   const [dr,dc]=coordinates[j],r=origin[0]+dr,c=origin[1]+dc,k=r*width+c;
   if(r<0||c<0||c>=width||!Number.isSafeInteger(k)||!a[k]||a[k].c!==target[j])break;
   path.push({...a[k],ordinal:j+1,coordinate:[r,c],origin,offset:k-i,book});
  }
  if(path.length===target.length)hits.push(path);
 }
 return hits;
}
g.ATC.gridPaths=gridPaths;
if(typeof module!=="undefined")module.exports=g.ATC})(globalThis);