/* Astrian atmosphere and opt-in command navigation. No external assets or AES speech uploads. */
(function(root,factory){
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  else api.mount(root);
})(typeof globalThis==="object"?globalThis:this,function(){
  "use strict";
  const routes=Object.freeze({
    "discover":"welcomeGuide","start":"welcomeGuide","home":"welcomeGuide",
    "read":"territory","reader":"territory","text":"territory",
    "journal":"researchJournal","my journal":"researchJournal",
    "gematria":"verseConstellation","numbers":"verseConstellation",
    "meaning":"subject","dictionary":"subject","word meaning":"subject",
    "patterns":"sequenceCartography","letter patterns":"sequenceCartography",
    "els":"sequenceCartography","translations":"translationOverlay",
    "translation":"translationOverlay","sources":"library","my tools":"toolStudio",
    "observatory":"observatory","lexical distance":"lexicalDistance",
    "triplets":"tripletAtlas","72 triplets":"tripletAtlas","art":"art",
    "help":"help","compass":"compass"
  });
  const books=Object.freeze({"genesis":"Gen","exodus":"Exod","leviticus":"Lev",
    "numbers":"Num","deuteronomy":"Deut","joshua":"Josh","judges":"Judg",
    "1 samuel":"1Sam","2 samuel":"2Sam","1 kings":"1Kgs","2 kings":"2Kgs",
    "isaiah":"Isa","jeremiah":"Jer","ezekiel":"Ezek","hosea":"Hos","joel":"Joel",
    "amos":"Amos","obadiah":"Obad","jonah":"Jonah","micah":"Mic","nahum":"Nah",
    "habakkuk":"Hab","zephaniah":"Zeph","haggai":"Hag","zechariah":"Zech",
    "malachi":"Mal","psalms":"Ps","psalm":"Ps","proverbs":"Prov","job":"Job",
    "song of songs":"Song","ruth":"Ruth","lamentations":"Lam","ecclesiastes":"Eccl",
    "esther":"Esth","daniel":"Dan","ezra":"Ezra","nehemiah":"Neh",
    "1 chronicles":"1Chr","2 chronicles":"2Chr"});
  const vocabulary=Object.freeze({
    "light":["אור","216"],"gold":["זהב","2091"],"water":["מים","4325"],
    "earth":["ארץ","776"],"land":["ארץ","776"],"peace":["שלום","7965"],
    "heavens":["שמים","8064"],"heaven":["שמים","8064"],"torah":["תורה","8451"],
    "yhwh":["יהוה","3068"],"elohim":["אלהים","430"]
  });
  const numberWords=Object.freeze({one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10});
  function parse(input){
    if(typeof input!=="string"||input.length>160)return null;
    let s=input.toLowerCase().trim().replace(/[.!?]+$/,"").replace(/\s+/g," ");
    s=s.replace(/^please /,"").replace(/ please$/,"").replace(/^(?:open|show me|show|go to|take me to|read)\s+(?:the )?/,"");
    if(Object.hasOwn(routes,s))return {kind:"route",target:routes[s]};
    const pattern=s.match(/^(?:prepare|search|find)(?: pattern)? (.+?) with (?:skip|step) (-?[1-9]\d{0,3})$/);
    if(pattern){
      const word=Object.hasOwn(vocabulary,pattern[1])?vocabulary[pattern[1]][0]:pattern[1];
      if(/^[א-ת]{1,40}$/.test(word))return {kind:"pattern",word,step:Number(pattern[2])};
      return null;
    }
    const dictionary=s.match(/^(?:find|look up|define|search for) ([a-z][a-z -]{0,39})$/);
    if(dictionary)return {kind:"dictionary",query:dictionary[1]};
    const compare=s.match(/^compare (.+?) and (.+)$/);
    if(compare&&Object.hasOwn(vocabulary,compare[1])&&Object.hasOwn(vocabulary,compare[2])){
      return {kind:"distance",origin:vocabulary[compare[1]][1],destination:vocabulary[compare[2]][1],label:compare[1]+" and "+compare[2]};
    }
    s=s.replace(/\b(first|second)\s+(samuel|kings|chronicles)\b/g,(_,a,b)=>(a==="first"?"1":"2")+" "+b);
    s=s.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/g,w=>String(numberWords[w]));
    const chapterOnly=s.match(/^(.+?) chapter ([1-9]\d{0,2})$/);
    if(chapterOnly&&Object.hasOwn(books,chapterOnly[1]))return {kind:"chapter",book:books[chapterOnly[1]],label:chapterOnly[1],chapter:Number(chapterOnly[2])};
    const range=s.match(/^(.+?) ([1-9]\d{0,2}):([1-9]\d{0,2})\s*[-–]\s*(?:([1-9]\d{0,2}):)?([1-9]\d{0,2})$/);
    if(range&&Object.hasOwn(books,range[1])){
      const chapter=Number(range[2]),verse=Number(range[3]),lastChapter=Number(range[4]||range[2]),lastVerse=Number(range[5]);
      if(lastChapter<chapter||(lastChapter===chapter&&lastVerse<verse))return null;
      return {kind:"range",book:books[range[1]],label:range[1],chapter,verse,lastChapter,lastVerse};
    }
    const m=s.match(/^(.+?)\s+(?:chapter\s+)?([1-9]\d{0,2})(?:\s*:\s*|\s+verse\s+|\s+)([1-9]\d{0,2})$/);
    if(m&&Object.hasOwn(books,m[1]))return {kind:"passage",book:books[m[1]],label:m[1],chapter:Number(m[2]),verse:Number(m[3])};
    return null;
  }
  function palette(id){
    if(["territory","translationOverlay","subject","library","sourceMethod"].includes(id))return "sapphire";
    if(["verseConstellation","lexicalDistance","observatory","tripletAtlas"].includes(id))return "amethyst";
    if(["sequenceCartography","elsSweep","relationalCartography","relationalELS","wordEdges","discovery"].includes(id))return "bioluminescence";
    if(["researchJournal","toolStudio","aesLayoutStudio","aesBrandStudio"].includes(id))return "amber";
    if(["art","atelier"].includes(id))return "coral";
    return "abyss";
  }
  function mount(win){
    const d=win.document,html=d.documentElement,$=id=>d.getElementById(id);
    const panel=$("atcCommandPanel"),input=$("atcCommand"),speak=$("atcSpeak"),
      apply=$("atcApplyCommand"),status=$("atcCommandStatus"),remote=$("atcVoiceRemote"),
      calm=$("atcCalm"),launcher=$("atcCommandOpen"),close=$("atcCommandClose");
    if(!panel||!input||!speak||!apply||!status||!remote||!calm||!launcher||!close)return;
    let active=null;
    const tell=s=>status.textContent=s;
    const describe=a=>{
      if(a.kind==="passage")return "Open "+a.label+" "+a.chapter+":"+a.verse;
      if(a.kind==="chapter")return "Open "+a.label+" chapter "+a.chapter;
      if(a.kind==="range")return "Open "+a.label+" "+a.chapter+":"+a.verse+"–"+a.lastChapter+":"+a.lastVerse;
      if(a.kind==="pattern")return "Prepare "+a.word+" with step "+a.step+" in the loaded passage (does not run search)";
      if(a.kind==="dictionary")return "Prepare dictionary search for "+a.query;
      if(a.kind==="distance")return "Prepare lexical distance comparison of "+a.label+" (does not run)";
      return "Open "+(d.getElementById(a.target)?.querySelector("h2")?.textContent||a.target);
    };
    function review(){
      const a=parse(input.value);apply.disabled=!a||!!active;
      tell(a?"Ready: "+describe(a)+". Select Go to confirm.":"Try “Open Genesis 1:1”, “Show gematria”, “Open my journal”, or “Help”.");
    }
    function scopeText(){
      const t=typeof loadedTerritory==="undefined"?null:loadedTerritory;
      if(!t)return "No passage loaded. Choose a passage before investigating patterns.";
      return t.firstId+(t.lastId!==t.firstId?" – "+t.lastId:"")+" · "+t.count+" verse"+(t.count===1?"":"s")+" loaded";
    }
    function syncScope(){for(const id of ["atcCurrentScope","atcCommandScope"]){const n=$(id);if(n)n.textContent=scopeText();}}
    function show(){syncScope();if(!panel.open){panel.showModal();input.focus();}}
    function stop(){
      const r=active;active=null;
      if(r)try{r.abort()}catch(_){}
      speak.textContent="Speak";speak.setAttribute("aria-pressed","false");
      apply.disabled=!parse(input.value);
    }
    function finish(){stop();input.value="";apply.disabled=true;tell("Enter or speak a navigation command.");if(panel.open)panel.close();}
    function reveal(id){
      const target=$(id);
      if(!target||typeof win.ATCRevealInstrument!=="function")throw Error("This instrument is unavailable.");
      win.ATCRevealInstrument(id);
      html.dataset.atcAtmosphere=palette(id);
    }
    function execute(){
      if(active)return;
      const a=parse(input.value);if(!a){review();return;}
      try{
        if(["passage","chapter","range"].includes(a.kind)){
          const b=$("book"),scope=$("scope"),chapter=$("chapter"),first=$("first"),load=$("load");
          if(!b||!scope||!chapter||!first||!load||load.disabled)throw Error("Wait for the current passage to finish loading.");
          if(!Array.from(b.options).some(o=>o.value===a.book))throw Error("Book is unavailable.");
          b.value=a.book;scope.value=a.kind==="range"?"range":a.kind==="chapter"?"chapter":"verse";chapter.value=String(a.chapter);first.value=String(a.verse||1);
          $("lastChapter").value=String(a.lastChapter||a.chapter);$("last").value=String(a.lastVerse||a.verse||1);
          b.dispatchEvent(new Event("change",{bubbles:true}));
          reveal("territory");load.click();
        }else if(a.kind==="pattern"){
          const target=$("target"),stride=$("stride"),preset=$("preset");
          preset.value=Array.from(preset.options).some(o=>o.value===a.word)?a.word:"";
          preset.dispatchEvent(new Event("change",{bubbles:true}));
          target.value=a.word;stride.value=String(a.step);
          for(const n of [target,stride])n.dispatchEvent(new Event("input",{bubbles:true}));
          reveal("sequenceCartography");
        }else if(a.kind==="dictionary"){
          const n=$("englishLex");n.value=a.query;n.dispatchEvent(new Event("input",{bubbles:true}));
          reveal("subject");
        }else if(a.kind==="distance"){
          for(const [id,value] of Object.entries({distanceOriginMode:"base",distanceOrigin:a.origin,distanceDestMode:"base",distanceDest:a.destination,distanceMetric:"word",distanceMax:"50"})){
            const n=$(id);n.value=value;n.dispatchEvent(new Event("change",{bubbles:true}));n.dispatchEvent(new Event("input",{bubbles:true}));
          }
          reveal("lexicalDistance");
        }else if(a.target==="help"){
          finish();$("aesHelpOpen")?.click();return;
        }else if(a.target==="compass"){
          finish();if($("aesHandle")?.getAttribute("aria-expanded")==="false")$("aesHandle").click();return;
        }else{reveal(a.target);}
        finish();
      }catch(e){tell(e.message);}
    }
    const R=win.SpeechRecognition||win.webkitSpeechRecognition;
    if(!R){speak.disabled=true;speak.title="Speech recognition is not available in this browser.";tell("Voice unavailable here. Typed commands work.");}
    speak.addEventListener("click",()=>{
      if(active){stop();tell("Listening cancelled. No command executed.");return;}
      if(!R)return;
      try{
        const r=new R();
        if(!remote.checked){
          if(!("processLocally" in r)){tell("On-device recognition is unavailable. Use typing, or explicitly allow your browser's speech service.");return;}
          r.processLocally=true;
        }
        r.lang="en-US";r.continuous=false;r.interimResults=false;r.maxAlternatives=1;
        r.onresult=e=>{if(active!==r)return;const transcript=e.results?.[0]?.[0]?.transcript;if(typeof transcript==="string")input.value=transcript.slice(0,160);stop();review();};
        r.onerror=e=>{if(active!==r)return;stop();tell("Voice unavailable ("+e.error+"). Type your command instead.");};
        r.onend=()=>{if(active!==r)return;stop();tell("Listening ended. Review or type your command.");};
        active=r;apply.disabled=true;speak.textContent="Stop listening";speak.setAttribute("aria-pressed","true");
        tell("Listening for one command…");r.start();
      }catch(_){stop();tell("Microphone could not start. Type your command instead.");}
    });
    launcher.addEventListener("click",show);
    d.querySelectorAll("[data-atc-command]").forEach(button=>button.addEventListener("click",()=>{
      if(active)return;
      show();input.value=button.dataset.atcCommand;review();
    }));
    if($("status")&&typeof win.MutationObserver==="function"){
      new win.MutationObserver(syncScope).observe($("status"),{childList:true,characterData:true,subtree:true});
    }
    syncScope();
    const lesson=$("atcLightLesson");
    if(lesson&&win.ATC){
      const revealed=new Set(),letters=Array.from("אור"),total=$("atcLightTotal"),reset=$("atcLightReset");
      const buttons=Array.from(lesson.querySelectorAll("[data-letter-index]"));
      function renderLesson(){
        const value=letters.reduce((sum,letter,i)=>sum+(revealed.has(i)?win.ATC.gematria(letter):0),0);
        for(const b of buttons){const i=Number(b.dataset.letterIndex),on=revealed.has(i);b.setAttribute("aria-pressed",String(on));b.querySelector("strong").textContent=on?String(win.ATC.gematria(letters[i])):"?";}
        total.textContent=revealed.size===letters.length?"Total: "+value+" · a numerical representation, not a hidden-message claim.":"Discovered total: "+value+" · reveal all three letters.";
      }
      buttons.forEach(b=>b.addEventListener("click",()=>{const i=Number(b.dataset.letterIndex);if(revealed.has(i))revealed.delete(i);else revealed.add(i);renderLesson();}));
      reset.addEventListener("click",()=>{revealed.clear();renderLesson();});
      renderLesson();
    }
    $("atcCompassCommand")?.addEventListener("click",show);
    close.addEventListener("click",finish);
    input.addEventListener("input",review);
    apply.addEventListener("click",execute);
    input.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();execute();}});
    panel.addEventListener("close",()=>{stop();input.value="";apply.disabled=true;remote.checked=false;});
    win.addEventListener("pagehide",finish);
    d.addEventListener("visibilitychange",()=>{if(d.hidden&&active){stop();tell("Listening stopped when the page became hidden.");}});
    calm.addEventListener("change",()=>{html.dataset.atcCalm=String(calm.checked);});
    d.addEventListener("atc:instrument-revealed",e=>{html.dataset.atcAtmosphere=palette(e.detail?.id);});
    win.addEventListener("hashchange",()=>{html.dataset.atcAtmosphere=palette(win.location.hash.slice(1));});
    d.querySelectorAll("#welcomeGuide [data-guide]").forEach(b=>b.addEventListener("click",()=>{
      const map={read:"territory",number:"verseConstellation",pattern:"sequenceCartography",word:"subject"};
      html.dataset.atcAtmosphere=palette(map[b.dataset.guide]);
    }));
    html.dataset.atcAtmosphere=palette(win.location.hash.slice(1));
    html.dataset.atcCalm=String(calm.checked);
  }
  return Object.freeze({parse,palette,mount});
});
