# Frosthold: ground the castle in the tundra
Patch 131 removes the straight-edged backdrop around the castle by shaping the cliff and treeline perimeter and extending shaded, irregular snowdrifts into the playable terrain. The narrower east-side cut retains its waterfall and channel. The central masonry, approach, lanterns, doorways, interiors, collision and saved world remain at their existing coordinates.

The build uses the original registered exterior asset. Two half-resolution masks are baked in small batches only when Frosthold comes into view, then composited once with the original full-resolution castle. The cached result replaces the prior ground blit; foreground occlusion keeps the original painting so actor layering remains unchanged. No new download, image filtering per frame or gameplay change.

Local browser proof uses the three reported camera views plus overview and South Gate in portrait, landscape and tablet layouts. The central keeps and bridge are byte-identical at the source pixel level, and the snow texture fades fully to transparent at the expanded bounds.
