# ATC January integrated candidate — 2026-12-29

Runtime pin: 247da2187efb52b53eb293b83b6fec2b0c2d7cd8
Base: Compass 52fffc0a569e989cf14e8ba31018bcd816b271c0.
Inherited lexical fix: 6171943c1997e4480a5ce24d9c81a43cdb6f5383.
Inherited session adapter: 83ebd001dbb2d3402ec4b7fff335211dc5e3d9e6.

The candidate preserves the Compass/reader/journal instruments and adds temporary page-memory defaults, explicit journal file backups and stale lexical evidence protection. Existing browser records are not opened by these modified paths. No secure deletion, encryption, full-browser privacy audit or persistence beyond export is claimed. Temporary preferences and custom tools are discarded on reload; persistent access awaits explicit-choice integration.

The runtime package is now pinned to the integrated commit rather than the prior demo revision. 73 allowlisted files, 39 book files, 15466267 uncompressed bytes in Git tree metadata. 4 paths changed relative to the previous package manifest. Runtime source and package-manifest commits are separate by design.

Connected JS evidence: atc/audit/january-integration-v01.json (26 grouped checks including 11/11 lexical regression assertions, storage-adapter checks, modified scripts and inline syntax, ID linkage, runtime script inventory). Actual Chromium execution, native ZIP production, independent licensing review, device validation and deployment remain outstanding. No production or payments changes.

Reproduce in an existing checkout:
```sh
git fetch origin atc/january-integrated-candidate-v01
git switch --detach origin/atc/january-integrated-candidate-v01
node --test atc/lexical-evidence-integrity.test.cjs
python atc/test-build-demo.py
python atc/build-demo.py ATC-january-candidate-v01.zip
```

Use a fresh loopback origin to test real browser behavior, old stored records, navigation, journal import/export, back-forward cache and ending exploration; update older browser harness expectations for memory-only journal. Keep previous demo and production untouched until independently qualified.
