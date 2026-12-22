"use strict";
const catalogue=require("./help-catalogue.json");
function help(text){
 if(typeof text!=="string"||text.length>160)return null;
 const parts=text.trim().split(/\s+/);
 if(parts[0]!=="/help")return null;
 if(parts.length>2)return "Use /help or /help TOPIC.";
 const key=(parts[1]||"").toLowerCase().replace(/^\//,"");
 const header="AES Help — development extension; installation not established.\n";
 if(!key)return header+"Choose a topic: "+Object.keys(catalogue.topics).join(", ")+"\nCommands: "+catalogue.entries.map(e=>e.syntax).join(" · ")+"\nExample: /help assignment";
 const e=catalogue.entries.find(x=>x.id===key);
 if(e)return header+[e.syntax,e.purpose,"Example: "+e.example,"Expected: "+e.result,"Recovery: "+e.recovery,"Effects: "+e.privacy,"Related: "+e.related.map(x=>"/help "+x).join(", ")].join("\n");
 if(Object.hasOwn(catalogue.topics,key))return header+catalogue.topics[key];
 return header+"Unknown topic. Try /help for the directory.";
}
module.exports={help};
