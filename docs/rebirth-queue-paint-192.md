# Patch 192: which sorted callbacks receive the rendering time?

Research only. Exact game parent e982c43a7b6224f62bfeaf4b660501697bc2f78e, engine sha-c46394ba6702. All six live asset hashes matched. No release or changes to runtime, saves, density, scenery or wildlife.

A previous route trace found that painting an already-sorted outdoor queue cost much more than sorting it. This follow-up measures individual callbacks while players walk the same real route from camp to Forgotten Landing, at 844×390 and 1024×768 with DPR 2 in software Chromium 143.0.7499.4. The test marks known art groups without changing draw order; every callback still runs. Every third eligible moving frame times callbacks, with uninstrumented callbacks on the other frames; profiling remains enabled for phase timing in both. A second pass additionally reports the closure prefix and exact queue index for slow callbacks after all the draws, not inside the measured callbacks.

The comparison records where software Canvas charged the time. A callback's high submission time might include deferred raster from earlier draws. These are not intrinsic asset costs, display FPS, native Safari, or evidence that any fauna should be deleted.

## All known groups versus anonymous

| Layout | Trial | Dry units | Timed moving frames | Sorted paint p50, tagged / not tagged (ms) | Anonymous callbacks, average ms / frame |
|---|---:|---:|---:|---:|---:|
| 1024×768 | 1 | 1127 | 45 | 20.50 / 20.65 | 16.04 |
| 1024×768 | 2 | 1121 | 41 | 13.80 / 16.00 | 14.78 |
| 844×390 | 1 | 1112 | 54 | 18.90 / 19.30 | 11.43 |
| 844×390 | 2 | 1118 | 56 | 19.40 / 19.10 | 10.31 |

## Resolve the long anonymous calls

| Layout | Trial | Dry units | Calls ≥3 ms | Median long call (ms) | Median relative queue index | Companion closure | World structure closure |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1024×768 | 1 | 1120 | 47 | 18.60 | 0.50 | 13 | 5 |
| 1024×768 | 2 | 1114 | 46 | 18.35 | 0.55 | 17 | 6 |
| 844×390 | 1 | 1120 | 53 | 18.70 | 0.51 | 22 | 10 |
| 844×390 | 2 | 1116 | 56 | 17.50 | 0.49 | 21 | 18 |

The companion callback appears first by total time among calls ≥3 ms in all four walks, but it shares the queue with expensive structure/critters and other submissions. The source prefix denotes the **whole** normal companion callback, not a call to raft rescue logic. The median long call happened about midway through the sorted queue, not just at its first or last draw. None of that isolates a species, proves a slow atlas, or rules out work deferred from preceding submissions.

## Two tablet walks with more specific attribution

- Trial 1, 1138 dry units, 50 long calls: companion:fox x19; ()=>drawBird(b,faunaAtlasView) x10; ()=>{drawWanderer();drawRebirthRainCrown(wanderer,119,3);} x6; structure:trailLantern x4; companion:rabbit x4; woodland critter:butterfly x3.
- Trial 2, 1123 dry units, 46 long calls: companion:fox x13; woodland critter:butterfly x11; companion:rabbit x4; detail:log x3; woodland critter:squirrel x2; ()=>{drawWanderer();drawRebirthRainCrown(wanderer,119,3);} x3.

Fox-companion submissions are the strongest repeated lead (19/50 and 13/46 long calls). In these two runs none of the callbacks tagged with an anchor beyond the padded view were long. This is evidence against starting with another offscreen skip. It does not separate Skölli’s sprite, dry or wading branch, contact pads, or earlier deferred PaintCanvas work.

All ten walks passed the actual wreck stairs, reload inside, and dry exit. Fresh disposable profiles only. Keep both companions, all original sprites and shadows, motion, structures and frog art. Do not use these timings as a cull contract. Next consider a narrowly measured exact-behavior candidate (for example existing contact-shadow work shared by companion frames); prove exact transformed pixels and unchanged draw/state before comparing whole-frame performance on the same route. Do not spend more time on broad object removal.

## Reproduce

Use the exact Patch 192 checkout, local loopback server, Playwright, Chromium 143 and the same local JSZip copy. Set `REBIRTH_QA_URL` to the served `haigen.html` and `REBIRTH_QA_OUT` to a distinct folder for each pass. Run the paint, heavy, and kind scripts in `tests/live`; use the paint report on paint output and the heavy report on either detailed run. The companion aggregate JSON contains compact moving-frame results and both sets of long-call records. Raw logs and temporary saves are not committed.
