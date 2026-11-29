# Haigen's World project handover

Active game: haigen.html on main. index.html is the separate Ember prototype. Latest committed build V487; deployment and runtime not verified.

## Recent commits
- V484: dwarf 03/04 integration, crop growth 60–120 minutes, crop background rendering, art cart (2184,1973), Bristleback (2935,2049), trader size.
- V485: easel relocation.
- V486: independent dwarf wandering using collision-aware routing.
- V487: shared farm grid (24/35/48/63/80 cells), migrate crops, protect farm, manual and autonomous trail construction checks, relocate structures where possible.

## Outstanding
- Test V487 startup and saves, crop spacing, harvest proximity and inventory ownership, transparency, farm entrances, construction rejection and relocation. Extend placement rules to all construction systems, entrances and NPC territories; water-specific placement.
- Dwarves: verify sprites, movement, independent occupations, social interactions, routines and sleep. Dave Ironroot and female dwarf assets already uploaded; do not recreate.
- Inca: sleep sprite/hay bed, flickering, building doorway scale, collision and trader height.
- Verify art cart/easel, Bristleback territory, raven perch relocation. Improve torch artwork and scenery overlaps.
- Mobile performance, region streaming, camera and zoom, raft, workshop rebuild and tool storage, rotating farm blueprints.

## Design rules
Viking Age setting, historically appropriate crops, mature crops remain rooted until harvested, no construction in farm, preserve saves and approved artwork. Avoid circular NPC patrols. Keep paths and entrances clear. Test actual deployment before claiming live. User prefers minimal chat and work in discrete verified builds.
