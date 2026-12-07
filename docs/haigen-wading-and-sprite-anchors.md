# Haigen’s wading edge and sprite registration

- The lake's darker basin now follows the actual lake contour used by Haigen’s movement. He can wade from shore down to the 0.40 shoreline scale (previously 0.475) with smoothly rising water coverage. Darker water still requires a boat. The shallow coastal shelf ends at signed depth −175 (previously −150) and grades into deeper blue beyond it.
- Only Haigen gets the extra wading range. Lake shape, jetty and island exceptions, river crossings, wildlife, ferry routes, and saved data are unchanged. Taking over a stuck character can move him out, never farther into deep water.
- Haigen’s sprite cells use a measured body reference across each set of walking frames, not the midpoint of the shifting boots. The two worst source sets are the off-centre beachwear and jungle gear. Tool, damage and working poses keep deliberate motion; contact shadows follow the feet, not the torso anchor. The normal wardrobe/fizzle and existing art remain in place.
- Regression coverage: real shore and lake movement with phone/tablet Chromium; matched wadeability and depth colours; all current outfits, directions, held tools, baked actions, fishing, damage and separate rest/gathering/leisure art. Native Safari remains a separate playtest.

## Follow-up: preserve the painted basin (Patch 66)

Restores the pre-65 lake and sea colours without moving the boundary on the map. Haigen alone can cross the old invisible stop in light water; his feet stop at the original offshore basin painted around the optional raft encounter. Keeping the art geometry and walking check on the same historical offset preserves the basin’s location. His shoreline immersion now ramps up from zero rather than dropping him five pixels on the first wet step.

The remaining outdoor walk flicker came from live touch steering, not the atlas pixels: raw diagonal noise switched directions after the existing movement debounce. The outer-world manual facing now keeps its current axis until the player clearly turns. Position and movement speed are unchanged, and strong turns remain immediate. The regression uses real touch input in both near-diagonal directions and all four deliberate turns. Existing authored walk, action and rest art is preserved.
