# Do not paint terrain the player cannot see

Rebirth used to build and draw a base terrain tile under every woodland
tile, even when the finished woodland tile was opaque. Patch 180 skips
that work only when the mask is fully opaque, the source floor has no
alpha, and normal unfiltered source-over compositing is active. It reuses
the existing woodland cache. Classic, mixed river/biome edges and
not-yet-loaded art keep the original base-first behavior.

The parity probe on exact Patch 179 tested aligned and fractional
cameras, day and night, two edge controls, canvas alpha and missing
floor art, at 844×390 DPR 1 and 1024×768 DPR 2. All 36,065,520 compared
pixels matched, including four Classic controls. The cold test cleared
only the terrain caches, not scripts or image downloads. Paired phone
cold draws were 469/476 ms initially and 232/222 ms in the trial; tablet
478/457 ms initially versus 249/216 ms. The trial avoided all 12
and 9 base bakes respectively in that view. These are one-frame
cache-reset measurements, not startup-to-play timings.

The warm tablet-layout Chromium comparison improved callback medians in
all three parked views in these runs (roughly 133→117 ms at camp and
trail, 117–133→100 ms at the wreck). The phone-layout medians were
unchanged. This is not a native Apple or 60 FPS claim.

The separate rebirth-opaque-terrain-load.cjs regression delays the
floor, overlay and leaf downloads in a fresh game. It compares the
new and original terrain paint for each actual load state, without
reloading or touching a real player's save. Movement, weather, wildlife
and existing save compatibility remain on the normal release checks.

For the research A/B, serve the exact Patch 179 checkout on loopback
through REBIRTH_QA_URL. Run tests/live/rebirth-opaque-terrain-179.cjs
with OUT_DIR and the existing Chromium/Playwright Core/JSZip test
dependencies. The research probe checks the Patch 179 engine hash before
adding its disposable instrumentation. Read rebirth-opaque-terrain-179.json
for the raw parity and timing results. Against Patch 180 itself, run the
asset-order regression noted above.
