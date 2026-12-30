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
