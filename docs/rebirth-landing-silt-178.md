# Forgotten Landing: wet bank material

The long straight shoreline is part of the actual lake shape, not a tiled
texture seam. This patch leaves the shape and all movement rules intact,
and uses broad irregular pockets of darker damp silt and lighter shingle
to soften the colour boundary at the wreck. The material fades away
before the river and camp. Marks are baked into the same 256-world-unit
tiles; no new paint pass, sprites, collisions, or save data.

For an A/B of the compositor, save the Patch 177 engine from
99c9a11fbd4380e95ede573f9c09b6e0a70f376e, serve this checkout over loopback,
and set LANDING_BASELINE to the saved file when running
`node tests/live/rebirth-landing-silt.cjs`. The disposable Chromium
harness checks that Classic and all off-target tile pixels match,
samples the water classification, and checks the cold tile limits.
The screenshot harness in rebirth-landing-shore-observation.cjs
captures the real view and measured contour at each zoom.
