# Patch 127: Frosthold exterior

The existing castle layout is repainted as weathered Nordic split stone, carved timbers, snow-laden shingles, teal woven banners and warm windows. The door sills, fountain, courtyard and bridge deck are registered to the original map coordinates. The original exterior stays as a load-error fallback. The new WebP keeps texture download under 660 KiB and is independently cache-pinned.

The snow at the perimeter feathers into the world on the lower and side edges. The existing approach and lantern posts stay where they were; its stone is sampled from the new bridge and cached, so the road still belongs to the same structure. The new asset has no gameplay hooks. Map survey, world collision, NPCs, saves, and all Frosthold interiors and story triggers are untouched.

Validation: cache integrity, asset dimensions and transfer budget; canonical browser entry, exterior rendering in daylight and at dusk, bridge crossing and each door with both siblings, including portrait, landscape and tablet Chromium touch layouts. Native Safari was not tested.
