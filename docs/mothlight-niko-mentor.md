# Niko accompanies one builder
When the player watches a sibling work, Niko walks over to that builder and follows them toward the worksite. He supplies exactly the supported material deficit when nearby. The animation uses the same walking sprites and cast direction as in Midgard, but the Vale has its own saved Niko position, inventory and navigation. Manual takeover pauses work; Niko stays near the last worksite. Leaving through the arch does not touch Midgard’s inventory or Niko’s position there.

Old Vale saves place Niko at his hearth-side spot; new saves remember a safe position. Builds cannot finish over Niko or an inhabitant. Focus is retained across reload, and one focused job pauses after completion without starting another. Unsupported plans remain archived. This does not extend the building catalog or supported materials.

Tests: the module tracks actual tiles and exact supply. The canonical Chromium round-trip test witnesses movement and nearby supply, retains focus across two reloads, finishes the independently chosen project, and returns through the arch for both siblings.
