# Patch 220: The Wanderer’s trail rounds

The previous proximity check paused the merchant for as long as the player stayed within 85 world units. Standing next to the cart could hold him there even when his ordinary route said to leave.

The Wanderer briefly acknowledges a nearby player and then carries on. Opening his shop still holds him for the conversation. He retains the morning cart, afternoon trade stops, one saved position, the dawn walk, and the existing transaction records. Between trades he checks two dry woodland routes west and east of the cart. Heavy rain, blocked ground, and nearby threats can cancel an outing. He only reports a trail after he reaches its far bend; yesterday's report is not presented as today's.

No shop prices, supplies, blueprints, story requirements, collision geometry or starting saves are changed. This is the first distinct explorer/trader routine, not a new AI system for every resident. Future roles should vary by responsibility and appetite for travel instead of giving everyone the same circuit.

Tests keep a player beside the cart while the merchant both greets them and leaves, check both physical routes and return legs, check dry footing and bounded steps, hold an active touch-opened shop, verify a real food/seed/blueprint purchase, reload a trail report and an older trade record, and confirm heavy rain defers the outing. The touch fixture uses disposable storage.
