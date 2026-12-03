# Bristleback woodland seam and tree fringe

The tall band next to the trail was a narrow Ashen palette and texture-mask artefact around world x=2800. An iPhone-sized touch Chromium scene at (2800,1940) reproduced it. Suppressing the path did not remove the band; suppressing the terrain pass did. The render-only correction mutes the false Ashen sliver west of the eastern river in the same latitudes already covered by the woodland override. The biome used for gameplay, movement, assets and layer order are unchanged.

The existing cutout is done at load time for nine woodland tree variants. The previous matte feather reached two source pixels; a narrowly gated four-pixel reach for brighter near-neutral pixels removes more residual white while leaving internal highlights and thin warm twigs intact. All nine variants were compared composited on grass. Other tree sheets, bushes, wildlife and frog art were not edited.

Checks: before/after portrait screenshots at the same clearing; module tests for the exact boundary, nearby biomes, matte fringe, branch gaps and bark; build identity and HUD contracts. Real iOS Safari verification remains pending.
