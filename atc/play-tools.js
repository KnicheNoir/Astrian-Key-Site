(function(g){"use strict";
const schema="atc.play.save/1";
function replay(game,actions,G){if(!Array.isArray(actions)||actions.length>1000)throw Error("Invalid action history");if(game==="temple")return actions.reduce((s,a)=>G.buildTemple(s,a),G.newTemple());if(game==="campaign")return actions.reduce((s,a)=>G.campaignTurn(s,a),G.newCampaign());throw Error("Unknown game")}
function encode(game,actions,mode,G){replay(game,actions,G);if(game==="campaign"&&!["solo","local"].includes(mode))throw Error("Invalid mode");return JSON.stringify({schema,game,actions,mode})}
function decode(raw,G){const d=JSON.parse(raw);if(d.schema!==schema)throw Error("Unsupported save version");encode(d.game,d.actions,d.mode,G);return {...d,state:replay(d.game,d.actions,G)}}
function puzzles(rows,A){return rows.filter(r=>r[1].length>=3).map(([verse,words])=>{const total=A.gematria(words.map(w=>w[0]).join(""));return {verse,wordCount:words.length,total,words:words.map(w=>({text:w[0],value:A.gematria(w[0])}))}})}
g.ATCPlayTools={encode,decode,replay,puzzles};if(typeof module!=="undefined")module.exports=g.ATCPlayTools;
})(globalThis);