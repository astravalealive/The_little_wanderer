# Raven Studio: operating model

Haigen's World keeps its existing Canvas engine, shared repository and release process. The six Raven functions are review responsibilities, not six new services or a claim that six independent agents are running. They are used in the existing development cycle.

| Function | Responsibility | Evidence expected |
| --- | --- | --- |
| SENTINEL | Gameplay, input, collisions, doors and portals | Real entry-point browser actions, expected state changes, rejected invalid actions, dry return and save/reload |
| CARTOGRAPHER | World geometry, terrain, environment and infrastructure | Whole footprint plus entrance/approach, traversable routes, water/obstacle checks, ground-frame comparison |
| ARTIFICER | Nordic art, sprites, animation, effects and sound | Approved source/provenance, consistent scale/anchor/perspective, composited frames, device-aware effect and asset budgets |
| ARCHITECT | Individual character intelligence and autonomy | Local observation, actual needs/resources, bounded planning and memory, interruption/replanning, attributed learning and conservation across reload |
| ENGINEER | Rendering, simulation and mobile performance | Same-route before/after frame intervals and draw p50/p95, loading bytes, bounded allocation and reproducible settings; physical Apple measurements separate |
| GUARDIAN | Release, save integrity and security | Exact candidate and parent, full applicable gates, save and regressions, least permissions, deployment and independent live byte identity |

## One writer, one source of truth

- Follow [WORK_LOCKS](WORK_LOCKS.md), [TASKS](TASKS.md) and [RAPID_RELAY](RAPID_RELAY.md). Dot owns implementation, ChatGPT research and independent review unless a specific creator-approved handoff is recorded. Before editing, check main, latest deploy, issue #426 and active scopes. Record owner, paths, base, branch and expiry for overlapping work.
- Choose a small independently verifiable change. Name the primary role and one or two relevant reviews; do not create another tracker, six copies of the game, or a second release engine.
- Reuse existing code, art library, scripts, tests and workflows. A test failure remains a blocker until investigated. A green diagnostic rerun does not erase the original red; document the evidence and verify a corrected exact candidate before release.
- No external models, subscriptions, paid compute, credentials, arbitrary downloaded executable hooks or unrestricted character code changes. New services and creative departures require creator approval.
- No force pushes, automatic merging, uncontrolled deployment, personal data, or unapproved save resets. Validate disposable saves first. Keep authentic game observations separate from test fixtures and native-device claims.
- Record the outcome in the existing tracker and Raven issue, with a commit, tests and remaining limitations. Review-only work stays on a separate PR. Use [REVIEW_CHECKLISTS](REVIEW_CHECKLISTS.md) rather than new process paperwork.

## Upstream reference

The studio-role idea was reviewed against [Claude Code Game Studios at abc0de79](https://github.com/Donchitos/Claude-Code-Game-Studios/tree/abc0de79d6ceb0b5d7aa693945849b3937afbe6a) ([MIT licence](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/LICENSE)). These documents are original, project-specific wording. No upstream agent files, runtime, settings, hooks or templates are copied or installed. The existing Raven system remains authoritative.
