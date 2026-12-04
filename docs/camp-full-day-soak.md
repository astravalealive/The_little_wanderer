# Camp loop and day-cycle soak (096–097)

Run the canonical game locally with a synthetic established-camp save,
the Haigen and Inca routines enabled, and the ordinary browser clocks.
The full check observes at least twenty uninterrupted wall-clock minutes
in a tablet-sized Chromium viewport; it continues, within the job budget,
until one full game day has elapsed. The game save never leaves localhost.

The test samples both actors, the campsite work locks, the journal, stocked
inventory, and production autosaves. It rejects invalid counts,
duplicate transaction IDs, conflicting locks, sustained stationary camp
work, or stalled saves. A separate condition checks that at least one
daylight chore actually completed and both siblings rested overnight and
woke the next morning. A failing condition is a diagnostic, not a reason
to assume a full day was verified.

The Actions job uses a standard runner, with no retained artifacts and
no scheduled trigger. Locally, set `CAMP_SOAK_SMOKE=1` to check setup in
25 seconds. Smoke mode cannot satisfy either full-run job. A Chromium
pass does not replace native iPhone or iPad Safari testing.
