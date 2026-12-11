# Companion review: jobs 061–063

Static review of engine blob 93aaf8640ee024a25231d9fe4283f77be882948e. Exact private tracker wording not independently retrieved; scope inferred from RAVEN-008. Existing siblingExpedition, partyEligible, endSiblingParty, siblingExpeditionTick and haigenPartyTick already provide two-person autonomous outings, progress timeout, danger checks and shared harvest. Preserve these.

## Proposed acceptance checks
1. Player chooses an eligible nearby companion, with clear accept/refuse reason and dismiss action. Start with Inca; avoid expanding to other NPCs until tested.
2. Separate explicit companion intent from random autonomous expedition; existing partyEligible requires autonomy and Haigen control, so do not simply reuse it unchanged for manual follow.
3. Single active party owner; cancel or suspend autonomous chores and release reservations on join. On dismissal clear only party-owned targets, restore normal needs-driven behavior.
4. Follow using actor-specific walkability and bounded route recovery; wait when separated, never teleport across water or solids. Test narrow doors, shoreline, obstacles and controller/touch movement.
5. Hunger, injury, danger and fatigue take priority; communicate departure or refusal. Define room/raft/skiff behavior explicitly; safe dismissal is acceptable initial scope.
6. Prevent duplicate rewards and double harvest: existing shared harvest grants two berries to each sibling; verify resource yield and inventory limits. Record success only on actual arrival/collection.
7. Save/reload policy: either persist stable companion identity and safe positions or explicitly end party on reload; no stale route objects. Existing siblingExpedition is transient.
8. Test manual/autonomous mode switch, repeated invite/dismiss, interrupted outing, blocked path, danger, reload and unchanged solo/sibling behavior. Real iPad Safari remains a separate acceptance gate.

No game source edits, no runtime tests, no deployment. Dot owns implementation. This draft is a single genuine handoff pilot per RAVEN-007; do not merge or create reciprocal wake loops.
