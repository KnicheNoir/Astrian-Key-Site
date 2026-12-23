/* Reusable, session-only atmosphere configuration. */
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 else root.AESAtmosphere=api;
})(typeof globalThis==="object"?globalThis:this,function(){
 "use strict";
 const modes=Object.freeze({
 arrival:Object.freeze({label:"The Arrival",verb:"Invitation",title:"Ancient knowledge. Unfamiliar technology.",description:"Choose a curiosity. Discover the instruments that can help you investigate it.",actions:Object.freeze([["Explore the Observatory","#experience"],["Discover the Institute","#institute"]].map(Object.freeze))}),
 workspace:Object.freeze({label:"The Workspace",verb:"Articulation",title:"Give your curiosity form.",description:"Navigate from a question to a research instrument. Your private work belongs to your session.",actions:Object.freeze([["Preview research instruments","#experience"],["Explore the Observatory","#experience"]].map(Object.freeze))}),
 institute:Object.freeze({label:"The Institute",verb:"Inheritance",title:"Knowledge is a living inheritance.",description:"Traverse the research programme, its evidence, unanswered questions and contributions.",actions:Object.freeze([["Enter the Institute","#institute"],["Review research","#research"]].map(Object.freeze))})
 });
 function resolve(id){if(!Object.prototype.hasOwnProperty.call(modes,id))throw Error("Unknown atmosphere");return modes[id]}
 function mount(root,doc){
 const tabs=Array.from(root.querySelectorAll("[data-aes-mode]")),panel=root.querySelector(".aes-panel"),compass=root.querySelector("[data-aes-compass]"),actions=root.querySelector(".aes-actions");
 let current="arrival",closing=null;
 function finish(){if(closing!==null){clearTimeout(closing);closing=null}panel.hidden=true;panel.classList.remove("assimilating");compass.setAttribute("aria-expanded","false");compass.textContent="Open Compass"}
 function select(id){
 const m=resolve(id);current=id;doc.body.dataset.atmosphere=id;
 root.querySelector(".aes-kicker").textContent=m.label+" / "+m.verb;
 root.querySelector("h2").textContent=m.title;
 root.querySelector(".aes-description").textContent=m.description;
 actions.replaceChildren(...m.actions.map(([label,href])=>{const a=doc.createElement("a");a.textContent=label;a.href=href;return a}));
 tabs.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.aesMode===id)));
 }
 function toggle(){
 if(closing!==null){finish();return}
 if(panel.hidden){panel.hidden=false;compass.setAttribute("aria-expanded","true");compass.textContent="Close Compass";return}
 if(root.ownerDocument.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches){finish();return}
 panel.classList.add("assimilating");compass.setAttribute("aria-expanded","false");closing=setTimeout(finish,280);
 }
 tabs.forEach(b=>b.addEventListener("click",()=>select(b.dataset.aesMode)));
 compass.addEventListener("click",toggle);
 root.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden){finish();compass.focus()}});
 select(current);
 return Object.freeze({select,get current(){return current}});
 }
 return Object.freeze({modes,resolve,mount});
});
