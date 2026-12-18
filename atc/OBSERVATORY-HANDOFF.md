# Cascade Observatory report bridge v0.1 — 2026-12-18

Parent: c8856bef8b0bf62b081bd96b86369283be96ee18. Tested implementation: 106039b9b77e2c3ae6ac44546e48039556734df1. Regression evidence: atc/audit/observatory-report-v01.json.

## Implemented
- Read-only local ATC Relational Observatory imports an experiment manifest plus a matching aes.cascade.report/0.1 JSON report. Does not upload, publish, persist or automatically admit private data to shared AES knowledge. No private Drive URLs in UI.
- Validates known configuration, source/engine/experiment identities and declared SHA-256 forms, report/manifest agreement, shard index uniqueness, exact coverage implied by shard indices, completion state, known coverage categories, eligibility, unique test identities, effect arithmetic and independently recalculated Holm adjustment. Ineligible/no-score-movement and unknown coverage remain separate from tested results.
- Browser code fingerprints the exact imported manifest/report bytes and optionally checks user-supplied expected pins. Those browser paths are implemented but unexecuted in this checkpoint. Declared records/source/shard hashes are not verified against underlying bytes. Hash identity is not authorship or scientific correctness.
- Report view shows discovery/holdout, control filters, observed/null means (common permille scale), differences, simulated extrema (not confidence intervals), reported p-values and source metadata. Partial/unknown/incomplete-family reports do not display a confirmatory significance count. A completed subset is not a completed full corpus. No semantic or causal inference.
- Portable view export atc.observatory-report-view/1 is labeled descriptive supplier evidence, not verified research receipt. No automatic linkage to verse-level observations; source-policy equivalence and actual per-verse records must first be established.

## Executed
Exact readback core suites: 20 Observatory, 23 verse constellation, 32 translation, 30 discovery, 27 journal = 132 assertions passed. Actual Share Off pilot manifest/report pair accepted; 106 verses, 18 Holm adjustments recalculated, 0 adjusted p < .05; morphology slots: 17/21 discovery, 76/85 holdout tested, 13 ineligible in total, no unknowns. Actual full manifest accepted (23,213 planned verses, 1,451 shards, 2,000 trials); pilot report rejected against it. No full-run consolidated report in directory listing at inspection. UI syntax/static linkage: 155 unique IDs, 11 Observatory references present, no duplicate IDs, correct script order. No real browser run, source archive/record/shard byte verification, or independent permutation replay. All changes isolated, [skip ci], no paid execution or production deployment.

## Restart and next gates
Run node atc/observatory-report.test.cjs and other four core suites. On compatible local Chromium, load matching pilot files, deliberately mismatch report/manifest and expected byte pins, test filtering, clear/reimport async cancellation, mobile layout, and verify export contains only selected report metadata and no journal data. Retain actual logs and commit identity.
- Recover exact Observatory producer code and determine whether records_sha256 hashes compressed or decompressed bytes before implementing record-digest verification. Verify source XML SHA-256 and derive a coordinate crosswalk to ATC's Git blob identifiers/text policy; no assumed equivalence.
- Stream completed shard and records checks in authorized Termux/Colab/IONOS, preserve null/ineligible cases, verify report aggregation and independent bounded permutation oracle. Do not initiate a duplicate full experiment.
- Only then add per-verse evidence lookup and comparisons within the Verse Constellation. User-authorized, verified shared contributions remain the AES knowledge-inheritance path, not automatic admission of imported reports.
- Keep research interpretation separate from product engagement; no causal, theological or manuscript authenticity inference. Recovery issue #105, JOURNAL-HANDOFF.md and VERSE-CONSTELLATION-HANDOFF.md retain prior checkpoints.

Disruptive is the standard, paradigm shift is the pursuit.
