# Frosthold salvage ledger
The open folio on the Central Keep map table is an optional observation. Reach its south edge and use Interact. Reading records the physically present sibling, not both. It does not move the player, consume a prop, or unlock a door.

The ledger records a shipment of storm salvage on the south road, without naming anyone. A sibling who also found the torn pack strap can weigh the two traces together in the discovery journal and when asked about the ledger. Either order works, even across a reload. The ledger does not say whose ship supplied this salvage, identify a wagon driver, or establish Sean's fate. Frosthold is in Midgard; this is not the later Hel reveal.

The optional `frostholdLedgerSeen` save field contains at most two boolean observations. Missing fields in legacy saves mean unread. Room geometry, room transitions, world save position, and the existing visual/foreground logic are unchanged.

Run `tests/live/frosthold-keep.cjs` against disposable local Chromium profiles for both siblings, entry and dungeon returns, either clue order, isolation, repeat-read and reload. Test-only setup supplies strap knowledge; the outdoor discovery itself has its own regression. Do not infer native Safari playtesting from this suite.
