# Dense forest frame profile

Job 077, 3 December 2026. Baseline game commit: `e71ca0488d705e3f792847ecb56116db4fe2a217`. No gameplay or save changes.

## Finding

Rendering dominated the cloud Chromium run. The painted-path pass was the largest individually timed rendering section on each of the three forest-entry runs. It averaged about 15 ms per sampled frame on entry, while the whole render averaged about 91 ms and simulation update about 4 ms (medians of the three per-run averages). The trail pass is the first candidate, not the sole cause; the remaining render cost was not fully attributed.

| Camera case | Visible trees at end | Render ms/frame | Update ms/frame | Painted path ms/frame |
|---|---:|---:|---:|---:|
| Forest edge, held | 38 | 68.3 | 4.3 | 26.1 |
| Forest entry | 53 | 90.5 | 4.0 | 14.8 |
| Dense forest, held | 53 | 108.9 | 5.4 | 26.1 |

Each row is the median of three runs (37–38 measured frames each). Touch-enabled headless Chromium at 1024×768 CSS pixels, DPR 2, default gameplay zoom, afternoon and a fresh isolated browser save. Camera pans from (2990, 1370) to (3230, 1370) across 24 rendered frames with Haigen's autonomy off. No runtime or HTTP asset errors. This is an emulated viewport, not a measurement of actual iPad Safari, its GPU timing or its frame rate. Section measurements are nested and must not be summed.

The current `path()` issues a draw for the entire 7800×7800-world-unit scaled trail image every frame, with a clip for the grove. Next: compare drawing only the visible source rectangle at identical scale and preserving the grove cutout. Keep wildlife and frogs untouched during that comparison. On-device verification remains pending.

Separate visual observations in the baseline: two red mushroom decorations showed white rectangles in this forest view, and the settings button slightly overlaps the tool button at this viewport. Neither was changed by the benchmark.

## Reproduce locally

Serve the repository root on loopback (`python3 -m http.server 8766 --bind 127.0.0.1`). With Chrome and `playwright-core` plus `jszip@3.10.1` installed, run `node tests/live/forest-entry-profile.cjs`. Set `FOREST_PROFILE_OUT` to keep the JSON and dense-canopy screenshot in a chosen directory. The benchmark instruments a throwaway browser session, not the production source or save.
