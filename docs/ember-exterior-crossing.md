## Ashen Span: the exterior lava crossing

The western lava river at Ember Mountain now has a basalt bridge with paved ramps, a stone apron, copper inlay and separate foreground parapet. Follow the branch from the existing Ashen Lands road at (5525, 2480), cross east at y=2486, then join the established Great Gate approach. The Magma Vault bridge is a separate indoor route.

The deck only exempts the open walking lane from the raw lava blocker, in world bounds x=6090–6220 and y=2457–2515. The lava bed, landscape rules, the eastern lava river, the two doors and all other collision checks are unchanged. The generated basalt clutter around the new road yields to it; no saved structures, character state, indoors geometry or art is moved. The crossing art is cached and only queued near its world bounds.

Local browser regression: `node tests/live/ember-exterior-crossing.cjs`. This exercises canonical game movement in tablet- and phone-sized touch-capable Chromium, including both directions, walking through the real Great Gate, deck/bank probes, old road overlap and rendered layers. This is not a native iPhone or iPad Safari run.
