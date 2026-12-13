# Patch 165: Niko’s height

Niko keeps his original directional mothkeeper and hood-reveal art. The shared painter enlarges the 108-unit cell to 132 units around its existing sole anchor. His rain, shadow, canopy sample and spell effect take their offsets from the same visual scale. No actor rules, movement, hit ranges, or saves change.

Mothlight Vale previously drew Niko and Haigen at different scales. Dry-ground sprites now share Haigen’s existing Vale scale so the same height relationship survives the portal. Haigen’s boat poses and Inca’s renderer are unchanged.

From a local server, run `tests/live/niko-render-height.cjs` and `tests/live/niko-portal-round-trip.cjs` with `GAME_PROFILE_URL` pointing to the served `haigen.html`.
