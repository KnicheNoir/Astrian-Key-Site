"use strict";
// Transport-neutral Telegram handler. Host must authenticate, authorize and rate-limit the sender.
// No token, network calls, arbitrary execution, or persistent conversation state.
const A=require("./engine.js"),D=require("./lexical-distance.js"),C=require("./coupled-traversal.js"),R=require("./research-command.js");
function witness(t){const x=t.first,y=t.second;return R.keyLabel(t.key)+" | "+x.from.verse+" → "+y.to.verse+" | word gaps "+x.words+", "+y.words+"; letter gaps "+x.letters+", "+y.letters+"; interiors "+x.interior+", "+y.interior+"; destination "+y.to.verseValue+(y.destinationVersePrimeOrdinal?" (prime #"+y.destinationVersePrimeOrdinal+")":" (factors "+y.destinationVerseFactors.join(" × ")+")")}
function handle(text,loadBook){
 const p=R.prompt(text,A,D),d=loadBook(p.book);
 if(!d?.rows?.length||!d.blob||!d.source||d.rows.some(r=>!r[0].startsWith(p.book+".")))throw Error("Complete source book unavailable");
 const result=R.execute(p.request,d.rows,d.rows.map(r=>r[0]),A,D,C);
 const b=result.books[0],findings=b.findings.filter(t=>t.type==="triple"&&(t.repeatedPrimeOrdinal||t.primeInteriors)),pairs=b.coupled.filter(t=>t.distinctVerses),lines=[p.book+" — ATC coupled traversal",...p.labels,R.summary(result),"Source: "+d.source+" | "+d.blob];
 for(const t of findings.slice(0,6))lines.push(witness(t));
 for(const x of pairs.slice(0,3))lines.push("Coupled: "+witness(x.first)+" / "+witness(x.second));
 if(findings.length>6||pairs.length>3)lines.push("Summary limited; complete evidence is attached separately by the host.");
 return {text:lines.join("\n"),evidence:{...result,sources:[{book:p.book,source:d.source,blob:d.blob,policy:d.policy,license:d.license}]}};
}
module.exports={handle};
// Local smoke test / command bridge, not a live Telegram bot.
if(require.main===module){const fs=require("node:fs"),path=require("node:path");try{const r=handle(process.argv.slice(2).join(" "),book=>JSON.parse(fs.readFileSync(path.join(__dirname,"data",book+".json"),"utf8")));process.stdout.write(JSON.stringify(r)+"\n")}catch(e){process.stderr.write(e.message+"\n");process.exitCode=1}}
