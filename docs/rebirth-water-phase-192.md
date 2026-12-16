# Patch 192: isolate the water work during real touch movement

Research only, exact gameplay parent `e982c43a7b6224f62bfeaf4b660501697bc2f78e`, exact engine `sha-c46394ba6702`. All six public assets matched before running the probe. No gameplay, art, resolution, timings, save, or deployment changes.

## Measurement

Serial software Chromium 143.0.7499.4 (DPR 2) with phone landscape and tablet touch layouts. Each disposable game took five dry physical joystick legs from camp to Forgotten Landing, then entered the real wreck stairs, reloaded inside, and returned to dry ground. Browser response instrumentation adds phase marks only: lake silhouette/fill, bank, depth wash, pigment glaze, rush reflections, river, the remaining aquatic stretch, and the existing land/queue phases. No draws, weather systems, updates, species, shadows or effects were removed.

Times below are median synchronous spans in ms for consecutive same-leg samples with stick magnitude above 0.2; final-leg samples use the same rule. Callback gaps are RAF intervals, not display FPS. Large absolute variation between runs and Canvas's deferred raster work make these approximate attribution, not estimates of individual paint cost or native Safari performance.

## Results

| Touch layout / repeat | Dry units | Moving samples | Render p50 | Callback gap p50 | Aquatic p50, whole walk | Aquatic p50, final leg | Sorted paint p50 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1024×768 / 1 | 1119 | 119 | 81.90 | 100.00 | 29.60 | 41.55 | 40.70 |
| 1024×768 / 2 | 1136 | 124 | 117.40 | 150.00 | 40.55 | 52.10 | 60.00 |
| 844×390 / 1 | 1124 | 122 | 52.10 | 66.65 | 4.75 | 3.60 | 35.05 |
| 844×390 / 2 | 1144 | 124 | 62.90 | 83.30 | 6.25 | 4.10 | 42.30 |

The follow-up reproduces the split: the later aquatic stretch takes 31–33% of the synchronous tablet render span, while sorted painting still takes about half. Whole-walk p50 for the bank call is 0.1 ms in all four trials; other individually tagged lake/river art calls read 0.0 ms at the timer precision. This is evidence **against starting with another surface-asset swap** for this route, not evidence that rasterizing water is free. The later stretch includes schooling, ecology, glints, lilies, frogs, ospreys and bubble/marker effects. Deferred raster can land in these calls. There is no finding against frog art or behavior.

Next split the aquatic stretch at the school-loop boundary and pair the same tablet route with one exact-behavior candidate. Do not lower density, disable ecology, or count this as a shipped improvement.

## Reproduce

Serve the exact parent over loopback; use the Chrome 143 binary, Playwright and a matching local JSZip copy as in the earlier route probe. Run `REBIRTH_QA_URL=http://127.0.0.1:8918/haigen.html REBIRTH_QA_OUT=/tmp/water-192 node tests/live/rebirth-water-phase-192.cjs`. Summarize the four raw JSON logs with `python3 tests/live/rebirth-water-phase-192-report.py /tmp/water-192`. Aggregate data ship alongside this note; disposable browser save, raw samples and screenshots are not committed.
