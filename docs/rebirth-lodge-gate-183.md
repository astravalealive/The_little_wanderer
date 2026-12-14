# Lodge entry and the Frosthold arch

Patch 182 asked a visitor to tap a rendered door within 175 world units and also assumed strictly dry autonomous footing. The reported tap was from (-964, -440), roughly 317 units from the lodge's dry porch, on the shore's shallow fringe. Patch 183 accepts that approach when the actual door (or its step) is tapped, or with the nearby Enter Brian’s lodge action. The walker takes only a short path out of the shallow fringe without moving into deeper water, then checks every footfall to the dry sill. Remote chart peeks still cannot move the player; manual movement cancels a queued approach. The small lodge image begins loading when the world first draws, instead of waiting for the first visit.

The Frosthold Gatehouse used an opaque rectangular repaint over both solid stone and the real opening. The central arch now subtracts the painted opening from its foreground mask; the lintel softly fades only while the avatar crosses behind it. Existing side walls, bridge and entrances keep their collision and depth order.

Phone Chromium A/B reproduced the vertical slice at (22,-4471) and (10,-4253). The corrected scene kept the behind-wall silhouette whole and the avatar visible through the arch. The physical gate bridge and existing touch-door suites were retained. These checks do not constitute a native Safari or owner-save sign-off.
