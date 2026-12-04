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

## Timber route regression

The first uninterrupted Patch 22 run lasted 30m35s, advanced 180 game-clock
units and recorded 409 saves. Both siblings went to sleep and woke around
dawn, but no campsite transaction completed. Looking at the store revealed
a concrete geometry error: it is about 922 world units from the cottage,
but Haigen's old eligibility ended at 510 and storing requires arriving
within 112 of the plot. The former condition made a Haigen-led deposit
impossible at those positions.

Haigen can now start or continue timber and coop work in reach of the
actual outbuilding as well as at camp. Distant actors, danger, sleep and
player orders still prevent routine work; cooking, gardening via the camp
planner and fire retain their original cottage limit. Jobs still alternate
between the siblings and use the existing claim, capacity and save logic.

The repeat stages one morning timber intention, starting inside camp but
well outside the store's interaction range. Only that initial choice is
held, with a fixed cutoff; the remainder of the day is autonomous. Movement, locks, deposit
and persistence still use the production game. The same uninterrupted
run then observes ordinary travel, sleep and dawn. Until the long run
passes, a short successful route check is not a full-day soak.
