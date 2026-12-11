# Ember Mountain production interior repaint

Patch 137 replaces the old brick-and-block presentation in the actual game's Gatehall, Great Forge, Ore Stores, Stonecutters' Hall, Pilgrims' Rest, Mess Hall and Bunkroom. It reuses the project's hand-painted architecture, furnace and furnishing plates, anchored to the exact live map. Room-specific natural stone is clipped to the old floor; the carved facades remain outside its footprint. Timber and iron have distinct edge/shadow treatments. The lava uses an irregular slag rim, directional highlights and drifting crust within the existing blocked sluice; reduced-motion freezes those highlights and removes embers.

Only the canonical interior uses this painter. The isolated Forge review retains its own renderer and layouts, and the live art is requested only on interior entry. Three pinned images feed one 1.5× cached Canvas backing. The pre-existing presentation is the fallback during load or if the assets fail. Actors, entrance positions, collision, props and inspect points, dwarf duty, trade and saves are unchanged.

The live browser fixture checks all seven rooms in portrait, landscape and tablet layouts and confirms on-demand texture loading, bounded lava motion and static reduced-motion output. Existing interior, doorway, production and trade tests cover the gameplay, not Safari performance.
