# Four playable relocation rehearsals (Patch 206)

In Developer testing, open Building previews, then the building placement survey. Choose Åsa’s, Runa’s, Torsten’s or Ragnhild’s cottage, nudge the proposal, and tap **Test move in a copy**. Walk to the doorway and enter the real room in the temporary world. Residents’ home paths in that copy follow the moved house; their work stops stay where they were. Close the tab to return to your game.

The original world isn’t loaded into the copy. Its layout and save do not change. The game uses the same resident-to-house mapping to show the option and permit the rehearsal, and checks the foundation, actual approach and resident’s route before moving anything in the copy. Other buildings, including the Harbour Office, still offer a visual survey only. There is no commit-to-live action.

Browser regression on phone and tablet opens all four copies through the actual Dev Kit, checks the new doors and old empty sills, enters and exits the correct rooms, verifies resident and work coordinates, saves and reloads each copy, and compares the original same-origin game tab’s exact seeded save bytes. It also checks rejection of a blocked placement, a survey-only building and malformed coordinates. Native Safari and the owner’s real save were not tested.
