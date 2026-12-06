# Regional ground materials and transitions

The terrain image now uses continuous, rounded distances at region edges.
The Fen’s peat and silt, the Downs’ dry grass, and woodland leaf litter
meet gradually, including the three-way corner shown by the creator.
The coast, both dune regions, tundra, ash and rainforest use their own
subtle baked grain, with wavy sand, packed silt and more granular rock
where appropriate. Woodland keeps its authored floor and leaf art.

This is a renderer change, not a change to where a biome starts in the
game. Travel, pools and lava, crossings, reed gathering, frogs, saves,
and existing placed art stay where they were. Regional textures are
small deterministic lookups used in the existing 128-pixel terrain
bake, with no separate per-frame particle layer and no larger caches.

Run `tests/live/regional-floor-blends.cjs` in the local isolated game
to verify transition gradient, region reads, cache caps and snapshots.
`world-floor-water.cjs` separately checks retained gameplay hazards and
an actual river crossing. Real iPhone/iPad Safari is a separate check.
