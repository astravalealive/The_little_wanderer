# Rebirth: worn trail at Forgotten Landing

The wreck's lookout approach used up to 909 layered rectangles per frame.
They made sense as a first trail sketch, but had sharp pixel-sized edges
even against the rest of the hand-painted artwork.

The original path curve and anchors still drive the appearance. A soft
worn-clay wash, irregular shoulders and small muted shingle replace the
stacked rectangles. The art is baked once at two pixels per world unit,
near the path, and reused as one Canvas submission. Unusual or oversized
legacy anchors retain the old painter instead of allocating a large
surface. Classic never enters the new renderer. Terrain, walking,
interactions, frogs, saves and the Patch 178 shoreline are unchanged.

`tests/live/rebirth-landing-trail-art.cjs` compares the exact previous
engine against the current source. Serve the current checkout over
loopback, set `LANDING_BASELINE` to a local copy of the Patch 178 engine,
`OUT_DIR` to a disposable directory and run the test. It saves paired
whole-Canvas views and isolated paint captures, and checks the path
points, physical terrain, Canvas state and a fully offscreen view.
Submission counts are not native Safari performance.
