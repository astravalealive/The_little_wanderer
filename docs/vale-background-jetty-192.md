# A Vale project can continue when the player switches siblings
Verification only: exact Patch 192 `e982c43a7b6224f62bfeaf4b660501697bc2f78e`.
The [browser proof](../tests/live/vale-background-jetty-192.cjs) creates a
disposable world in phone portrait and tablet-sized Chromium, with the exact
game engine pinned. It sets up the dry approach to the already-covered portal
cast, then uses the actual Stone Ships lesson, portal entry, Lake jetty choice,
sibling portraits, local save and reload. It does not simulate offline progress
with the game closed, open a second expedition, or access the owner's save.

In both layouts, Haigen reached work 3/15 before control switched to Inca
in Midgard. Reload restored the exact partial project and Vale position.
The unchanged game-frame callback advanced the offscreen project to 4/15
while Inca remained selected in Midgard. The harness then drove the same
background function in bounded 50 ms steps to reach completion without
waiting through every frame. Exactly one jetty finished, using 10 wood,
2 stone and 4 fibre, with no debit from Midgard or Inca's Vale stock.
A finished-save reload kept all eight deck water tiles walkable; open
water outside the deck stayed blocked. Haigen then returned to view in
the Vale by tapping his portrait and physically stepped from a dry
neighbour onto finished deck tile (22, 6) using the touch stick.

This closes the specific offscreen-building verification gap in the
existing between-realms and boat-building tests. No runtime, content, save
schema or public build change. Native Apple Safari remains untested.
