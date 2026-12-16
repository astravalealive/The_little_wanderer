# Patch 192: conservative grouped lake plants (held)

Base e982c43a7b6224f62bfeaf4b660501697bc2f78e, engine sha256 c46394ba6702a19582b6c4c6a0189c39cf225835822531b5dadbe5ca3629a2d5. Research-only localhost interception. Main and all six checked Pages bytes were unchanged.

Tested grouping same-style **static colony** strokes or ellipse fills inside each original bed. A dependency layer preserves the original order of any two operations whose conservative support can overlap, allowing grouping only within independent layers. Original bed visibility, camp layout, final path and context state, moving fringe, frog habitat and Classic code remain intact. The experiment can replay individual commands in the reordered plan as a control.

Headless Chromium 143.0.7499.4, DPR 2, 844×390 and 1024×768. Eight real-world authored camera centres per size, each at three zoom/alpha/weather/motion combinations. Each row independently compares 48 scenes, 107,096,832 pixels and original exit state/path. The right column counts differing **RGBA channels**, not pixels.

| Plan | Combined baseline→trial fill/stroke calls | Differing channels |
| --- | ---: | ---: |
| Reordered separate operations (control) | 92,978 → 92,978 | 0 |
| Grouped ellipse fills only (Path2D) | 92,978 → 92,318 | 12,952 |
| Grouped stalk strokes only (Path2D) | 92,978 → 86,740 | 24,310 |
| Both groups (Path2D) | 92,978 → 86,080 | 37,211 |
| Both groups (native Canvas compound path) | 92,978 → 86,080 | 37,211 |

All exit-state comparisons passed. Counts exclude rectangles; a grouped path still contains the original subpaths. Combined paths change raster output even where individually reordered operations match bit-for-bit. Identical native compound-path result rules out replacing Path2D with immediate path construction as an exact fix in this experiment. The comparison includes alpha and edge pixels; these counts are not proxy for perceptual magnitude, nor does reduced submission establish smoother frames. No trial went to the touch timing gate: none of the lower-command variants met exact pixel parity. No runtime changes, release, touch-path regression claim, or native Safari results.

To reproduce, serve a clean P192 checkout on localhost and set REBIRTH_QA_URL, CHROMIUM_EXE, PLAYWRIGHT_MODULE and JSZIP_FILE. Run the sibling pixel harness with PLANT_GROUPS=off (STRICT=1), F, S or FS. PLANT_LIVE=1 switches to the native compound-path variant. This experiment is not a playable alternate build. Prefer a structurally different, measured strategy rather than increasing the conservative grouping tolerance.
