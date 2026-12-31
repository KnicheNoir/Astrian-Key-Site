/* Local pronunciation adapter. Never substitute a different language or remote voice. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else api.mount(root)})(globalThis,function(){
"use strict";
function textForSpeech(word){
 if(typeof word!=="string"||word.length>256||!/^[\u0591-\u05C7\u05D0-\u05EA/]+$/u.test(word)||!/[\u05D0-\u05EA]/u.test(word))throw Error("No supported Hebrew source spelling.");
 // Preserve vowel points, dagesh, shin/sin dots; omit cantillation, meteg and morphological separators for playback only.
 return word.normalize("NFC").replace(/[\u0591-\u05AF\u05BD/]/gu,"");
}
function localHebrew(voices){return Array.from(voices||[]).filter(v=>v&&v.localService===true&&typeof v.lang==="string"&&/^(he|iw)(?:[-_]|$)/i.test(v.lang))}
function plan(ctx,voices,uri,rate){
 if(!ctx?.key||!ctx.word?.sourceSpelling)throw Error("Select a source word first.");
 const available=localHebrew(voices),voice=available.find(v=>v.voiceURI===uri);
 if(!voice)throw Error("No selected local Hebrew voice is available.");
 if(![0.65,0.85,1].includes(rate))throw Error("Unsupported playback speed.");
 return {text:textForSpeech(ctx.word.sourceSpelling),voice,rate,key:ctx.key,lang:voice.lang,tradition:"Device Hebrew voice; not a verified historical pronunciation"};
}
function mount(w){
 const d=w.document,$=id=>d.getElementById(id),dialog=$("atcPronounce"),select=$("atcPronounceVoice"),status=$("atcPronounceStatus"),play=$("atcPronouncePlay");
 if(!dialog||!select||!status||!play)return;
 const synth=w.speechSynthesis,Utterance=w.SpeechSynthesisUtterance;
 let ctx=null,active=null;
 const tell=t=>status.textContent=t;
 const fresh=()=>{try{return w.ATCWordTraversalContext?.()||null}catch{return null}};
 function stop(){if(active){active=null;try{synth.cancel()}catch{}}}
 function voices(){try{return synth?.getVoices()||[]}catch{return []}}
 function refresh(){
  const previous=select.value,available=localHebrew(voices());select.replaceChildren();
  for(const v of available){const o=d.createElement("option");o.value=v.voiceURI;o.textContent=v.name+" · "+v.lang;select.append(o)}
  if(available.some(v=>v.voiceURI===previous))select.value=previous;
  play.disabled=!ctx||!available.length||typeof Utterance!=="function";
  tell(!ctx?"Select a Hebrew word in the reader.":!available.length?"No local Hebrew voice is currently exposed by this browser. Install or enable a Hebrew text-to-speech voice on your device; no remote fallback is used.":typeof Utterance!=="function"?"This browser does not support speech playback.":"Ready. Device pronunciation may differ from historical reading traditions.");
 }
 function open(){stop();ctx=fresh();$("atcPronounceWord").textContent=ctx?.word?.displaySpelling||"—";$("atcPronounceSource").textContent=ctx?ctx.word.verse+" · word "+ctx.word.word:"No word selected";if(!dialog.open)dialog.showModal();refresh()}
 for(const id of ["atcPronounceFromWord","atcPronounceFromTrace","atcPronounceFromCompass"])$(id)?.addEventListener("click",open);
 play.addEventListener("click",()=>{
  try{const now=fresh();if(!ctx||!now||now.key!==ctx.key)throw Error("The selected source changed. Close and reopen pronunciation.");
   const p=plan(ctx,voices(),select.value,Number($("atcPronounceRate").value));stop();
   const u=new Utterance(p.text);u.voice=p.voice;u.lang=p.lang;u.rate=p.rate;active=u;
   u.onend=()=>{if(active===u){active=null;tell("Playback completed.")}};
   u.onerror=()=>{if(active===u){active=null;tell("Local voice playback failed. Check the device speech settings.")}};
   synth.speak(u);tell("Playing selected word with the device Hebrew voice.");
  }catch(e){stop();tell(e.message)}
 });
 $("atcPronounceStop").addEventListener("click",()=>{stop();tell("Playback stopped.")});
 $("atcPronounceClose").addEventListener("click",()=>dialog.close());
 dialog.addEventListener("close",()=>{stop();ctx=null});
 synth?.addEventListener?.("voiceschanged",()=>{if(dialog.open){stop();refresh()}});
 d.addEventListener("visibilitychange",()=>{if(d.hidden)stop()});w.addEventListener("pagehide",stop);
}
return Object.freeze({textForSpeech,localHebrew,plan,mount});
});
