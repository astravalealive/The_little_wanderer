# Test a Saltwick cottage move without touching your world (Patch 205)

In Developer testing, open Building previews, then the building placement survey. Select **Åsa’s cottage**, nudge the preview, and use **Test move in a copy**. This opens a separate, temporary world with the cottage in the proposed position. Walk up and use its door as usual. Close the tab to return to the original world. Only Åsa’s cottage has a playable rehearsal at this point; the other survey entries remain visual-only.

The copy starts from a synthetic fixture, not the player’s save. It installs its own temporary storage before loading the game and skips the live writer lease. An ordinary game cannot apply these coordinates. It accepts only the supported building ID and bounded 32-unit offsets, and won’t move the cottage unless both the real door approach and Åsa’s route to the lane are clear. Refreshing resets the temporary adventure and reapplies the proposal. There is no way to commit the test move into the live world.

Tests exercise the real survey button, a valid move, actual room entry and exit, a refused spot and malformed coordinates. They verify that the original layout and exact seeded save bytes in a concurrent same-origin tab remain unchanged through actual saves and reloads in the copy. Native Apple Safari and any real player save were not used.
