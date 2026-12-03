# Álfheim: Lightleaf Terrace

The existing Great Stump and its four Midgard elves stay in place. Enter the stump with Haigen or Inca, go around the south side of the table, and walk left into the small root arch. It leads to a separate stream terrace. Keep to the footbridge, look for the pale leaves on the far bank, and walk down through the same root landing to return. The existing stump's north passage and ordinary exit remain separate. Camera-only visitors cannot cross.

Lightleaf is a local observation, not a harvest or a quest reward. Use Collect next to the plant or the terrace keeper to learn where it grows. Only the active sibling receives that observation, once. It is retained in the journal and in a sibling-specific saved field. The other sibling does not automatically know it. Teaching the fact to the other sibling and using it to choose different future routes remain separate jobs.

The terrace allocates one 960 × 640 painted canvas while active and releases it on return. The Midgard camera and simulation do not run beneath the terrace. The crossing adds a validated, optional visit record: older saves use the unchanged Midgard defaults. While visiting, save/reload resumes the active sibling at a valid terrace position. Walk back to the root on the near bank to leave. Saving immediately after the crossing back resumes in the Great Stump, not at camp. The regular map is still Midgard; it does not send characters between realms. The Ember exterior playtest is unchanged.

## Checks

- `node tests/alfheim-terrace.cjs` covers both siblings, bridge reachability, collision, invalid visit records and physical return.
- `tests/live/alfheim-terrace.cjs` covers the regular game's real stump entry, directional crossings, touch observation, reload and return for Haigen and Inca.
- Native iPad Safari is still awaiting playtesting.
