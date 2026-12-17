# First Clearing building previews (Patch 201)

In **Extra settings → Developer testing → Building previews**, choose one of five home designs, three chicken-coop sizes, three woodshed sizes, five kitchen-garden designs, or the existing wreck/Hall of Visions switch. When a camp preview is active, tap its roof (or the centre of the garden) to change it. The actual design can be restored individually or using **Reset all previews**. Reloading or disabling development access clears previews.

These choices only change outside artwork. They do not grant an upgrade, add birds or crops, spend goods, change storage capacities, unlock interiors, or modify plans or saved layout. While previewing the garden, the alternative beds are shown without the real crops so a different bed arrangement does not misrepresent harvest targets. Player and animal footprints stay on the earned tier; the painted home sills stay aligned when both facade designs have doors. Existing earned home stairs and the unrepaired wreck stairs still take priority over preview taps. The normal First Clearing upgrade menu's exterior preview also no longer changes collision, door location or the interior art.

## Verification
- Local entry point on disposable phone and tablet Chromium contexts: real Developer testing buttons and canvas taps for all four camp previews, then restored the actual building. Checks compare progression fields, stock, crop positions, capacities and 5,476 collision samples per layout. Camp workers that ordinarily collect and spend goods are paused only in this isolated fixture.
- Opened the real timber hut door while the exterior showed the Stronghold, then saved and reloaded the real room with the preview cleared. Previewing a Stronghold on an unbuilt site didn't add a collision footprint.
- Existing wreck smoke covers the actual Hall preview, wreck-roof tap, no building progress change, reloaded actual art, and physical stairs under an overlapping sibling invite. Native iPhone/iPad Safari and the owner's own save are outside this test.

## Further development controls
This does not relocate buildings or turn the old device-local layout editor back on. To expand coverage without creating split layouts or doors that don't match their buildings:
- Treat authored Saltwick and editor-placed buildings as anchored objects first. Inspect exact door, footprint, residents' work/bed destinations and out-of-room return; carry the same anchor through each of them for any offline placement trial.
- Treat Brian's lodge and the grandparents' cottage as family-specific adapters; their lease and visitor-return IDs must remain stable. Treat Frosthold and Ember as linked physical exterior gates and independent room coordinates, not draggable sprites.
- Add an explicit isolated placement workspace with reset and safe dry-ground/overlap validation before offering coordinate adjustment. Existing persisted progression and player saves should not be a side effect of experimenting.
