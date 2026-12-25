# P355 — remove measured renderer waste without changing presentation

The former ground-patch pass allocated 410 objects, iterated every one on each outdoor draw and always skipped painting because its predicate was `expandedRegion(x,y) || !expandedRegion(x,y)`. The region lookup is deterministic and has no writes. Remove the retired pass, keeping all actual painted terrain, landmarks, floors, layering, geometry and simulation intact.

The legacy HUD assigned the identical weather title, health text node and accessible health value each draw. Inca's existing 250 ms presenter similarly rewrote four unchanged accessible values. Compare the actual DOM value before making each of these writes. Changed values still update on precisely the same draw/throttled update; fractional fills, colour, visible layout, controls, needs, poisoned/rescue indicators and saved state are unchanged. No caching of the simulated state itself.

## Evidence
Read-only baseline P353: both 390×844 DPR3 and 1024×768 DPR2 Chromium contexts, 24 actual paused-world renderer calls per layout. Identical HUD values before/after; 24 title attribute + 24 health ARIA + 24 health text mutations per layout. The unused ground array held 410 objects (9,840 dead loop visits over 24 draws). The same visible UI and actual critical-state updates are mandatory on the candidate.

Existing HUD contrast browser regression now also observes 24 actual unchanged draws and refreshes of the real Inca presenter, verifies zero redundant target mutations and zero retired ground entries, and checks changed critical health, hunger/energy, poison, resting, rain title, resource value and all four Inca fill/ARIA values. Existing day/night/critical/sibling contrast and landscape touch clearance remain required. Native Apple frame rates and the owner's save are not measured by these tests; no FPS improvement is asserted from the cloud browser.
