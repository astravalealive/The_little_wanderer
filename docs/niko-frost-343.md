# Niko: elemental protection visual
Raven #438 / Elemental Magic command, first bounded slice, based on P342.

Niko's existing protective cast (3 HP or the existing defeated animal / loot branch, 28 mana, 18 s cooldown) now has an elemental presentation: pale staff charge, up to five staggered crystalline clusters with progressively taller facets, ground fractures, shattering fragments and a brief frost trace. It does not create another attack, slow, knockback, physical obstacle or persistent weather. Healing, gardening, portal, and Incey magic retain their existing presentation and rules.

The frost renderer holds a single reusable five-point record (one Niko); it samples dry land and solid/door clearances every eight world units, stops at the first unsafe segment, and uses existing depth ordering and per-point view culling. No assets are downloaded. Reduced motion suppresses the new effects. No new save fields, simulation random draws, audio assets or services are introduced.

`tests/live/niko-frost.cjs` uses disposable mobile-sized Chromium sessions. It sets up a real existing hostile in a surveyed safe woodland fixture, invokes the actual protection decision, checks damage/cost/cooldown/death/drop/save behavior, and observes live depth-sorted drawing across growth, shattering and lingering phases. It also checks guard doorway and lake rejection, reduced-motion protection and unmodified healing. This is staged gameplay, not a spontaneous encounter in the owner's save or physical Safari profiling.
