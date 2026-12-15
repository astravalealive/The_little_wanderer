# Patch 188: sibling control across Niko's portals

The Vale HUD hid and disabled the other portrait. The engine also rejected
portrait input outright during the Vale and Álfheim visits. Both siblings
are now selectable from these realms. Selecting the other sibling parks the
expedition at its actual position, without using a portal or returning its
traveller to Midgard. Selecting its portrait restores manual control there.

Parked visits keep their realm coordinates, return anchor and individual
ownership in the existing save. A sibling already working in the Vale can
continue the existing planner with no controller input supplied. Outdoor
visitors otherwise walk a bounded local route and then make for their arch,
returning to a validated dry Midgard landing without moving the camera or the
sibling being controlled. A parked boat or Great Stump interior keeps its
position for manual takeover. Existing Midgard indoor and boat controls and
the independent Dunewatch Basin path retain their restrictions. One active
expedition slot; this does not add simultaneous portal expeditions.

The regression test taps real portraits with both siblings as visitor in
both realms; validates save and reload with the sibling still away; and
advances the normal background walk/return in 50-ms steps, checking dry
collision, no teleport and no movement of the selected sibling.

The existing Vale stock regression samples Midgard stock at the *actual
crossing*, not before the normal Midgard escort (which can spend supplies).
On the tablet diagnostic, wood/stone/twigs changed from 14/40/40 to 9/38/38
before crossing, then held during Vale work, reload and self-care.
