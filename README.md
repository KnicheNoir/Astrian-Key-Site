# Astrian Key

**The public-facing website and interactive research presentation for the Astrian Ecosystem.**

This repository contains the static website for Astrian: an institute-style environment for presenting the ecosystem's vision, research direction, semantic architecture, and developing applications. It is the website and presentation layer—not the AES runtime, a complete implementation of the proposed substrate, or proof that every described capability is operational.

The design uses a dark architectural palette, orbital geometry, restrained copper and teal accents, launcher-inspired spatial navigation, expandable destination pathways, and a persistent five-faculty dock. The aim is to make a complex research ecosystem legible without turning the homepage into a technical manual.

## Explore the site

The current homepage organizes the experience around five connected faculties, presented through an orbital launcher, expandable destination pathways, and a persistent quick-navigation dock:

- **The Institute** — the ecosystem's purpose, principles, and architectural orientation.
- **The Observatory** — research, inquiry, evidence, and developing ideas.
- **The Foundry** — applications, tools, demonstrations, and implementation work.
- **The Exchange** — the product and participation-facing side of the ecosystem.
- **The Commons** — shared knowledge, public engagement, and ways to participate.

The homepage also links to the **Semantic Substrate** explainer and its interactive 88-address explorer.

The Observatory now presents ERA as a **non-AI research engine concept**: it is designed to perform machine-intelligence-like research operations through explicit rules, structured knowledge, deterministic procedures and evidence-bound state changes rather than a trained generative model. An interactive method walkthrough explains the intended process; it is explicitly an architecture demonstration, not a live research run. an **ERA public inquiry-intake prototype**. Visitors can compose a difficult research question and prepare a structured local inquiry brief, including the question, domain, resolution criteria, supplied sources and required reporting boundaries. This is not a live ERA run: the static site does not submit the inquiry, retrieve evidence or execute research. The intended research-resolution model and its anti-fabrication rules are documented in [docs/design-direction.md](./docs/design-direction.md#8-era-as-the-public-research-resolution-engine).

### Semantic Substrate

Open [semantic-substrate.html](./semantic-substrate.html) to explore the proposed 22 × 4 semantic address system:

- 22 Hebrew letters provide the indexing sequence.
- Four complementary perspectives are used at each letter: **Observation (O), Inference (I), Genesis (G), and Continuity (C)**.
- Together these form 88 semantic addresses.

The letter-plus-perspective pair identifies an address, not the identity of the information occupying it. The perspectives are recursive and complementary; they are not mutually exclusive object classes or a mandatory sequence.

The explorer is an interactive presentation of the addressing model. It is not, by itself, an implemented semantic database, resolver, or deterministic execution engine.

## ERA and ARERA terminology

ERA is the architectural reasoning blueprint applied recursively throughout AES. ARERA expresses its epistemic character through five defining traits: **Curiosity, Skepticism, Judgment, Grounding, and Reflection**. These traits are not sequential stages or separate agents; they operate together across components, features, and substrates. The site's interactive presentation lets visitors inspect each trait, but it is an architecture walkthrough rather than a live research execution.

Current product terminology uses **IDEA / IDEAs** for modular applications. The older Omniapp term belongs to historical records, not current public-facing labels.

## Architectural principles represented here

The site presents several important distinctions in the AES design direction:

- **Identity is not similarity.** Similarity may help identify candidates, but it does not establish that two things are the same entity.
- **History is not identity.** A copy can inherit selected source history while having its own identity and subsequent continuity.
- **Relationships are richer than links.** They may be temporal, contextual, qualitative, interactive, or constitutive; reducing them to simple binary edges can lose information.
- **One semantic source, multiple faculties.** Visual, audio, linguistic, spatial, and symbolic outputs are different representations derived from a shared semantic source under declared rules and context.
- **Evidence precedes assertion.** Observations, inferences, hypotheses, decisions, and revisions should remain distinguishable and auditable.

ERA, EIL, and EML belong to the established AES assurance architecture. This website does not redefine them or replace their responsibilities.

## Repository contents

\`\`\`text
.
├── index.html                       # Main Astrian Institute homepage
├── semantic-substrate.html          # Semantic substrate explainer and 88-address explorer
├── aleph.html                       # Hebrew-letter research page
├── beth.html
├── cheth.html
├── dalet.html
├── gimmel.html
├── he.html
├── vav.html
├── zayin.html
├── images/                          # Site imagery
├── *.jpg, *.png                     # Additional visual assets used by the site
├── tests/
│   └── site-contract.test.mjs        # Structural and content contract tests
└── .github/
    └── workflows/
        └── site-contract.yml         # GitHub Actions validation workflow
\`\`\`

The Hebrew-letter pages and visual assets are part of the repository's evolving presentation and research history. Their presence should not be interpreted as evidence that every historical concept or proposed mapping is finalized.

## Run locally

The site is plain HTML, CSS, and browser JavaScript. It has no package installation or build step.

With Python installed, run this command from the repository root:

\`\`\`bash
python -m http.server 8000
\`\`\`

Then open [http://localhost:8000](http://localhost:8000).

You can also open \`index.html\` directly in a browser. Serving the directory locally is preferable when testing navigation between pages and browser features.

## Run the contract tests

The test suite uses Node.js's built-in test runner and requires no third-party packages. Use Node.js 22:

\`\`\`bash
node --test tests/site-contract.test.mjs
\`\`\`

The current tests check homepage destination labels and expandable-menu contracts, direct navigation to the semantic substrate, unique homepage IDs, the 22-letter sequence, the four semantic perspectives, explorer controls, and wording that separates design proposals from implementation claims.

The GitHub Actions workflow runs this contract suite for pull requests that change the homepage, semantic substrate page, tests, or the workflow itself. It can also be started manually. These are structural and content checks; they are not a substitute for cross-browser visual review, full accessibility testing, or independent validation of AES architecture.

## Development status and research standard

This repository is an evolving public presentation of a research and product direction. A page describing an architecture does not establish that the architecture has been implemented.

Keep these states distinct:

1. **Established design canon** — principles and definitions that have been explicitly adopted.
2. **Proposal or hypothesis** — a candidate design that remains open to revision.
3. **Implementation** — code that exists in the repository.
4. **Executed test** — a test that has actually been run.
5. **Result** — the observed output of that test.
6. **Validation** — evidence that the result supports the stated claim under defined conditions.
7. **Demonstrated advantage** — a measured improvement against an appropriate baseline.

Preserve failures, corrections, scope limits, and unresolved questions. Do not describe a proposed capability as operational, claim a test passed when it has not been run, or claim a performance advantage without comparative evidence.

## Semantic Substrate experience

The public `semantic-substrate.html` page presents the LiFE (Form–Essence) identity principle, the canonical 22 × 4 addressing structure, first-class relationships, inherited history, multimodal expression, and the distinction between design specification and implemented capability. Its interactive explorer exposes 88 letter/perspective addresses. The explorer presents the proposed addressing model; it is not a running AES semantic-substrate engine.

The page's contract tests are maintained in `tests/test_semantic_substrate.py`. The existing Node.js site contract workflow also checks the semantic-substrate page and homepage integration.

## Contributing

For changes to the public site:

- Keep the experience responsive and usable with keyboard navigation.
- Respect reduced-motion preferences and keep optional sensory effects under user control.
- Preserve clear distinctions between observation, inference, origin, and continuity.
- Keep architectural language consistent with the established AES terminology.
- Update or add contract tests when changing tested navigation, controls, or semantic-address behavior.
- Review the rendered pages in a browser; passing the contract tests alone does not establish visual or accessibility quality.

## Project relationship

This repository is **Astrian-Key-Site**, the website project. It is separate from the **Astrian-Ecosystem** engineering and research repository. Changes here should not be treated as changes to the AES implementation, and work in the engineering repository should not be assumed to be published on this site.

The broader ecosystem website is [astrianecosystem.com](https://astrianecosystem.com/). Domain and hosting configuration are managed separately from the contents of this repository.

---

© 2026 Kniche LLC · Astrian Ecosystem
