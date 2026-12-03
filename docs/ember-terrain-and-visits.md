# Ember Mountain: restored exterior and visitor entry

The exterior terrain art introduced in `471b4d4` was rolled back after player review. The prior mountain artwork, blocking and gate approaches are restored. The second approach has not been redesigned; a future exterior art pass should be reviewed separately before publication.

In **Map → View Ember Mountain**, tap a gate to enter as a visitor. The lantern marks the visitor’s position; movement uses the joystick, keys or controller. Tap an interior exit or choose **Leave visit** to return to the exterior camera. Haigen is left where he was, the guest position is not persisted as a character save, and guests can observe and inspect but cannot spend his inventory at the tally. A normal walk-up **Collect** still enters as Haigen and persists the original journey, including the exterior gate returned to on exit.

Inside, a branching Gatehall now connects the existing Great Forge and Ore Stores to the **Stonecutters’ Hall** and **Pilgrims’ Rest**. The Great Forge has a northern lintel recess, stone inlay and reinforced lava sluice; benches and stonework support the story of workers and travellers. Existing save coordinates, stock accounting and smithing stations remain compatible. Both new rooms have their own surfaces, lighting, solid fixtures and optional clues.

The browser playtest is in `tests/live/ember-interior.cjs`. It runs on local Chromium in portrait and landscape; real iPad Safari remains a separate check. The wider interior is unchanged by the exterior rollback.
