# Operation Rebirth: Central Woodlands
The first playable environment pass covers a feathered corridor from woodland camp toward the Forgotten Landing and the visible lake edge. The default renderer remains intact. Use the branch locally; nothing here is for main or production deployment without creator visual approval.

- Ground: world-fixed patches of quiet moss and warmer clearings, restrained leaf clusters, and original path-edge detail.
- Light: tree shadows drawn from existing visible trunks, with one consistent direction and a softer night response. A shared stamp caps the added work; no new asset download.
- Water: small moving surface highlights in the original lake clip beneath lily pads and wildlife. The depth, collision, ecology, and boats are unchanged.

The effect is opt-in: serve the checkout on localhost and open `haigen.html?rebirth=woodland`; open the same page without that query for comparison. Use a separate local browser profile, not a live save. The rest of the same game plays normally. Existing art, geometry, pathfinding, characters, sprites, save schema, and gameplay are not replaced by this layer. Native iOS performance and the style of buildings and characters remain for future milestones.

For repeatable coverage: `npm install --no-save playwright-core@1.56.1 jszip@3.10.1`; run the local HTTP server at port 8886 and `node tests/live/rebirth-woodland-browser.cjs`. This runs actual boot, approach taps, physical entry, reload, dry exit, and hundreds of unchanged collision and water probes for phone and tablet Chromium, comparing the two modes. Set `REBIRTH_QA_OUT` to save the day/night camera captures. Only use original visual work; no reference assets are included.
