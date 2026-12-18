# Firsthand woodland sight

Amy's wolf notes and the siblings' existing outdoor perception now use the character's world position and facing rather than a distance-only list or the player's camera. Nearby side and rear awareness, a shorter unlit range at night, tree trunks, large rocks, and camp building footprints affect that view. Water isn't a wall. This is local game logic; no new network calls, required services, or save fields.

Amy checks the view before her existing safety routine can interrupt her. She can now record a real, visible hostile wolf in her usual diary without recording a wolf she cannot see. The existing movement safety net still protects her independently of what she can report. This does not change what a player can see on screen, animal alliances or combat. Inca uses visible landmarks when choosing a painting subject; the art and rendered-canvas capture path are unchanged.

The disposable-save browser test checks a real woodland tree with walkable ground on both sides, facing away, night range, an open daytime sighting, a solid longhouse, camera independence, and the original diary format. It exercises the actual resident tick, not a separate simulation. Run `node tests/live/woodland-sight.cjs` against local Chromium. Native Safari and personal saves were not tested.
