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

## Detailed pixel-art replacement

The beavers and otter now use an original six-cell atlas with layered fur,
per-species silhouettes, independently drawn extended strokes, a smaller
kit and a dedicated otter carrying a fish. The six 120 × 58 cells share
a centre anchor, use a normalized transparent edge and ship as one
cache-stamped PNG. The previous art is a fallback during image loading
or in case the atlas cannot be decoded. Habitat, wakes, movement,
underwater opacity, feeding, player controls, terrain and saves are
unchanged. The browser test verifies that the game actually paints the
shipped adult, kit and fish-carrying cells rather than only the fallback.

## Directional beavers and shore gait

A side-view animal is no longer rotated to follow its path. Drawn front,
side and rear views (with the side mirrored) keep the beavers upright,
using separate two-frame paddle and footfall cycles. The small kit
uses the same directional art at a smaller scale.

A continuous local loop carries the family along the river and onto
the dry bank. The engine checks the actual river edge to select each
animal's gait, so swimming water wakes do not accompany dry walking.
The lodge, player collision, lake routes, existing fish and otter
behaviour, ducks, and saves are unchanged. The browser test verifies
the actual atlas, both gaits and the lack of any sprite rotation.

## Otter direction and dry-bank gait

The fishing otter now has drawn forward and rear swim/carry views, plus
the existing side swim and catch art (mirrored left). No otter sprite is
rotated; only the water wake can rotate. Separate two-step walking
poses cover all four directions. After eating, the otter takes a short
unobstructed bank route and returns to water before hunting again.
The pose switches on the real water boundary rather than animation time.
No change to the catch count rules, lake geometry, rafts, ducks, beavers,
frog behaviour or save format.

## Otter waterline

A surfaced otter shows its muzzle and upper back; its tail and lower body
remain blue-green below the surface. On a dive, these exposed areas ease out
and only a muted underwater silhouette and a few bubbles remain. Surfacing
with a fish lifts the head and leaves the tail in the water. Lily pads render
in front of the swimmer. The same upright footfalls are used on dry bank.
This changes presentation only, not how many fish are removed or when.

## Lake stock and local accounts

The Great Lake nursery hatches clutches in safe eastern shallows. Fry mature
into real shoal members and count only at recruitment, up to 128 individual
fish and 24 shoals. Smaller stocks can produce clutches sooner; active
clutches cap at six and predators leave at least 52 free-swimming fish. Both
the otter and ospreys take one real fish per successful catch. Saves carry
shoal membership, nursery ages and the remaining clutch timer. Older saves
without stock data initialise the default shoals once; deliberately empty
stock stays empty. Individual swimming paths are not saved.

The Discovery Journal’s Great Lake wildlife count shows live shoal stock,
nursery clutches and new recruitment, predator and rod totals. In the Great
Lake, reeling in removes precisely the landed fish from actual shoals and
leaves 24 fish as breeding stock. The cast and visible float belong to one
water point, so walking to the river cannot reel in the lake bite. Rivers,
fen and sea have separate catches. Autonomous fishing skips depleted stock
instead of camping on an exhausted shore.
The Ore Stores tally shows the existing tracked Ember player trade totals,
gold and hinge stock alongside provisions. Saltwick and other merchants
are not presented as closed-economy accounts.

## North-bank oak

The leaning oak beside the raft materials keeps its original identity,
oak art and harvest history. It has an authored foothold on dry land so
the procedural scenery pass cannot nudge it back into the shallows.
The canonical shoreline test samples the actual sprite's opaque roots
against the waterline and checks that the footpath remains clear.

## Otter excursions

The otter still fishes near its home bank and walks ashore between catches.
It also makes regular longer swims to the centre and other cleared basins,
tracing verified water corridors instead of teleporting or cutting across
the osprey island. It can dip below the surface in the deeper stretches
without taking a fish, resumes its visit if it passes out of the camera's
view, and returns to the bank between trips. This does not change the
fish ledger, predator floor, or frog and duckling habitat.

## Multi-day fish balance replay

`node tests/great-lake-balance.cjs` accelerates the canonical nursery and
osprey clocks, actual otter strikes, rod removals and shoal save rules in a
compact wet-habitat fixture. One game day is 20 minutes of active game time.
The replay includes a saved-stock rehydrate after day two and verifies the
census identity at every step: initial fish plus recruitment, minus exactly
the fish landed or eaten.

- With two successful fishing visits per day and both predators active,
  the replayed shoal finished days one to five at **63, 64, 64, 62 and 60**
  fish, never dropping below 59.
- Starting at the 24-fish rod reserve with no further fishing, the shoal
  reached 60 by day two and finished day five at 67 with predators active.
- Any available bite reeled in every six seconds is an intentional stress
  case: stock stopped dropping at 24, the rod stayed closed between
  recruits, and the predators had very few catches until pressure eased.
- A quiet run reached but did not exceed 128. A deliberately empty save
  stayed empty; saves at the rod reserve retain breeding stock.

No rates or gameplay were changed. This covers accounting and the timing
of regeneration in a simplified habitat, not full-map fish movement,
predator visibility, habitat changes, or multi-day device playtesting.
