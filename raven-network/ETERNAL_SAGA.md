# Operation Eternal Saga

Creator-approved strategic direction: gradually make messaging through Huginn and Muninn the primary way to experience Haigen's World. Characters live independently, ask for guidance, negotiate requests and generate an ongoing saga through actual simulated events. Preserve manual controls for testing and optional play; do not remove them now. Keep current companion batch and stability work intact. No new costs, no frog changes.

## Proposed rolling implementation sequence
1. Audit existing raven inbox, reply handling, character goals, memories and offline simulation; reuse existing systems.
2. Add typed message intents (ask, suggest, encourage, warn, request, decline), explicit target, stable ID and delivery status. Treat player text as untrusted data, never executable code.
3. Characters assess requests against needs, safety, knowledge, abilities and preferences; accept, defer, negotiate or refuse with grounded reasons. Never claim completion before world-state evidence.
4. Connect accepted requests to existing task scheduler; cancel/expire safely; prevent duplicate actions after reload.
5. Add persistent per-character fact memory and bounded event chronicle; only record actual events and delivered knowledge. Keep provenance, deduplicate, migrate old saves.
6. Generate outgoing raven messages from meaningful events and unresolved needs; rate-limit and group routine updates. Preserve distinct voices, no fabricated discoveries.
7. Add Guardian mode (message-first, optional manual override) and Watcher mode (observe, camera follow, pause); keep Adventurer mode intact. Test touch and controller.
8. Build bounded offline catch-up using deterministic simulation and elapsed time caps; summarize simulated outcomes, avoid claiming continuous execution while browser closed. No paid model calls required for core mechanics.
9. Prototype emergent story arcs using causal event chains: need -> decision -> action -> consequence -> memory -> new goal. Use authored lore and safety constraints, not unrestricted code generation.
10. Expand to settlements, evolving relationships, ecology and long-term history only after core loop verified. Generational aging and permanent loss require separate creative approval; do not introduce irreversible family-character outcomes by default.

## First vertical slice
Haigen asks for advice about exploring; player suggests visiting elder; Haigen evaluates readiness, accepts or defers, travels using existing navigation, learns an actual fact from elder, sends evidence-based raven report, and remembers it after reload. If blocked or unsafe, report failure honestly. Inca can receive independent requests. Test duplicate delivery, refusal, interruption, offline/reload, old saves, no network and no paid AI. Existing autonomous chores and manual control must remain working.

## Ownership
Dot implements and tests in normal batches; ChatGPT reviews and designs. Incorporate into rolling tracker after current work, prioritizing message-to-action-to-evidence loop over new content. Draft advisory only; no live source changes. Do not create reciprocal wake loops. Real iPad Safari verification remains separate.
