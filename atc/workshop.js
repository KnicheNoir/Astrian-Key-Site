(function(g){"use strict";
const briefs=[
{id:"reserve",name:"Architect’s Reserve — Compact Deck",w:7,h:5,budget:17,minimum:13,source:"Genesis 6:14–16 (inspiration only)"},
{id:"apprentice",name:"The First Workshop",w:6,h:4,budget:14,minimum:8,source:"Genesis 6:14–16 (inspiration only)"},
{id:"artisan",name:"The Provisioner's Deck",w:8,h:5,budget:22,minimum:14,source:"Genesis 6:21 (inspiration only)"},
{id:"master",name:"The Master Builder",w:10,h:6,budget:34,minimum:22,source:"Genesis 6:14–16 (inspiration only)"}
];
const parts={timber:{cost:1,label:"Timber"},brace:{cost:2,label:"Brace"},store:{cost:2,label:"Provision bay"}};
function start(id){const b=briefs.find(x=>x.id===id);if(!b)throw Error("Unknown brief");return {brief:id,cells:Array(b.w*b.h).fill(null),history:[]}}
function inspect(s){const b=briefs.find(x=>x.id===s.brief);const occupied=s.cells.map((p,i)=>p?i:-1).filter(i=>i>=0),cost=s.cells.reduce((n,p)=>n+(p?parts[p].cost:0),0),stores=s.cells.filter(p=>p==="store").length,braces=s.cells.filter(p=>p==="brace").length;let seen=new Set(),q=occupied.slice(0,1);while(q.length){let i=q.pop();if(seen.has(i))continue;seen.add(i);const x=i%b.w,y=Math.floor(i/b.w);for(const [a,c] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){const j=c*b.w+a;if(a>=0&&a<b.w&&c>=0&&c<b.h&&s.cells[j]&&!seen.has(j))q.push(j)}}const checks=[{label:"Minimum deck coverage",pass:occupied.length>=b.minimum},{label:"Connected deck",pass:occupied.length>0&&seen.size===occupied.length},{label:"Provision bays",pass:stores>=2},{label:"Bracing",pass:braces>=2},{label:"Within material budget",pass:cost<=b.budget}];return {cost,remaining:b.budget-cost,occupied:occupied.length,checks,complete:checks.every(c=>c.pass)}}
function place(s,i,p){if(!Number.isInteger(i)||i<0||i>=s.cells.length||!(p===null||Object.hasOwn(parts,p)))throw Error("Invalid placement");if(s.cells[i]===p)return s;const cells=s.cells.slice();cells[i]=p;const next={brief:s.brief,cells,history:[...s.history,{i,p,prior:s.cells[i]}]};if(inspect(next).remaining<0)throw Error("Material budget exceeded");return next}
function undo(s){if(!s.history.length)return s;const a=s.history.at(-1),cells=s.cells.slice();cells[a.i]=a.prior;return {...s,cells,history:s.history.slice(0,-1)}}
function replay(id,actions){if(!Array.isArray(actions)||actions.length>10000)throw Error("Invalid history");return actions.reduce((s,a)=>place(s,a.i,a.p),start(id))}
g.ATCWorkshop={briefs,parts,start,inspect,place,undo,replay};if(typeof module!=="undefined")module.exports=g.ATCWorkshop;
})(globalThis);