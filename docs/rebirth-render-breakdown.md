# Rebirth measured render breakdown

Benchmark source: game commit `b4aedb6bdd8dd9e79977c1c07edb002d86b336db`. Each browser used a fresh disposable save, a real five-leg touch route from First Clearing to Forgotten Landing, and stationary intervals on either end. The capture recorder was off. The exact game source SHA-256 was checked before inserting test-only timers into its in-browser response. No profiler ships with game source or edits player data.

Chromium 158, 844×390, DPR 1 in the cloud (not Apple Safari). Mean elapsed call time per world render:

| Window | Frames | World draw | Queued paint | Sort | Selected terrain | Selected lake | Selected vegetation | HUD calls measured |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Camp idle | 154 | 72.44 ms | 36.72 ms | 0.02 ms | 3.35 ms | 2.45 ms | 0.06 ms | 0.12 ms |
| Touch route | 166 | 63.03 ms | 26.88 ms | 0.03 ms | 4.57 ms | 2.47 ms | 0.56 ms | 0.29 ms |
| Forgotten Landing idle | 234 | 43.18 ms | 9.89 ms | 0.03 ms | 3.38 ms | 2.30 ms | 0.22 ms | 0.10 ms |

The queued paint time is **after** sorting. It includes scenery, characters and other callbacks; it is not a per-actor metric. Selected timers can be nested and a substantial fraction of world draw is outside these selected calls, so the columns are not a partition to add. Low measured costs for the instrumented HUD and vegetation calls do not show final raster/compositing time. Cold terrain generation is a separate problem from this warmed journey.

The instrumented touch walk covered 1,093 dry world units and remained stable at both idle locations. Frame interval p50 / p95 was 83.3 / 99.9 ms camp, 66.7 / 100.0 ms route and 50.0 / 66.7 ms at Landing. Report a true Apple-device trace separately; these results cannot establish a 60 FPS promise. Prior uninstrumented-browser timings were similar, but belong to the older Rebirth commit.

**Decision:** Narrow the individual callbacks and unassigned world paint before changing camera easing or terrain in the shipped game. Preserve depth order, visual pixels, collision, existing saves and the same playable route. Compare a candidate and its exact baseline in separate runs with fixed viewport and the same save conditions. A Canvas API call timing is not proof of a GPU or renderer bottleneck.

## Reproduce

With the existing local Chromium/Chrome, Playwright Core and JSZip test dependencies available, serve the exact checkout on localhost port 8962. Run the profile tools from the repository. They never connect to an owner's saved game.

```sh
OUT_DIR=/tmp/rebirth-section BREAKDOWN=1 DIAG=1 BLANK_CONTROL=1 \
  node tests/live/rebirth-render-profile.cjs
OUT_DIR=/tmp/rebirth-cpu CPU_PROFILE=1 DIAG=1 \
  node tests/live/rebirth-render-profile.cjs
```

Optional inputs: `REBIRTH_URL` for a different localhost port, `CHROMIUM_EXE`, `PLAYWRIGHT_MODULE`, and `JSZIP_FILE` for existing local dependencies. `KNOWN_ROUTE` reuses the saved route JSON. The model uses ordinary touch events and fails if travel or idle checks fail. These are tracing tools, not release gates or substitutes for the device matrix.

## First targeted change: retain static reed eligibility

A second real run with Chromium's V8 sampling profiler and the exact unmodified engine narrowed the cost. About 14.7 seconds of sampled time under the world draw were in the lake-habitat subtree; about 11.6 seconds had the shallows check in that subtree. The sample also found woodland critter paint and Canvas restore calls, which are future candidates; attribution does not measure the GPU. The lake-habitat loop was recomputing reed positions and repeatedly testing the immutable shoreline even though nothing changed.

The Rebirth candidate caches the static reed pixel coordinates and shallow-water eligibility once, in their original traversal order. It does not skip, replace or reorder any Canvas draw. The existing vegetation system, named habitat, frogs, wakes, nighttime passes, saves and Classic code path remain unchanged. Typed arrays used 121,549 data bytes with 517 bed roots in this map; render objects and the cache are never saved.

The Canvas comparison painted four different fractional lake views and tested 1,316,640 pixels, including 119,898 painted pixels, with zero differences and the same resulting context styles. The Classic comparison also matched. A warm paired test of the isolated draw reported 29.10 / 4.65 / 4.68 / 26.98 ms in baseline/cache/cache/baseline order. This is elapsed CPU-side work in one cloud Chromium harness, not compositor time or native Apple FPS.

For the pixel comparison, save the pinned pre-change engine to a disposable file, for example with `git show b4aedb6:haigen-engine-v588.js > /tmp/rebirth-habitat-base.js`, serve the candidate, then run:

```sh
BASE_ENGINE=/tmp/rebirth-habitat-base.js node tests/live/rebirth-habitat-pixel.cjs
```

In one independent same-layout route repeat after the cache, measured mean draw fell from 72.49→50.97 ms in camp, 63.30→39.32 ms walking and 43.47→23.34 ms at Forgotten Landing. Frame interval p95 moved from 99.9→66.8, 100.0→66.8 and 66.7→33.4 ms in these cloud runs. Both used the five touch-route legs; the candidate travelled 1,088 world units. These are individual browser runs, not a throughput guarantee; retain the exact pixel/paint comparison as stronger evidence for this narrow optimization.
