# P335 — load the current cave and workshop interior only when needed

Keep the existing outdoor art, all collision geometry, room images, thresholds, and saved state. Only the two actual full-room images (not their outdoor facades) change from eager startup fetch to an idempotent request near the relevant sibling or camera, an actual door action, or explicit workshop preview. Completed image readiness still gates every entry, including requested Inca visits. A pending load never creates a room or moves the actor. A failed initial request can retry after 3.5s; automatic retries are bounded at two attempts and an explicit tap can try again after cooldown. Notices are throttled. The game does not create extra files, routes, characters, or saved fields.

## Cold-start evidence

Real Chromium phone 390×844 and tablet 1024×768, separate disposable browser contexts, local served P334 vs P335. Both old starts actually requested and received both images; P335 normal distant camp start requested neither after world readiness and additional warm time.

| Existing asset | Exact bytes | P334 cold | P335 cold |
|---|---:|---:|---:|
| `assets/troll-cavern-base.png` | 3,149,998 | 1 completed request | 0 |
| `assets/workshop_interior.png` | 2,715,623 | 1 completed request | 0 |
| Total | 5,865,621 | 2 | 0 |

That is 5.87 MB decimal (5.59 MiB) deferred, not deleted. No measured start-time or native Safari FPS guarantee. The images load only when subsequently needed; outside collision is unchanged.

Both layouts: abort the first real cave image request; cold physical tap leaves Haigen at the original dry threshold, bounded nearby retry starts a second request, an intentionally delayed response leaves the game outdoors, then actual screen tap enters. Real full cave art 1672×941 paints for both siblings. Interact exits from the cavern apron and returns the player to dry ground. The workshop actual tap waits for a deliberately delayed response; even an explicit forced Inca-room request cannot enter while pending; both siblings enter and paint the same 1536×1024 room and use the exit. A remote workshop survey from a dry camp position more than 900 world units away leaves Haigen's location unchanged. An actual disposable built-workshop save reopens at (2738,2044) with tier 3 intact, only the nearby workshop image requested, and the explicit workshop preview still opens and paints with only its own interior request. No use of the owner's saved data. The two eager-image byte counts are from the actual authorized repository files.

Reproduce using the existing free Chromium, Playwright Core and JSZip. Serve the checkout on local port 8967 and optionally the exact P334 parent `1128389136d0dd82d5ea0267b188e15508cc9c76` on 8966. Run `GAME_PROFILE_URL=http://127.0.0.1:8967/haigen.html BASE_PROFILE_URL=http://127.0.0.1:8966/haigen.html node tests/live/interior-art-on-demand-browser.cjs`. Omit BASE_PROFILE_URL to run only the new behavior. Existing module smoke includes an additional deterministic loader gate for one request, bounded automatic retries, explicit retries and independent readiness. Script/cache checks also pass. Native iPhone/iPad Safari remains unverified.

## Release gate correction

The first staged candidate (2d20efb) was rejected: Ember forge door parity saw a loading notice instead of the physical distance warning, and Homestead workshop tests waited for a deliberately deferred image at startup. Physical range/cooldown checks now precede image readiness; remote workshop survey remains explicitly allowed. The existing fixtures wait for the real image only after an eligible tap, then repeat that tap if necessary; all original entry ownership, dry proximity, no-relocation, locked-stage, remote and exit assertions remain. The dedicated cold/failed/pending-image proof remains unchanged. Do not deploy the rejected SHA.
