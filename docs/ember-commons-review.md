# Dwarven commons playable review

Use `forge-review.html?forge=3&room=commons` to start during supper in the Dwarves’ Mess Hall. Walk round the south of the table to the Saltwick pantry, or follow the east passage down to the bunkroom and head west to the mending bench. The original entry without the room parameter still starts in the Great Forge.

The formerly separate-looking rooms now have a working hearth, oak seats and table, stores for incoming provisions, four distinct wool blankets, woven runners and a quiet lamplit repair corner. Those are preview furnishings; the existing provisions, meals, bed stops and ore ledger have not been replaced. The new cupboards and bench are solid and inspectable without spending food. Supper is a staged shift using the real crew states, not a new timetable.

Tablet- and phone-sized Chromium exercised the isolated scene, inspection, return through the Gatehall, every existing crew route and all 4,446 sampled old walkable centres. The regular game and save remain unchanged; the preview resets on reload. Native Safari art and controls remain to be tested before considering promotion.

The supper revision draws a new seated silhouette only while each of the four residents is in the real meal state. It preserves the existing upper-body art, adds chair-aligned bent legs and lap bowls, and offsets tiny spoon gestures. The canonical renderer falls back to its existing meal art, and movement, sleep, production, collision and pantry consumption are untouched. The isolated phone/tablet test checks that all four actual meal states reach the new renderer with loaded frames.

## Readable interiors pass

Open `forge-review.html?forge=rooms&room=commons` to start at supper. The dining hall uses amber light, a patterned red runner and a broad oak table with carved legs, real-looking crockery, bread and a pot. The pantry has a readable open front and now describes the existing meal trade rather than stating that Saltwick deliveries work. The four beds have visibly different blankets and pale pillow anchors. Follow the passage round the table to the bunkroom; go west back through the Gatehall for the Stonecutters’ Hall, with cool slate, dusty shavings, tools and a fitted keystone workbench. Game collision, lamps, inspect zones, stock and resident routines retain their established positions and rules. Coals and a little steam animate locally; all other new art is cached with the floor. Physical Safari remains open.


## Painted architecture and retained bridge

Open `forge-review.html?forge=chambers&room=commons` directly at supper. Remove `&room=commons` to start at the Magma Vault bridge in the same preview. From the bridge, go back left into the Great Forge, down into Gatehall, then right to the Mess Hall. Past the east end of the table a passage goes down to the bunks. Stonecutters’ Hall is west of Gatehall.

The original pixel-art atlas provides structure and paving, not a replacement for the map. Floors follow walkable polygons in the existing plan, with distinct masonry for Mess Hall, Bunkroom, Stonecutters, Gatehall and Ore Stores; walls above the living quarters use room-dependent cutaways and never paint over the Magma Vault. Its own bridge, two overlooks, animated background, and blocked lava are unchanged. Actors, doors, existing furnishing footprints, work and meal rules, and physical save isolation are unchanged. Only the new preview mode loads the architecture asset, with a bounded load and fallback to the existing drawing if unavailable.

To walk in from outside, start the same isolated preview at `forge-review.html?forge=chambers&room=approach`. Follow the stone road east over the exterior bridge and walk under the Great Gate. This is a different crossing from the Magma Vault bridge.

## Live pantry stock in the preview

Inspect the cabinet in the Mess Hall to see how many prepared meals the four dwarves have left. The count is read from the same roster the Ore tally uses. The cabinet is read-only: no rewards are collected and no food is spent by looking. Food can be sold at the Ore tally; there is no automatic delivery route from Saltwick.

A disposable browser fixture runs the real UI and duty code: a hungry arrival finds nothing at zero stock; one hinge sale pays for two player meals; two distinct later arrivals change the count from two to one to zero. The ledger and purse balance, the miniature review-save payload rehydrates at zero, and the browser’s regular save is not touched. The review starts fresh on reload. No production behaviour, trade rules or normal game scripts are changed.
