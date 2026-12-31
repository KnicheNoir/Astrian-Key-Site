(function(){
"use strict";
const G=ATCGapDiscovery,lab=$("atcGapLab"),question=$("atcGapQuestion"),book=$("atcGapBook"),answer=$("atcGapAnswer"),status=$("atcGapStatus");
let record=null,analysis=null;
function reset(){record=null;analysis=null;book.replaceChildren();book.disabled=true;$("atcGapSequence").textContent="";answer.replaceChildren();status.textContent="";$("atcGapAsk").disabled=true;$("atcGapExport").disabled=true}
const active=()=>record?.books.find(b=>b.book===book.value);
function render(){analysis=null;answer.replaceChildren();const b=active(),xs=b?.gaps.map(g=>g.gap)||[];$("atcGapSequence").textContent=xs.length?xs.slice(0,200).join(", ")+(xs.length>200?" … (first 200 shown; analysis uses all "+xs.length+")":""):"No consecutive pair in this book.";status.textContent=b?b.book+": "+b.occurrences+" occurrences · "+xs.length+" consecutive gaps · "+record.metric+" starts.":"No book in selection.";$("atcGapAsk").disabled=!xs.length}
for(const id of ["book","scope","chapter","first","lastChapter","last","distanceOriginMode","distanceOrigin","distanceMetric"]){$(id).addEventListener("change",reset);$(id).addEventListener("input",reset)}
$("load").addEventListener("click",reset);book.addEventListener("change",render);
$("atcGapRun").onclick=()=>{reset();try{if(loading||!loadedTerritory||!rows.length)throw Error("Load a passage first.");const r=G.measure(rows,{mode:$("distanceOriginMode").value,value:$("distanceOrigin").value},$("distanceMetric").value,ATC,ATCDistance);record={...r,sources:loadedTerritory.sources};for(const b of r.books){const o=el("option",b.book+" · "+b.occurrences+" occurrences");o.value=b.book;book.append(o)}book.disabled=false;book.value=r.books.find(b=>b.gaps.length)?.book||r.books[0]?.book||"";render();$("atcGapExport").disabled=false}catch(e){status.textContent=e.message}};
$("atcGapFromWord").onclick=()=>{const ctx=globalThis.ATCSelectedWordContext?.();if(!ctx)return;const word=ctx.word.consonants;$("distanceOriginMode").value="form";$("distanceOrigin").value=word;$("distanceOrigin").dispatchEvent(new Event("input",{bubbles:true}));globalThis.ATCSpatialNavigate?.("lexicalDistance");$("atcGapRun").click();lab.scrollIntoView({block:"nearest"})};
$("atcGapKeyboard").onclick=()=>globalThis.ATCOpenKeyboard?.("atcGapQuestion");
function link(text,href){const a=el("a",text);a.href=href;a.target="_blank";a.rel="noopener noreferrer";return a}
$("atcGapAsk").onclick=()=>{
 answer.replaceChildren();analysis=null;const b=active();if(!b?.gaps.length)return;
 if(!G.intent(question.value)){answer.textContent="This local instrument currently handles questions about sequence patterns, mathematical parallels and scientific applications. Try: Where else in mathematics or science might I find these gaps?";return}
 try{
  const xs=b.gaps.map(g=>g.gap),a=G.analyze(xs);analysis={book:b.book,findings:a};
  answer.append(el("h4","What the sequence supports"),el("p",a.count+" intervals · min "+a.min+" · max "+a.max+" · mean "+a.mean.toFixed(3)+" "+record.metric+" units."));
  answer.append(el("p",a.count<4?"Too few gaps for the bounded pattern tests.":a.patterns.length?a.patterns.join("; ")+". These describe this finite sequence only.":"No exact match to the tested constant, arithmetic, geometric, additive or short-period families."));
  if(a.primeMatches){const p=a.primeMatches;answer.append(el("p",p.count+" exact matches of the complete selected sequence among "+p.windows+" consecutive-prime-gap windows with both primes at most "+p.limit+". "+(p.starts.length?"First matching starting primes: "+p.starts.join(", ")+". ":"")+"No claim beyond the tested range; matches are not evidence of a common mechanism."))}
  answer.append(el("h4","Where the same measurement is useful"),el("p","Number theory: successive prime differences. The measured gap sequence is structurally comparable, not necessarily identical."),link("OEIS A001223 — prime gaps","https://oeis.org/A001223"),el("p","Neuroscience: intervals between successive neuronal spikes are analyzed for variability and temporal structure. Word positions are not elapsed time; a numerical resemblance alone does not establish a physical correspondence."),link("EPFL — Neuronal Dynamics, interval distributions","https://neuronaldynamics.epfl.ch/online/Ch7.S3.html"),el("p","Search other published integer sequences. The button below opens OEIS with at most the first 12 gaps; it sends those numbers only, not your question, text or account. This is an external lookup, not a confirmed match."));
  if(xs.length>=3)answer.append(link("Search OEIS for the first "+Math.min(12,xs.length)+" gaps","https://oeis.org/search?q="+encodeURIComponent(xs.slice(0,12).join(","))));
  answer.append(el("p","Next test: compare against a predeclared reference corpus and randomized controls before interpreting significance. This bounded instrument does not yet search scientific datasets or establish semantic equivalence."));
 }catch(e){answer.textContent=e.message}
};
$("atcGapExport").onclick=()=>{if(!record)return;const url=URL.createObjectURL(new Blob([JSON.stringify({...record,analysis},null,2)+"\n"],{type:"application/json"})),a=el("a");a.href=url;a.download="atc-occurrence-gaps.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();
