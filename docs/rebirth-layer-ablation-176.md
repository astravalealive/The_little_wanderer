# Warm paint-layer ablation on Patch 176

The test starts from live commit `c72a5ce7c6c33defea3b49b0ac375408afa8f12a` and checks the exact engine bytes before serving a disposable instrumented copy. It does not patch runtime files, art, frogs, wildlife behavior, or saves. Normal drawing stays enabled throughout the five-leg touch walk from First Clearing to Forgotten Landing.

At each stop, the same parked camera, zoom, player and browser see four interleaved 2.35-second windows of each condition. The windows start after 330 ms of settling; the engine and resident simulation continue running. Each ablation omits one group, without removing the items from the underlying world:

- **Ground:** `drawExpandedTerrain` (base chunks, woodland overlays and the coastline pass).
- **Scenery:** `drawSceneryNearHaigen` and `drawWoodlandDetail` callbacks in the depth-sorted queue. It does not skip the queue or actor draws.
- **Habitat:** `drawLakeHabitat` only (its island and plant colonies), not fish, water surfaces, frogs or the nursery.
- **Full:** All original draw calls. This is the control and the only visual mode in the published game.

The raw metrics distinguish browser callback intervals, JS-measured drawing time (including HUD in the frame render block) and simulation time. Omitted pixels can change compositing costs as well as call cost, so the ablations cannot predict a particular optimization's gain. These are warm cloud Chromium timings, not GPU timings or a native Apple-device frame-rate measurement.

## Results

Chromium 158, landscape 844×390 at DPR 1. Real touches walked 1,077 and
1,096 world units across all five legs, with no runtime errors. Parked
camera and player coordinates stayed within one world unit per run.
Each value below is the median of four windows, not pooled frame samples.
The full [64-window data](rebirth-layer-ablation-176.json) records
per-window percentiles, frame counts, mean timings and camera positions.

| View | Condition | Callback p50, run A/B (ms) | Callback p95, A/B (ms) | Mean JS draw, A/B (ms) | Mean simulation, A/B (ms) |
|---|---|---:|---:|---:|---:|
| Camp | Full | 66.7 / 75.0 | 91.7 / 100.0 | 57.1 / 63.1 | 8.8 / 7.9 |
| Camp | No ground | 66.7 / 66.7 | 91.7 / 91.7 | 56.4 / 61.9 | 7.2 / 9.6 |
| Camp | No scenery | 66.7 / 83.2 | 91.7 / 100.0 | 59.2 / 64.7 | 9.3 / 9.4 |
| Camp | No habitat | 33.3 / 33.3 | 58.4 / 66.7 | 25.8 / 29.4 | 7.6 / 7.8 |
| Wreck | Full | 33.3 / 33.3 | 50.0 / 50.0 | 24.1 / 25.0 | 4.9 / 5.7 |
| Wreck | No ground | 33.3 / 33.3 | 41.6 / 41.7 | 21.8 / 23.1 | 5.8 / 6.3 |
| Wreck | No scenery | 33.3 / 33.3 | 41.7 / 50.0 | 22.4 / 24.7 | 5.2 / 6.1 |
| Wreck | No habitat | 33.3 / 33.3 | 50.0 / 50.0 | 24.2 / 26.6 | 6.1 / 5.7 |

**Decision:** Keep the current art and public build. The lake habitat pass
is the clearest warm camp target: omitting it consistently halved the
typical callback interval there and cut mean render work by roughly
31–34 ms, without a similar improvement at the wreck. Omitting the
ground was mildly helpful at the wreck; the two scenery callbacks did
not show a repeatable camp gain. The test does not contradict previous
findings that cold terrain tile generation stalls forest entry.

Next distinguish the static colony paint from the wind-bent eastern
fringe. Optimise only work with a repeatable whole-frame gain, preserving
plant shapes, wind, shore immersion, draw order, wildlife and footing.
Excluding a layer is an experiment, not a candidate for release.
Native Apple Safari remains the outstanding verification.

## Reproduce

Serve the exact checkout over loopback (port 8962), with Playwright Core, JSZip, and Chrome or `CHROMIUM_EXE` supplied. The browser never loads a personal profile. Do not capture screenshots or video during measurement.

```sh
OUT_DIR=/tmp/rebirth-layers-a BREAKDOWN=1 DIAG=1 LAYER_ABLATION=1 \
  node tests/live/rebirth-render-profile.cjs

OUT_DIR=/tmp/rebirth-layers-b BREAKDOWN=1 DIAG=1 LAYER_ABLATION=1 \
  KNOWN_ROUTE=/tmp/rebirth-layers-a/route.json \
  LAYER_ORDER=habitat,base,ground,scenery,scenery,ground,base,habitat,ground,habitat,scenery,base,base,scenery,habitat,ground \
  node tests/live/rebirth-render-profile.cjs
```

For separate full-render endpoint screenshots, use `BASELINE_SHOTS=1`
without `LAYER_ABLATION`.
