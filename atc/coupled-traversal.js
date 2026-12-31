/* Multicoordinate lexical research. Exact integer arithmetic, ordered witnesses, bounded local census. */
(function(g,factory){const a=factory();if(typeof module==="object"&&module.exports)module.exports=a;else g.ATCCoupled=a})(globalThis,function(){
"use strict";
const LIMIT=1000000;
function prime(n){if(!Number.isSafeInteger(n)||n<2)return false;if(n%2===0)return n===2;for(let d=3;d*d<=n;d+=2)if(n%d===0)return false;return true}
function factors(n){if(!Number.isSafeInteger(n)||n<1)return [];const out=[];for(let p=2;p*p<=n;p++)while(n%p===0){out.push(p);n/=p}if(n>1)out.push(n);return out}
function primeIndex(limit){if(!Number.isSafeInteger(limit)||limit<0||limit>LIMIT)throw Error("Prime index bound exceeded");const a=new Uint32Array(limit+1);let k=0;for(let i=2;i<=limit;i++)if(!a[i]){if(i*i<=limit)for(let j=i*i;j<=limit;j+=i)a[j]=1} // Build ranks separately: composite flags must not be overwritten before sieve ends.
 const ranks=new Uint32Array(limit+1);for(let i=2;i<=limit;i++)if(!a[i])ranks[i]=++k;return ranks}
function baseIds(w){return [...new Set(String(w.lemma).split("/").flatMap(s=>{const m=/^\s*(\d+)(?:\s+[a-z])?\s*$/i.exec(s);return m?[m[1]]:[]}))]}
function point(w){return {verse:w.verse,word:w.word,bookWord:w.bookWord,bookLetter:w.bookLetter,bookVerse:w.bookVerse,form:w.consonants,sourceForm:w.sourceForm,lemma:w.lemma,value:w.wordGematria,verseValue:w.verseGematria}}
function parse(s,A,D){if(typeof s!=="string"||s.length>400)throw Error("Enter up to eight exact spellings or H identifiers");let parts=s.trim().split(/[\s,;]+/).filter(Boolean);if(!parts.length||parts.length>8)throw Error("Enter one to eight terms");return [...new Map(parts.map(x=>{const q=D.selector(/^H\d+$/i.test(x)?{mode:"base",value:x}:{mode:"form",value:x},A);return [q.mode+":"+q.value,q]})).values()]}
function run(fullRows,selection,queries,A,D,options={}){
 if(!Array.isArray(fullRows)||!fullRows.length||!Array.isArray(selection)||!selection.length)throw Error("Load a passage first");
 if(!Array.isArray(queries)||queries.length>8)throw Error("Invalid query count");
 const q=queries.map(x=>D.selector(x,A)),scope=new Set(selection);
 if(scope.size!==selection.length)throw Error("Duplicate selected verses");
 const selected=fullRows.filter(r=>scope.has(r[0]));if(selected.length!==scope.size||selected.some((r,i)=>r[0]!==selection[i]))throw Error("Selection must follow corpus order");
 const sourceBooks=D.index(fullRows,A),selectedByBook=new Map();
 for(const id of selection){const b=id.split(".")[0];if(!selectedByBook.has(b))selectedByBook.set(b,new Set());selectedByBook.get(b).add(id)}
 const results=[],counts={groups:0,intervals:0,triples:0,primeOrdinal:0,triplePrime:0,repeatedPrimeOrdinal:0,ordinalDividesVerse:0,equalWordPrimeInteriors:0,equalLetter:0,equalWord:0,coupled:0,distinctVerseCoupled:0,shiftedPaths:0};
 let used=0;
 for(const [book,data] of sourceBooks){
  const chosen=selectedByBook.get(book);if(!chosen)continue;
  const W=data.words,active=W.filter(w=>chosen.has(w.verse));if(!active.length)continue;
  if(active.at(-1).bookWord-active[0].bookWord+1!==active.length)throw Error("Noncontiguous selection; do not bridge missing text");
  used+=active.length;if(used>400000)throw Error("Corpus bound exceeded");
  const prefix=[0];for(const w of W)prefix.push(prefix.at(-1)+w.wordGematria);
  const maxLetter=W.at(-1).bookLetter+W.at(-1).consonants.length;const maxVerse=W.reduce((n,w)=>Math.max(n,w.verseGematria),0);const rank=primeIndex(Math.max(maxLetter,maxVerse));
  const verseMap=new Map(fullRows.filter(r=>r[0].startsWith(book+".")).map(r=>[r[0],r[1]]));
  const groups=new Map();
  const add=(key,w)=>{if(!groups.has(key))groups.set(key,[]);groups.get(key).push(w)};
  if(options.census==="form"||options.census==="base"){for(const w of active)for(const k of options.census==="form"?[w.consonants]:baseIds(w))add(options.census+":"+k,w)}
  else for(const x of q){const k=x.mode+":"+x.value;groups.set(k,active.filter(w=>D.matches(w,x)))}
  const stats=[],findings=[],regular=new Map(),shifted=new Map(),intervalCache=new Map();
  const count=(s,key)=>{s[key]++;counts[key]++};
  function interval(a,b){const words=b.bookWord-a.bookWord,letters=b.bookLetter-a.bookLetter,span=prefix[b.bookWord-1]-prefix[a.bookWord-1],interior=prefix[b.bookWord-1]-prefix[a.bookWord];const p=rank[letters]||null,ord=p===words,div=letters>0&&b.verseGematria%letters===0,indexed=verseMap.get(b.verse)?.[words-1],indexedForm=indexed?A.letters(indexed[0]):null,indexedValue=indexed?A.gematria(indexed[0]):null,et=indexedForm==="את";return {from:point(a),to:point(b),words,letters,verses:b.bookVerse-a.bookVerse,span,interior,prime:{words:prime(words),letters:!!p,span:prime(span),interior:prime(interior),destinationVerse:prime(b.verseGematria)},letterPrimeOrdinal:p,primeOrdinal:ord,ordinalDividesVerse:ord&&div,etAtWordDistance:et,wordAddressEqualsEt:b.bookWord===401,destinationVerseFactors:factors(b.verseGematria),destinationVersePrimeOrdinal:rank[b.verseGematria]||null,indexedWord:indexed?{index:words,form:indexedForm,value:indexedValue,valueEqualsDestinationAddress:indexedValue===b.bookWord}:null}}
  for(const [key,h] of groups){const s={key,occurrences:h.length,intervals:0,triples:0,primeOrdinal:0,triplePrime:0,repeatedPrimeOrdinal:0,ordinalDividesVerse:0,equalWordPrimeInteriors:0,equalLetter:0,equalWord:0};counts.groups++;let prev=null,intervals=[];
   for(let i=1;i<h.length;i++){const x=interval(h[i-1],h[i]);count(s,"intervals");if(!options.census)intervals.push(x);if(x.primeOrdinal)count(s,"primeOrdinal");if(x.ordinalDividesVerse)count(s,"ordinalDividesVerse");if(x.prime.words&&x.prime.letters&&x.prime.span)count(s,"triplePrime");
    if(x.primeOrdinal||x.prime.words&&x.prime.letters&&x.prime.span) findings.push({type:"interval",key,interval:x});
    if(prev){count(s,"triples");const ew=prev.words===x.words,el=prev.letters===x.letters,ep=ew&&prev.prime.interior&&x.prime.interior,rp=ew&&el&&x.primeOrdinal;
     if(ew)count(s,"equalWord");if(el)count(s,"equalLetter");if(ep)count(s,"equalWordPrimeInteriors");if(rp)count(s,"repeatedPrimeOrdinal");
     const t={type:"triple",key,first:prev,second:x,equalWord:ew,equalLetter:el,primeInteriors:ep,repeatedPrimeOrdinal:rp},vs=[prev.from.verse,prev.to.verse,x.to.verse],signature=vs.join("|");
     if(ew||el){findings.push(t);if(!regular.has(signature))regular.set(signature,[]);regular.get(signature).push(t)}
     if(new Set(vs).size===3){const sig=signature+"|"+prev.words+"|"+x.words;if(!shifted.has(sig))shifted.set(sig,[]);shifted.get(sig).push(t)}
    }prev=x
   }stats.push(s);if(!options.census)intervalCache.set(key,intervals)
  }
  const coupled=[];
  // Same three ordered verse addresses, different lexical populations. No implied independent evidence for overlapping populations.
  for(const [signature,ts] of regular){for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){const a=ts[i],b=ts[j];if(a.key===b.key)continue;if(!(a.equalWord&&b.equalLetter||a.equalLetter&&b.equalWord))continue;counts.coupled++;const distinctVerses=new Set(signature.split("|")).size===3;if(distinctVerses)counts.distinctVerseCoupled++;coupled.push({signature,first:a,second:b,distinctVerses})}}
  const shiftedPaths=[];
  for(const ts of shifted.values())for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){const a=ts[i],b=ts[j],offset=b.first.from.bookWord-a.first.from.bookWord;if(a.key===b.key||!offset)continue;
   // Equal word differences imply the same signed displacement at every point.
   counts.shiftedPaths++;shiftedPaths.push({signature:[a.first.from.verse,a.first.to.verse,a.second.to.verse].join("|"),first:a,second:b,wordOffset:offset,letterOffsets:[b.first.from.bookLetter-a.first.from.bookLetter,b.first.to.bookLetter-a.first.to.bookLetter,b.second.to.bookLetter-a.second.to.bookLetter]})}
  results.push({book,scope:active.length,stats,findings,coupled,shiftedPaths,intervals:options.census?undefined:Object.fromEntries(intervalCache)});
 }
 return {schema:"aes.atc.coupled-traversal/1",selection:[...selection],queries:q,census:options.census||null,counts,books:results,method:"Book-absolute consonant and word starts from complete supplied books; selected consecutive occurrences only; no cross-book or noncontiguous spans. Span includes origin excludes destination; interior excludes both. Coupling requires identical ordered verse triples and complementary regular word/letter spacing; shifted paths share both word gaps and a nonzero displacement over three distinct verses. Overlapping windows are not independent discoveries; grammar may explain results. Census is descriptive; not a significance test."};
}
return Object.freeze({prime,factors,primeIndex,parse,run,baseIds});
});
