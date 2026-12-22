"use strict";
// Transport-neutral, read-only Institute command adapter.
// Caller supplies already authorized public snapshots. No Telegram credentials or network access.
const {plan}=require("./workboard.js");
const {help}=require("./gateway-help.cjs");
function command(text, snapshots){
 if(typeof text!=="string"||text.length>160)return null;
 const guidance=help(text);if(guidance!==null)return guidance;
 const [cmd,arg,...extra]=text.trim().split(/\s+/);
 if(!["/labs","/frontier","/assignments","/assignment","/changelog"].includes(cmd))return null;
 if(extra.length||arg&&cmd!=="/assignment")return "Invalid arguments. Try /help "+cmd.slice(1)+ " for syntax and examples.";
 const {registry,board,changelog}=snapshots;
 const items=plan(board,registry);
 if(cmd==="/labs")return registry.labs.map(l=>l.id+" — "+l.name).join("\n");
 if(cmd==="/frontier"||cmd==="/assignments")return "Planning snapshot; no claims or executions reported.\n"+items.filter(t=>cmd==="/assignments"||t.state==="DEPENDENCY_READY").map(t=>t.id+" — "+t.state+" — "+t.title).join("\n");
 if(cmd==="/assignment"){const t=board.tasks.find(t=>t.id===arg);if(!t)return "Unknown or missing assignment ID. Use /assignments to find an ID, then /help assignment for instructions.";return JSON.stringify({status:"UNCLAIMED_PLANNING_COPY",task:t},null,2);}
 return "Editorial snapshot; not live research.\n"+changelog.entries.slice(-5).reverse().map(e=>e.date+" — "+e.title+"\nWhy: "+e.reason+"\nLimits: "+e.limits).join("\n\n");
}
module.exports={command};
