# Haigen's optional runtime 3D walk
Haigen has a freshly authored volumetric model, a 14-joint skin, floor-anchored
walk animation and separate idle clip. It uses the existing woodland movement,
collision, camera and saves. No part of the baked sprite trial is its geometry.

Open the usual game with `haigenMesh=1` in the query string. With Hands, use the
normal controls on dry ground near First Clearing. Tools, wading, interiors,
other outfits, and unavailable WebGL fall back to the current painted sprites.
Default play loads neither the mesh nor its renderer. The old sprite trial
stays on its separate flag. This does not change the forge or any other realm.

The actor draws a small transparent WebGL2 view and composites it immediately
in the existing depth-sorted Canvas 2D pass, below foreground objects, without
the static apparel cache. The walk phase follows actual distance travelled;
rendering never drives motion. Pigment is stored in the model's vertices.
The asset uses two material draws rather than a draw for each colour. The
bundled renderer uses the MIT-licensed Three.js 0.170.0.

Source is under `tools/haigen-live3d`. Run the model script in Blender 4.3
background mode to generate both the editable blend and the GLB. Bundle the
actor module with esbuild 0.25.12 and Three.js 0.170.0, with `--bundle --minify
--format=esm --legal-comments=inline`. Then replace the asset SHA query pins
and run `node tests/script-cache-contract.cjs --write`. The local Playwright
test uses `GAME_PROFILE_URL` on a disposable localhost instance. Native
iPhone/iPad Safari requires its own check; Chromium is not a performance claim.
