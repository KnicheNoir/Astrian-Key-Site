# ATC January 2027 commercial release gates

Updated 2026-12-30. Owner-approved pricing design is separate from authorization to charge customers.

## First sale: limited research membership, not a preorder
Proposed operational sequence: publish the qualified no-charge preview; launch Researcher only when its paid scope is demonstrably delivered. Add Scholar only when its distinct benefits are ready. No promise of unfinished games, ARG access, lifetime access, equity or employment. Retain attribution and license rights for upstream data. Decide exact free/paid tool inventory and service commitments before charging. The static annex is not an entitlement security boundary or the commercial host.

## Price contract
Researcher: USD 9.99 first bill, 0.10 reduction per qualifying paid month, standard floor 7.69 on bill 24, founding floor 6.49 on bill 36.
Scholar: USD 19.99 first bill, 0.20 reduction, standard floor 15.39 on bill 24, founding floor 12.99 on bill 36.
Use integer cents and the approved schedule version. Earned privileges are separate from paid access; no minimum term or cancellation penalty. Recognition milestones at 6, 12, 24, 36, 48 paid bills. Do not guarantee as-yet undefined rewards.
No final rule for tier changes, refunds, disputes, pauses, returning members, or eligibility for founder rates. Hold ambiguous cases for reconciliation and resolve before enabling these flows. Do not automatically revoke earned research accomplishments.

## Payment adapter plan (test first)
- Owner establishes/qualifies Kniche LLC merchant account and payout details directly in provider dashboard. Never collect card numbers or bank credentials in ATC, chat, or repository.
- Proposed processor Stripe hosted Checkout and hosted customer portal; no paid WordPress plugin required by this design. Verify fees, tax obligations, settlement and eligibility before live activation.
- Bind Checkout to an authenticated AES account and server-owned offer/price. Reject client price overrides, arbitrary customer references and client-selected founder status. Use idempotency and test credentials first. Keep live keys, signing secrets and contact records outside GitHub and client runtime.
- Use authenticated processor events plus server-side invoice/subscription retrieval, not success redirects. Confirm account, mode, product, billing period, actual payment, currency, approved subscription subtotal and applicable price version. One settled qualifying monthly period per account. A paid event alone is insufficient (out-of-band and credit cases).
- Reconcile duplicates, retries and out-of-order events transactionally. Store opaque account and processor IDs separately from research data. On renewal prepare the next approved price before invoice finalization, without unintended proration or immediate charges; verify the upcoming invoice. Stop ambiguous mismatches for human review. Do not assume a 36-month fixed calendar schedule measures paid loyalty.
- Customer portal provides invoices and cancellation. Access expiry must respect the paid-through period and approved refund/dispute policy. Server-enforced entitlement grants, never a hidden button or browser storage flag. Separate permanent earned entitlements from subscription grants.
- Sandbox gates: successful first payment, declined payment, authentication failure, duplicate and reordered events, wrong amount/currency, renewal, floor reached, cancel at period end, refund/dispute review, account isolation, replay protection, restart reconciliation. Verify processor receipts and authenticated entitlement transitions together.
- No live activation until terms, privacy notices, taxes, support, cancellation/refund policy, merchant verification and delivery are qualified. Do not enable unapproved automatic charges.

## Evidence as of this checkpoint
- Owner accepted the loyalty design; approval recorded in loyalty-schedule-proposal.json. loyalty-kernel.cjs is pure arithmetic plus synthetic receipt reconciliation, not a real webhook or ledger service. Tests: four 120-bill trajectories, duplicate receipts, unpaid periods, conflicts, refunds/disputes, overlapping periods, currency and invalid inputs.
- Pearl candidate and public WordPress Exchange introduction exist. Runtime manifest pins 74 files, commercial preview and attribution. Paid scope, production entitlement host, test checkout and independent browser acceptance remain pending.
- Build demo from pinned checkout; verify package SHA and allowlist. Run premium-polish.test.cjs, loyalty-kernel.test.cjs, lexical-evidence-integrity.test.cjs and test-build-demo.py. Run browser acceptance against a fresh loopback origin; test guided first discovery, Hebrew glossary, source loading, voice consent/typed fallback, journal export/import/reload, narrow landscape, keyboard navigation and actual Android microphone. Do not mistake source tests for live product qualification.
- Verify exact upstream attribution/revision notices and all bundled dependencies. Do not add translation/facsimile assets before rights review. No dependency on new paid compute.
- Confirm existing IONOS deployment/runtime permissions, backup, private storage and TLS before staging paid server endpoints. Do not put personal/billing records in public repository. Deploy versioned, rollbackable package and verify public route before marketing live access.

## Primary processor references
https://docs.stripe.com/payments/checkout
https://docs.stripe.com/billing/subscriptions/webhooks
https://docs.stripe.com/customer-management
https://docs.stripe.com/keys
https://docs.stripe.com/api/subscriptions/update

Status: implementation in progress. Not production approval, customer offer, or compliance certification.
