# Forgotten Landing waterline, Patch 177

**Observation:** the long straight edge beside the wreck is the shape of
the existing lake rim in this view, not an independent rectangular
texture seam. Do not move the underlying water or walkable routes just
to soften the art.

[Marked landscape view](forgotten-landing-waterline-177.webp).
The yellow line is calculated from the first west-to-east crossing of
`lakeLevel(x,y)=1` in each sampled row. The direct depth contour follows
the visible land/water edge. It is not a measurement of every
walkability or wade threshold. At the broader camera setting the
upper 288 screen pixels fit a straight line within 0.13 screen px
after quarter-pixel sampling; at normal landscape scale the whole
screen remained within 2.5 px of a line. The bend and reeds appear farther south.
Both captures were on the exact Patch 177 layout in disposable
Chromium, not native Safari.

**Next:** keep the depth and navigation functions intact. Use a narrow,
broken band of wet silt and shingle in the existing bank-art tiles
to soften long straight stretches. Keep the boat approach and paths
readable, avoid placing plant masks over frogs, and do not add a
per-frame plant layer. Compare camp, wreck and bridge approaches in
movement and re-test wade/raft and physical water classifications.

## Reproduce

Serve the exact checkout over loopback port 8969, with Chrome or
`CHROMIUM_EXE`, Playwright Core and JSZip. The diagnostic temporarily
changes only the test camera, discards its browser profile, and leaves
production untouched.

```sh
OUT_DIR=/tmp/wreck-shore LANDING_ZOOM=1 node tests/live/rebirth-landing-shore-observation.cjs
```

The output holds a Canvas capture and its screen-space contour points.
