# Ember Mountain iPad playtest

Open `ember-playtest.html` on GitHub Pages. It opens beneath the lower arch with manual movement selected. Take the stone climb and the Ore Gate branch, check that the arch draws in front of Haigen at the right moment, then try both downhill paths and gate entries.

This is a separate entry point pinned to the sprite-and-collision review at `3c90508`, with the lower-arch flag and its rod removed. Both indoor entrances accept walking through the painted threshold, and both exits work on foot. The floating exterior 'Collect' label is gone; tapping still opens a camera visit. It shares unchanged game assets but serves dedicated test script names. Its storage exists in memory only and resets when the tab is reloaded; it never reads or writes the main game's save. The forge camera can pan past room edges just enough to keep Haigen clear of the gauges and the tool bar, and inspect labels stay inside the visible play area. During the preview stage, the production entry point, mountain art and game scripts stayed unchanged. Remove the dedicated entry point and its three preview files only when the playtest is retired.

## Main-game release

The selected entrance is no longer preview-only. The canonical game uses the reviewed rock face, stone paths, flag-free foreground arch, and walk-through thresholds at both the Great Gate and Ore Gate. Walk into each doorway as Haigen; stepping back through an inside exit returns to the apron. Exterior gate taps remain read-only camera visits and do not relocate the actor.

Only the relevant exterior, collision and threshold changes were brought across. The main game did not inherit the preview's starting point, memory-only storage, or older world scripts. Existing saved Ember visits are still accepted and their outside return is recalculated to the new apron. Forge stocks, trading, the four resident dwarves, living quarters, the chart and Álfheim remain on the regular game path. No flag, floating Collect label, new quest or save migration is added.

### Phone doorway taps

In the canonical game a tap on either exterior doorway while Haigen is on
its clear apron now enters the same saved interior as walking in. Tapping
the doorway from the map or from elsewhere remains a camera visit and
does not relocate Haigen. The indoor doorway responds to a tap from short,
walkable reach; it will not exit through a wall or from across the room.
Near the right-side Ore Gate the view keeps the doorway clear of the
actual Collect and Use Tool buttons, using the same view for drawing and
taps. Controls are not remapped.

The canonical Chromium check uses portrait 390×844 and landscape
844×390 at DPR 3 for physical entry, save/reload and tap exit. It also
covers both ordinary walk-throughs, a drag that must not enter, map guest
visits, the under-arch walk, and existing forge, trade and save flows.
Native iPhone/iPad Safari remains a separate check.
