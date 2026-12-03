# Interrupted camp chores (084)

Run `node tests/live/camp-chore-reload.cjs` with the same localhost
server, browser and optional JSZip configuration as the
[save rehearsal](./sibling-save-rehearsal-081-090.md). It uses a disposable
tablet-size Chromium context, not a public game origin or a real player's save.

- **Turnips:** reload before picking the ripe crop. Touch Collect and Pick
  in the actual farm UI. One vegetable and one seed are recorded together
  with the spent slot. Reload again; that slot cannot be picked a second time.
- **Timber:** exercise Inca's real storage routine. Interrupt after she has
  claimed the task but before she reaches the shed. The active claim expires
  across reload, while the two inventories stay at 27 carried and 73 stored.
  Complete the job once: seven logs move to storage, one journal entry appears,
  and the next turn belongs to Haigen. After another reload and another
  attempted deposit at the full shed, the ledger remains 20 carried and 80
  stored with just the one journal entry.

Test instrumentation positions the siblings at their work sites and advances
one AI decision. It does not write inventory, replace save logic, or test
whether Inca can find a route there without assistance. Native iPad Safari,
interrupted writes at the operating-system level and different chores are
outside this check. No gameplay code or assets changed.

## Lake raft transition fixture (087)

`node tests/haigen-module-smoke.cjs` exercises the engine's boarding,
movement, mooring and save functions against a small deterministic lake.
It now loads the exact saved island-departure snapshot after an interrupted
return, rejects a step inland, boards toward the mainland, and checks the dry
mainland landing and next saved berth. This is a simulation test, not a second
browser or native iPad playtest of the Great Lake.
