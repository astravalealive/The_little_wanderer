# Saltwick controls and sound

The same Interact action now says what it does at the Harbour Office,
the skiff and the village's work sites. Walking and tapping the Office
still work. Near the inside sill, Interact or standard gamepad X can
send either sibling outside. Away from the sill the same button won't
silently teleport them.

Existing boarding, mooring and work checks still decide what can happen.
This does not change the skiff route, resident jobs, resources or saves.
Footsteps alternate between sand, packed trail and planks where you walk.
A quiet wash near the slipway and those footsteps use the existing sound
switch, suspend when hidden and require no audio downloads.

Local touch/gamepad test: `node tests/live/saltwick-action-feedback.cjs`
with the same isolated server and browser variables as the other live
tests. Native Safari and physical hardware remain separate playtests.
