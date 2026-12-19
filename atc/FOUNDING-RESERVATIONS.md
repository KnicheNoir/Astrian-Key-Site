# AES founding reservations — service contract v1

Status: proposed operational contract; no live collection or payment authorization.

## Customer journey
Explore ATC without registration. Choose ATC, The Blood of Manessah: The Ano Mundi Amnesia, or both. Optionally select benefit interests. Provide email only when requesting a no-charge reservation. Explicitly consent to reservation-related communication; marketing consent is separate and optional. Confirm ownership of email before counting a reservation as confirmed. Provide a cancellation mechanism and confirmation. No payment, guaranteed price, delivery date, equity, or credit commitment.

## Service boundary
Host on AES-controlled commercial infrastructure after capability verification. Static GitHub preview does not collect data. Use server-side validation and a transactional persistent store. Never publish contact records or embed them in GitHub, research exports, analytics, or shared knowledge. Knowledge inheritance applies to consented research evidence, not automatic sharing of personal records.

## State and measurement
Pending -> confirmed -> cancelled or expired. Confirmation and cancellation must be idempotent. Deduplicate confirmed reservations by verified contact identity. Report aggregate confirmed active counts by product interest and optional benefits, without double counting people interested in both. Keep preview interactions separate from actual reservations. Do not equate reservations with revenue.

## Operational acceptance
Verify email delivery and ownership, consent version and timestamp, duplicate handling, expiry, cancellation, access controls, request throttling, backup and restore, deletion policy, and aggregate count reconciliation. Establish retention and privacy notices before collection. No customer data sale. No external email service, database expense, or production changes authorized by this contract.

## Release decision
Confirm IONOS server-side runtime, database and mail capability before choosing implementation. If unavailable, retain no-collection preview until a supported no-cost service is approved. Paid preorder terms and fulfillment/refund policy require separate owner approval.
