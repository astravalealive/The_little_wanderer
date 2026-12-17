# First Clearing's main campfire (Patch 209)

The outdoor hearth at First Clearing has a wider stone ring (114 vs 90
world units), a larger flame (72 by 78 vs 53 by 58), and a broader pool
of firelight after dark. The original stones, logs and eight flame poses
are retained. The bottom of the ring, fuel bed and cooking tripod stay
anchored. A slightly wider foreground fade keeps nearby people readable.
The ordinary portable campfire and indoor hearths retain their previous
appearance.

This is a presentation change only. The fire's position, family seats,
interaction distances, cooking, gameplay warmth and fuel rates, pathing
and save format do not change.

The browser test in `tests/live/rebirth-main-campfire.cjs` verifies
the three rendered fire states at each anchor, light and overlap fade,
and uses real touch input to load and light the main fire for the original
three wood, then reloads the disposable save. It runs phone and tablet
Chromium layouts and does not access a player's existing save.
