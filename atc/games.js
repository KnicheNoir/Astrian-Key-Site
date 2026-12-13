(function(g){
"use strict";
const modules=[
{id:"ark",title:"The Ark — Deluge",genre:"builder",source:"Genesis 6:14–16",status:"prototype",players:"solo"},
{id:"temple",title:"Solomon's Legacy",genre:"builder",source:"1 Kings 5–8; 2 Chronicles 2–7",status:"planned",players:"solo/cooperative"},
{id:"campaign",title:"Kingdoms and Empires",genre:"turn-based strategy",source:"Selected biblical narratives and separately attributed historical evidence",status:"planned",players:"solo/multiplayer"},
{id:"puzzles",title:"Cartographer's Challenges",genre:"puzzle",source:"ATC corpus and mathematical instruments",status:"planned",players:"solo/cooperative"}
];
const ark={length:300,width:50,height:30,decks:3,source:"Genesis 6:15–16"};
function evaluateArk(d){if(!d||!["length","width","height","decks"].every(k=>Number.isSafeInteger(d[k])&&d[k]>0&&d[k]<=10000))throw Error("Enter positive integer dimensions and deck count.");const checks=Object.keys(d).filter(k=>Object.hasOwn(ark,k)&&k!=="source").map(k=>({field:k,actual:d[k],expected:ark[k],pass:d[k]===ark[k]}));return {checks,score:checks.filter(c=>c.pass).length,total:4,volume:d.length*d.width*d.height,deckArea:d.length*d.width*d.decks,source:ark.source,assumptions:["Rectangular bounding envelope, not hull volume","Equal full rectangular deck areas, not usable floor area","Cubits remain unspecified in physical length"]}}
g.ATCGames={modules,ark,evaluateArk};if(typeof module!=="undefined")module.exports=g.ATCGames;
})(globalThis);