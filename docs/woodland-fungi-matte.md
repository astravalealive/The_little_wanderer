# Scarlet-cup mushrooms: remove the white backdrop

Two red cup-shaped mushrooms in the dense forest showed a white rectangle. They use the same crop (index 19, x 1050–1296, y 430–619) from the approved mushroom atlas. Its perimeter is only 73.8% pale because the crop is packed closely against adjacent artwork, just below the existing generic 75% requirement. The renderer therefore skipped an otherwise valid white-backdrop cleanup.

Mark only that known crop so the established spill cleanup runs. Keep the usual guard for transparent art and every other sprite. The source atlas, colors inside the scarlet cups, sprite dimensions, placements, harvest rules and frogs are unchanged. Both the regular renderer and the separately isolated Ember preview use the fix; no preview art is promoted.

The Chromium regression in `tests/live/woodland-fungi-matte.cjs` serves the canonical game locally, compares the before-and-after pixels, checks both affected mushrooms in the original forest view, and checks every other mushroom crop for byte parity. Run using a loopback server and set `GAME_PROFILE_URL`, with optional `FUNGI_CAPTURE` for screenshots. Native iPad Safari is not covered by this test.
