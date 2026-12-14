# Which live woodland image passes cover the Canvas?

Baseline: released Patch 179, `da4fd5be869e1dbf014bea72ccd357ba5935bc28`.
These are disposable Chromium tests, not client-side changes or native
Safari performance figures. Both layouts used the real local game
renderer in a parked camera: 844×390 at DPR 1 and 1024×768 at DPR 2.

The draw audit follows the four transformed destination corners for each
image call. It estimates each rectangle's intersection with the Canvas.
It deliberately does **not** estimate actual raster/GPU work: clipping,
transparent pixels, overdraw, vector fills, and browser optimizations can
change that. At camp, along the trail and by the wreck, the base and
woodland terrain, painted trails and lake pigment each submitted about one
viewport area. The lake depth wash also approached a full viewport near
the wreck. Those passes explain why raw sprite counts are an incomplete
measure of Canvas work.

## Conservative offscreen check

Equal-overhead A/B runs counted and optionally dropped only source-over
image submissions at least four device pixels beyond the backing Canvas
on one side, with no shadow or filter that could pull pixels back in.
This was a measurement shim, not a candidate to wrap every live image call.

The skip removed about 39–85 image submissions per frame across the
tested views, but did not produce a repeatable cadence benefit. On the
tablet-layout trail the median remained ~150 ms in all four wrapped runs.
No live wrap or offscreen restriction was installed.

## Trim truly transparent padding

The lake pigment had a 67×106 alpha-support rectangle inside its
125×140 texture, and the 384×397 depth surface trimmed to 283×290, both
including a three-source-pixel gutter. Rain and dry comparisons from
five cameras in each layout matched all 34,748,880 isolated composite
pixels. Cached clipping and visual tint were not changed in the probe.
The smaller rectangles were not consistently faster in the game loop.

Separately, the authored trail atlas has only 2.81% nonzero alpha
globally. An atlas-specific offline alpha index safeguarded by source
hash let the existing integer crop omit empty margins. At the measured
tablet camp view the source rectangle went from 67,348 to 8,350
texels; one dock-side control went from 67,348 to 360. This is sampling
area, not actual raster pixels. The tablet comparisons matched;
the landscape comparison differed at 23 pixels across its
sampled views (largest RGB channel change 9). The pacing change was
not repeatable. Keep the authored trail sampling as released.

## Callback intervals

Each cell is the two baseline run medians → the two changed run
medians, in ms, after warming the camera; comparable only within its
own instrumented test. Different wrappers and run times can change
the baseline across the three experiments.

| Layout and camera | Offscreen skip, original → trial | Lake trim, original → trial | Trail trim, original → trial |
|---|---|---|---|
| 844 camp | 50.0 / 33.4 → 50.0 / 50.0 | 33.4 / 33.4 → 33.4 / 33.5 | 49.9 / 66.6 → 33.4 / 50.0 |
| 844 trail | 33.4 / 33.4 → 33.4 / 33.4 | 49.9 / 50.0 → 49.9 / 33.4 | 66.7 / 66.6 → 66.6 / 66.7 |
| 844 wreck | 33.3 / 33.3 → 33.3 / 33.3 | 33.4 / 33.3 → 33.3 / 33.3 | 49.9 / 50.0 → 49.9 / 50.0 |
| 1024 camp | 149.9 / 133.3 → 133.3 / 133.3 | 116.7 / 150.0 → 116.7 / 133.3 | 166.6 / 133.4 → 183.3 / 150.0 |
| 1024 trail | 150.1 / 150.0 → 150.0 / 150.0 | 150.0 / 150.0 → 149.9 / 133.4 | 166.6 / 150.0 → 150.1 / 183.4 |
| 1024 wreck | 133.3 / 133.3 → 133.3 / 133.4 | 116.6 / 116.7 → 116.7 / 116.7 | 116.7 / 116.7 → 116.7 / 116.7 |

## Decision

Keep Patch 179 and its default backing resolution. The workload depends
on pixel count, but neither generic offscreen culling nor individually
trimming these two water textures and the path atlas demonstrated
consistent pacing gains. Don't repeat more variants of empty-padding
cropping. A better next test is whether the two full-viewport **static
terrain** passes can be composed once per existing tile, testing
fractional zoom, all tile seams, and the cold-cache tradeoff before a
real-device or release decision. Keep job 077 open for physical iPad
Safari measurement; no game files here changed.

## Reproduce

Serve the exact game checkout on loopback. The evidence branch retains
`rebirth-draw-coverage-179.cjs`, `rebirth-lake-alpha-extent-179.cjs`,
and `rebirth-trail-alpha-extent-179.cjs` under `tests/live/`. Set
`REBIRTH_QA_URL`, `OUT_DIR`, and use Chromium with Playwright Core and
JSZip. Run serially. To regenerate the trail index with Pillow, use
`python tests/live/rebirth-build-trail-alpha-179.py /tmp/trail-alpha.json`
and set `TRAIL_MASK` to that file. Browser profiles and render shims
are disposable. [Raw results](rebirth-raster-coverage-179.json).
