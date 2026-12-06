# Saltwick’s fold repair

Ragnhild checks a brace after the herd has used the fold enough to loosen it. She and Torsten leave their existing work areas by separate paths and meet near the pasture lane. Torsten agrees only if the boat shed has a spare iron fitting after reserving one for the boat. He postpones with one left or says the bench is empty with none. When he can help, they walk to the fold, hold the brace and fit the strap. After a refusal, they wait for the supply situation to change before asking again. The strap and brace visibly change; the gate opening and collision stay as they were.

A fitting is taken from the existing inventory only when the repair happens. If the spare has gone by then they leave the brace loose. No stock is added by dialogue. The old village save loads without a migration or reset; a new bounded record tracks wear, the pending request, the last outcome and the counted repairs. Restoring during their walk doesn’t repeat the job or remove another fitting. Once repaired the brace holds through the next ordinary day rather than needing repair each evening.

## Checks

- `node tests/saltwick-life.cjs`: ordinary wear and repair, one fitting reserved, empty stock, missing spare on arrival, round trip continuity, replay and old/save/clamped states. `node tests/saltwick-hamlet.cjs`: unchanged inland jobs and inventory.
- `tests/live/saltwick-village.cjs`: dry and collision-free routes, both conversations and the visible repair, a mid-walk reload, exact fitting debit and the follow-up fold inspection; existing houses, occupations, livestock and skiff route on phone- and tablet-sized Chromium.
- Physical iPhone/iPad Safari remains a separate playtest.
