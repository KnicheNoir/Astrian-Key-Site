/* Astrian Spatial Launcher — local layout only; no research data or network calls. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else api.mount(root)})(typeof globalThis==="object"?globalThis:this,function(){
"use strict";
const TOOLS=Object.freeze({welcomeGuide:"Discover",territory:"Read Hebrew",subject:"Word meanings",verseConstellation:"Verse constellation",discovery:"Investigate a question",translationOverlay:"Translations",lexicalDistance:"Word distances",sequenceCartography:"Letter patterns",relationalCartography:"Compare letter paths",elsSweep:"Letter intervals",wordEdges:"Word boundaries",relationalELS:"Custom letter paths",tripletAtlas:"72 triplets",observatory:"Research evidence",constellation:"Connected evidence",art:"Sound & images",atelier:"Creative studio",researchJournal:"Research journal",toolStudio:"Tool workshop",library:"Source library",sourceMethod:"Source & method"});
const tool=(id)=>({id:"t-"+id,type:"tool",tool:id});
const folder=(id,name,children)=>({id,type:"folder",name,children});
const defaults=()=>({schema:"aes.atc.spatial-layout/1",name:"Astrian workspace",children:[
folder("f-read","Explore",["welcomeGuide","territory","subject","translationOverlay","library"].map(tool)),
folder("f-analyze","Investigate",[tool("verseConstellation"),folder("f-pattern","Letter paths",["sequenceCartography","elsSweep","relationalCartography","relationalELS","wordEdges","tripletAtlas"].map(tool)),tool("lexicalDistance"),tool("discovery"),tool("observatory"),tool("constellation"),tool("sourceMethod")]),
folder("f-create","Create",["art","atelier","toolStudio"].map(tool)),tool("researchJournal")]});
const nameOk=s=>typeof s==="string"&&s.trim().length>0&&s.length<=64&&!/[\u0000-\u001f\u007f]/.test(s);
const STYLE_DEFAULT=Object.freeze({backdrop:"ocean",icons:"pearl",motion:"unfold",glyphSize:"standard"});
const STYLE_VALUES=Object.freeze({backdrop:["ocean","violet","obsidian"],icons:["pearl","copper","jade"],motion:["unfold","fold","still"],glyphSize:["compact","standard","large"]});
function appearance(v){if(!v||typeof v!=="object"||Array.isArray(v))throw Error("Invalid appearance");const a={};for(const [k,values] of Object.entries(STYLE_VALUES)){const value=v[k]??STYLE_DEFAULT[k];if(!values.includes(value))throw Error("Invalid "+k);a[k]=value}return a}
function validate(v){
 if(!v||v.schema!=="aes.atc.spatial-layout/1"||!nameOk(v.name)||!Array.isArray(v.children))throw Error("Invalid layout");
 let count=0;const ids=new Set();
 function clean(list,depth){
  if(!Array.isArray(list)||depth>5)throw Error("Folder depth limit");
  return list.map(n=>{
   if(++count>100||!n||typeof n.id!=="string"||!/^[A-Za-z0-9_-]{1,72}$/.test(n.id)||n.id==="root"||ids.has(n.id))throw Error("Invalid or duplicate item");
   ids.add(n.id);
   if(n.type==="tool"&&Object.hasOwn(TOOLS,n.tool)){const t={id:n.id,type:"tool",tool:n.tool};if(n.label!==undefined){if(!nameOk(n.label))throw Error("Invalid shortcut label");t.label=n.label.trim()}return t}
   if(n.type==="folder"&&nameOk(n.name))return {id:n.id,type:"folder",name:n.name.trim(),children:clean(n.children,depth+1)};
   throw Error("Unknown instrument or invalid folder");
  });
 }
 const result={schema:v.schema,name:v.name.trim(),children:clean(v.children,0)};if(v.appearance!==undefined)result.appearance=appearance(v.appearance);return result;
}
function locate(root,id){if(id==="root")return {node:root,parent:null};function walk(p){for(const n of p.children){if(n.id===id)return {node:n,parent:p};if(n.type==="folder"){const found=walk(n);if(found)return found}}return null}return walk(root)}
function edit(layout,action){
 const next=validate(layout),dest=id=>{const n=locate(next,id)?.node;if(!n||!Array.isArray(n.children))throw Error("Folder unavailable");return n};
 if(action.kind==="renameLayout"){next.name=action.name}
 else if(action.kind==="appearance"){next.appearance=appearance({...next.appearance,...action.values})}
 else if(action.kind==="addFolder"){dest(action.parent).children.push(folder(action.id,action.name,[]))}
 else if(action.kind==="addTool"){dest(action.parent).children.push({id:action.id,type:"tool",tool:action.tool})}
 else if(action.kind==="group"){
  const a=locate(next,action.source),b=locate(next,action.target);
  if(!a||!b||a.node===b.node||!a.parent||a.parent!==b.parent||a.node.type!=="tool"||b.node.type!=="tool")throw Error("Choose two instruments in the same folder");
  const siblings=a.parent.children,first=Math.min(siblings.indexOf(a.node),siblings.indexOf(b.node)),members=siblings.filter(n=>n===a.node||n===b.node);
  a.parent.children=siblings.filter(n=>!members.includes(n));a.parent.children.splice(first,0,folder(action.id,action.name,members));
 } else {
  const found=locate(next,action.id);if(!found||!found.parent)throw Error("Item unavailable");
  const {node,parent}=found,idx=parent.children.indexOf(node);
  if(action.kind==="rename"){if(node.type==="folder")node.name=action.name;else node.label=action.name}
  else if(action.kind==="remove"){if(node.type==="folder"&&node.children.length)throw Error("Move the folder's contents first");parent.children.splice(idx,1)}
  else if(action.kind==="move"){
   const target=dest(action.parent);
   if(node.type==="folder"&&(target===node||(action.parent!=="root"&&locate(node,action.parent))))throw Error("A folder cannot contain itself");
   parent.children.splice(idx,1);
   const index=action.index===undefined?target.children.length:action.index;
   if(!Number.isInteger(index)||index<0||index>target.children.length)throw Error("Invalid position");
   target.children.splice(index,0,node);
  }else throw Error("Unknown layout action");
 }
 return validate(next);
}
function folders(root){const out=[{id:"root",label:root.name}];function walk(n,p){for(const f of n.children)if(f.type==="folder"){const label=p+" / "+f.name;out.push({id:f.id,label});walk(f,label)}}walk(root,root.name);return out}
function arc(n,i){const u=n===1?0:2*i/(n-1)-1;return {x:50+u*34,y:25+Math.abs(u)**1.7*23,turn:u*27,tilt:u*7}}
function dropAction(layout,source,target,zone,newId){
 if(!["before","center","after"].includes(zone))return null;
 const a=locate(layout,source),b=locate(layout,target);
 if(!a||!b||a.node===b.node||!a.parent||a.parent!==b.parent)return null;
 if(zone==="center"&&b.node.type==="folder")return {kind:"move",id:source,parent:target};
 if(zone==="center"&&a.node.type==="tool"&&b.node.type==="tool")return {kind:"group",source,target,id:newId,name:"New folder"};
 const siblings=a.parent.children.filter(n=>n!==a.node),index=siblings.indexOf(b.node);
 return {kind:"move",id:source,parent:a.parent===layout?"root":a.parent.id,index:index+(zone==="after"?1:0)};
}
function mount(w){
 const d=w.document,$=id=>d.getElementById(id),dialog=$("atcSpatial"),stage=$("atcSpatialStage"),list=$("atcSpatialArrangeList"),status=$("atcSpatialStatus");
 if(!dialog||!stage||!list||!status)return;
 let layout=defaults(),path=["root"],page=0,selected=null,arranging=false,mode="fan",pending=null,counter=0,dragged=null,importGeneration=0,undoStack=[],lastInstrument=null,press=null,suppressClickUntil=0;
 const slot=$("atcWorkspaceSlot");
 if(slot)slot.append(dialog);
 const remember=()=>{undoStack.push({layout,path:[...path],page});if(undoStack.length>30)undoStack.shift()};
 const undo=()=>{const prior=undoStack.pop();if(!prior)return;layout=prior.layout;path=prior.path;page=prior.page;selected=null;render();tell("Previous arrangement restored.")};
 const tell=t=>status.textContent=t;
 const button=(label,action)=>{const b=d.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",action);return b};
 const current=()=>locate(layout,path.at(-1))?.node||layout;
 const id=()=>{let s;do{s="item-"+(++counter)}while(locate(layout,s));return s};
 const title=n=>n.type==="folder"?n.name:n.label||TOOLS[n.tool];
 const apply=a=>{try{const next=edit(layout,a);remember();layout=next;render();tell(a.kind==="group"?"Folder created. You can rename it or undo.":"Layout updated in this session. Undo is available.")}catch(e){tell(e.message)}};
 function goto(n){
  if(arranging){selected=n.id;render();return}
  if(n.type==="folder"){path.push(n.id);page=0;selected=null;render(true);tell("Open any instrument here. Swipe across the tiles for more, or hold one to arrange.");return}
  if(typeof w.ATCSpatialNavigate!=="function"){tell("Instrument navigation unavailable.");return}
  if(!w.ATCSpatialNavigate(n.tool))tell("Instrument unavailable.");
 }
 function glyph(n){
  const s=d.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 60 60");s.setAttribute("aria-hidden","true");s.setAttribute("focusable","false");
  const add=(tag,attrs)=>{const e=d.createElementNS(s.namespaceURI,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);s.append(e)};
  if(n.type==="folder"){add("path",{d:"M7 18H24L30 24H53V48H7Z",fill:"currentColor","fill-opacity":".12",stroke:"currentColor","stroke-width":"1.6","stroke-linejoin":"round"});add("path",{d:"M7 24H53M12 12H24L30 18H48",fill:"none",stroke:"currentColor","stroke-opacity":".7"});for(let i=0;i<Math.min(4,n.children.length);i++)add("rect",{x:14+i*9,y:31,width:6,height:8,rx:1,fill:"currentColor","fill-opacity":".72"})}
  else{add("circle",{cx:30,cy:30,r:22,fill:"none",stroke:"currentColor","stroke-opacity":".48"});add("path",{d:"M30 8 37 23 52 30 37 37 30 52 23 37 8 30 23 23Z",fill:"currentColor","fill-opacity":".11",stroke:"currentColor","stroke-width":"1.2"});add("circle",{cx:30,cy:30,r:8,fill:"none",stroke:"currentColor"});add("circle",{cx:30,cy:30,r:3,fill:"currentColor"})}return s;
 }
 function render(focus=false){
  while(path.length>1&&!locate(layout,path.at(-1)))path.pop();
  const n=current(),children=n.children,cap=stage.clientWidth<480?3:5,limit=mode==="grid"?9:cap;
  const pages=Math.max(1,Math.ceil(children.length/limit));page=Math.max(0,Math.min(page,pages-1));
  $("atcSpatialTitle").textContent=path.length===1?layout.name:n.name;
  $("atcSpatialDepth").textContent=path.length===1?"ROOT · CHOOSE A DIRECTION":"LEVEL "+(path.length-1)+" · "+children.length+" ITEMS";
  const crumbs=$("atcSpatialCrumbs");crumbs.replaceChildren();
  path.forEach((key,i)=>{const b=button(i===0?layout.name:locate(layout,key).node.name,()=>{path=path.slice(0,i+1);page=0;selected=null;render(true)});b.setAttribute("aria-current",i===path.length-1?"location":"false");crumbs.append(b)});
  stage.dataset.view=mode;stage.replaceChildren();
  const visible=children.slice(page*limit,(page+1)*limit);
  const connections=d.createElementNS("http://www.w3.org/2000/svg","svg");connections.setAttribute("viewBox","0 0 100 100");connections.setAttribute("preserveAspectRatio","none");connections.setAttribute("class","spatial-connections");connections.setAttribute("aria-hidden","true");
  if(mode==="fan"){for(let i=0;i<visible.length;i++){const a=arc(visible.length,i),p=d.createElementNS(connections.namespaceURI,"path");p.setAttribute("d","M50 88 Q50 68 "+a.x+" "+a.y);p.setAttribute("fill","none");p.setAttribute("stroke","#91d9d1");p.setAttribute("stroke-width",".35");p.setAttribute("stroke-opacity",".46");connections.append(p)}stage.append(connections)}
  visible.forEach((item,i)=>{
   const b=button("",()=>goto(item)),a=arc(visible.length,i);b.className="spatial-tile";b.dataset.item=item.id;b.dataset.kind=item.type;b.style.setProperty("--sx",a.x+"%");b.style.setProperty("--sy",a.y+"%");b.style.setProperty("--turn",a.turn+"deg");b.style.setProperty("--tilt",a.tilt+"deg");b.style.setProperty("--delay",i*55+"ms");b.setAttribute("aria-label",title(item)+(item.type==="folder"?", folder, "+item.children.length+" items":""));
   if(arranging)b.setAttribute("aria-pressed",String(selected===item.id));
   b.append(glyph(item));const label=d.createElement("span");label.textContent=title(item);b.append(label);const meta=d.createElement("small");meta.textContent=item.type==="folder"?item.children.length+" instruments":"INSTRUMENT";b.append(meta);stage.append(b);
   b.draggable=arranging;
   b.addEventListener("dragstart",e=>{if(!arranging){e.preventDefault();return}dragged=item.id;e.dataTransfer.setData("text/plain",item.id);e.dataTransfer.effectAllowed="move"});
   b.addEventListener("dragend",()=>{dragged=null});
   b.addEventListener("dragover",e=>{if(arranging&&dragged&&dragged!==item.id)e.preventDefault()});
   b.addEventListener("drop",e=>{e.preventDefault();const from=dragged;dragged=null;if(!arranging||!from||from===item.id)return;const source=locate(layout,from);if(!source||source.parent!==current())return;const q=b.getBoundingClientRect(),u=(e.clientX-q.left)/Math.max(1,q.width),zone=u<.23?"before":u>.77?"after":"center";const a=dropAction(layout,from,item.id,zone,id());if(a)apply(a)});
  });
  if(!visible.length){const p=d.createElement("p");p.className="spatial-empty";p.textContent="Empty folder. Choose Arrange to add instruments.";stage.append(p)}
  $("atcSpatialPage").textContent=(page+1)+" / "+pages;$("atcSpatialPrev").disabled=page===0;$("atcSpatialNext").disabled=page>=pages-1;
  $("atcSpatialUp").disabled=path.length===1;$("atcSpatialArrange").setAttribute("aria-pressed",String(arranging));$("atcSpatialArrange").textContent=arranging?"Done":"Arrange";$("atcSpatialEditor").hidden=!arranging;
  $("atcSpatialView").textContent=mode==="fan"?"Grid view":"Fan view";list.replaceChildren();
  if(arranging)children.forEach((item,i)=>{const row=d.createElement("div");row.className="spatial-edit-row";const label=button(title(item),()=>{selected=item.id;render()});label.setAttribute("aria-pressed",String(selected===item.id));const up=button("↑",()=>apply({kind:"move",id:item.id,parent:path.at(-1),index:i-1})),down=button("↓",()=>apply({kind:"move",id:item.id,parent:path.at(-1),index:i+1}));up.setAttribute("aria-label","Move "+title(item)+" earlier");down.setAttribute("aria-label","Move "+title(item)+" later");up.disabled=i===0;down.disabled=i===children.length-1;row.append(label,up,down);list.append(row)});
  const dest=$("atcSpatialDestination");dest.replaceChildren();folders(layout).forEach(f=>{const o=d.createElement("option");o.value=f.id;o.textContent=f.label;dest.append(o)});
  const found=selected&&locate(layout,selected);$("atcSpatialMove").disabled=!found;$("atcSpatialRemove").disabled=!found;$("atcSpatialRename").disabled=!found;
  $("atcSpatialSelected").textContent=found?"Selected: "+title(found.node):"Select an item to arrange.";
  const style=appearance(layout.appearance||{});for(const [key,value] of Object.entries(style)){dialog.dataset[key]=value;const input=$("atcStyle"+key);input.value=value}
  $("atcSpatialUndo").disabled=!undoStack.length;
  $("atcSpatialClose").disabled=!lastInstrument;
  if(focus)stage.querySelector("button")?.focus({preventScroll:true});
 }
 function showHome(){d.body.dataset.atcRoom="home";if(!dialog.open)dialog.show();render()}
 function open(){if(d.body.dataset.atcRoom!=="home")w.ATCSpatialNavigate?.("welcomeGuide");showHome();stage.scrollIntoView({block:"nearest"});}
 function room(target){
  if(target==="welcomeGuide"){showHome();return}
  if(!Object.hasOwn(TOOLS,target))return;
  lastInstrument=target;d.body.dataset.atcRoom="instrument";if(dialog.open)dialog.close();
  $("atcHomeResume").textContent="Resume "+TOOLS[target];$("atcHomeResume").disabled=false;
 }
 d.addEventListener("atc:instrument-revealed",e=>room(e.detail?.id));
 w.addEventListener("hashchange",()=>room(w.location.hash.slice(1)||"welcomeGuide"));
 $("guideAll").addEventListener("click",()=>{d.body.dataset.atcRoom="all";if(dialog.open)dialog.close()});
 $("guideReset").addEventListener("click",showHome);
 $("atcHomeResume").addEventListener("click",()=>{if(lastInstrument)w.ATCSpatialNavigate?.(lastInstrument)});
 $("atcSpatialUndo").addEventListener("click",undo);
 for(const key of Object.keys(STYLE_VALUES))$("atcStyle"+key).addEventListener("change",e=>apply({kind:"appearance",values:{[key]:e.target.value}}));
 $("atcHomeGuide").addEventListener("click",()=>{const guide=$("atcOptionalGuide");guide.open=!guide.open;if(guide.open)guide.scrollIntoView({block:"nearest"})});
 const search=$("atcHomeSearch"),results=$("atcHomeSearchResults");
 const aliases={territory:"bible passage scripture verse genesis exodus read hebrew",subject:"light gold water dictionary english hebrew word meaning glossary",verseConstellation:"gematria numbers mathematics calculate values letters",sequenceCartography:"els hidden pattern skips",elsSweep:"els intervals skip",translationOverlay:"english editions compare",researchJournal:"notes discoveries save backup",art:"music piano sound visual color",toolStudio:"build tools widgets calculator clock",observatory:"verify evidence controls statistics",tripletAtlas:"exodus 72 names triplets",lexicalDistance:"compare distance words proximity"};
 search.addEventListener("input",()=>{results.replaceChildren();const query=search.value.trim().toLowerCase();if(!query)return;for(const [key,label] of Object.entries(TOOLS).filter(([key,label])=>(key+" "+label+" "+(aliases[key]||"")).toLowerCase().includes(query))){results.append(button(label,()=>{search.value="";results.replaceChildren();w.ATCSpatialNavigate?.(key)}))}if(!results.children.length)results.textContent="No matching instrument."});
 d.querySelectorAll("[data-home-instrument]").forEach(b=>b.addEventListener("click",()=>w.ATCSpatialNavigate?.(b.dataset.homeInstrument)));
 w.ATCOpenSpatial=open;
 $("atcSpatialOpen").addEventListener("click",open);
 $("atcSpatialFromCompass")?.addEventListener("click",()=>{w.ATCSpatialLegacy?.(false);open()});
 $("atcSpatialClose").addEventListener("click",()=>{if(lastInstrument)w.ATCSpatialNavigate?.(lastInstrument)});
 $("atcSpatialLegacy").addEventListener("click",()=>w.ATCSpatialLegacy?.(true));
 $("atcSpatialUp").addEventListener("click",()=>{if(path.length>1)path.pop();page=0;selected=null;render(true)});
 $("atcSpatialPrev").addEventListener("click",()=>{page--;render(true)});$("atcSpatialNext").addEventListener("click",()=>{page++;render(true)});
 $("atcSpatialView").addEventListener("click",()=>{mode=mode==="fan"?"grid":"fan";page=0;render()});
 $("atcSpatialArrange").addEventListener("click",()=>{arranging=!arranging;selected=null;render()});
 const picker=$("atcSpatialTool");Object.entries(TOOLS).forEach(([value,label])=>{const o=d.createElement("option");o.value=value;o.textContent=label;picker.append(o)});
 $("atcSpatialNameLayout").addEventListener("click",()=>apply({kind:"renameLayout",name:$("atcSpatialName").value}));
 $("atcSpatialAddFolder").addEventListener("click",()=>{const input=$("atcSpatialName");if(!nameOk(input.value)){tell("Enter a folder name (1–64 characters).");return}apply({kind:"addFolder",parent:path.at(-1),id:id(),name:input.value});input.value=""});
 $("atcSpatialAddTool").addEventListener("click",()=>apply({kind:"addTool",parent:path.at(-1),id:id(),tool:picker.value}));
 $("atcSpatialMove").addEventListener("click",()=>{if(selected){const parent=$("atcSpatialDestination").value;apply({kind:"move",id:selected,parent});selected=null;render()}});
 $("atcSpatialRename").addEventListener("click",()=>{if(selected)apply({kind:"rename",id:selected,name:$("atcSpatialName").value})});
 $("atcSpatialRemove").addEventListener("click",()=>{if(selected){apply({kind:"remove",id:selected});selected=null;render()}});
 $("atcSpatialReset").addEventListener("click",()=>{if(w.confirm("Reset only this session's launcher arrangement?")){remember();layout=defaults();path=["root"];page=0;selected=null;render();tell("Default arrangement restored. Undo is available.")}});
 $("atcSpatialExport").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(validate(layout),null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=d.createElement("a");a.href=url;a.download="astrian-layout.json";a.click();w.setTimeout(()=>URL.revokeObjectURL(url),1000);tell("Layout exported. No journal or research contents included; folder names are included.")});
 $("atcSpatialImport").addEventListener("change",async e=>{const generation=++importGeneration;pending=null;$("atcSpatialInstall").disabled=true;const f=e.target.files?.[0];if(!f)return;try{if(f.size>65536)throw Error("Layout file too large");const candidate=validate(JSON.parse(await f.text()));if(generation!==importGeneration)return;pending=candidate;tell("Reviewed layout: "+pending.name+". Install replaces only the launcher arrangement.");$("atcSpatialInstall").disabled=false}catch(err){if(generation===importGeneration)tell(err.message)}});
 $("atcSpatialInstall").addEventListener("click",()=>{if(!pending)return;remember();layout=validate(pending);pending=null;$("atcSpatialInstall").disabled=true;$("atcSpatialImport").value="";path=["root"];page=0;selected=null;render();tell("Layout installed in this session.")});
 w.addEventListener("resize",()=>{if(dialog.open){stopPress();render()}});
 dialog.addEventListener("close",()=>{dragged=null;stopPress()});
 // Deliberate long press: direct touch editing, no required Arrange mode.
 const stopPress=()=>{if(press)w.clearTimeout(press.timer);press=null;stage.querySelector(".spatial-drag-ghost")?.remove();stage.querySelectorAll("[data-drop]").forEach(n=>n.removeAttribute("data-drop"));stage.removeAttribute("data-holding")};
 function targetAt(e){const b=d.elementFromPoint(e.clientX,e.clientY)?.closest(".spatial-tile");if(!b||!stage.contains(b)||b.dataset.item===press?.id)return null;const r=b.getBoundingClientRect(),u=(e.clientX-r.left)/Math.max(1,r.width);return {b,zone:u<.23?"before":u>.77?"after":"center"}}
 stage.addEventListener("contextmenu",e=>{if(e.target.closest(".spatial-tile"))e.preventDefault()});
 stage.addEventListener("pointerdown",e=>{const b=e.target.closest(".spatial-tile");if(!b||!e.isPrimary||e.button!==0||press||arranging&&e.pointerType==="mouse")return;press={id:b.dataset.item,pointer:e.pointerId,x:e.clientX,y:e.clientY,held:false,moved:false,timer:null};
  press.timer=w.setTimeout(()=>{if(!press||press.moved)return;press.held=true;stage.dataset.holding=press.id;try{stage.setPointerCapture(press.pointer)}catch{};tell("Move over a folder to add, over a tool to group, or to an edge to reorder. Release here for edit controls.")},430)
 });
 stage.addEventListener("pointermove",e=>{if(!press||press.pointer!==e.pointerId)return;const dx=e.clientX-press.x,dy=e.clientY-press.y;if(Math.hypot(dx,dy)>12){press.moved=true;if(!press.held)w.clearTimeout(press.timer)}
  if(!press.held)return;e.preventDefault();const q=stage.getBoundingClientRect();let ghost=stage.querySelector(".spatial-drag-ghost");if(!ghost){ghost=d.createElement("div");ghost.className="spatial-drag-ghost";ghost.setAttribute("aria-hidden","true");ghost.textContent=title(locate(layout,press.id).node);stage.append(ghost)}ghost.style.left=(e.clientX-q.left)+"px";ghost.style.top=(e.clientY-q.top)+"px";
  stage.querySelectorAll("[data-drop]").forEach(n=>n.removeAttribute("data-drop"));const hit=targetAt(e);if(hit)hit.b.dataset.drop=hit.zone;
 });
 stage.addEventListener("pointerup",e=>{if(!press||press.pointer!==e.pointerId)return;const p=press,hit=targetAt(e),dx=e.clientX-p.x,dy=e.clientY-p.y;stopPress();
  if(p.held){suppressClickUntil=Date.now()+650;if(hit){const action=dropAction(layout,p.id,hit.b.dataset.item,hit.zone,id());if(action){apply(action);return}}arranging=true;selected=p.id;render();tell("Edit this item, or tap Done to return to exploration.")}
  else if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4){suppressClickUntil=Date.now()+650;page+=dx<0?1:-1;render(true)}
 });
 for(const name of ["pointercancel","lostpointercapture"])stage.addEventListener(name,e=>{if(press?.pointer===e.pointerId)stopPress()});
 w.addEventListener("pointerup",e=>{if(press?.pointer===e.pointerId)stopPress()});w.addEventListener("blur",stopPress);
 stage.addEventListener("click",e=>{if(e.detail>0&&Date.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
 if(!w.location.hash||w.location.hash==="#welcomeGuide")showHome();else room(w.location.hash.slice(1));
}
return Object.freeze({defaults,validate,locate,edit,folders,arc,dropAction,appearance,mount});
});
