# Which lakeside plant paint slows camp?

Follow-up to [the whole-layer ablation](rebirth-layer-ablation-176.md),
using exact Patch 176 engine bytes, with the experimental instrumentation
applied in a disposable Chromium profile only. All public art and
gameplay remain as they were.

Four conditions are alternated at the same camp position: full paint,
no static colony paint, no moving fringe paint, and neither plant group
painted. The western island still draws in all four. Each skipped group
continues evaluating the original locations, wind, style assignments,
and Canvas path geometry; only the strokes, fills and rectangles for
that group are omitted. This is stricter than returning early from
`drawLakeHabitat`: path building and Canvas state work remain in place
for everything drawn afterwards. The timings are tests of omitted paint
in landscape Chromium 158 at 844×390 DPR 1, not proposed visual modes or
a native iPad Safari result.

The default artwork was also recorded separately: the five real touch
legs covered 1,089 world units, with 360 frame captures over 23.87
seconds. Camp reeds, woodland foliage, lake water, resident activity
and the arrival at Forgotten Landing remained visible. Capture was
disabled during the performance experiments.

## Results

Both runs started from nearly the same camp camera (within 1.2 world
units between runs and within one world unit during each run).
Real touch routes covered 1,081 and 1,071 units over the full five legs
with all art restored and no runtime errors. The values below are
medians of four 1.5-second windows for each condition (see
[all 32 windows and sample counts](rebirth-habitat-paint-split-176.json)).

| View | Condition | Callback p50, run A/B (ms) | Callback p95, A/B (ms) | Mean JS draw, A/B (ms) | Mean simulation, A/B (ms) |
|---|---|---:|---:|---:|---:|
| Camp | Full | 66.6 / 66.7 | 100.0 / 83.4 | 54.8 / 58.0 | 9.1 / 10.6 |
| Camp | No static colonies | 41.6 / 33.4 | 75.0 / 66.7 | 33.6 / 31.6 | 9.5 / 7.9 |
| Camp | No wind-bent fringe | 66.7 / 66.7 | 91.7 / 91.7 | 56.6 / 57.6 | 8.6 / 9.3 |
| Camp | Neither group | 33.4 / 33.4 | 58.4 / 66.7 | 29.6 / 30.9 | 7.8 / 8.4 |

**Decision:** Static colony paint, not wind animation, is the first
optimization target at camp. Suppressing the static fill and stroke
submissions saved 21–26 ms in mean drawing work without removing
the underlying paths. Suppressing only moving reeds did not improve
the median frame interval. The two savings from the broad and split
experiments are not additive. None of the experimental omissions ships.

Keep the island, shore geometry and animation. A first candidate can
batch only strokes with proven non-overlapping raster bounds, or
compare a small bounded cache of static cells against the reference.
Require image comparisons at fractional camera offsets and zooms, live
camp-to-wreck frame timing, Classic and Reduced Motion parity, and
frog/wade/raft checks before release. Preserve the current Canvas
renderer as a fallback. This does not prove performance on Apple Safari.

## Reproduce

Serve this checkout locally on port 8962 with Playwright Core, JSZip
and Chrome (or set `CHROMIUM_EXE`). Use a route JSON from the earlier
layer diagnostic, or omit `KNOWN_ROUTE` on the first run and use its
generated `route.json` on the second.

```sh
BREAKDOWN=1 DIAG=1 LAYER_ABLATION=habitat-detail \
OUT_DIR=/tmp/haigen-reed-split-a node tests/live/rebirth-render-profile.cjs

BREAKDOWN=1 DIAG=1 LAYER_ABLATION=habitat-detail \
OUT_DIR=/tmp/haigen-reed-split-b KNOWN_ROUTE=/tmp/haigen-reed-split-a/route.json \
LAYER_ORDER=both,base,colonies,fringe,fringe,colonies,base,both,colonies,both,fringe,base,base,fringe,both,colonies \
node tests/live/rebirth-render-profile.cjs
```
