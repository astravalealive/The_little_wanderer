# Rebirth: cheaper woodland masks well inland

A woodland tile away from the outer coastline used to evaluate the island's
full sea-depth function separately at each of 4,225 mask samples. Its
coastline factor was already saturated at every point. This change computes
a conservative lower bound on mainland depth for the entire tile. When the
bound exceeds the fade range, only that factor is clamped. The mask still
evaluates the eastern river and each biome transition at the original
positions. Classic and any tile that might touch the coast use the original
sampling path. Mask smoothing, texture resolution, cache sizes, assets and
the existing opaque-tile test are unchanged.

The bound uses the same land-shape parameters as the game: the radial term
is never worse than the distance to the farthest corner of the chunk's
normalized bounding box, the signed ridge terms are bounded below by minus
their amplitudes, the north/south extensions only add land, and the eastern
bight subtracts at most its amplitude. The mainland is one component of
a maximum, so other land cannot invalidate this lower bound. The one-unit
guard exceeds rounding around the end of the fade. Physical topography is
unchanged: the source refactor returned exactly the Patch 180 islandDepth
number at 165,257 sampled coordinates including both sides of the coastline,
negative coordinates and far outliers; gameplay does not use the shortcut.

Run `tests/live/rebirth-inland-mask.cjs` against a loopback checkout. The test
checks the exact loaded engine hash before instrumenting it, then compares
each alpha sample and rendered tile with and without the shortcut, including
its classification for opaque base-tile culling. It explicitly checks the
fallback, the Classic profile and the real depth at each skipped sample.
Tests span camp/woodland, northern transitions, the eastern river and coast.
Optional `PROFILE_MASK=1` records alternating forced cold preparations of
the same nine inland tiles in Chromium. This is tile preparation, not
whole-game FPS, boot-to-play latency or native iPad Safari evidence.

A separate experiment clipped sprite submissions wholly outside each tile.
It produced the same pixels but no repeatable timing improvement across the
sampled areas. That change is not included.
