# P336 — keep the physical cavern exit on the tappable playfield

This repairs a real pre-existing touch issue found during P335 regression testing, not an image-loading defect. At the actual cave exit apron, 390×844 DPR1 P334 and P335 both projected the door to (195,808.44), behind the hotbar item artwork; the browser showed `rpg-item-art` at that point. On 1024×768 DPR1 P335 the exit projected to (512,706.13), also behind the hotbar. Actual taps did not leave; Interact still worked.

Only the cavern camera projection changes: fade in a lower-HUD reserve along the real bottom-centre exit approach. Preserve the same world coordinates, walking floor, exit range, horizontal camera and scale. Away from the approach, the old projection is exactly retained. The draw and screen-to-world tap share the same view function, including fractional and high-density devices. No room art, simulation, controller movement, inventory, saved data or doorway collision changes.

Real touch Chromium, both siblings at a validated dry entrance and a walkable synthetic exit apron; native screen taps physically enter and leave the cavern. The fixture uses the ordinary game route to open original room art, then positions the disposable guest on the actual exit apron to isolate the obstruction. These are not full physical iPhone/iPad Safari tests.

| Layout (CSS px) | Emulated DPR | New exit tap point | Browser target |
|---|---:|---|---|
| 390×844 portrait | 1 and 3 | (195,600.44) | game canvas |
| 1024×768 tablet | 1 and 2 | (512,486.13) | game canvas |
| 844×390 landscape | 1 and 3 | (422,167.46) | game canvas |

Haigen returned to dry (3712,618) and Inca to dry (3712,567), with no stale room or visit. P336's existing module/cache tests and new source-extracted geometry gate pass (portrait, tablet, landscape and 1920×1080 TV geometry). The gate checks unmodified horizontal projection, unmodified view away from the approach, smooth reserve and a finite usable exit point.

Run the existing free Playwright/Chromium suite against the locally served game:
`GAME_PROFILE_URL=http://127.0.0.1:8968/haigen.html CAPTURE_DIR=/tmp/cave-exit node tests/live/cavern-exit-touch-browser.cjs`. Optional capture saves real screenshots before exit. The physical Xbox controller and native Safari remain separate checks.

Visual review of the captured three layouts confirms the painted floor/rock boundary and the “Leave the cavern” action are visible above the reserved dark control area; the exit point is above the hotbar and joystick. The reserve only fades in on the actual exit approach. The screenshots are evidence, not a claim that the cave art itself has been redesigned.

The complete P335 delayed/failed-art, both-sibling entry, exit, remote workshop inspection, disposable save restoration and explicit preview regression also passed again at 390×844 and 1024×768 against P336. No image-loading behavior was changed by the camera.
