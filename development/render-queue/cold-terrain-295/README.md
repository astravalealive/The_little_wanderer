# Rebirth cold inland terrain bake (Patch 295 reference)

Experiment only; no source or release workflow on main is changed by this branch. Exact reference: 8e33f372c323a12b3a575d8d316c5b6c27ba0c5f. The supplied patch is an isolated browser response variant with no version restamp; do not promote it as a release.

## Hypothesis and boundary

The paint-only 128×128 base tile already culls distant regional tint inputs. It still samples the full mainland/outer-island depth field at every texel. On an inland chunk whose conservative mainland depth bound is above 541, every use of depth in this RGB function is already saturated. The largest clipping edge is 540 (beach-to-land). At that depth water/mouth paths are absent, deep inland river colouring is unchanged, and there is no dependency on the omitted full depth. The rectangular lower bound uses the furthest normalised x/y corner, subtracts all three ridge amplitudes and maximum bight, ignores the nonnegative north and south terms, and relies on max-of-islands being at least mainland. Outside that proven rectangle bound, leave the exact original pixel calculation. Physics, strokes, depth sampling elsewhere, cache limits, saves, layers, and artwork are not changed.

## Cold bake proof

- Same disposable Chromium session, 390×844 Rebirth, 1024×768 Rebirth, 390×844 Classic.
- 67 chunks per case (57 using the shortcut), including one-cell neighbours along the optimisation cutoff, the route, marsh, open sea, lighthouse, coast and eastern channel. 3,293,184 pixels (13,172,736 RGBA bytes) matched exactly.
- Median 12 alternating cold batches of the same twelve inland route chunks: 126.25→63.50 ms (portrait), 122.20→61.50 ms (tablet layout), 161.95→101.40 ms (Classic). Cache-hit medians 0.0 ms at Chromium's timer precision. These are CPU-side tile bakes, not elapsed loading time or walking FPS.
- To repeat from the exact base: install Playwright Core 1.56.1/JSZip 3.10.1 in a disposable environment, then run `CHROMIUM_EXE=/path/to/chromium node development/render-queue/cold-terrain-295/probe.cjs` at the repo root. The probe hashes the exact input blob and overrides only the script response in new Chromium contexts; it does not commit code, rewrite the live site or touch a player profile.

## Release boundary

A future candidate must use a named paint-only helper, restamp both entry documents and the manifest, pass the full Rebirth/identity/save regressions, and be released only after exact branch checks and a fresh public byte match. Preserve Classic, current save fixtures, and all gameplay/lighting logic. A narrower goal than 60 FPS: reduce a cold base-tile stall without changing the rendered world. Do not treat this as a fix for steady-state frame pacing or a physical-device result.

## Physical touch route in Chromium

- Four 844×390 fresh touch Chromium profiles drove the same five legs from First Clearing to Forgotten Landing at device scale 1, in order baseline / trial / trial / baseline. Walks covered 1,124–1,137 world units. No errors or accidental manual movement were reported; full-window timing includes browser work.
- The identical twelve cold base bakes in the boot/walk session totalled 163.7 and 162.3 ms in the baseline runs versus 84.3 and 91.6 ms in the trials (46% lower at the two-run medians). Walking p95 was 33.4 ms in all four. Walking p99 ranged 33.4–50.0 ms in baseline and 49.9–50.0 ms in trial; average walking draw CPU was 15.97–16.66 ms baseline, 16.04–16.29 trial. No claim of improved or regressed warm walking based on these runs.
- Source route/physical-touch driver: `tests/live/rebirth-render-profile.cjs` and `tests/live/rebirth-landscape-camera.cjs` from the exact parent. The test wrapped the same `islandChunk` function in both variants to time misses. The four tab outcomes and engine hashes are in `walk-measurements.json`. Asset fetch, decoder costs and total time until play are not isolated by the bake timer.

A separate trial profile walked 1,119 units using the same physical joystick events. Tapping the actual wreck stairs entered as Haigen, a normal reload restored the ship interior, and tapping the exit returned to dry ground. Reviewed exterior/interior/return captures at 844×390; no render errors. These were fresh scratch profiles, not real saves; no native Safari, device FPS, or release approval.
