# Resident-led construction: approval and first site survey

Development-only code, not part of the browser runtime or current release. No live structures, resources, collision, save keys, or torch behaviour change. No standalone game or demo.

## Tested approval loop

A trusted catalog supplies exact art, footprint, materials and work stages. Only a resident at a safe, permitted site with a measured need can offer it. Opening the preview is read-only and checks physical reach of the supply pile. There is no countdown. Declining does not spend stock and rejects the same visible design even if its identifier or cost changes. Approval rechecks need, access, permission, occupancy and live stock before returning one atomic book-plus-stock update. Stale actions and repeated work stages fail closed. Work waits while the assigned builder is unavailable or the site is unsafe and resumes from saved progress. Invalid/unknown records are not overwritten by this module.

Run `node --test development/resident-proposals/approval.test.cjs`. These are fixtures, not live approvals. In the game integration, read the current book and stock on every click, commit them together under the existing save lease, and stage meshes, passability and return paths from the same geometry. Specify safe abandonment/refund and version migration for already approved work before enabling live saves.

## Eastern river map check

At the old false ford (4341, 4016), Chromium sampled two clear, dry bank pads just east and west of the river; the 108.4-world-unit channel itself is blocked. The two test pads are 164.4 units apart. The survey found routes sampled against the live walking masks from both pads to the existing Stoneward Bridge: 688.3 and 537.1 units respectively, plus the 272-unit authored bridge crossing. These are traversable sampled segments, not a played journey, and not an optimal path claim. Nothing is moved at Stoneward, Riverwatch or Old Timber Crossing. Reproduce with `survey.cjs` against a localhost game using the existing Playwright dependencies.

The site is a candidate, not commissioned. Do not enable it until a resident has an established reason to use both banks, the land/use rules allow it, the final deck and approach geometry are tested both ways, and approved painted art is available. No old flat crossing graphics are reused for new construction. Carry stakes and a visually stacked supply pile from the established survey style. Tapping that pile should show the actual preview and only commit after explicit approval. Until then the existing dry route remains the route. Kev's independently placed torches do not participate.
