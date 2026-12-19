(function(){
"use strict";
const V=ATCVerseConstellation,select=$("verseConstellationSelect"),out=$("verseConstellationContent"),status=$("verseConstellationStatus");
let focusId=null,current=null;
function scroll(id){if(globalThis.ATCRevealInstrument)ATCRevealInstrument(id,{block:"start",behavior:"auto"});else $(id).scrollIntoView({block:"start",behavior:"auto"})}
function button(label,action){const b=el("button",label);b.type="button";b.onclick=action;return b}
function panel(title,description){const p=el("article");p.className="verseLens";p.append(el("h3",title));if(description)p.append(el("p",description));return p}
function jump(p,id){p.append(button("Open instrument",()=>scroll(id)))}
function render(){
 const windowRows=loading||!loadedTerritory?[]:rows.slice(page*100,page*100+100);
 const previous=focusId;select.replaceChildren();out.replaceChildren();current=null;
 $("verseConstellationExport").disabled=true;$("verseConstellationFocus").disabled=true;
 if(!windowRows.length){focusId=null;select.disabled=true;status.textContent=loading?"Loading source territory…":"Load a Hebrew territory to begin.";return}
 select.disabled=false;
 for(const r of windowRows){const opt=el("option",r[0]);opt.value=r[0];select.append(opt)}
 focusId=windowRows.some(r=>r[0]===previous)?previous:windowRows[0][0];select.value=focusId;
 const row=windowRows.find(r=>r[0]===focusId),book=focusId.split(".")[0],data=cache.get(book);
 if(!data){status.textContent="Source identity unavailable.";return}
 try{
  const source={source:data.source,blob:data.blob,license:data.license,policy:data.policy};
  const receipt=V.observation(row,source),p=receipt.profile;current={row,receipt};
  status.textContent="Focused verse "+p.verse+" · loaded territory "+loadedTerritory.firstId+" – "+loadedTerritory.lastId+". Instruments use the loaded territory unless you explicitly focus it.";
  $("verseConstellationExport").disabled=false;$("verseConstellationFocus").disabled=rows.length===1;
  const hub=el("div");hub.className="verseHub";
  hub.append(el("small","SOURCE VERSE · "+p.verse));
  const heb=el("p",p.words.map(w=>w.sourceSpelling.replaceAll("/","")).join(" "));heb.className="he";heb.lang="he";hub.append(heb);const translation=beginnerVerseEnglish(p.verse);if(translation)hub.append(el("p","English reading (ATC introductory rendering): "+translation));else hub.append(el("small","See the word meanings below. A contextual English edition is not loaded here."));
  const metrics=el("div");metrics.className="verseMetrics";
  for(const [v,l] of [[p.wordCount,"words"],[p.letters,"letters"],[p.gematria,"standard gematria"]]){const m=el("div");m.append(el("strong",String(v)),el("small",l));metrics.append(m)}hub.append(metrics);out.append(hub);
  const grid=el("div");grid.className="verseLensGrid";
  const math=panel("Numerical structure","Exact arithmetic, not a claim of significance.");
  math.append(el("p",p.factorPairs.map(x=>x.join(" × ")).join(" · ")),el("p",p.triangularIndex===null?"Whole-verse value is not triangular.":"Whole-verse value = T"+p.triangularIndex));
  math.append(el("p",p.prefixes.length?p.prefixes.map(x=>"Words 1–"+x.throughWord+": "+x.value+" = T"+x.triangularIndex).join(" · "):"No triangular word-boundary prefixes."));
  grid.append(math);
  const forms=panel("Form and occurrence","Inspect source spelling, lexical annotation and morphology. Occurrences never merge merely because they look alike.");
  for(const w of p.words){const pair=el("div"),b=button(w.consonants+" · "+w.gematria+" · #"+w.ordinal,()=>inspectWord(row,w.ordinal-1)),gloss=el("small");b.lang="he";pair.append(b,gloss);forms.append(pair);englishGloss(w.lemma,gloss)}
  forms.append(el("p",p.repeatedForms.length?p.repeatedForms.map(x=>x.value+": words "+x.ordinals.join(", ")).join(" · "):"No repeated exact consonantal forms in this verse."));
  forms.append(el("p",p.equalValues.length?p.equalValues.map(x=>x.value+": words "+x.ordinals.join(", ")).join(" · "):"No repeated word gematria values in this verse."));
  grid.append(forms);
  const grammar=panel("Grammar and vocabulary","Source morphological tags are annotations, not a complete syntactic parse.");
  for(const w of p.words){const line=el("p","#"+w.ordinal+" "+w.consonants+" · "+w.lemma+" · "+w.morph),gloss=el("small");line.append(el("br"),gloss);grammar.append(line);englishGloss(w.lemma,gloss)}jump(grammar,"subject");grid.append(grammar);
  const traverse=panel("Paths and relationships","Investigate exact traversals, compare lexical distances and preserve source coordinates.");
  for(const [label,id] of [["Signed skips","elsSweep"],["Word-boundary paths","wordEdges"],["Relational paths","relationalELS"],["Lexical distances","lexicalDistance"],["72 triplets","tripletAtlas"]])traverse.append(button(label,()=>scroll(id)));grid.append(traverse);
  const art=panel("Sonic and geometric Atelier","Create from the focused Hebrew text. Numerical artistic mapping, not historical cantillation.");
  art.append(button("Take verse to Atelier",()=>{const input=$("atelierText");if(input.value&&input.value!==p.words.map(w=>w.consonants).join(" ")&&!confirm("Replace the current Atelier input with this verse?"))return;input.value=p.words.map(w=>w.consonants).join(" ");input.dispatchEvent(new Event("input",{bubbles:true}));scroll("atelier")}));grid.append(art);
  const journal=panel("Private research leads","Related entries are matched by verse range and exact single-book source metadata; receipt-only and multi-book entries are not inferred.");
  const related=globalThis.ATCJournalUI?.related(p.verse,source)||[];
  journal.append(el("p",related.length?related.length+" related session entries":"No matching entries in the open session journal."));
  for(const e of related)journal.append(el("p",e.kind+" · "+e.title));
  journal.append(button("Open my journal",()=>scroll("researchJournal")));grid.append(journal);
  if(globalThis.ATCInheritanceUI)grid.append(ATCInheritanceUI.panel(p.verse,source,data));
  out.append(grid);
  const prov=el("p","Source: "+source.source+" · "+source.blob+" · "+source.license);prov.className="verseSource";out.append(prov);
 }catch(e){current=null;out.replaceChildren();$("verseConstellationExport").disabled=true;$("verseConstellationFocus").disabled=true;status.textContent=e.message}
}
select.onchange=()=>{focusId=select.value;render()};
$("verseConstellationFocus").onclick=()=>{
 if(loading||!current)return;
 const [book,ch,v]=current.receipt.profile.verse.split(".");
 $("book").value=book;$("scope").value="verse";$("chapter").value=ch;$("first").value=v;
 selectionChanged();$("load").click();scroll("territory");
};
$("verseConstellationExport").onclick=()=>{
 if(loading||!current)return;
 const url=URL.createObjectURL(new Blob([JSON.stringify(current.receipt,null,2)+"\n"],{type:"application/json"}));
 const a=el("a");a.href=url;a.download="atc-verse-profile-"+current.receipt.profile.verse+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
globalThis.ATCVerseConstellationUI=Object.freeze({render});render();
})();