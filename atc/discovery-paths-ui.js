(function(){
"use strict";
const root=$("discoveryPaths"),status=$("discoveryStatus"),link=$("discoveryShareLink");
let busy=false,active=null;
const launchButtons=[];
function select(p){
 active=p;link.value="";link.hidden=true;
 for(const [button,path] of launchButtons)button.setAttribute("aria-pressed",String(path===p));
 $("discoveryShare").disabled=!p;
 if(p)status.textContent=p.title+" — "+p.question;
}
async function launch(p){
 if(busy||loading){status.textContent="A passage is loading; try opening the investigation once it finishes.";return}
 busy=true;select(p);launchButtons.forEach(([b])=>b.disabled=true);
 try{
  if(p.book){
   $("book").value=p.book;$("scope").value=p.scope;$("chapter").value=String(p.chapter);$("first").value=String(p.first);
   selectionChanged();await load();
   if(!rows.length)throw Error("The requested Hebrew passage could not be loaded.");
   if(!rows[0][0].startsWith(p.book+"."+p.chapter+"."))throw Error("Unexpected passage loaded.");
   if(p.scope==="verse"&&rows[0][0]!==p.book+"."+p.chapter+"."+p.first)throw Error("Unexpected verse loaded.");
  }
  for(const [id,value] of Object.entries(p.fields||{})){
   const node=$(id);node.value=value;node.dispatchEvent(new Event("input",{bubbles:true}));node.dispatchEvent(new Event("change",{bubbles:true}));
  }
  const focus=$(p.focus);if(!focus)throw Error("Investigation instrument unavailable.");
  if(p.run)$(p.run).click();
  const scrollOptions={block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"};if(globalThis.ATCRevealInstrument)ATCRevealInstrument(focus,scrollOptions);else focus.scrollIntoView(scrollOptions);
  status.textContent=p.title+" opened. Change the parameters, inspect the evidence, or compare a new question.";
 }catch(e){status.textContent=e.message}
 finally{busy=false;launchButtons.forEach(([b])=>b.disabled=false)}
}
for(const p of ATCDiscovery.paths){
 const tile=el("article");tile.className="discoveryTile";
 tile.append(el("small","DISCOVERY PATH"),el("h3",p.title),el("p",p.question),el("p",p.description));
 const b=el("button","Investigate");b.type="button";b.setAttribute("aria-pressed","false");b.onclick=()=>launch(p);tile.append(b);launchButtons.push([b,p]);root.append(tile);
}
function incoming(){
 const p=ATCDiscovery.route(location.hash);if(!p){select(null);status.textContent="Choose a discovery to investigate.";return;}
 select(p);status.textContent="Shared investigation: "+p.title+". Choose Investigate on its card to begin. No search has run yet.";
}
window.addEventListener("hashchange",incoming);incoming();
$("discoveryShare").onclick=async()=>{
 if(!active)return;
 try{
  const url=ATCDiscovery.share(active.id,location.href);link.value=url;link.hidden=false;
  if(navigator.clipboard&&window.isSecureContext){try{await navigator.clipboard.writeText(url);status.textContent="Investigation link copied. It contains only a public discovery path.";return}catch(e){}}
  link.focus();link.select();status.textContent="Select and copy the investigation link. It contains only a public discovery path.";
 }catch(e){status.textContent=e.message}
};
})();