# Astrian Key Site

Public-facing static site for The Astrian Key and the Astrian research direction.

## Current research branch

The semantic-substrate foundation is being developed on
`research/semantic-substrate-foundation-0.1` and reviewed through PR #2.
It is not considered live or released until the pull request is accepted and
the configured site deployment is verified.

## Site structure

- `index.html` — institute landing page.
- `semantic-substrate.html` — semantic-substrate architecture overview and
  interactive 22 × 4 (88-address) explorer.
- Letter pages — individual Hebrew-letter research pages and supporting
  historical material.
- `tests/` — dependency-free contract checks for the semantic-substrate page.

## Local verification

Requires Python 3; no third-party packages are needed.

```sh
python -m unittest discover -s tests -v
```

The tests protect the canonical letter order, four perspective keys, 88-address
count, explorer controls, identity/history distinctions, shared-source
multimodal principle, and explicit separation of proposals from implemented
capabilities.

These are content and structural contract checks. They are not a browser
rendering test, accessibility certification, runtime conformance test, or
proof of deterministic semantic execution.
