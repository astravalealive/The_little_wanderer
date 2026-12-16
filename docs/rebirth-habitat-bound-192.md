# Patch 192: conservative offscreen bounds within the lake habitat

Research only at exact P192 e982c43a7b6224f62bfeaf4b660501697bc2f78e, original engine sha-c46394ba6702. Existing colony layout, branches, wind and camera behavior are unchanged. The trial injects only a local renderer variant into the exact engine response, keeping the original whole-colony checks.

The trial skips a static plant only when its painted bounds, including conservative edge padding, lie outside the camera. It requires an unchanged later moving fringe: that fringe leaves the same final current Canvas path and restores the same recorded paint styles. It runs neither in Classic nor before the existing fringe cache is ready; the computed wind fringe itself, ecology, frog nursery, the lily pad layer, art and collision are untouched.

The isolated tests execute the real habitat renderer with independently captured camera samples alongside fractional pans and zooms, alpha, rain, and reduced-motion variations. Paint-state comparison and an additional stroke of the exiting path check state/projection parity, not just visual similarity.

## Full-density Chromium pixel and Canvas-state parity

- 844×390, DPR 2: 39 scenes, 51,348,960 exact RGBA pixels, zero paint-state mismatches. Habitat fill/stroke submissions 99,188 → 88,473.
- 1024×768, DPR 2: 39 scenes, 122,683,392 exact RGBA pixels, zero paint-state mismatches. Habitat fill/stroke submissions 68,148 → 55,128.

## Real touch play

Six actual dry joystick walks of five legs, DPR 2 software Chromium 143, with authentic wreck stairs, inside save reload and dry exit. Same initial world seed in each pair and opposite order on the second tablet pair. Timing is from same-leg consecutive moving frames, not iPad or iPhone FPS.

| Layout / pair | Variant | Dry units | Moving samples | Render p50 / p95 ms | Callback p50 / p95 ms |
|---|---|---:|---:|---:|---:|
| 1024×768 / 1 | baseline | 1121 | 137 | 38.10 / 52.60 | 50.00 / 66.70 |
| 1024×768 / 1 | tight | 1140 | 134 | 37.35 / 56.40 | 50.00 / 66.70 |
| 1024×768 / 2 | baseline | 1115 | 139 | 36.10 / 55.50 | 50.00 / 66.70 |
| 1024×768 / 2 | tight | 1126 | 138 | 36.90 / 53.60 | 50.00 / 66.70 |
| 844×390 / 1 | baseline | 1117 | 164 | 28.65 / 41.40 | 33.40 / 50.00 |
| 844×390 / 1 | tight | 1118 | 164 | 29.40 / 38.10 | 33.35 / 50.10 |

All six walks passed. Phone callback timing is effectively unchanged, and both tablet pairs have equal median and p95 callback gaps. Median and tail render timings move both ways. **Hold the trial**, even though it reduces some submissions exactly. Do not ship or change the live engine until there is a repeatable whole-frame gain.

## Reproduce

Serve exact P192 on loopback. Set REBIRTH_QA_URL, JSZIP_FILE, and PLAYWRIGHT_MODULE/CHROMIUM_EXE as appropriate. Run the pixel probe with REBIRTH_QA_OUT as a result file, then the real walk probe with REBIRTH_QA_OUT as a raw data directory. Point Python report at the latter. Optionally supply the broad path-count probe output directory via REBIRTH_BASE_PATH to test its sampled camera poses as well as fixed views. All save data are disposable; only aggregate records are committed.
