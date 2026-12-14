# Static Great Lake plant raster cache, Patch 176

A **test-only** candidate for [the static colony bottleneck](https://github.com/astravalealive/The_little_wanderer/blob/e03cad01926e478df97cbfac44c64448633dd65d/docs/rebirth-habitat-paint-split-176.md). Runtime files and the published game stay unchanged. The bank wind, western island, water, frogs and resident simulation are not part of the candidate.

The same original static paint instructions run into bounded 256-world-unit transparent tiles. An index provides the overlapping colonies in their original order and an 18-tile LRU bounds backing pixels. The two bake resolutions use up to about 18 or 40.5 MiB of RGBA backing pixels, before any browser overhead. The ordinary frame then composites the visible tiles; it does not resubmit each stroke. This is an isolated A/B, not a promise that a Safari build would retain the same artwork or memory.

## Image comparison

Six fractional positions/zooms × three touch layouts × two bake resolutions yielded 36 comparisons across 57,498,336 pixel positions. Pixel readback is taken over the same opaque water colour so differences are measured where they would actually affect the image. Landscape phone 844×390 is DPR 1; portrait phone 390×844 and tablet 1024×768 are DPR 2.

Measured thresholds use the maximum absolute R/G/B channel difference for each pixel on the 0–255 scale. At normal landscape camp zoom, one 2× sample had 4,876 pixels differ by more than 8 levels, 620 by more than 20, and 596 original painted pixels returned to exact background. Raising the bake resolution to 3× did not solve the problem at that view. Across six tablet views, for example, 2× had 8,844 pixels differ by more than 20, and 3× still had 2,661. Some errors sit at tile seams, but most are away from them; adjusting seam padding alone cannot address downsampling and resampling the thin stalks. See [all image measurements](rebirth-static-reed-cache-176.json).

**Hold this approach.** The resampled plant layer does not preserve the original artwork, even though the geometry and palette match. Higher backing resolution also costs more and does not guarantee fidelity. Try an exact vector-side alternative before changing the normal game.

## Same-page timing

One landscape Chromium run alternated four 2.25-second windows per
painter at the camp camera. Typical callback spacing was 74.9 ms for
the original versus 41.7 ms with cached static tiles; measured draw
time was 61.3 versus 34.0 ms. The pass hit cached tiles 2,241 times,
with nine cold tiles taking 37.7 ms in total. With the original
painter restored, all five touch legs passed (1,077 world units)
and the game reported no runtime errors. This is a parked comparison,
not a claim of movement or Apple-device frame-rate improvement. The
visual result disqualifies the cache regardless of timing.

## Reproduce

Serve the checkout at loopback port 8962 and supply Playwright Core,
JSZip and Chrome (or `CHROMIUM_EXE`). Use `OUT_DIR` for data files.

```sh
OUT_DIR=/tmp/reed-pixels node tests/live/rebirth-static-reed-cache.cjs
OUT_DIR=/tmp/reed-timing BREAKDOWN=1 DIAG=1 REED_TRIAL=paired \
  node tests/live/rebirth-render-profile.cjs
```
