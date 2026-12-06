# Saltwick’s first living village

Saltwick Harbour keeps its original building IDs and doors. Fishing racks, a bakehouse, a clinker-boat shed, a loft, an inland stockkeeper’s house, market, well and byre now have recognisably different uses and silhouettes. The inland hamlet has used the shared architecture for some buildings, but only the harbour has a working roster in this pass.

Åsa tends the catch, Runa bakes, Torsten makes boat fittings and Liv tends two cattle, three sheep and two goats. Each resident has a named home and work point and walks an authored clear route during the game day. At night occupants are in their assigned homes, not duplicated outdoors. The fenced fold has a real southern opening; livestock file out to graze and return before dark. Approach signs and the read-only market tally expose what is happening, including shortages. Tap a building as before to visit an interior.

The village has its own finite stores. Fishing transfers from its local shoal, baking consumes grain, boat fittings consume timber, and grazing and hay draw from the meadow. The villagers eat from the actual food stock. Grain and timber are finite until wider supply chains are built. This does not claim trade with the player, automatic import, livestock breeding, a connected regional economy or a fully populated second village. The versioned village snapshot is additive; unmodified saves start from a bounded stock and do not replay an entire old calendar.

Design references: the National Museum of Denmark’s [Viking homes](https://en.natmus.dk/historical-knowledge/denmark/prehistoric-period-until-1050-ad/the-viking-age/the-people/viking-homes/) and [Viking Age meat and fish](https://en.natmus.dk/historical-knowledge/denmark/prehistoric-period-until-1050-ad/the-viking-age/food/meat-and-fish/), and Aarhus University’s [Viking Age economy](https://cas.au.dk/en/danish-history/modules/translate-to-english-lektion-1-vikingetiden-790-1050/3-economy). The new assets are original, not traced from museum reconstructions.

Tests stage the game clock in a disposable profile to inspect a representative afternoon and night, sample every authored route, inspect the real market tally, verify the old slipway remains clear and check saved stocks. Physical iPad Safari and longer unassisted playtesting remain open.

### Patch 35: Scale and visible work at Saltwick Harbour

- Rebalanced the harbour adults, rooflines and livestock, keeping their ground anchors, walkable routes, door coordinates and saved IDs. No global player resize or change to the inland hamlet.
- Åsa sorts nets and hangs fish; Runa kneads dough and tends the oven; Torsten works timber with an adze; Liv checks the herd, gathers hay and milks beside a cow that walks up to the fold. Workshop props stay in place. Short work, pause, carry and home phases replace parking a resident for their entire shift. Livestock alternate steps and grazing.
- Production times and quantities are unchanged. A villager only carries away goods when the corresponding clock event actually moved stock; out-of-input or full-storage batches do not invent goods. Additive work and meal receipts preserve this across reload without resetting the original ledger. At supper a resident eats what the ledger paid for, or goes without.
- This pass does not add goods transfers, player trade, or a second town. Physical iPhone/iPad Safari playtesting is still open.

### Patch 36: One working house at the scale of its residents

Liv’s stockkeeper house (same world ID 280011) moved northwest to keep the larger footprint away from the fold, fishery and neighbour’s walls. The opening, ground sill, tap target, collision and approach share one geometry. Its wattle-and-daub walls and oak posts sit on the ground. Other harbour buildings get tighter contact shadows; they have not been rebuilt. Walk north to the sill or tap the opening from nearby, and leave by the same doorway. The floor is walkable around visible obstacles. The house contains the same Liv who works by day; her home station reflects her evening meal and sleep schedule, not a second NPC. Save positions remain outdoors. No wider change to schedules or economics.

References: [National Museum of Denmark, Viking homes](https://en.natmus.dk/historical-knowledge/denmark/prehistoric-period-until-1050-ad/the-viking-age/the-people/viking-homes/) and [Ringkøbing Fjord Museums, reconstructed buildings](https://ringkobingfjordmuseer.dk/en/museer/bork-vikingehavn/om-bork-vikingehavn/bygninger/). Saltwick’s house is historically inspired, not a site reconstruction. Its approachable height accommodates the fantasy character proportions. Original generated exterior, authored geometry and interior.

### Patch 37: Åsa’s cottage and working racks

Åsa now leaves a separate turf-roof, plank-walled dwelling by a real, grounded sill and walks the worn eastern lane to the existing drying site. Her cottage has a dedicated save-stable ID (280012); the former combined home/workplace ID 280000 remains the drying yard. There is no duplicate resident and no changed job hours, stock balance, or fish source. The open-air rack displays up to six fish from the actual harbour catch; empty stock leaves no fish hanging. This is a visual readout, not a second curing or inventory system. The home borrows the stockkeeper’s tested collision layout with a cooler coastal palette, matching banks, bed and hearth. No extra account, paid service, or new save schema.

### Patch 38: The boatwright’s cottage and timber yard

Torsten retains household ID 280004 on a separate dry plot near the unchanged skiff workshop (280009). An adult-sized entrance and original shingle and plank exterior meet the same ground sill; the same resident walks there along the marked lane and uses the hearth and bed after work. The work apron shows a small crib of actual timber and a shelf of actual finished fittings, capped for display. These are read-only views of Saltwick’s finite ledger, not resources given to the player. Existing skiff crafting and costs still apply.

### Patch 39: Runa’s cottage and bakehouse

Runa has a private ground-contact cottage (280013) north of the working bakehouse (280001). She uses the side lane without crossing Åsa’s rack or cutting off her path. Her old lodging at the public Sea Lantern Inn is still a separate building with its original ID and tap access, but Runa is no longer housed there. The outer bakery shelf and sacks show capped counts from actual village grain and bread; Collect by the bakehouse gives a read-only stock and work report. Running out of grain stops production as before; neither inspection nor the visuals change the economy.

## Inland hamlet: Sigrid’s barley holding
- Existing hamlet farmhouse (24000) now has a planted stone sill, thatch, structural oak and wattled/daub panels. The open doorway is measured against an adult, not the old miniature façade. Hard wall, tap target, walking sill and indoor hearth/bed are aligned. The farmer is one resident with a daytime commute and a night occupancy, not an extra decorative copy.
- Sigrid sows reserved barley, waits at least two game dawns, cuts ripe plants, carries the cut bundle along a dry lane and credits the barn on arrival. Barn stock is capped; full stores prevent a new cut and no seed means no sowing. Seed can be held back from stored grain. The field and sacks reflect the ledger; local Collect provides a read-only tally. The crop timer is compressed for gameplay, not a historical season length.
- Separate additive, bounded `saltwickHamlet` saved ledger; no grain appears in harbour stores. No player trade, wool or wider hamlet occupancy in this slice. Existing harbour doors, roads and livestock should stay as they were.
- Period design references: [Bork Vikingehavn farm and houses](https://ringkobingfjordmuseer.dk/en/museer/bork-vikingehavn/om-bork-vikingehavn/bygninger/) and the archaeobotany study [Farming during turbulent times](https://pure.kb.dk/en/publications/farming-during-turbulent-times-agriculture-food-crops-and-manurin/).
- Checks: `node tests/saltwick-hamlet.cjs`; `tests/live/saltwick-hamlet.cjs` from the local canonical entry, including both touch and walking entrances, dry routes, one in-transit save/reload, stock and actual render. Native Safari device tests remain open.
- Harbour regression caught in the full approach: after the prior cottage patch, Runa’s wall blocked the old coast road. The same house ID moved 128 world units east and five north to a verified dry lot. Her everyday path and doorway work; the original 5,684-unit road, skiff route and coastal chart remain intact. The full-route fixture is now part of the existing regression workflow.
