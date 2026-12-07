# The Saltwick to Eastern Dunes crossing

Haigen can take the coastal ferry from a separate landing north of the lighthouse slipway. Follow the marked path beside the existing Saltwick slipway. At the platform, use **Sail to the Dunes**; the short passage follows the coast in real world coordinates. The golden dashed line on the Midgard chart marks that route without fast travel. The Eastern Dunes are part of Midgard; this does not change their relationship to the Nine Realms.

The ferry is separate from the player’s rowing skiff and raft. No fare or inventory transfers; only the active Haigen travels. Inca remains in the world. The ferry can return from the Dunes without going inland. If it is moored on the opposite shore, **Call ferry** sends it along the same route without moving Haigen. Dock footprints, access and route clearance use the real terrain; the normal return apron is far outside Thrummaw’s encounter, whose rules and location are unchanged.

A save made underway restores Haigen at the dry departure berth and keeps the ferry there. A completed arrival saves the destination. Blocked landings prevent boarding, and a landing checked again at arrival cannot put Haigen down in an obstruction. Existing saves default the ferry to Saltwick; no previous boat or world coordinates are migrated.

Run `tests/live/eastern-dunes-ferry.cjs` on a local game origin with disposable profiles. The test drives the real touch actions and advances the engine’s own sailing clock for repeatability. Browser responsiveness, rendering and reload are checked in Chromium; this is not native Safari playtesting.
