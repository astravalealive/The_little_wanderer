# Woodland, Downs and Saltwick

The first connected-land pilot follows an existing painted woodland trail into the Downs. It passes east of the inland hamlet, narrows and bends around retained palms, crosses the open yard between the port buildings, and reaches the existing Saltwick slipway. The Downs track has subdued wheel ruts and a grassy middle; coastal sand and grit take over at Saltwick. The same route appears on the world chart without a quest marker.

Only generated clutter within the narrow verge is skipped in the renderer and solid lookup. No structures or hand-placed trees moved, IDs and save format are unchanged, and the old Saltwick–lighthouse skiff course is unchanged. Tile textures are generated from world coordinates only where the road is visible, with a 28-tile cache and no new asset requests.

The automated browser test checks 1,824 sample points along the dry corridor, walks the route with the game's movement loop, reviews its woodland join and coastal end, opens the chart and checks the existing slip and skiff course. Tablet Chromium is not a real iPad Safari playtest. The old hard cutoff east of the coastal approach came from the world terrain renderer, not from the road.

## Eastern Dunes pilot

Keep the shared world chart and existing local coordinates. Use a dry, tested landing point and a separate open-water passage from the existing lighthouse skiff route. On land, preserve the connected-terrain experience; at sea use the passage to prepare the nearest destination chunks and release far-away terrain art. Validate going out and back, an interrupted voyage, save/reload at either berth, and preservation of the siblings' active camp assignments. Compare memory and frame timing on real iPad Safari before rolling the approach out to other lands. No sailing or residency change is included in the land-route release.


## Eastern River tidal outlet

The ferry now passes a continuous river mouth instead of a strip ending on dry-looking sand. The terrain painter carries the existing channel to the real tide line, softens its silt margins and fades its colour into the sea. Both the baked foam and the moving coastline crest fade only across the actual throat, leaving breaking waves on either side. The feature uses the current terrain cache and procedural palette; no new art assets or gameplay water. River/swimming boundaries, bridge decks, fishing, skiff, ferry and save rules are unchanged.

The browser probe covers known samples around the mouth, the actual tide line and nearby foam. An optional prior engine snapshot (`MOUTH_BASELINE`) checks original river/sea depths at all 5,850 grid points and exact rounded colours everywhere outside the painted blend. Ferry touch, landing and reload are checked separately at phone and tablet sizes. Native Safari remains awaiting playtest.
