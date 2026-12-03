# Dense-forest terrain and tree diagnostic

3 December 2026, from gameplay baseline `e71ca04`. This was a disposable browser diagnostic; no scenery was removed from the published game.

Touch Chromium, 1024 × 768 DPR 2, default zoom, same route (2990,1370) → (3230,1370) with a 14-frame pan. Sampled 21–22 frames per mode and run, alternating the ordering. One mode suppressed `drawExpandedTerrain`; the other bypassed `drawWoodlandArtwork` only for tree, bare tree and fir types, returning true to prevent fallback. Neither mode changed simulation inputs.

| Mode | Mean render ms/frame, three runs | Median of those means |
| --- | --- | --- |
| Full render | 112.0 / 81.7 / 79.5 | 81.7 |
| No expanded terrain pass | 69.0 / 67.5 / 69.3 | 69.0 |
| No woodland tree art | 79.8 / 81.0 / 80.2 | 80.2 |

The terrain exclusion helped in all three pairs; the tree-art exclusion was inconsistent. The Chrome trace put most measured time inside the animation callback. Separately labelled compositor Paint plus RasterTask accounted for roughly 0.7–1.1 ms/frame in the full mode; these do **not** isolate Canvas work that ran synchronously inside the callback, and are not GPU timings. No browser or HTTP errors were observed.

Next: distinguish newly generated terrain chunks from steady-state draw overhead and test job 079 without removing layers. Avoid changing wildlife, trees or frog artwork for this performance hypothesis. Real iPad Safari measurement remains open.
