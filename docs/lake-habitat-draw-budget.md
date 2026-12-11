# Great Lake habitat draw budget (Rebirth)
This renderer-only change skips Reed Bed colony and fringe drawing when the entire silhouette lies beyond the viewport plus 96 world units. The margin includes the full colony spread, highest stalks and canvas filtering. Classic still follows its original path; frogs, ducks, sample positions, water geometry, fishing and saves are not edited.
 
Verify against the previous engine using tests/live/rebirth-habitat-pixel.cjs and BASE_ENGINE. It compares full RGBA output and canvas state for the habitat pass at different zooms, camera positions and touch sizes, and counts actual Canvas draw submissions. Native Safari frame pacing and whole-frame performance still need device testing.
