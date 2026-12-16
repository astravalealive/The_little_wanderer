# Rebirth: reuse plant paint in the existing Canvas

Patch 194 exact base `1f2c6793a750359a7bae8f210252dc0c73b3dac5`, engine sha256 `a44774bb54307810de487510ceabbd4ccfdac66d72c736a44e86441ed014ab8e`. Localhost research only. Unlike the held PixiJS route trial, this uses no WebGL or second renderer. It bakes the verbatim existing static colony plant painter into 12 little 3× Canvas stamps, each with a small gutter, and submits them in the original selected plant order. Smoothing is restored; the last native plant path stays in the world context; just as in Patch 194, dynamic east fringe, frogs, lily beds outside this static stage, water, shoreline salvage, wake, input, and saves are not touched. Alpha/compositing/filter/shadow/zoom situations requiring original paint fall back to it.

DPR 2 authored zoom/phase/reduced-motion/rain fixture: 48 cases, 38 exercised the atlas and the other ten matched where no original rows were eligible. All Canvas exit-state/path comparisons passed. 107,096,832 sampled pixels, 817,221 with any RGB delta, 31,018 over 12, 1,687 over 32. Visuals are close but not byte-identical; these are pixel counts, not a motion measurement. Opaque fill/stroke order kept, edge resampling changes. The fixture is not a native Safari test.

## Individual stamps: held
Eight exact real dry touch walks (1,116–1,140 units) passed actual wreck entry, saved reload inside and dry exit; the P194 salvage texture was confirmed in view. In plain software Chromium 143.0.7499.4, at DPR 2, median moving-frame callback gaps were 33.4→50.0 ms on phone for both clear/rain, and 50.0→66.6/66.7 ms on tablet. P95 worsened as well across all four paired settings. The synchronous atlas subcall averaged 0.65–3.64 ms in the trial but this does not account for complete frame rendering/backend work. No performance benefit and no reason to expose the approximate edge differences. No release.

## Spatial tiles
Separate trial from per-plant stamps. At 192 world units per tile, each warm tile contains the original overlapping paints in original order with a 4-world-unit gutter. Cache membership matches numeric geometry in draw order before reuse; LRU cap 18, at most two new tiles per gameplay callback before Canvas fallback. Output copies the centre with boundaries rounded to device pixels and source sample positions derived from the original camera. No extra per-plant selection rule was added to the engine; offscreen tiles outside the actual viewport are not submitted. The captured isolated replay temporarily raised the cold allowance to observe rendered pixels across jumps, but gameplay timing uses the two-tile cap.

48 cases across authored camera, zoom, rain/clear and motion, 32 exercised a cached layer. Tile fallback/non-applicable scenes matched original pixels exactly (six are tablet zoom samples above configured bake scale); Canvas exit-state/path probes all matched. 776,675 RGB-differing pixels, 23,224 max channel deltas >12, 1,271 >32 out of 107,096,832 sampled pixels. In active views, 978 of the >12 changes fall within 3 device pixels of a tile seam, where the original plant mask occupied 118,330 pixels, versus 22,246 such changes across 2,635,786 occupied original pixels away from seams (denominators for approximate spatial attribution; numerator can include edge pixels outside either mask). No seam concentration was observed in that measurement. It does not establish exact rendering or real-device results.

Eight physical clear/rain walks passed (1,107–1,135 dry units). Whole-frame animation callback p50/p95 on both layouts held the same refresh buckets across all four paired settings: roughly 33.3/50 ms phone, 50/66.7 ms tablet. Render span medians decreased by 4.05 and 3.0 ms on phone and 1.9 and 1.6 ms on tablet. The result is less CPU-side render time, not a proved smoother journey. The real game remains unchanged. The texture cost profile is a test output, not an Apple device measurement. Native Safari and creator save were not tested.

## Why the experimental tiles kept rebuilding

A separate read-only counterfactual replay used 601 captured real camera samples from the clear tile walks. It recomputed the exact original bed positions, per-mode sparse plant selection and the same two-new-tiles budget/18-tile LRU. This is a model of tile membership, not a render benchmark.

| Plan | Landscape phone builds | Tablet builds |
| --- | ---: | ---: |
| Current visible-bed list with final native path kept separate | 157 | 188 |
| Same current visible-bed list, retaining its final entry | 157 | 184 |
| Full stable static membership for the existing camp layout | 15 | 14 |

The visible-bed subset changing as the camera moved accounted for most simulated invalidations, not the final path sentinel. Across 300,197 actual visible conservative plant-support checks, the old broad selector omitted none of the truly visible supports; there was one camp-layout switch in each trace. In the modeled tablet replay, full-paint fallback frames fell from 26 to 3 under the same cold budget. This suggests a better cache boundary: precompute full per-mode membership before doing visibility selection, keep original depth order/Canvas path and paint state, then select only visible tiles. This proposed stable cache was not rendered or tested under touch in this replay, and no performance gain is claimed for it. Neither of the two tested raster adapters meets the decision bar for live adoption.

## Reproduce
The exact baseline SHA, Chromium 143.0.7499.4, Playwright, and local JSZip 3.10.1 are required. Set CHROMIUM_EXE, PLAYWRIGHT_MODULE and JSZIP_FILE, then run `bash run-cache-qa.sh <checkout> pixels` or `walk` for the individual stamps and `tiles-pixels` or `tiles-walk` for section tiles. Run `summarize.py` on the saved route-data directory. Set LAKE_ROUTE_INPUT to the captured tile walk directory for `tile-churn`. The complete pre-stable-membership paired measurements and the replay counters are in the companion JSON.
