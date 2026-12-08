# Main-game stability checks
The playable game is the canonical Pages `haigen.html` entry. A patch query is a cache-buster, not a separate build or a separate saved game. A browser save belongs to its site and browser profile. A blank profile, private tab, or different device is not evidence of a rollback in another profile.

Before promoting a branch:
1. Check the current main commit, the actual Pages deployment, and the active work in Raven #426. Put the candidate on a separate branch based on that exact main. Do not force-push or skip red checks.
2. Run module, cache-contract, and gameplay regressions. Include fresh/older saves, stranded-camp rescue, night rest, dry-land and water traversal, chat-history ordering and legacy memory, model-error fallback, and tested new features. Check existing saves after a reload, not only the first session.
3. New user-visible progress must survive an actual save and reload. Report Chromium viewports as Chromium and real iPad/iPhone Safari separately. A successful gateway health endpoint does not prove authenticated model replies.
4. Fast-forward main only after exact candidate checks pass. Confirm the exact Pages job and compare the public HTML, manifest and hashed engine/UI/gameplay assets to the commit before giving out a link.
5. Never replace a red release with an older snapshot as an ordinary publish. If an emergency rollback is necessary, preserve the newer release reference, confirm its save compatibility, and name the affected changes. Do not clear a user’s saved data to fix a code issue.

In Haigen’s chat, stored dialogue is not canonical memory. Older replies that conflict with the story stay in the transcript for continuity, are identified as obsolete, and do not become new reasoning evidence. Local conversations and normal game behavior remain available if the optional private gateway cannot get a model reply.

Retired standalone V542–V553 playable links now redirect before an archive engine can open the current browser save. Forge, troll and Ember engineering review entries use isolated storage and are not public release alternatives. Close already-open older game tabs when updating; a pre-fix engine already downloaded into a tab cannot gain the new save guard until it is closed or reloaded.
