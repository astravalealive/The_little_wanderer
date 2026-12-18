# Clean Sweep: scenery lookup after a move
The collision index already rebuilt from current coordinates after the trail image loaded or the world editor moved a prop. The camera and resource index rebuilt only when the count changed. If the index was used before a relocation, a prop could still be looked up in its old map cell even though its collision had moved.

Invalidate the derived camera/resource index when the collision index refreshes. Its next query rebuilds it from the same object identities, coordinates and ordering. No new per-frame work, art, route rules or save format changes.

- `node tests/scenery-chunk-relocation.cjs` exercises a warm index, a late trail relocation, a same-count editor move, stable order, and corresponding collision buckets. It fails on Patch 238 at the late trail move assertion.
- A delayed-trail Chromium playtest on the real game found 404 stale lookups among 6,508 generated items on Patch 238 and zero after the change; the scene retained 6,508 items. The count describes the index, not 404 simultaneously invisible props. Nine audited entries were eligible scenery within the woodland/shoreline sample. No reported wet rendered trunks in that sample, before or after.
- Native iOS Safari, personal saves and a wider scenery/collision sweep remain separate.
