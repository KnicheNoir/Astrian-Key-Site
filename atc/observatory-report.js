(function(g){
"use strict";
const controls=Object.freeze(["letter_inventory","word_inventory","morphology_slots"]),features=Object.freeze(["adjacent_difference_permille","mirror_difference_permille","triangular_prefix_permille"]),splits=Object.freeze(["discovery","holdout"]);
const books="Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal".split(" ");
const ineligible="INELIGIBLE_NO_SCORE_MOVEMENT_POSSIBLE_BY_DESIGN";
const digest=(x,n=64)=>typeof x==="string"&&x.length===n&&/^[a-f0-9]+$/.test(x);
function check(x,m){if(!x)throw Error(m)}
function int(x,min,max){return Number.isSafeInteger(x)&&x>=min&&x<=max}
function finite(x,min,max){return typeof x==="number"&&Number.isFinite(x)&&x>=min&&x<=max}
function canonical(x){if(Array.isArray(x))return "["+x.map(canonical).join(",")+"]";if(x&&typeof x==="object")return "{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";return JSON.stringify(x)}
function source(s){
 check(s&&digest(s.commit,40)&&digest(s.archive_sha256)&&s.source==="https://github.com/openscriptures/morphhb","Unsupported source identity");
 check(typeof s.attribution==="string"&&s.attribution.length>0&&s.attribution.length<=2000,"Attribution required");
 check(s.files&&Object.keys(s.files).length===39&&books.every(b=>digest(s.files[b+".xml"])),"Incomplete source file identities");
}
function manifest(m){
 check(m&&m.config&&m.config.version==="aes.cascade.relational-observatory/0.1","Unsupported manifest version");
 const c=m.config;source(m.source);
 check(digest(c.experiment_id)&&digest(c.engine_sha256),"Invalid experiment or engine identity");
 check(Array.isArray(c.books)&&c.books.length>0&&c.books.length<=39&&new Set(c.books).size===c.books.length&&c.books.every(b=>books.includes(b)),"Invalid book selection");
 check(Array.isArray(c.holdout_books)&&new Set(c.holdout_books).size===c.holdout_books.length&&c.holdout_books.every(b=>books.includes(b)),"Invalid holdout books");
 check(canonical(c.controls)===canonical(controls)&&canonical(c.features)===canonical(features),"Unsupported control/feature family");
 check(c.text_policy==="main written w tokens, no note/qere, Hebrew letters only, final forms standard values","Unknown text policy");
 check(int(c.seed,0,Number.MAX_SAFE_INTEGER)&&int(c.trials,1,100000)&&int(c.shard_size,1,4096)&&c.limit===0,"Unsupported run configuration");
 check(int(m.verse_count,1,100000)&&m.shard_count===Math.ceil(m.verse_count/c.shard_size),"Inconsistent manifest coverage");
 return m;
}
function holm(rows){
 const ranked=rows.map((r,i)=>({i,p:r.p_two_sided})).sort((a,b)=>a.p-b.p||a.i-b.i),out=Array(rows.length);let prior=0;
 for(let i=0;i<ranked.length;i++){const x=ranked[i];prior=Math.max(prior,Math.min(1,x.p*(ranked.length-i)));out[x.i]=prior}return out;
}
function validate(m,r){
 manifest(m);const c=m.config;
 check(r&&r.schema==="aes.cascade.report/0.1"&&r.experiment_id===c.experiment_id,"Report/manifest experiment mismatch");
 check(canonical(r.source)===canonical(m.source),"Report/manifest source mismatch");
 check(r.planned_shards===m.shard_count&&r.planned_verses===m.verse_count&&r.trials_per_eligible_control===c.trials,"Report/manifest plan mismatch");
 check(["COMPLETE","PARTIAL"].includes(r.status)&&typeof r.scope==="string"&&r.scope.length<=80,"Unknown report status/scope");
 check(int(r.completed_shards,0,m.shard_count)&&int(r.completed_verses,0,m.verse_count),"Invalid completion counts");
 check(Array.isArray(r.shards)&&r.shards.length===r.completed_shards&&new Set(r.shards.map(x=>x.index)).size===r.shards.length&&r.shards.every(x=>int(x.index,0,m.shard_count-1)&&digest(x.sha256)),"Invalid shard identities");
 const counted=r.shards.reduce((n,x)=>n+Math.min(c.shard_size,m.verse_count-x.index*c.shard_size),0);
 check(counted===r.completed_verses,"Shard/verse count mismatch");
 const complete=r.completed_shards===m.shard_count&&r.completed_verses===m.verse_count;
 check((r.status==="COMPLETE")===complete,"Completion status inconsistent");
 check(digest(r.records_sha256),"Missing records digest");
 check(r.coverage&&typeof r.coverage==="object"&&!Array.isArray(r.coverage),"Missing coverage");
 const known=new Set(),coverage=[];
 for(const split of splits){
  const vk=split+"/verses",n=r.coverage[vk]??0;known.add(vk);check(int(n,0,r.completed_verses),"Invalid split count");
  for(const control of controls){const tk=split+"/"+control+"/TESTED",ik=split+"/"+control+"/"+ineligible;known.add(tk);known.add(ik);
   const tested=r.coverage[tk]??0,excluded=r.coverage[ik]??0;check(int(tested,0,n)&&int(excluded,0,n)&&tested+excluded<=n,"Invalid control coverage");
   coverage.push({split,control,verses:n,tested,ineligible:excluded,unknown:n-tested-excluded});
  }
 }
 check(Object.keys(r.coverage).every(k=>known.has(k)),"Unsupported coverage state");
 check(coverage[0].verses+coverage[3].verses===r.completed_verses,"Split/verse count mismatch");
 check(Array.isArray(r.pooled_tests)&&r.pooled_tests.length<=18,"Invalid pooled tests");
 const keys=new Set(),tests=r.pooled_tests.map(t=>{
  check(t&&splits.includes(t.split)&&controls.includes(t.control)&&features.includes(t.feature),"Unknown test");
  const key=[t.split,t.control,t.feature].join("/");check(!keys.has(key),"Duplicate test");keys.add(key);
  const n=coverage.find(x=>x.split===t.split&&x.control===t.control).tested;
  check(n>0&&t.eligible_verses===n,"Test eligibility mismatch");
  for(const k of ["observed_mean","null_mean","null_min_mean","null_max_mean"])check(finite(t[k],0,1000),"Invalid "+k);
  check(t.null_min_mean<=t.null_mean&&t.null_mean<=t.null_max_mean,"Null bounds mismatch");
  check(finite(t.difference,-1000,1000)&&Math.abs(t.observed_mean-t.null_mean-t.difference)<1e-7,"Effect mismatch");
  check(finite(t.p_two_sided,0,1)&&finite(t.p_holm,0,1),"Invalid p-value");
  return {split:t.split,control:t.control,feature:t.feature,eligible_verses:t.eligible_verses,observed_mean:t.observed_mean,null_mean:t.null_mean,null_min_mean:t.null_min_mean,null_max_mean:t.null_max_mean,difference:t.difference,p_two_sided:t.p_two_sided,p_holm:t.p_holm};
 });
 const adjusted=holm(tests);
 check(tests.every((t,i)=>Math.abs(t.p_holm-adjusted[i])<1e-9),"Holm adjustment mismatch");
 const fullFamily=tests.length===18&&coverage.every(x=>x.tested>0&&x.unknown===0);
 const inferenceReady=complete&&fullFamily;
 return {experimentId:c.experiment_id,engine:c.engine_sha256,sourceCommit:m.source.commit,sourceArchive:m.source.archive_sha256,policy:c.text_policy,books:c.books.slice(),holdoutBooks:c.books.filter(b=>c.holdout_books.includes(b)),trials:c.trials,scope:r.scope,complete,completedVerses:r.completed_verses,plannedVerses:m.verse_count,completedShards:r.completed_shards,plannedShards:m.shard_count,coverage,tests,fullFamily,inferenceReady,adjustedBelow05:inferenceReady?tests.filter(t=>t.p_holm<0.05).length:null,recordsDigest:r.records_sha256,qualification:"Supplier report checked for schema, manifest consistency, arithmetic and Holm adjustment. Records/shard/source bytes and underlying permutation calculations are not independently verified. No semantic or causal inference."};
}
g.ATCObservatory=Object.freeze({manifest,validate,holm,controls,features,splits});if(typeof module!=="undefined")module.exports=g.ATCObservatory;
})(globalThis);