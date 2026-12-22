# Telegram sandbox — shared AES entry

Status: development preview, not deployed or registered with BotFather.

The public entry is telegram/index.html. It links to the existing Institute, ATC, workboard, changelog and founding preview. It does not duplicate their engines or store Telegram identities. The Telegram SDK is an external dependency. Browser fallback remains available.

## Registration after release approval

Use the existing bot, not a new bot unless the owner directs otherwise. In BotFather configure its Main Mini App with the HTTPS URL of the deployed telegram/index.html. Do not point a production bot at an unpublished development branch. Test Android and desktop Telegram plus ordinary browsers. Verify navigation, back behavior, viewport, corpus loading and privacy disclosures. No payments or authentication are enabled in this preview.

Recognized public routing hints: campus, atc, workboard, changelog, founding. Treat all startup parameters as untrusted routing hints only. Never interpret them as identity, authorization, a claim receipt or a payment confirmation.

## Complementary operational path

The existing Telegram bot and Termux gateway should consume the same registry and assignment source as the campus. IONOS complements the public campus by hosting authorized persistent services; do not duplicate the research state in Telegram. Recover the existing gateway before modifying it. The read-only institute/gateway-commands.cjs adapter is not yet installed.

Any later Telegram authentication requires server-side validation of initData, freshness and replay controls, explicit account linking, and authorization on each action. Do not expose bot tokens in a static web application. Do not treat ordinary bot messages as end-to-end encrypted. No payments until commercial approval and platform-specific requirements are verified.

## Acceptance

- Test actual Telegram launch and all five destinations.
- Validate corpus and workboard fetches in the webview.
- Verify that unexpected startup routes do not navigate externally.
- Confirm browser fallback and safe-area behavior.
- Inspect storage behavior on each destination, including existing ATC local preferences.
- Keep challenge submission, assignment ownership and payments disabled until authoritative services exist.

Official platform documentation: https://core.telegram.org/bots/webapps
