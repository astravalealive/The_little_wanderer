# Rebirth: Great Lake waterfowl draw budget

Patch 134's camp-to-wreck profile found substantial work in depth-sorted Canvas painting, including the pond atlas paths. This change bounds only the atlas submission, not the creature. Use the real Canvas transform and a two-world-unit margin, with the actual altitude-adjusted rectangle passed by flying adult and young ducks. A mirrored sprite still occupies the same rectangle. If the transform is unsuitable for a simple visibility check, the original drawing path runs.

Ground and swimming frames, wing poses, shadows, water fallback, frogs, tracks, nesting, update order, movements and saves are unchanged. A partly visible atlas cell keeps its normal rendering. No art or dependencies were added.

The targeted test uses three DPR-2 layouts, six viewpoints and partial edge overlaps, comparing with view rejection disabled while holding the art and actors constant. The separate Great Lake ducks test verifies adult poses, all four parts of the lake, brood safety and a reload. Counts are Canvas submissions, not frame-rate or native Safari measurements.
