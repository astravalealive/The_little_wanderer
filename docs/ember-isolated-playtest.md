# Ember Mountain iPad playtest

Open `ember-playtest.html` on GitHub Pages. It opens beneath the lower arch with manual movement selected. Take the stone climb and the Ore Gate branch, check that the arch draws in front of Haigen at the right moment, then try both downhill paths and gate entries.

This is a separate entry point pinned to the sprite-and-collision review at `3c90508`, with the lower-arch flag and its rod removed. Both indoor entrances accept walking through the painted threshold, and both exits work on foot. The floating exterior 'Collect' label is gone; tapping still opens a camera visit. It shares unchanged game assets but serves dedicated test script names. Its storage exists in memory only and resets when the tab is reloaded; it never reads or writes the main game's save. The original production entry point, mountain art and game scripts are not changed. Remove the dedicated entry point and its three preview files only when the playtest is retired.
