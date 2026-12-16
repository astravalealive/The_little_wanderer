# Patch 192: retain the contact-shadow gradient per context

Research only. Base e982c43a7b6224f62bfeaf4b660501697bc2f78e, unchanged engine pin sha-c46394ba6702 and exact six public assets. There are no changes to main, shipped art, wildlife, saves or game resolution.

Narrow candidate: existing family/companion ground contacts call `createRadialGradient(0,0,0,0,0,1)` and apply three constant stops for each pad. Keep one CanvasGradient per actual CanvasRenderingContext2D in a WeakMap. Apply it inside the identical transforms/opacity/fills, with no texture stamp or pre-render, no changes to natural animation, and no interference between the live context and any capture context. The variant is a local response-only transform of the exact pinned engine. Draw count and order stay identical.

The pixel test executed the exact renderer on independent contexts for transparent and opaque snapshots, DPR 1/2/3, zoom, fractional camera motion, rotation, flip, clipping, alpha changes, three poses and navigation directions, and resizing a previously drawn canvas. 96 matched scenes, 11,210,752 full RGBA pixels and **zero** differing channels in Chromium 143. This does not establish WebKit/native Safari equivalence.

Real motion comparisons use isolated seeded states within each pair, reversed order on the second tablet pair, actual touch joystick movement through five dry route legs, real wreck stairs, saved reload inside, and dry return. Game art, rain systems and animals remain present; clear weather for this route, not a weather test. Median and 95th-percentile callback gap are Chromium RAF callback intervals, not iPhone/iPad display FPS.

## Touch walk results

| Layout / pair | Variant | Dry units | Moving samples | Render p50 / p95 ms | Callback gap p50 / p95 ms | Sorted paint p50 ms |
|---|---|---:|---:|---:|---:|---:|
| 1024×768 / 1 | baseline | 1129 | 138 | 39.30 / 53.20 | 50.00 / 66.70 | 21.80 |
| 1024×768 / 1 | cached | 1118 | 125 | 41.80 / 56.80 | 50.00 / 66.70 | 22.90 |
| 1024×768 / 2 | baseline | 1112 | 134 | 37.80 / 47.70 | 50.00 / 66.70 | 18.95 |
| 1024×768 / 2 | cached | 1123 | 141 | 37.40 / 52.90 | 50.00 / 66.70 | 19.50 |
| 844×390 / 1 | baseline | 1124 | 154 | 31.20 / 43.20 | 33.40 / 50.10 | 20.85 |
| 844×390 / 1 | cached | 1115 | 155 | 30.20 / 40.30 | 33.40 / 50.10 | 20.70 |

All six touch walks passed. Median and tail callback gaps were unchanged in all three pairs; render timing moved both ways and tablet paint p50 did not improve. **Hold this candidate.** Exact pixels and fewer allocations did not make the game feel smoother in these tests. Nothing stageable, no engine, art or deployment changes.

## Reproduce

Use Playwright and Chromium 143; set CHROMIUM_EXE if not installed under the Chrome channel. Run the pixel test with path to the exact engine JS. Serve the exact checkout via HTTP on loopback; use REBIRTH_QA_URL to specify that entry, REBIRTH_QA_OUT for a temporary directory, and JSZIP_FILE to provide a local matching JSZip script. Run the walk test then the Python summarizer over its raw JSON. No user saves are used.
