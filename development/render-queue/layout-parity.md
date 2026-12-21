# Forgotten Landing save and pixel parity
Development-only browser regression against Patch 293, commit 4f6dce2591361ed4333872ca25f1c951c2a23c9f. No production game changes.

The previous bounds experiment avoided distance checks for props far from the trail. Here the fast path is guarded: non-numeric and out-of-map legacy coordinates use the original loop, rather than being coerced by the test. The existing landing rectangle and exact cutoff at every sample are retained. This is not a game speed-up claim.

The test pins the base engine blob, loads the real game in fresh touch Chromium contexts, and covers a stock new game, a separate legacy-slot save whose pre-layout-2 landing is migrated, and a current custom save with its lookout to the west. Fixtures contain no player save data. It checks 26,260 real and synthetic object positions per context, and compares the rendered Canvas at the wreck, the trail approach, and near the lookout in daylight and at night. It requires two reproducible control frames and another exact control frame after the experiment; clocks and paint randomness are fixed only during each comparison, not in gameplay. Phone and tablet tests passed 157,560 point comparisons and 36 complete frame comparisons. The day/night images visibly differ as expected. No save-format change and no test on physical Safari.

Serve the exact game checkout on localhost and run this file using the project's Playwright/JSZip test dependencies. Set CHROMIUM_EXE for Chromium and OUT_DIR to save representative PNG frames.
