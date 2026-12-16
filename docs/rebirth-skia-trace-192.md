# Patch 192: trace reveals batched path work inside later draws

Research only, original Patch 192 e982c43a7b6224f62bfeaf4b660501697bc2f78e. No runtime changes: the local test records slow submission intervals, and the added trace category records the software Skia renderer's same-thread activity. No change to published code, visual detail, sprites, shadows, wildlife, movement rules or saves.

One 1024×768 DPR 2 real joystick walk in software Chromium 143: 1,124 dry units, actual wreck stairs, inside save reload, dry return. 46 paired long-callback intervals, median 21.10 ms with this tracing overhead. All 46 overlapped positive-duration Skia path events, median 1,381 events and 7.12 ms total path-event duration per interval; in 13/46 the path events accounted for at least half the marked time. Individual path events are typically too short to see using a 100 µs cutoff. These trace runs are diagnostic rather than frame-pacing comparisons.

The strongest local example was a 32.10 ms butterfly callback, during which the renderer handled **over 3,000** same-thread path draws, taking 15.24 ms cumulatively. The butterfly path in game source calls at most one bitmap draw; it does not draw paths at all. Other examples had comparable work charged at bird, pet or lantern draw sites. This is evidence that batched earlier path work is being executed inside later paint calls on this renderer. It does not identify the original path-producing layers, or prove the same timing pattern on Apple Safari.

Next instrument **path submission counts by original scene phase**, independently of renderer timing. Sample exact walking frames at full density. Focus optimization on one proven static or batchable source, prove layer/alpha and pixel equivalence at fractional pan/zoom, then repeat the real walk and verify water, frogs, weather and saves. Do not make changes to butterflies, Skölli or the lanterns based on where the browser happened to spend time. The actor gradient candidate remains held.

## Reproduce

Use the exact P192 checkout and serve it locally. Set loopback REBIRTH_QA_URL, disposable REBIRTH_QA_OUT, Playwright, Chromium 143 (CHROMIUM_EXE if needed) and matching local JSZIP_FILE. Run the detailed trace probe; pass the resulting tablet trace JSON filename to the report script. Aggregate evidence only is checked in; raw trace and disposable save stay local. Positive-duration path-event sums are calculated within each paired interval, not combined with categories that might nest or overlap.
