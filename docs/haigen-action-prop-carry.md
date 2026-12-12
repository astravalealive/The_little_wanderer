# Match carried tools to the action sprites

The old carry icons were temporary. The axe, pickaxe, shovel, net, spear and slingshot now use silhouettes and painted details isolated from Haigen’s approved action sheets. The rod uses the painted fishing cast art with its reel, line and float. The torch uses the approved lit torch art. Their grip positions come from the original Hands frames; a short layered wooden haft joins the item through the original hand. No baked faces, feet, sleeve or other character pixels were imported from the tool sheets.

The standard Hands standing/walking body, existing action poses, tool behavior, wet outfits, active fishing line, saves and controls remain in place. Other items without an independent painted action prop keep their existing carried shapes.

Rebuild with Pillow: `python tools/haigen-carry-action-props.py assets/haigen-carry/action-props.webp /tmp/haigen-carry-grips.json`. Verify source crop/mask yields only the prop. Update the runtime pin when the atlas changes, restamp with `node tests/script-cache-contract.cjs --write`, and run `tests/live/haigen-hands-carry.cjs` over the actual game page. The test compares pixels away from the short haft attachment and at the original knuckles, and checks matching .webp art is drawn for all eight painted props.
