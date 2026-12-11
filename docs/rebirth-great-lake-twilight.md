# Twilight over the Great Lake

Patch 130 adds low, broken mist over the open eastern basin at dusk and again before sunrise. It recedes at full dark and gives way to rain instead of stacking another screen-wide effect. Reduced-motion uses the same artwork with no drift.

The Canvas 2D renderer builds one 176 × 132 texture in short row batches, giving priority to existing shore-tile bakes. It uses the actual lake rim for an inset feather and draws the cached texture once per visible twilight frame, below wildlife, vegetation, wakes and characters. No full-screen filter, runtime blur, new assets or third-party service. The Classic profile, save shape, calendar, wading, shore, fishing and wildlife state are untouched.

Local verification: `tests/live/rebirth-lake-twilight.cjs` uses the actual game in three Chromium touch layouts. It verifies that the effect stays in the water, is absent in Classic, direct daylight, full dark and at camp, is subdued by rain, and is static with reduced motion. `TWILIGHT_DIR` optionally records on/off frames and a continuous rendered sequence each elapsed 80 ms of game time. This is a motion review, not a performance benchmark or a native Safari test.
