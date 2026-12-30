"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {parse,palette}=require("./premium-polish.js");
const cases=[
 ["Open Genesis 1:1",{kind:"passage",book:"Gen",label:"genesis",chapter:1,verse:1}],
 ["read Genesis chapter one verse three",{kind:"passage",book:"Gen",label:"genesis",chapter:1,verse:3}],
 ["Open first Samuel 2:3",{kind:"passage",book:"1Sam",label:"1 samuel",chapter:2,verse:3}],
 ["show gematria",{kind:"route",target:"verseConstellation"}],
 ["Open my journal",{kind:"route",target:"researchJournal"}],
 ["show patterns",{kind:"route",target:"sequenceCartography"}],
 ["Help",{kind:"route",target:"help"}],
 ["Genesis 0:1",null],["Genesis 1:0",null],
 ["delete journal",null],["buy subscription",null],
 ["open https://example.com",null],["<script>alert(1)</script>",null],
 ["x".repeat(161),null]
];
for(const [input,expected] of cases)test("Command: "+input.slice(0,60),()=>assert.deepEqual(parse(input),expected));
test("Context palette is deterministic and defaults safely",()=>{
 assert.equal(palette("researchJournal"),"amber");
 assert.equal(palette("verseConstellation"),"amethyst");
 assert.equal(palette("territory"),"sapphire");
 assert.equal(palette("sequenceCartography"),"bioluminescence");
 assert.equal(palette("art"),"coral");
 assert.equal(palette("unknown"),"abyss");
});

const professional=[
 ["Open Genesis chapter one",{kind:"chapter",book:"Gen",label:"genesis",chapter:1}],
 ["Open Genesis 1:31-2:2",{kind:"range",book:"Gen",label:"genesis",chapter:1,verse:31,lastChapter:2,lastVerse:2}],
 ["Open Exodus 14:19-21",{kind:"range",book:"Exod",label:"exodus",chapter:14,verse:19,lastChapter:14,lastVerse:21}],
 ["Search Torah with skip 50",{kind:"pattern",word:"תורה",step:50}],
 ["Search אור with step -1",{kind:"pattern",word:"אור",step:-1}],
 ["Find gold",{kind:"dictionary",query:"gold"}],
 ["Compare heavens and earth",{kind:"distance",origin:"8064",destination:"776",label:"heavens and earth"}],
 ["Genesis 2:3-1:1",null],["Genesis 1:4-2",null],
 ["Search light with skip 0",null],["Search invalid with skip 1",null],
 ["Search light with skip 10000",null],["Compare gold and unknown",null],
 ["Find <img>",null],["Open Genesis chapter 0",null]
];
for(const [input,expected] of professional)test("Professional command: "+input,()=>assert.deepEqual(parse(input),expected));
test("Gematria lesson uses existing arithmetic kernel",()=>{
 const ATC=require("./engine.js");
 assert.deepEqual(Array.from("אור").map(ATC.gematria),[1,6,200]);
 assert.equal(ATC.gematria("אור"),207);
});
