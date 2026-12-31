/* AHQI traversal: ordered read-only word views, temporary touch traces. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else api.mount(root)})(globalThis,function(){
"use strict";
const DIRECTIONS=Object.freeze(["Location","Spelling","Lexicon","Grammar","Value","Verse","Repeats","Neighbors"]);
const CARDINALS=Object.freeze(["N","NE","E","SE","S","SW","W","NW"]);
function sector(x,y){if(!Number.isFinite(x)||!Number.isFinite(y))return null;const radius=Math.hypot(x,y);if(radius<76||radius>154)return null;return (Math.round(Math.atan2(x,-y)/(Math.PI/4))+8)%8}
function begin(){return {armed:true,steps:[]}}
function sample(state,x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y))return state;
 const radius=Math.hypot(x,y);
 if(radius<=35)return {...state,armed:true};
 const i=sector(x,y);
 if(!state.armed||i===null||state.steps.length>=32)return state;
 return {armed:false,steps:[...state.steps,i]};
}
function append(route,steps,contextKey){
 if(!route||route.contextKey!==contextKey||!Array.isArray(steps)||steps.some(i=>!Number.isInteger(i)||i<0||i>7)||route.steps.length+steps.length>32)throw Error("Route context changed or route limit reached");
 return {...route,steps:[...route.steps,...steps]};
}
function receipt(route,ctx){
 if(!ctx||route.contextKey!==ctx.key||!Array.isArray(ctx.views)||ctx.views.length!==8)throw Error("Source context changed");
 return {schema:"aes.atc.word-traversal/1",source:ctx.source,word:ctx.word,steps:route.steps.map((i,k)=>({ordinal:k+1,direction:CARDINALS[i],view:DIRECTIONS[i],result:ctx.views[i]})),method:"Ordered read-only inspection; direction mapping is interface convention, not a canonical semantic assignment."};
}
function mount(w){
 const d=w.document,$=id=>d.getElementById(id),modal=$("atcTraversal"),pad=$("atcTracePad"),svg=$("atcTraceSVG"),line=$("atcTraceLine"),status=$("atcTraceStatus"),out=$("atcTraceResults");
 if(!modal||!pad||!svg||!line||!status||!out)return;
 let ctx=null,route=null,gesture=null,points=[],pid=null,fade=null;
 const tell=t=>status.textContent=t;
 function fresh(){try{return w.ATCWordTraversalContext?.()||null}catch{return null}}
 function reset(){ctx=fresh();route=ctx?{contextKey:ctx.key,steps:[]}:null;gesture=null;points=[];pid=null;line.setAttribute("points","");render();tell(ctx?"Trace from the center toward a direction. Return to the center to choose another. Release to commit.":"Load a passage and select a word in the reader first.")}
 function check(){const now=fresh();if(!ctx||!now||now.key!==ctx.key){reset();tell("The source word changed. Start a new route.");return false}return true}
 function render(){
  $("atcTraceWord").textContent=ctx?ctx.word.displaySpelling:"—";
  $("atcTraceCoordinate").textContent=ctx?ctx.word.verse+" · word "+ctx.word.word+" · letters "+ctx.word.start+"–"+ctx.word.end:"No loaded word";
  const s=route?.steps||[];out.replaceChildren();
  for(const [k,i] of s.entries()){const li=d.createElement("li"),h=d.createElement("strong"),p=d.createElement("p");h.textContent=(k+1)+" · "+CARDINALS[i]+" · "+DIRECTIONS[i];p.textContent=ctx.views[i];li.append(h,p);out.append(li)}
  $("atcTraceRoute").textContent=s.length?s.map(i=>CARDINALS[i]).join(" → "):"At the origin";
  $("atcTraceUndo").disabled=!s.length;$("atcTraceExport").disabled=!s.length;
  for(const b of pad.querySelectorAll("[data-direction]")){const i=Number(b.dataset.direction);b.disabled=!ctx;b.setAttribute("aria-pressed",String(s.at(-1)===i));b.classList.toggle("trace-visited",s.includes(i))}
 }
 function commit(steps){if(!steps.length)return;if(!check())return;try{route=append(route,steps,ctx.key);render();tell("Route recorded: "+route.steps.length+" ordered observations. Undo returns one step.")}catch(e){tell(e.message)}}
 function coords(e){const r=svg.getBoundingClientRect();return [(e.clientX-r.left)*320/r.width-160,(e.clientY-r.top)*320/r.height-160]}
 function draw(x,y){points.push([x+160,y+160]);if(points.length>96)points.shift();line.setAttribute("points",points.map(p=>p.map(n=>n.toFixed(1)).join(",")).join(" "));line.style.opacity="1"}
 function clearGesture(){pid=null;gesture=null;points=[];line.style.opacity="0";pad.removeAttribute("data-preview");$("atcTraceDraft").textContent=""}
 svg.addEventListener("pointerdown",e=>{if(!e.isPrimary||e.button!==0||!ctx||pid!==null)return;const [x,y]=coords(e);if(Math.hypot(x,y)>35){tell("Begin the trace at the center.");return}if(!check())return;e.preventDefault();w.clearTimeout(fade);pid=e.pointerId;gesture=begin();points=[];svg.setPointerCapture(pid);draw(x,y);tell("Tracing — release to commit, cancel to discard.")});
 svg.addEventListener("pointermove",e=>{if(pid!==e.pointerId||!gesture)return;const [x,y]=coords(e);if(Math.hypot(x,y)>170)return;draw(x,y);gesture=sample(gesture,x,y);const last=gesture.steps.at(-1);if(last!==undefined)pad.dataset.preview=String(last);$("atcTraceDraft").textContent=gesture.steps.map(i=>DIRECTIONS[i]).join(" → ")});
 svg.addEventListener("pointerup",e=>{if(pid!==e.pointerId||!gesture)return;const [x,y]=coords(e);gesture=sample(gesture,x,y);const steps=gesture.steps;pid=null;gesture=null;pad.removeAttribute("data-preview");$("atcTraceDraft").textContent="";commit(steps);fade=w.setTimeout(()=>{line.style.opacity="0";points=[];line.setAttribute("points","")},800)});
 for(const type of ["pointercancel","lostpointercapture"])svg.addEventListener(type,e=>{if(pid===e.pointerId){clearGesture();tell("Gesture cancelled; route unchanged.")}});
 for(const b of pad.querySelectorAll("[data-direction]"))b.addEventListener("click",()=>commit([Number(b.dataset.direction)]));
 function open(){if(!modal.open)modal.showModal();const now=fresh();if(!route||!now||route.contextKey!==now.key)reset();else render();$("atcTraceClose").focus()}
 w.ATCOpenTraversal=open;
 $("atcTraceOpen").addEventListener("click",open);
 $("atcTraceFromSpatial").addEventListener("click",()=>{if(d.body.dataset.atcRoom!=="home")$("atcSpatial").close();open()});
 $("atcTraceFromCompass").addEventListener("click",()=>{w.ATCSpatialLegacy?.(false);open()});
 $("atcTraceClose").addEventListener("click",()=>modal.close());
 $("atcTraceUndo").addEventListener("click",()=>{if(check()&&route.steps.length){route={...route,steps:route.steps.slice(0,-1)};render();tell("One observation removed from this route.")}});
 $("atcTraceReset").addEventListener("click",reset);
 $("atcTraceReader").addEventListener("click",()=>{modal.close();w.ATCSpatialNavigate?.("territory")});
 $("atcTraceExport").addEventListener("click",()=>{if(!check())return;const data=receipt(route,ctx),blob=new Blob([JSON.stringify(data,null,2)+"\n"],{type:"application/json"}),url=URL.createObjectURL(blob),a=d.createElement("a");a.href=url;a.download="atc-word-traversal.json";a.click();w.setTimeout(()=>URL.revokeObjectURL(url),1000);tell("Ordered evidence exported; no raw touch coordinates included.")});
 modal.addEventListener("close",()=>{w.clearTimeout(fade);clearGesture()});
 // Local, temporary motion on the spatial stage. Glyphs respond; hit targets stay fixed.
 const stage=$("atcSpatialStage");if(stage){
  let prev=null,trail=[],timer=null;
  const wipe=()=>{prev=null;trail=[];stage.querySelector(".spatial-touch-trail")?.remove();for(const b of stage.querySelectorAll(".spatial-tile")){b.style.removeProperty("--evade-x");b.style.removeProperty("--evade-y");b.style.removeProperty("--near-glow")}};
  function motion(e){
   if(!e.isPrimary||d.documentElement.dataset.atcCalm==="true"||$("atcSpatial").dataset.motion==="still"||w.matchMedia("(prefers-reduced-motion: reduce)").matches){wipe();return}
   const r=stage.getBoundingClientRect();if(!r.width||!r.height)return;
   for(const b of stage.querySelectorAll(".spatial-tile")){const q=b.getBoundingClientRect(),dx=q.left+q.width/2-e.clientX,dy=q.top+q.height/2-e.clientY,dist=Math.hypot(dx,dy),strength=Math.max(0,1-dist/140);b.style.setProperty("--evade-x",dist?(dx/dist*strength*6).toFixed(1)+"px":"0px");b.style.setProperty("--evade-y",dist?(dy/dist*strength*6).toFixed(1)+"px":"0px");b.style.setProperty("--near-glow",strength.toFixed(2))}
   if(e.pointerType!=="mouse"&&!e.buttons&&e.type!=="pointerdown")return;
   if(e.pointerType==="mouse"&&!e.buttons)return;
   const p=[(e.clientX-r.left)/r.width*1000,(e.clientY-r.top)/r.height*1000];
   if(prev&&Math.hypot(p[0]-prev[0],p[1]-prev[1])<4)return;prev=p;trail.push(p);if(trail.length>36)trail.shift();
   let layer=stage.querySelector(".spatial-touch-trail");if(!layer){layer=d.createElementNS(svg.namespaceURI,"svg");layer.setAttribute("class","spatial-touch-trail");layer.setAttribute("viewBox","0 0 1000 1000");layer.setAttribute("preserveAspectRatio","none");layer.setAttribute("aria-hidden","true");layer.append(d.createElementNS(svg.namespaceURI,"polyline"));stage.append(layer)}
   layer.firstChild.setAttribute("points",trail.map(a=>a.join(",")).join(" "));w.clearTimeout(timer);timer=w.setTimeout(wipe,850);
  }
  stage.addEventListener("pointerdown",motion);stage.addEventListener("pointermove",motion);stage.addEventListener("pointerleave",()=>{w.clearTimeout(timer);timer=w.setTimeout(wipe,400)});stage.addEventListener("pointercancel",wipe);
  $("atcSpatial").addEventListener("close",wipe);
 }
}
return Object.freeze({DIRECTIONS,CARDINALS,sector,begin,sample,append,receipt,mount});
});
