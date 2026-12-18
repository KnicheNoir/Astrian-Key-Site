# ATC flagship development — 2026-12-18

## Owner mandate
ATC is Kniche LLC's first public offering, first intended monetized product, and foundational flagship of Astrian Ecosystem (AES). Make it difficult to ignore and compelling to revisit and share. Scholarship, authentic source representation, user-controlled evidence, privacy (never sell customer data), and existing ecosystem-wide knowledge inheritance are non-negotiable. Engagement should arise from real discoveries, creative exploration, collaboration and meaningful rewards, not manipulative retention design. Informative, not religious interpretation or guidance. Production changes and expenses require approval.

## Implemented on this isolated branch
- Translation alignment core and local JSON import, optional expected SHA-256, computed fingerprint, edition credit/license/revision, separate reviewed-supplier/proposed/missing coverage, coordinate-keyed comparison alongside Hebrew, pagination hook and export. Translation text never changes Hebrew corpus, ELS, gematria or morphology.
- Five question-led discovery paths launch existing instruments: Genesis 1:1 inspection, Genesis 1:3 relational ELS, Genesis 1 lexical distance, Exodus triplets, numerical art. Responsive cards; explicit action required; share link contains only the public preset ID, not private results. No live deployment or marketing claim.
- Tests: executed core translation 20 assertions and discovery route 19 assertions in connected JS (39 total). Repository readback of eight files, static ID and script order checks: no missing referenced IDs, correct load ordering, render hook present. Combined Node fixtures and actual browser integration remain unexecuted for this increment. Earlier native corpus replay passed in GitHub Actions; browser dependency installation failed before tests.
- Branch https://github.com/KnicheNoir/Astrian-Key-Site/tree/atc/translation-overlay-v01. Parent atc/cartographer-browser-verification-v01. All commits skip CI; no new hosted workflow requested.

## Translation acquisition
Source candidate verified as public domain by provider: https://ebible.org/Bible/details.php?id=engjps (JPS 1917; eBible offers USFM, VPL and other archives). Full archive not downloaded or aligned in this increment. Capture exact bytes and SHA-256 on an authorized environment; preserve license and version, document numbering differences, never silently align by array order. Current v1 package allows one-to-one explicit alignment only; split/merged verses must remain unmapped until an explicit many-to-many schema and test exists. Supplier-reviewed label is not independent review. JSON package schema: atc.translation-alignment/1; edition {title,language,credit,license,sourceURL,revision,versification}; rows [{target,sourceRef,alignment:"reviewed" or "proposed",text,note?}]. Nonidentical reviewed references require a note.

## Flagship completion gates (planned, not claimed implemented)
1. Complete licensed multilingual edition acquisition and source-coordinate audit; reliable offline and mobile browser experience; actual device verification.
2. Distinctive discovery workspace: freely configurable paths, evidence journal, compare editions, interactive maps of relationships, source-linked visual and sonic experiences, accessible interfaces and shareable investigation receipts.
3. Research participation: verify and reconcile discoveries through AES knowledge inheritance, preserve nulls and counterexamples, offer voluntary evidence-backed Pedigree, collaborative investigations, and research-grade feedback across AES. Do not silently publish private investigations.
4. Commercial release: transparent plans and rewards; knowledge/contribution-based access, loyalty and genuine achievements consistent with owner canon. Never monetize customer data. Launch-ready onboarding, accessibility, privacy controls, honest product descriptions and tested support/recovery paths. No payment processor or customer account system added in this increment.
5. Distribution: evidence-linked shareable discoveries, accessible public previews, attribution and demonstration material. Do not claim audience growth before measured.

## Resume without expenditure
See AES recovery issue https://github.com/KnicheNoir/Astrian-Ecosystem/issues/105. No paid work or production merge. Use existing authorized local environments for execution. Pin a compatible browser runner only when execution is approved; old browser failure is Playwright 1.52.0 vs Ubuntu 26.04. Next: actual browser regression (including overlay import, mismatch rejection, pagination and all five discovery paths), acquisition of full JPS archive, alignment audit, then persistent research workspace. Continue building rather than just drafting requirements.

Disruptive is the standard, paradigm shift is the pursuit.
