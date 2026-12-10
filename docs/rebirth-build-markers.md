# Rebirth woodland: marked building plots

An unbuilt plot no longer drops an opaque oval over the woodland floor. The Chicken Coop and Fishing Jetty instead have low pegs and a few short survey lines around the original marked footprint. As a character comes near, a little more warm contrast helps the stakes read. The centre stays clear, and the original nearby, HUD-aware build label remains. The wood store outside this visual corridor, built plots, active construction stages, tap radius, inventory and saves are unchanged. Classic mode retains its original render.

## Repeat the checks

Use a disposable localhost checkout with the project's usual Chromium/Playwright setup. Point `REBIRTH_QA_URL` at the playable entry and run `node tests/live/rebirth-build-markers.cjs`. Set `REBIRTH_QA_OUT` for screenshots.

The playtest samples the real draw on a transparent canvas, confirming a clear centre and a smaller painted footprint. It checks that both plots offer their existing Build prompt and open the correct menu when tapped, with no resources spent. It also retests the stools, original built chair, dry touch route from camp to wreck, entry, reload and dry return. Native iPhone/iPad Safari and the owner's personal save have not been tested. This is the isolated Rebirth branch, not a production deploy.
