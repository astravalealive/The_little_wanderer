# Great Lake wildlife: first family and fishing pilot

The lower mountain-fed river has one beaver lodge, three gnawed-bank
signs and three animals (two adults and a kit). The family comes out
around dusk and towards dawn. An adult sometimes carries a branch.
The lodge and signs are original cached pixel art. They introduce no
collision, change no water levels and do not alter the existing crossing.

A lake otter patrols the shallower eastern reach, dives after an actual
fish and surfaces with its catch. It takes a single fish, leaves schools
of four alone, stops fishing at the population floor, and waits between
catches. If a targeted fish is lost to an osprey, the otter must find
another. Prey and otter pursuit are runtime state, not new save fields.
This does not affect the player's fishing inventory or existing frogs.

Unit checks cover the river corridor, clock, real fish removal, cooldown,
stock floor and stale targets. The canonical browser check stages only
the camera and daylight, then observes the authored lodge and a real
shoal capture. Additional raft and lake encounter regressions are run
before release. Native iPad and iPhone Safari are not claimed.

A dam that affects water levels or routes, and the reindeer and seal
habitats, are later slices rather than part of this release.

## Sprite polish

The swimmers now have separate silhouettes and three cached tail poses
each. Beaver adults have broad shoulders and a flat dark paddle tail;
the kit is clearly smaller. The otter is slim with a tapered tail and a
pale throat, with a lifted head pose for the caught fish. The bank props
and all animal movement, feeding, and save rules are unchanged.

The canvas frame check verifies distinct art, clean transparent margins
and a consistent frame anchor. A canonical landscape playtest also
captures the family and fishing otter in the actual river and lake.
