(function discoveryCore(g){
"use strict";
const paths=[
{id:"creation",title:"The opening verse",question:"How is Genesis 1:1 constructed, letter by letter?",book:"Gen",scope:"verse",chapter:1,first:1,focus:"territory",run:null,description:"Inspect all seven words, their source spelling, numerical values and coordinates."},
{id:"light",title:"Follow the light",question:"How many distinct paths actually spell אור in Genesis 1:3?",book:"Gen",scope:"verse",chapter:1,first:3,focus:"relationalELS",run:"relRun",fields:{relOffsets:"0,1,2",relPattern:"אור",relOrigin:"",relThrough:"",relTerminal:""},description:"Compare exact occurrences without confusing spelling with occurrence identity."},
{id:"heavens-earth",title:"Heavens and earth",question:"How are the annotated words for heavens and earth distributed in Genesis 1?",book:"Gen",scope:"chapter",chapter:1,first:1,focus:"lexicalDistance",run:"distanceRun",fields:{distanceOriginMode:"base",distanceOrigin:"8064",distanceDestMode:"base",distanceDest:"776",distanceMetric:"word",distanceMax:"50"},description:"Measure ordered distances, including unmatched origins. Explore a different radius."},
{id:"triplets",title:"The 72 triplets",question:"What changes when the middle verse is reversed?",focus:"tripletAtlas",run:"tripletLoad",description:"Reconstruct Exodus 14:19–21 and inspect all 216 source letter occurrences."},
{id:"atelier",title:"Hear and see the text",question:"What can a numerical mapping create from the opening verse?",book:"Gen",scope:"verse",chapter:1,first:1,focus:"art",run:"drawArt",description:"Generate a synthetic interference artwork, then explore the original sonic and Atelier instruments. Not historical cantillation."}
];
for(const p of paths){if(p.fields)Object.freeze(p.fields);Object.freeze(p)}Object.freeze(paths);
const ids=new Map(paths.map(p=>[p.id,p]));
// Approved public entry point. Preview/private routes cannot generate share links.
// Confirm this deployment route before commercial release.
const publicRoute="https://astrianecosystem.com/atc/";
const approvedPages=new Set([publicRoute,publicRoute+"index.html"]);
function route(hash){const m=/^#discovery=([a-z-]+)$/.exec(hash);return m?ids.get(m[1])||null:null;}
function share(path,base){if(!ids.has(path))throw Error("Unknown discovery");if(typeof base!=="string"||!approvedPages.has(base.split(/[?#]/,1)[0]))throw Error("Sharing is available only on the approved public ATC page.");return publicRoute+"#discovery="+path;}
g.ATCDiscovery=Object.freeze({paths,route,share});if(typeof module!=="undefined")module.exports=g.ATCDiscovery;
})(globalThis);
