# Butterfly paint A/B on Patch 176

**Decision: leave the live renderer unchanged.** The source is exact Patch
176, commit `c72a5ce7c6c33defea3b49b0ac375408afa8f12a`. This branch only
contains the test harness and evidence. No save, asset, wildlife logic,
or gameplay file changes.

Variant A snapshots/restores just the transform and image smoothing rather
than using Canvas save/restore. Variant B caches up to 30 immutable atlas
crop/anchor/radius records, keyed by current natural image dimensions,
but keeps the original Canvas stack. Both retain draw order, flight
poses, frames, cull bounds and the original atlas.

The comparison exercised both variants against the original: 112 actor
and viewport cases in each of five Chromium profiles (three touch sizes,
Classic and reduced motion). Each variant matched all 235,544,064 sampled
pixels, including partial, empty, and clipped views. The tested Canvas
transform and relevant drawing properties also matched. This is not an
Apple Safari result.

In an isolated 550-draw trial, A was slower in all five profiles. B
ranged from a small improvement to a small regression. Four independent
landscape touch replays of the same five-leg camp-to-wreck walk were
run in baseline/B/B/baseline order (1,073–1,088 units). B appeared better
there (54–57 ms vs 73–83 ms mean walking draw). Whole-browser conditions
varied, so that result alone could not establish a repeatable gain.

A stronger control changed only the painter on the same live page, at
the same parked view, with alternating order and warm-up. The player
idle takeover timer was restarted at each artificial window; no NPC,
flight, or render time was reset. Four three-second windows each per
variant per stop gave:

| View | Original median of mean draw | B median of mean draw | Callback p50, original/B |
|---|---:|---:|---:|
| Camp | 70.84 ms | 70.22 ms | 83.3 / 83.3 ms |
| Wreck | 26.63 ms | 28.13 ms | 33.4 / 33.4 ms |

B did not improve frame cadence and can lose time. Do not ship either
change or claim device frame rates. Next, test a larger batch of actual
paint work with an unchanged view and browser-level timing, rather than
another tiny state/geometry edit inferred from callback attribution.

## Reproduce

Use the installed Playwright Core and JSZip test dependencies and serve
the exact checkout on `127.0.0.1:8974` for the pixel test, then the default
profile port 8962 for the route. A supplied `CHROMIUM_EXE` selects an
existing executable.

```sh
node tests/live/rebirth-butterfly-paint-trial.cjs
OUT_DIR=/tmp/haigen-geom BREAKDOWN=1 DIAG=1 BUTTERFLY_TRIAL=geometry \
  node tests/live/rebirth-render-profile.cjs
OUT_DIR=/tmp/haigen-altern BREAKDOWN=1 DIAG=1 BUTTERFLY_TRIAL=interleaved \
  node tests/live/rebirth-render-profile.cjs
```

Use `BUTTERFLY_TRIAL=base` for the equally timed comparison route. The
test verifies the engine hash before injecting the experiment and never
uses an owner's save.
