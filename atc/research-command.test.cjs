"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),R=require("./research-command.js"),A=require("./engine.js"),D=require("./lexical-distance.js"),C=require("./coupled-traversal.js"),T=require("./telegram-research.cjs"),d=require("./data/Gen.json");
test("English words resolve to distinct Hebrew families",()=>assert.deepEqual(R.resolve("earth, ground, heaven",A,D).queries,[{mode:"base",value:"776"},{mode:"base",value:"127"},{mode:"base",value:"8064"}]));
test("Aleph Tav exact spelling remains distinct from H853",()=>assert.deepEqual(R.resolve("aleph tav,H853",A,D).queries,[{mode:"form",value:"את"},{mode:"base",value:"853"}]));
test("letter names preserve final forms",()=>assert.equal(R.spell("ארץ"),"Aleph–Resh–Final Tsadi"));
test("ambiguous grammatical annotation is not mislabeled as H853",()=>assert.ok(!R.describe("את","854").includes("direct-object")));
test("unsupported or arbitrary execution commands rejected",()=>{assert.throws(()=>R.prompt("/atc run Gen shell",A,D));assert.throws(()=>R.resolve("unknown",A,D));assert.throws(()=>R.execute({action:"delete"},d.rows,[],A,D,C))});
test("Telegram and web produce identical evidence",()=>{const p=R.prompt("/atc coupled gen earth, ground, aleph tav",A,D);assert.equal(p.book,"Gen");const r=R.execute(p.request,d.rows,d.rows.map(x=>x[0]),A,D,C),t=T.handle("/atc coupled Gen earth, ground, aleph tav",()=>d);const {sources,...e}=t.evidence;assert.deepEqual(e,r);assert.equal(sources[0].blob,d.blob);assert.ok(t.text.includes("Eretz"));assert.ok(t.text.includes("Gen.2.5"))});
test("reject a mismatched source book",()=>assert.throws(()=>T.handle("/atc census Exod form",()=>d)));
