# Great Lake duck behaviour

Adult ducks no longer track continuously moving points inside the original small pond. Unpaired adults and non-brooding drakes rotate among the expanded lake's basins, use paired wet and dry waypoints to go ashore, and fly to distant parts of the lake or away from a close disturbance. They pause to dabble or preen. Land checks discourage walking onto the jetty, into solid scenery, or down the river, and the osprey island stays out of bounds for landing. Flight is a visual wildlife action and adds no player collision.

Mothers with young follow the shoreline on foot or through shallows. Chicks follow her actual wake, bunch closer when startled, peck or crouch while stopped, and use shallow or dry paths rather than following a straight line through deep water. Rain favours a bank stop or shelter. Existing broods resume near their saved young on reload; older saved chicks that were in deep water are moved to a safe shore without resetting eggs, age or generation. The breeding and adult departure lifecycle is preserved.

The canonical browser test `tests/live/great-lake-ducks.cjs` exercises actual lake geometry and simulates the existing tick loop. It checks adult walking, swimming, flight and coverage in four parts of the mapped lake; water/land use and separation of an eight-chick brood; no unsafe positions or osprey island landings in sampled updates; and a persisted family reload with one legacy deep-water chick. Native iPhone/iPad Safari was not tested.

## Drake and hen art, whole-body flight

Drakes retain the iridescent green head, yellow bill, white collar and
chestnut breast; hens use a separately drawn tawny ground and water atlas
with a clean dark eye stripe, dusky orange bill and small blue wing patch.
The hen has independent standing, walking, swimming and dabbling poses.

Each sex uses a full-body flight sheet with dedicated lift-off, wingbeats,
a braking flare and a feet-forward landing. The middle frames are aligned
around the same body point, not composed of wings on a standing body.
Acceleration and descent blend along the original route, with a shadow
below the bird. Fledglings use scaled brown flight poses; duckling ground
art and the brood's original safety rules are preserved.

Optional source tools: `python tools/art/build_mallard_hen.py` (Pillow and
Inkscape), and `python tools/art/build_mallard_flight.py assets/haigen_mallard_flight_atlas.png assets/mallard-flight.png` (Pillow). Browsers use only the checked-in PNGs.
