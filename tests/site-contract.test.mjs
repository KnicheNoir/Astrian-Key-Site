import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const home = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const substrate = readFileSync(new URL("../semantic-substrate.html", import.meta.url), "utf8");

test("homepage presents the four institutional destinations", () => {
  for (const name of ["The Institute", "The Observatory", "The Foundry", "The Exchange", "The Commons"]) {
    assert.ok(home.includes(name), "missing destination: " + name);
  }
});
test("each destination has an accessible expandable menu", () => {
  const ids = ["hub-institute", "hub-observatory", "hub-foundry", "hub-exchange", "hub-commons"];
  for (const id of ids) {
    assert.match(home, new RegExp('id="' + id + '"'));
    assert.match(home, new RegExp('aria-controls="' + id + '"'));
  }
  assert.equal((home.match(/class="hub-toggle"/g) ?? []).length, 5);
  assert.match(home, /event\.key==='Escape'/);
});
test("homepage links directly to the semantic substrate experience", () => {
  assert.match(home, /href="semantic-substrate\.html"/);
  assert.match(home, /semantic-substrate\.html#addressing/);
});
test("homepage avoids stale hard-coded test-count claims", () => {
  assert.doesNotMatch(home, /Tests passed in latest recorded Node\.js CI run/);
  assert.match(home, /Identity before similarity/);
  assert.match(home, /Evidence before assertion/);
});
test("homepage HTML IDs are unique", () => {
  const ids = [...home.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size, "duplicate homepage id");
});
test("semantic explorer retains 22-letter sequence and four perspectives", () => {
  const expected = ["Aleph","Bet","Gimel","Dalet","He","Vav","Zayin","Chet","Tet","Yod","Kaf","Lamed","Mem","Nun","Samekh","Ayin","Pe","Tsadi","Qof","Resh","Shin","Tav"];
  const source = substrate.match(/const letters = \[([\s\S]*?)\n  \];/);
  assert.ok(source, "letter catalogue missing");
  const actual = [...source[1].matchAll(/\["[^"]+","([^"]+)"\]/g)].map(m => m[1]);
  assert.deepEqual(actual, expected);
  for (const p of ["Observation","Inference","Genesis","Continuity"]) assert.ok(substrate.includes(p));
  assert.match(substrate, /22 \× 4 = 88/);
});
test("explorer controls expose selected state and reset/copy behavior", () => {
  for (const token of ["aria-pressed", "reset-explorer", "copy-address", "letter-search", "visible-count"]) {
    assert.ok(substrate.includes(token), "missing explorer contract: " + token);
  }
});
test("semantic substrate keeps design claims separate from implementation claims", () => {
  assert.match(substrate, /does not claim that the semantic substrate/);
  assert.match(substrate, /not finalized opcodes/);
  assert.match(substrate, /ERA, EIL, and EML retain their established/);
});

test("launcher presents five navigable faculty nodes and persistent dock", () => {
  for (const label of ["INSTITUTE", "OBSERVATORY", "FOUNDRY", "EXCHANGE", "COMMONS"]) {
    assert.ok(home.includes(label), "missing launcher faculty: " + label);
  }
  assert.match(home, /class="launch-orbit"/);
  assert.match(home, /class="faculty-dock"/);
  assert.match(home, /id="commons"/);
});

test("launcher provides reduced-motion-aware spatial feedback and active faculty state", () => {
  assert.match(home, /prefers-reduced-motion: reduce/);
  assert.match(home, /IntersectionObserver/);
  assert.match(home, /setFaculty\(name\)/);
  assert.match(home, /aria-current','location'/);
  assert.match(home, /pointermove/);
  assert.match(home, /data-active="true"/);
});

test("orbital launcher includes a live faculty console with five bounded descriptions", () => {
  for (const id of ["facultyCode", "facultyTitle", "facultyDescription"]) {
    assert.match(home, new RegExp('id="' + id + '"'));
  }
  for (const name of ["The Institute", "The Observatory", "The Foundry", "The Exchange", "The Commons"]) {
    assert.ok(home.includes(name), "missing faculty description: " + name);
  }
  assert.match(home, /aria-atomic="true"/);
  assert.match(home, /facultyDetails/);
});

test("faculty selection changes the shared campus atmosphere and focuses its environment", () => {
  for (const name of ["institute", "observatory", "foundry", "exchange", "commons"]) {
    assert.match(home, new RegExp('body\\[data-faculty="' + name + '"\\]'));
    assert.ok(home.includes(name + ":document.getElementById("), "missing faculty environment target: " + name);
  }
  assert.match(home, /document.body.dataset.faculty=name/);
  assert.match(home, /--faculty-glow/);
  assert.match(home, /prefers-reduced-motion:reduce/);
});

test("Foundry evidence index filters implemented, pilot, and target records", () => {
  for (const status of ["all", "implemented", "pilot", "target"]) {
    assert.ok(home.includes('data-evidence-filter="' + status + '"'));
  }
  for (const status of ["implemented", "pilot", "target"]) {
    assert.ok(home.includes('data-evidence-status="' + status + '"'));
  }
  assert.ok(home.includes("function filterEvidence(status)"));
  assert.match(home, /aria-pressed/);
  assert.match(home, /evidenceCount/);
  assert.match(home, /row.hidden=!visible/);
});

test("Observatory presents the five ARERA traits as recursive facets, not a sequence", () => {
  for (const stage of ["Curiosity", "Skepticism", "Judgment", "Grounding", "Reflection"]) {
    assert.ok(home.includes(stage), "missing ARERA trait: " + stage);
  }
  assert.equal((home.match(/class="demo-tab"/g) ?? []).length, 5);
  assert.match(home, /TRAIT 01 OF 05/);
  assert.match(home, /event\.key==='ArrowRight'/);
  assert.match(home, /Explore next trait/);
  assert.match(home, /These traits are not sequential stages/);
  assert.match(home, /ARERA trait \/ Curiosity/);
  assert.match(home, /SIMULATED EXAMPLE/);
});

test("Commons provides four explicit local participation pathways without collecting data", () => {
  for (const path of ["observe", "study", "build", "contribute"]) {
    assert.ok(home.includes('data-path="' + path + '"'), "missing Commons pathway: " + path);
  }
  for (const id of ["commonsSelection", "commonsGuidanceTitle", "commonsGuidanceText", "commonsGuidanceLink"]) {
    assert.match(home, new RegExp('id="' + id + '"'));
  }
  assert.match(home, /does not collect or submit data/);
  assert.match(home, /No personal information is collected/);
  assert.match(home, /function selectCommonsPath\(name\)/);
});

test("Observatory tabs expose linked tab and panel semantics with roving focus", () => {
  for (let i = 1; i <= 5; i++) {
    assert.match(home, new RegExp('id="era-tab-' + i + '"'));
    assert.match(home, new RegExp('aria-controls="era-panel-' + i + '"'));
    assert.match(home, new RegExp('id="era-panel-' + i + '"'));
    assert.match(home, new RegExp('aria-labelledby="era-tab-' + i + '"'));
  }
  assert.match(home, /tabindex="0" data-step="0"/);
  assert.ok(home.includes("setAttribute('tabindex',i===current?'0':'-1')"));
});

test("Exchange collection browser filters its three declared editorial categories", () => {
  for (const category of ["all", "compute", "signal", "field"]) {
    assert.ok(home.includes('data-collection-filter="' + category + '"'), "missing Exchange filter: " + category);
  }
  for (const category of ["compute", "signal", "field"]) {
    assert.ok(home.includes('data-collection="' + category + '"'), "missing Exchange collection: " + category);
  }
  assert.match(home, /function filterCollections\(category\)/);
  assert.match(home, /card\.hidden=!visible/);
  assert.match(home, /collectionCount/);
  assert.match(home, /Collection in development/);
});

test("spatial visual system defines dimensional surfaces and launcher dock behavior", () => {
  for (const token of ["--depth-shadow", "--surface-glint", ".launch-node[data-active=\"true\"]", ".faculty-dock:has(", ".hub-card:hover", ".shop-card:hover"]) {
    assert.ok(home.includes(token), "missing spatial design token or behavior: " + token);
  }
  assert.match(home, /prefers-reduced-motion:reduce/);
  assert.match(home, /backdrop-filter:blur/);
});

test("spatial workspace can be summoned and dismissed as an accessible local navigation panel", () => {
  for (const id of ["workspacePanel", "workspaceTitle", "workspaceActive", "workspaceToggle", "workspaceClose"]) {
    assert.match(home, new RegExp('id="' + id + '"'));
  }
  assert.match(home, /aria-controls="workspacePanel"/);
  assert.match(home, /aria-expanded="false"/);
  assert.match(home, /function setWorkspaceOpen\(open(?:,restoreFocus=false)?\)/);
  assert.match(home, /event\.key==='Escape'&&workspacePanel/);
  assert.match(home, /workspacePanel\.hidden=!open/);
  assert.match(home, /LOCAL NAVIGATION \/ NO ASSISTANT OR REMOTE SERVICE/);
  assert.match(home, /prefers-reduced-motion:reduce\)\{\.workspace-panel\{animation:none\}/);
});


test("homepage presents IDEAs as modular applications with four distinct terms", () => {
  assert.match(home, /Every modular application is an IDEA/);
  for (const term of ["Ignorance", "Deprecation", "Elimination", "Applications"]) {
    assert.ok(home.includes(term), "missing IDEA term: " + term);
  }
  assert.match(home, /id="ideas"/);
  assert.equal((home.match(/class="idea-card"/g) ?? []).length, 4, "each IDEA term has its own card");
});

test("homepage presents the three muses as inspiration, not validated capability claims", () => {
  for (const muse of ["I Am Omnipotent", "I Am Omniscient", "I Am Omnipresent"]) {
    assert.ok(home.includes(muse), "missing architectural muse: " + muse);
  }
  assert.match(home, /These three muses record the inspirations and ambitions/);
  assert.match(home, /not a prescribed runtime sequence/);
});


test("public ERA inquiry console accepts hard questions and prepares a transparent local brief", () => {
  for (const id of ["ask-era", "eraInquiryForm", "eraQuestion", "eraDomain", "eraResolution", "eraSources", "eraInquiryOutput", "eraInquiryBrief", "eraCopyBrief"]) {
    assert.ok(home.includes('id="' + id + '"'), "missing ERA inquiry control: " + id);
  }
  assert.match(home, /Bring ERA a hard question/);
  assert.match(home, /Prepare research inquiry/);
  assert.match(home, /Load example: Could the Voynich Manuscript encode a computational machine language/);
  assert.match(home, /execution_status:'NOT_EXECUTED'/);
  assert.match(home, /Do not convert an untested hypothesis into a finding/);
  assert.match(home, /no research engine has run and no request has been sent to a server/i);
  assert.match(home, /does not execute or transmit research/);
});

test("ERA inquiry prototype never represents local preparation as a live research run", () => {
  assert.match(home, /LOCAL INTAKE PROTOTYPE/);
  assert.match(home, /live ERA execution, evidence retrieval, test orchestration/i);
  assert.match(home, /NOT_EXECUTED/);
  assert.match(home, /prepared locally/i);
});


test("ERA explains its non-AI computational proposition without claiming infallibility", () => {
  assert.match(home, /Intelligent work\. Without a trained model/);
  assert.match(home, /explicit rules, structured knowledge, deterministic procedures and evidence-bound state changes/);
  assert.match(home, /Fewer opaque failure modes, not infallibility/);
  assert.match(home, /deterministic software can still contain bugs, bad rules and incomplete knowledge/);
  assert.match(home, /Machine learning is commonly classified within the broader field of AI/);
});

test("ERA method walkthrough is interactive but clearly not a live research run", () => {
  for (const id of ["era-method", "eraMethodKicker", "eraMethodTitle", "eraMethodText", "eraMethodRecord"]) {
    assert.ok(home.includes('id="' + id + '"'), "missing ERA method element: " + id);
  }
  for (const stage of ["Frame the question", "Register hypotheses", "Design discriminating tests", "Evaluate outcomes", "Publish the resolution"]) {
    assert.ok(home.includes(stage), "missing ERA stage: " + stage);
  }
  assert.match(home, /ARCHITECTURE DEMONSTRATION · NOT A LIVE RESEARCH RUN/);
  assert.match(home, /no hypothesis is being tested and no research result is being simulated/);
  assert.match(home, /Interactive explanation of the intended ERA method/);
});


const statusSnapshot = JSON.parse(readFileSync(new URL("../research-status.json", import.meta.url), "utf8"));

test("public research status is a dated static snapshot, not a live-service claim", () => {
  assert.equal(statusSnapshot.schema, "aes.public-status-index/1");
  assert.equal(statusSnapshot.snapshot_type, "STATIC");
  assert.equal(statusSnapshot.freshness, "unknown");
  assert.ok(Number.isFinite(Date.parse(statusSnapshot.generated_at)));
  assert.match(statusSnapshot.refresh_policy, /Manual publication/);
  assert.equal(statusSnapshot.source_repository, "KnicheNoir/Astrian-Key-Site");
  assert.equal(statusSnapshot.items.length, 4);
});

test("each public status entry uses independent, recognized status dimensions", () => {
  const allowed = {
    implementation_state: ["not_implemented", "prototype", "implemented", "production"],
    execution_state: ["not_run", "queued", "running", "completed", "failed", "unavailable"],
    evidence_state: ["none", "captured", "reproduced", "reviewed", "verified"],
    freshness: ["current", "stale", "unknown"]
  };
  for (const entry of statusSnapshot.items) {
    assert.equal(entry.schema, "aes.public-status/1");
    assert.equal(entry.status.publication_state, "public");
    for (const [field, values] of Object.entries(allowed)) {
      assert.ok(values.includes(entry.status[field]), "invalid " + field + " for " + entry.item.item_id);
    }
    assert.equal(entry.status.freshness, "unknown");
    assert.ok(entry.limitations.length > 0);
    assert.match(entry.source.public_ref, /^https:\/\//);
  }
});

test("snapshot keeps absent live and visitor services explicitly unavailable", () => {
  const live = statusSnapshot.items.find(entry => entry.item.item_id === "aes.shared-live-research-service");
  const visitor = statusSnapshot.items.find(entry => entry.item.item_id === "aes.visitor-submission-service");
  assert.ok(live);
  assert.ok(visitor);
  for (const entry of [live, visitor]) {
    assert.equal(entry.status.implementation_state, "not_implemented");
    assert.equal(entry.status.execution_state, "unavailable");
    assert.equal(entry.status.evidence_state, "none");
  }
  assert.match(visitor.item.summary, /local JSON draft only/);
});

test("static research status panel loads an allowlisted JSON projection safely", () => {
  for (const id of ["status-snapshot", "statusSnapshotKind", "statusSnapshotMeta", "researchStatusList"]) {
    assert.ok(home.includes('id="' + id + '"'), "missing status panel element: " + id);
  }
  assert.match(home, /STATIC SNAPSHOT/);
  assert.match(home, /does not query a live service/);
  assert.match(home, /fetch\(new URL\('research-status\.json'/);
  assert.match(home, /snapshot\.schema!=='aes\.public-status-index\/1'/);
  assert.match(home, /detail\.textContent=/);
  assert.doesNotMatch(home, /researchStatusList\.innerHTML/);
});


test("public campus pathways have valid unique topics, evidence and seven halls", () => {
  const m=JSON.parse(readFileSync(new URL("../campus-pathways.json",import.meta.url),"utf8"));
  assert.equal(m.schema,"aes.public-pathways/1");
  assert.equal(Object.keys(m.halls).length,7);
  const topics=new Set(m.topics.map(t=>t.id)), evidence=new Set(m.evidence.map(e=>e.id));
  assert.equal(topics.size,m.topics.length); assert.equal(evidence.size,m.evidence.length);
  const valid=u=>{const p=new URL(u); return p.protocol==="https:"&&(p.hostname==="astrianecosystem.com"||(p.hostname==="knichenoir.github.io"&&p.pathname.startsWith("/Astrian-Key-Site/")));};
  for(const t of m.topics){assert.ok(m.halls[t.hall]);assert.ok(t.tags.length);assert.ok(valid(t.read)&&valid(t.exhibit));assert.ok(t.related.every(id=>topics.has(id)&&id!==t.id));assert.ok(t.evidence.every(id=>evidence.has(id)));}
  for(const e of m.evidence)assert.ok(valid(e.url));
  for(const u of Object.values(m.sites))assert.ok(valid(u));
  assert.match(home,/href="pathways\.html"/);
  const page=readFileSync(new URL("../pathways.html",import.meta.url),"utf8");
  assert.match(page,/fetch\("campus-pathways\.json"\)/);
  assert.match(page,/id="fallback"/); assert.match(page,/role="status"/);
});


test("traversal laboratory and extensible registry preserve qualification boundaries", () => {
  const registry=JSON.parse(readFileSync(new URL("../environment-registry.json",import.meta.url),"utf8"));
  const lab=readFileSync(new URL("../traversal-lab.html",import.meta.url),"utf8");
  const pathways=JSON.parse(readFileSync(new URL("../campus-pathways.json",import.meta.url),"utf8"));
  assert.equal(registry.schema,"aes.public-environments/1");
  assert.equal(new Set(registry.environments.map(e=>e.id)).size,registry.environments.length);
  assert.ok(registry.environments.filter(e=>e.state!=="public-linked").every(e=>!e.url));
  assert.ok(registry.environments.some(e=>e.id==="quantum"&&e.state==="prospective"));
  assert.match(lab,/not a quantum circuit simulation/);
  assert.match(lab,/id="components"/);assert.match(lab,/id="reversible"/);assert.match(lab,/id="environments"/);
  assert.match(home,/href="traversal-lab\.html"/);
  for(const id of ["constellations","unimatics"]){const topic=pathways.topics.find(t=>t.id===id);assert.match(topic.exhibit,/traversal-lab\.html#/);assert.ok(lab.includes('id="'+topic.exhibit.split("#")[1]+'"'));}
  // Run the exact pure kernels extracted from the instrument, without browser I/O.
  const graph=lab.match(/const names=\["A","C1","M","C2","B"\];[\s\S]*?(?=function renderGraph)/);
  assert.ok(graph);
  const shortest=Function(graph[0]+";return shortest;")();
  for(const bridge of [true,false])for(const transfer of [null,0,1,2]){
    const expected=transfer===null?(bridge?4:Infinity):2+transfer;
    const result=shortest(bridge,transfer);
    assert.equal(result.distance,expected);
    if(Number.isFinite(expected)){assert.equal(result.path[0],"A");assert.equal(result.path.at(-1),"B");}else assert.deepEqual(result.path,[]);
  }
  const embedding=lab.match(/const f=x=>\(x\*x\+1\)%8;const forward=\(x,y\)=>\[x,y\^f\(x\)\];/);
  assert.ok(embedding);
  const forward=Function(embedding[0]+";return forward;")();
  const seen=new Set();
  for(let x=0;x<8;x++)for(let y=0;y<8;y++){const a=forward(x,y);seen.add(a.join(","));assert.deepEqual(forward(...a),[x,y]);}
  assert.equal(seen.size,64);
});
