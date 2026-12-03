# The Ember Commons

The eastern passage from the Gatehall leads to a Mess Hall with four seats and a cook hearth. Follow the hall’s east side south to the Bunkroom and its four bunks. The table, hearth and bunks have approach labels. Solo arrival and inspection do not move the dwarves or consume supplies.

Both interior builds share the same geometry. `HaigenEmberInterior.commons` provides the entrance waypoints, meal-seat coordinates, a passage down to the bunks, and separate walkable bedside and solid pillow coordinates for the daily routine. Existing chambers, gate thresholds and forge locations retain their coordinates. The extensions are east and south of the existing footprint; interior save coordinates require no migration.

Run `node tests/ember-commons.cjs` for sampled connectivity and collision checks. With a Chromium-capable local game server, `tests/live/ember-commons-playtest.cjs` records a full Great Gate-to-commons round trip and inspection screenshots. On-device iPad Safari still needs a playtest.
