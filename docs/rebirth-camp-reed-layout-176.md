# Static plant layout on the camp shore

On Patch 176, drawing the static colony underlayer is the strongest
established warm-camp rendering cost. The moving fringe is not. The
bitmap test lost fine stems, while direct vector batching kept detail
but did not improve frame intervals. This test leaves each retained
reed, blade, bloom and pad on its original Canvas drawing path; only
the layout of overlapping decorative plants changes.

Two deterministic arrangements, **looser beds** and **reed pockets**,
select clustered plants within one feathered section of camp shoreline.
Both favour original blooms and use shorter separation within visual
clumps. The stronger pockets arrangement gives the water more space
between clusters. The west island, moving shoreline fringe, deep-water
lilies, wildlife, frogs, footing, fishing and saves are not edited.
Nothing in either published entry point uses the test layouts.

[Compare the original, looser beds and reed pockets](camp-shore-comparison-176.webp).
The three crops were taken at the same parked camera, then cropped and
compressed for review. Moving ducks and birds naturally changed pose
and position between captures.

## Results

In both landscape Chromium 158 trials (844×390, DPR 1), three
alternating parked windows per layout gave these median callback
intervals. The looser beds retain more depth and colour than the
pockets trial and are the proposed follow-up.

| Warm view | Original p50 | Looser beds p50 | Reed pockets p50 |
|---|---:|---:|---:|
| Parked trial A | 66.6 ms | 33.3 ms | 33.4 ms |
| Parked trial B | 66.6 ms | 33.3 ms | 33.3 ms |

Four independent five-leg touch walks in original/looser/looser/original
order kept the selected layout active. On the looser walks, interval
p50 was 33.4 ms (original 50.0 ms) and p95 was 50.1 ms (original 83.4
ms); see [per-window and route data](rebirth-camp-reed-layout-176.json).
Browser and canvas metrics are not native Safari FPS measurements.
No runtime modification is part of this evidence branch.

**Next:** stage looser beds only, verify the visuals at phone and
tablet zooms plus motion/reduced-motion compatibility, and run the
existing wind, river, frog/wade and raft checks before any promotion.
Keep the full animated fringe and do not extrapolate to other shores.

## Reproduce

Serve the exact checkout over loopback at port 8962. Supply
Playwright Core, Chrome or `CHROMIUM_EXE`, and JSZip (as for the
other Rebirth tests).

```sh
OUT_DIR=/tmp/shore-stills DIAG=1 BREAKDOWN=1 SHORE_TRIAL=stills \
  node tests/live/rebirth-render-profile.cjs

OUT_DIR=/tmp/shore-ab-a DIAG=1 BREAKDOWN=1 SHORE_TRIAL=paired \
  KNOWN_ROUTE=/tmp/shore-stills/route.json node tests/live/rebirth-render-profile.cjs

OUT_DIR=/tmp/shore-ab-b DIAG=1 BREAKDOWN=1 SHORE_TRIAL=paired SHORE_ORDER=reverse \
  KNOWN_ROUTE=/tmp/shore-stills/route.json node tests/live/rebirth-render-profile.cjs
```

Use `SHORE_TRIAL=normal`, `light` or `pockets` to keep that
arrangement active for the complete five-leg walk.
