# Dense forest: visible-only painted trail experiment

Job 077 follow-up, 3 December 2026. Gameplay baseline: `e71ca04`; profile harness: `821dc43`.

**Decision: do not ship the crop.** Drawing a smaller atlas rectangle did not consistently reduce forest-entry render time, and the crop did not reproduce every trail pixel. The release keeps the existing renderer, art and wildlife.

## Comparison

A single local Chromium session used a 1024 × 768 touch viewport, DPR 2, default zoom, and the same afternoon route from (2990,1370) to (3230,1370). Two paired runs alternated ordering (full atlas first, then crop first). Each scene was sampled for 21–22 frames per variant, including a 14-frame traversal for the entry scene. The candidate used a 3-world-unit-aligned, clamped source rectangle and only applied the existing grove mask when the crop intersected it.

Times below are instrumented mean milliseconds per frame, not GPU timing or device frame-rate claims.

| Scene | Full atlas render, runs 1/2 | Crop render, runs 1/2 | Full atlas path, runs 1/2 | Crop path, runs 1/2 |
| --- | --- | --- | --- | --- |
| Woodland edge | 71.5 / 68.0 | 73.9 / 71.7 | 27.4 / 26.2 | 29.5 / 28.0 |
| Forest entry | 89.4 / 101.2 | 103.7 / 80.7 | 15.5 / 15.4 | 15.9 / 16.3 |
| Deep forest, stationary | 97.5 / 123.7 | 97.3 / 110.7 | 36.9 / 26.9 | 36.4 / 26.1 |

No browser or HTTP errors. Source alignment, atlas bounds, clipping and loading fallback passed targeted logic checks. On an isolated 1024 × 768 trail canvas, eight of nine views matched byte-for-byte, including two grove edges; the dense-forest view differed at 287 of 786,432 pixels. No game or art assets were changed.

## Next measurement

Capture a browser trace to separate JavaScript draw calls from actual Canvas raster work. Isolate dense-tree and ground passes before prioritising wildlife update work. Keep real iPad Safari verification open; Chromium did not establish an iPad result.
