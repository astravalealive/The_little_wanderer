# Living villagers: Saltwick first playable slice

Saltwick's work and livestock already had clocked routes and real stock. This slice adds a reason for two residents to leave their stations, walk to the same lane, face one another, exchange information, and act on what was said.

- At the end of their batches, Runa and Åsa take separate walkable paths to meet between the bakehouse and fish rack. The subject is picked from actual grain, bread and fish stocks. There is no meeting when there's nothing to discuss.
- If the grain is gone and Åsa says fish is available, Runa chooses fish at supper while saving the bread. If the fish has gone in the meantime, she falls back to what's actually in the pantry. No free food is created. Normal baking, fishing, meals, distinct homes and all seven livestock remain.
- The last exchange is recorded as a bounded fact. It survives reloading during the meeting or before supper. Speaking directly to either participant shows what they last heard. The paint and dialogue remain local, with no online service or new dependency.

## Verification and next slice

`node tests/saltwick-life.cjs` covers the alternate exchanges and the resulting transactions, unavailable food, save/reload, invalid memory and duplicate-consumption prevention. `tests/live/saltwick-village.cjs` checks the real routes against terrain/collision, both canvas speech turns, the touch interaction, persistence and existing village/home behaviours on tablet- and phone-sized Chromium. Physical Safari is a separate playtest.

Only two residents currently share and act on these facts. Next add independently motivated choices for the stockkeeper and boatwright and then carry the same approach inland. Keep NPC identity stable across saves. Let needs, work, the local economy and relationships drive behaviour, and add a new type of information only when another inhabitant can make a meaningfully different choice because of it.
