# Forgotten Landing: woodland shade carries into the shallows

The colour of the cool woodland bank continues through the water beside the
wreck and reeds. Nearby lily pads pick up the same shade; flowers, pad
shapes, stems and positions stay as before. Open water keeps the original
colours. The tint uses the existing bounded, clipped lake pigment bake and
precomputes the nearby pad colours once. It adds no per-frame Canvas layer,
texture, shader, or change to depth testing, geometry, visibility, wake,
frogs, collision, weather or saves. Classic water stays unchanged.

[Local Chromium test](../tests/live/rebirth-landing-shallows.cjs) compares
the actual 125×140 pigment sample lattice against Patch 190
(`61cb1f6c90108ea0c5944034ffc8009185c69d70`). In a local HTTP checkout,
point `REBIRTH_BASELINE` to that engine. The test checks clipping scope
(671 raster samples changed; zero outside the authored patch), 787 original
pads, 85 visibly retinted pads, zero other pad treatments in Classic,
and exact same-camera daylight and rain screenshots at three touch sizes.
Run the existing camp-walk and lake-raft touch checks for separate dry wreck
entry/reload and real wake/rowing verification, without reusing a real
player's save. Device Safari and general frame pacing are not claimed.
