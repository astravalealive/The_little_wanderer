# Rebirth woodland visual standard

The shipwreck's worn plank and the carved camp chair are the material references for First Clearing through Forgotten Landing. Use weathered oak, cold stone and worn linen for surfaces. Reserve clear amber for actual flames and lamps, and reds for dyed fabric. Preserve contrast between dull grains and edge highlights, not flat desaturation across the entire screen.

- **No placeholders in a playable shot.** Fix a load failure or retry the current art, rather than drawing an old blocky stand-in. Leave retired source art out of the entry point and runtime paths.
- **Grounded shapes, shared materials.** Colour changes retain the intended aspect, feet, hitbox and depth order. Offline palette passes preserve readable construction, fibre and masonry. Tiny detached specks can be removed; never change collision to suit new art.
- **Light sources have to read in the final frame.** Judge behind both night passes, not just on a raw sprite or an isolated effect layer. Let little lights stay small and depth-sorted. Keep motion and reduced-motion options working.
- **Release check.** Review the actual camp, the trail and the wreck on phone and tablet at normal play zoom, in daylight and at full night. Repeat the creator's camera view when provided. Compare a before and after, load the release from a clean browser, test existing saves separately, walk the route, and try the affected props. Native iPhone/iPad Safari is a separate check. This first pass does not certify unseen regions.

Patch 261 starts at camera (1031, 845) around the lookout, coop and wreck, and (1753, 1863) around the camp chest and night insects. The muted lookout and coop source variants are reproducible with `tools/bake-woodland-timber.cjs`; the old source sprites are archival inputs only. The recipe chest still opens the existing book; the painted wood and tarnished metal are a visual change only.

Patch 262 extends fallback checks to the working wood store. The same weathered painted shed is used at all three unchanged widths and for all stock levels. The compact, lossless grade loads only near a built shed on the Rebirth route; if it cannot load, grade the same archived picture once instead of showing a schematic. The intentionally separate Classic mode is not changed. Storage interactions, position, tier capacities and material accounting stay independent of the art. Run the art baker with `woodstore` to regenerate only this asset.

The current garden's five painted tiers and crop atlas remain the visual sources. Fetch only the visible actual or preview tier; fetch crop drawings only when a real planted crop needs painting. The exact artwork proportions are fixed as map geometry so loading an image never moves a bed or tap target. The unreachable schematic garden and its old harvest-drawing code are retired.

Temporary trail fires share the painted First Clearing stone, ember and flame atlas at one third scale. The Wanderer’s west and east camps and the player’s temporary rest fire keep their existing ground positions and fuel rules. Wet unlit wood has no flame or light; reduced motion fixes the flame cel. On an atlas decode failure the game can use its already-loaded painted campfire set, not the old geometric flame.

The working food store draws one baked, weathered 312×184 cut of its original painted atlas. The approved colour grade, world rectangle and stock interactions remain fixed. Request the compact cut on approach, and use the original painted crop only if that request fails. The full atlas is not a normal startup dependency.

Unbuilt Rebirth homestead sites use four timber survey stakes even where the
woodland floor texture fades into the next biome. Building placement, tap
radii, construction, preview facades and built storage are unchanged. Classic
keeps its own survey marks; the garden is drawn only by its dedicated renderer.

Chopped logs, loose twigs and mined stone pieces use a single small painted WebP sheet. The freshly cut rings, narrow broken branches and cool stone facets read separately at normal play zoom; each sprite keeps the original pickup’s position, grounded depth order and economic value. The sheet loads only if a matching drop is visible, retries the same art if delivery fails, and does not draw the retired block, stroke or old small-rock shape in its place. The mine, axe, ground-selection and save logic are unchanged.
