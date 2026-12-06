# Saltwick Harbour Office
The original civic building, ID 280007, keeps its ID. Its sill moves modestly from (2489, 7705) to (2466, 7774)
to keep the full eastern road corridor open.
This one building is the proportions/readability reference for future
civic work, not a rescale of Saltwick. The original rest of the atlas is
still used for other building IDs and editorial copies.
- Low timber and daub, open doorway, narrow grounded plank apron, existing
  road clear. Original authored transparent art: 318×218 lossless WebP.
  The door sill, traversable approach and collision share the same anchor.
- The interior is a chart room, not an enlarged house template. Walking
  around the actual chart desk, chest and bench uses the same rectangles that
  draw them. Both siblings can enter and leave by touch or by walking. On short wide
  layouts the room is framed above the hotbar so the sill remains tappable.
  The chart on the desk is environmental detail, not a substitute for the
  existing world-map and sailing UI.
- One lazily built 512² cached room texture, replaced on lighting changes.
  No change to residents, skiff, frog assets, inventory, or save schema.
  Haigen writes a normal safe outdoor point, never a room coordinate.
  An ordinary game reload follows the established camp-start rule; this
  change does not add new position-resume behavior.

Development references are architectural materials and navigation principles,
not reproduced game art: Haithabu Museum reconstructed plastered-wattle
houses and plank trackway; Roskilde Viking Ship Museum working harbour;
Nintendo's developer discussion of top-down readability.

Local Chromium in portrait phone, landscape phone and tablet touch layouts:
`node tests/live/saltwick-office.cjs` (run against the local canonical HTML,
using the same Playwright and JSZip variables as the Saltwick suite).
Checks dry doorstep/grounds, true touchscreen target/roof/wall behavior,
physical joystick movement and collision, both exit methods, Inca, outdoor
save and ordinary reload. Native iPad/iPhone Safari remains to playtest.
