(function(g){
"use strict";
const modules=[
{id:"ark",title:"The Ark — Deluge",genre:"builder",source:"Genesis 6:14–16",status:"prototype",players:"solo"},
{id:"temple",title:"Solomon's Legacy",genre:"builder",source:"1 Kings 5–8; 2 Chronicles 2–7",status:"playable prototype",players:"solo"},
{id:"campaign",title:"Kingdoms and Empires",genre:"turn-based strategy",source:"Selected biblical narratives and separately attributed historical evidence",status:"playable prototype",players:"solo / local two-player"},
{id:"puzzles",title:"Cartographer's Challenges",genre:"puzzle",source:"ATC corpus and mathematical instruments",status:"planned",players:"solo/cooperative"}
];
const ark={length:300,width:50,height:30,decks:3,source:"Genesis 6:15–16"};
function evaluateArk(d){if(!d||!["length","width","height","decks"].every(k=>Number.isSafeInteger(d[k])&&d[k]>0&&d[k]<=10000))throw Error("Enter positive integer dimensions and deck count.");const checks=Object.keys(d).filter(k=>Object.hasOwn(ark,k)&&k!=="source").map(k=>({field:k,actual:d[k],expected:ark[k],pass:d[k]===ark[k]}));return {checks,score:checks.filter(c=>c.pass).length,total:4,volume:d.length*d.width*d.height,deckArea:d.length*d.width*d.decks,source:ark.source,assumptions:["Rectangular bounding envelope, not hull volume","Equal full rectangular deck areas, not usable floor area","Cubits remain unspecified in physical length"]}}
g.ATCGames={modules,ark,evaluateArk};
const templeParts=[
{id:"foundation",label:"Stone foundation",cost:[6,0,0],requires:[],source:"1 Kings 5:17–18 (Hebrew 5:31–32)"},
{id:"walls",label:"Stone walls",cost:[8,0,0],requires:["foundation"],source:"1 Kings 6:7"},
{id:"roof",label:"Cedar roof",cost:[0,6,0],requires:["walls"],source:"1 Kings 6:9"},
{id:"lining",label:"Cedar interior",cost:[0,5,0],requires:["walls"],source:"1 Kings 6:15"},
{id:"sanctuary",label:"Inner sanctuary",cost:[0,4,3],requires:["lining"],source:"1 Kings 6:16–22"},
{id:"finish",label:"Gold ornamentation",cost:[0,0,5],requires:["roof","sanctuary"],source:"1 Kings 6:21–22"}
];
function newTemple(){return {resources:[14,15,8],built:[],turn:0}}
function buildTemple(state,id){const p=templeParts.find(x=>x.id===id);if(!p||state.built.includes(id)||p.requires.some(x=>!state.built.includes(x))||p.cost.some((v,i)=>v>state.resources[i]))throw Error("Unavailable: inspect prerequisites and resources.");return {resources:state.resources.map((v,i)=>v-p.cost[i]),built:[...state.built,id],turn:state.turn+1}}
const regions=["Coastal plain","Hill country","Jordan valley","Northern highlands","Southern plateau","Eastern plateau"];
const links=[[1,3],[0,2,4],[1,3,5],[0,2,5],[1,5],[2,3,4]];
function newCampaign(){return {owner:[0,0,-1,-1,1,1],strength:[2,2,1,1,2,2],treasury:[4,4],player:0,round:1,winner:null}}
function campaignMoves(s){if(s.winner!==null)return [];const p=s.player,m=[];for(let i=0;i<6;i++)if(s.owner[i]===p){if(s.treasury[p]>0)m.push({type:"reinforce",from:i});if(s.strength[i]>1)for(const j of links[i])if(s.owner[j]!==p&&s.strength[i]-1>s.strength[j])m.push({type:"claim",from:i,to:j})}m.push({type:"pass"});return m}
function campaignTurn(s,m){if(!campaignMoves(s).some(x=>x.type===m.type&&x.from===m.from&&x.to===m.to))throw Error("Illegal action");const t=JSON.parse(JSON.stringify(s)),p=t.player;if(m.type==="reinforce"){t.treasury[p]--;t.strength[m.from]++}if(m.type==="claim"){t.strength[m.to]=t.strength[m.from]-1-t.strength[m.to];t.strength[m.from]=1;t.owner[m.to]=p}const count=t.owner.filter(x=>x===p).length;if(count>=4){t.winner=p;return t}t.player=1-p;if(t.player===0)t.round++;if(t.round>12){const c=t.owner.filter(x=>x===0).length,d=t.owner.filter(x=>x===1).length;t.winner=c===d?-1:c>d?0:1;return t}t.treasury[t.player]+=t.owner.filter(x=>x===t.player).length;return t}
function campaignAI(s){const m=campaignMoves(s);return m.find(x=>x.type==="claim")||m.filter(x=>x.type==="reinforce").sort((a,b)=>s.strength[a.from]-s.strength[b.from])[0]||m[0]}
Object.assign(g.ATCGames,{templeParts,newTemple,buildTemple,regions,links,newCampaign,campaignMoves,campaignTurn,campaignAI});
if(typeof module!=="undefined")module.exports=g.ATCGames;
})(globalThis);