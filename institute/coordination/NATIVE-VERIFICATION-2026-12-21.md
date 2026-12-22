# Native coordination verification — 2026-12-21

Environment: local Python 3.13.5, real SQLite temporary databases. Direct GitHub access from the runtime failed DNS resolution. Sources reconstructed locally from connector readbacks; Git blob hashes matched connector results.

## Initial run
- assignment-store.py: 830a5c951ddd6c364f7aa92f4f375cc937d3bbcf
- local-service.py: c74e3ff9cf87f08f47f6ff913c4a7fbc29888854
- authority.py: 05656c6ea318a778bd98358c48471b6bd41428e0
- 10/11 passed. Altering stored proposal capabilities without altering board bytes was not detected.

## Corrected run
- assignment-store.py: 4f56fceb56ead6703498a916dfdca9b361866ea0 (8ee98b8608ee01f065e7dc658f3a970522efaae1)
- local-service.py: 60e285bd44e038621c18f7678829bff4352c3173 (7e67e40c42b9d7733c72b45f8180de1fc67207f4)
- authority.py unchanged.
- 11/11 passed, 0.202 seconds.

Test methods: test_claim_and_restart, test_corrupt_admission, test_corrupt_board, test_credentials, test_dependency, test_expiry, test_migrate_and_stale, test_missing_capability, test_role, test_rollback, test_tampered_task.

The local native-continuity-test.py uses two synthetic genesis tasks and a synthetic reflection admission. It is separate from the previously committed regression suites, which have not been executed in this run. The local test script Git blob hash is not recorded here; retain the script alongside this receipt before independent reproduction.

The correction binds admission digest and board revision pin in the transactional BOARD_MIGRATED event; recovery checks the exact event. This detects inconsistent alteration, not a hostile writer able to rewrite both records. Previously migrated databases lacking the new binding fail closed and require explicit reviewed migration. No production database was inspected or modified.

Remaining gates: authenticated Hemisync capability admission, parent evidence binding, native CF07/changelog/reflection regression, external gateway integration, operator key lifecycle, operational deployment. No paid compute or production writes.
