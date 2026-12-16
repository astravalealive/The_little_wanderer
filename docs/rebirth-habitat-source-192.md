# Patch 192: static colony reeds versus the animated fringe

Research only, exact P192 e982c43a7b6224f62bfeaf4b660501697bc2f78e, no engine/art/simulation changes. Reuses the source attribution probe and adds separate call-count markers within the current habitat renderer, not timing estimates. Both DPR 2 software Chromium 143 touch walks, phone 844×390 clear and tablet 1024×768 in rain, remained on dry ground and used actual wreck stairs, saved interior reload and dry return. The foreground plant animation was not removed. Native iPad Safari not tested.

| Touch layout | Dry units | Static reed/stalk calls/frame | Static lily accent calls/frame | Animated fringe calls/frame | Tracked path calls/frame |
|---|---:|---:|---:|---:|---:|
| 1024×768 / rain | 1128 | 1226 | 637 | 279 | 3097 |
| 844×390 / clear | 1113 | 1963 | 1008 | 399 | 4543 |

Static reeds and accents are the first target. Avoid batching overlapping paths unless compositing and individual order remain exactly equivalent; independent, sufficiently separated same-style paths provide one bounded structural trial. The tight offscreen bound reduced commands but showed no repeatable callback improvement, so this probe does not propose extending that cull. Keep the animated fringe, lily pads, habitat and animals intact. Require exact fractional-camera and overlapping-alpha checks plus whole-frame travel comparisons before staging any new renderer.

## Reproduce

Serve P192 locally, configuring Playwright, Chromium 143 and matching JSZip as in the prior path attribution probe. Run the habitat-source script under tests/live with REBIRTH_QA_OUT pointing to a disposable directory. Use the path-submission report script from the path-submit research branch, or the identical reporter in this branch. Raw touch/save data are not committed.
