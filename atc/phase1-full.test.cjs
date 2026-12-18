const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const A=require("./engine.js"),N=require("./navigation.js"),T=require("./triplets.js"),S=require("./els-sweep.js"),C=require("./corpus-runtime-audit.js");
const read=p=>JSON.parse(fs.readFileSync(path.join(__dirname,p),"utf8"));
const manifest=read("audit/corpus-summary.json"),baseline=read("audit/runtime-v05-summary.json");
const all=[];let exod,obad;
for(const b of manifest.books){
 const bytes=fs.readFileSync(path.join(__dirname,"data",b.book+".json"));
 const blob=crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
 const d=JSON.parse(bytes),r=C.auditBook(d,b,blob,A,N);
 assert.deepEqual(r,baseline.books.find(x=>x.book===b.book));
 if(b.book==="Exod")exod=d;if(b.book==="Obad")obad=d;
 const scans=["תורה","אור"].map((target,i)=>{
   const s=S.sweep(d.rows,target,1,50,"both",A,2);
   const index=i===0?50:1,expected=i===0?r.els.slice(0,2):r.els.slice(2);
   assert.equal(s.counts.find(x=>x.step===index).count,expected[0]);assert.equal(s.counts.find(x=>x.step===-index).count,expected[1]);
   for(const w of s.samples)assert.equal(w.occupants.map(x=>x.c).join(""),target);
   return {target,counts:s.counts.map(x=>[x.step,x.count]),hits:s.totalHits,workUpperBound:s.workUpperBound,samples:s.samples};
 });
 all.push({book:b.book,blob,scans});
}
for(const [start,end] of [[0,10],[10,20],[20,30],[30,39]])assert.deepEqual(all.slice(start,end),read("audit/sweep-v05-"+start+"-"+end+".json").records);
const t=T.build(exod.rows,A),stored=read("audit/exodus-triplets-v05.json");assert.deepEqual(t,{schema:stored.schema,method:stored.method,verses:stored.verses,columns:stored.columns});
assert.equal(new Set(t.columns.flatMap(c=>c.occupants.map(x=>x.verse+":"+x.letter))).size,216);
assert.equal(t.columns.reduce((s,c)=>s+c.gematria,0),t.verses.reduce((s,v)=>s+v.gematria,0));
assert.throws(()=>T.build(exod.rows.filter(r=>r[0]!=="Exod.14.20"),A));
assert.throws(()=>T.build([...exod.rows,exod.rows.find(r=>r[0]==="Exod.14.19")],A));
for(const target of ["תורה","אור","זהב","יהוה"]){const r=S.sweep(obad.rows,target,1,25,"both",A);for(const c of r.counts){const old=A.search(obad.rows,target,c.step);assert.equal(c.count,old.length);const actual=r.samples.filter(s=>s.step===c.step);for(let i=0;i<actual.length;i++)assert.deepEqual(actual[i].occupants.map(({verseGematria,...x})=>x),old[i]);}}
console.log("PASS 39 corpus books, 7,800 sweep queries, exact stored counts and samples, all 216 triplet coordinates, 200 additional legacy skip comparisons.");
