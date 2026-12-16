# PixiJS lakeshore decision, Patch 193

**Held: do not add this renderer bridge to the public game.** The existing artwork and playable Patch 193 stay unchanged. This only tests mixing the renderers for one layer; it is not a rejection of PixiJS as a standalone renderer, and it does not predict native Apple-device performance.

## What was tested
Exact clean base 47f7d70805497cce2f9a4e47e3a85694abb818cc; engine SHA-256 c46394ba6702a19582b6c4c6a0189c39cf225835822531b5dadbe5ca3629a2d5. MIT-licensed PixiJS 8.23.0 was pinned to npm tarball integrity plus the extracted browser-bundle hash. Never downloaded by or installed in the public entry point. Both variants used disposable browser profiles and the actual Haigen game entry point on localhost.

Only the original static reed colonies are delegated: extract the existing per-plant Canvas paint body verbatim, bake 12 textures, submit sprites in original visibility and stacking order, and composite the result into the existing world canvas. The camera is authoritative in the existing renderer. Lakeshore flow, lily-pad beds outside this static colony layer, wind-driven fringe, frogs, characters, collisions, manual controls, doors, and save code are not changed. Unsupported setup/effects or lost WebGL retain Canvas. No dependency in runtime/main.

## Observed
DPR 2, exact shipping density cap, 48 authored visual replays across phone and tablet sizes, fractional pans, zoom, windy/rainy and reduced-motion variants: 38 exercised the Pixi pass; ten had no visible eligible original colony and matched. Exit paint state and the visible residual path probe matched every scene. Output is close, not pixel-identical: 4,186 of 107,096,832 replay pixels had a maximum RGB-channel change above 32. The phone and tablet actual whole-game screenshots were reviewed separately; camera position and dynamic actors may differ between those screenshot runs. Isolated pixel fixtures forced SwANGLE for the proof, not the timing comparison.

On the actual clear camp-to-Forgotten-Landing route, all four browser trials physically used the same continuous joystick pattern for 1,118–1,134 dry world units, entered by the real wreck stairs, reloaded inside, then exited onto a dry tile. Timed Chromium 143.0.7499.4 with software Canvas compositing, SwiftShader for WebGL only, same flags and clean saves for both variants, reversed order between phone and tablet. Moving animation callback intervals (ms; lower is better):

| View at DPR 2 | Existing world p50 / p95 | Pixi bridge p50 / p95 |
| --- | ---: | ---: |
| 844 × 390 | 66.6 / 83.4 | 133.35 / 166.7 |
| 1024 × 768 | 83.3 / 116.7 | 216.6 / 416.7 |

The bridge was much slower in both paired runs. Results are from software Chromium, not iPhone/iPad Safari; no performance improvement is asserted. We did not repeat the failed speed test in rain or send it for native-device play. The actual published runtime and save schema were not touched. No workload was added to live, and no new release was promoted.

## Where the hybrid cost landed
An independent instrumented 232-unit phone segment (same exact game and SwiftShader-WebGL-only flags) drew 123 Pixi frames without fallback. The bridge reported 75.7 ms assembling sprites, 65.7 ms returning from Pixi render submissions, and 6,620.1 ms in the Canvas copy step, out of 6,761.5 ms measured bridge time. Roughly 98% was charged to copying the Pixi surface back into Canvas; that call can also wait for earlier queued work, so this does not isolate hardware draw or transfer cost. Do not switch the whole game off this. The better next bounded test is cached static plant tiles with no per-frame WebGL-to-Canvas bridge, or a layer that stays in one renderer end-to-end.

## Reproduce
Use the scripts in `tests/live/rebirth-pixi-lakeshore-193/`. Serve a clean Patch 193 checkout with `run-repo-qa.sh <checkout> pixels` or `REBIRTH_PASS=1 run-repo-qa.sh <checkout> walk` after providing the displayed Chromium, Playwright and JSZip paths as environment variables. `fetch-pixi.sh` downloads and verifies the exact bundle on demand for this test, only. Use `summarize.py` on the route data folder. For the separately instrumented one-leg diagnostic, serve the same local page and run `node bridge-profile.cjs` with the same environment.
