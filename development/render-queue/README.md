# Camp-to-wreck paint audit, Patch 292

These are development tools only. No new gameplay script, asset or save field is loaded. Tested base: exact main `deb160502b384dd04d33b7b15597248b161141e0`. On two real five-leg touch walks (844×390, DPR 1, cloud Chromium 158) Haigen covered 1,133 and 1,130 world units and reached the dry wreck exterior. Moving frame interval p95 was 33.4 ms both times. Engine timing during those walks measured 17.8–18.2 ms per draw and 4.4–4.5 ms per update. This confirms a paint-side bottleneck in these browser runs, not physical iPhone/iPad FPS.

## What to isolate

Chrome CPU samples repeatedly put tree/wildlife artwork, paths and lake artwork under expensive draw stacks. In particular, Raven Perch's stack carried around 3.4 s of samples in each 12 s camp hold. Do **not** treat that as the perch's cost or use it alone to remove artwork: Canvas `restore` was the largest sampled leaf, and raster work can be deferred and charged to the next canvas operation. Prior pixel-safe offscreen Raven Perch culling did not change the route benchmark. The next genuine experiment is to measure the same scene with identical data plus targeted paint-command A/Bs, while independently checking pixels, interaction hit areas and visible wildlife.

## Small deterministic experiment: bound the landing path test

An early box rejection avoids 11 sampled path points and their distance calculations when a distant object cannot be within 65 units of the trail. The linear coordinates stay within endpoint bounds; the sine bends at most 65 units east. A one-unit margin keeps the early exit away from the exact cutoff. Inside the box all original calculations still run; the landing rectangle is never culled by the new check.

Two Chromium screens each checked 45,700 points against the original, including live scenery and exact cutoff samples. In a deliberately large isolated benchmark (199,680 calls per batch), the old check took about 91–107 ms; the conservative version took 4.0–4.6 ms. This shows less CPU work in that function, not a 20× game speed-up. No native Safari test or change to the live release.

## Repeat

- Start a localhost game and use the repo's Playwright dependencies. Run `DIAG=1 CPU_PROFILE=1 OUT_DIR=<folder> node tests/live/rebirth-render-profile.cjs` with `REBIRTH_URL` set as needed. Run `node development/render-queue/read-profile.cjs <folder>` for approximate call-stack breakdowns by phase. Inclusive rows overlap; long sampling gaps are excluded.
- Run `node development/render-queue/landing-clear-audit.cjs` against localhost for equivalence and the small timing experiment. Its default port is 8964.
- For the walking-only variant, set `CPU_PROFILE=1 DIAG=1 OUT_DIR=<folder> KNOWN_ROUTE=<baseline route.json> REBIRTH_URL=<localhost game>` and run `node development/render-queue/run-landing-variant.cjs`. This changes only one function in a disposable browser response; it does not write to the engine or the live release. Use the same profiling setup for either comparison.

The matched-profile candidate completed the same route (1,128 units, no browser errors). Draw CPU averaged 16.5 ms during movement versus 17.8–18.2 ms on the original, but moving p95 was still 33.4 ms. The brief wreck hold looked better in this sample (16.7 ms p95 and no gaps over 25 ms), but the two original holds already varied between 16.8 and 33.3 ms p95, so do not call the improvement proven across sessions. The unmatched candidate run independently finished the path but is not counted in the CPU comparison. Good candidate for a release branch with exact day/night visual and saved-layout regression; do not deploy or make an FPS claim on this evidence alone.
