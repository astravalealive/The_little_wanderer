# Rebirth woodland visual standard

The shipwreck's worn plank and the carved camp chair are the material references for First Clearing through Forgotten Landing. Use weathered oak, cold stone and worn linen for surfaces. Reserve clear amber for actual flames and lamps, and reds for dyed fabric. Preserve contrast between dull grains and edge highlights, not flat desaturation across the entire screen.

- **No placeholders in a playable shot.** Fix a load failure or retry the current art, rather than drawing an old blocky stand-in. Leave retired source art out of the entry point and runtime paths.
- **Grounded shapes, shared materials.** Colour changes retain the intended aspect, feet, hitbox and depth order. Offline palette passes preserve readable construction, fibre and masonry. Tiny detached specks can be removed; never change collision to suit new art.
- **Light sources have to read in the final frame.** Judge behind both night passes, not just on a raw sprite or an isolated effect layer. Let little lights stay small and depth-sorted. Keep motion and reduced-motion options working.
- **Release check.** Review the actual camp, the trail and the wreck on phone and tablet at normal play zoom, in daylight and at full night. Repeat the creator's camera view when provided. Compare a before and after, load the release from a clean browser, test existing saves separately, walk the route, and try the affected props. Native iPhone/iPad Safari is a separate check. This first pass does not certify unseen regions.

Patch 261 starts at camera (1031, 845) around the lookout, coop and wreck, and (1753, 1863) around the camp chest and night insects. The muted lookout and coop source variants are reproducible with `tools/bake-woodland-timber.cjs`; the old source sprites are archival inputs only. The recipe chest still opens the existing book; the painted wood and tarnished metal are a visual change only.
