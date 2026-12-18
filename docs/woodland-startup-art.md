# Woodland startup artwork

The north trail/Knowledge Stone, ordinary woodland and Dev Kit placements never drop down to block trees. The special grove trees can temporarily use an already-decoded approved tree illustration at the same trunk and height. Ordinary bare trees, trees and firs use their painted atlas when no illustrated variety is available. The old procedural bush and fox renderers no longer run when their images are slow. Skölli's emergency second download is the same original approved animation atlas, not a placeholder.

The runtime shrub sheet uses the existing painted artwork and precomputed crop/berry coordinates. Collisions, berry eligibility, resource IDs and berry locations remain unchanged. The reduced transfer sizes refer to the two affected images, not the whole game download. Original authoring art is retained; it is not routinely loaded. To regenerate the derived artwork and metadata, see `.github/scripts/build_woodland_startup_art.py`.

This pass doesn't change the save format, movement or wildlife routines, and doesn't attempt to remove unrelated historic builds or all other biomes' legacy artwork.
