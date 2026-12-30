# Ironside mystery: evidence dependency map

This is the implementation map, not new narrative or a walkthrough. Each sibling owns their own observed knowledge. The existing quest stage is not advanced by any of these optional discoveries. A camera pan, another sibling's experience, a conversation assertion, or a route goal is not firsthand evidence.

| Evidence / presentation | Actual prerequisite | Writes or reads | Not a prerequisite |
| --- | --- | --- | --- |
| Starting family memory | Authored family canon before gameplay | `HaigenFamilyStory` read-only answers | Amy, strap, ledger, crash explanation |
| Amy's promise | Active sibling actually reaches and talks to Amy outdoors | `familyAmyMeet[who]`, respective memory, save | Strap, ledger, family search schedule |
| Known torn strap | Awake, active sibling outside and within authored 68-unit range | `ironsideTrailClue[who]`, firsthand `dadTrail` memory, save | Amy meeting, ledger, other sibling's memory |
| Salvage ledger | Active sibling reaches the actual ledger in the keep and uses its action | `frostholdLedgerSeen[who]`, save | Strap, Amy meeting, other sibling's memory |
| Combined lead text | The **same** sibling owns strap and ledger | `frostholdLedgerReading` derives text; no saved inference flag | Order in which both are learned |
| Private interior presentation | The active sibling is physically in the existing cells and personally owns both clues | `drawPrivateCellResident` reads both flags; no automatic plot-stage or fate write | Other sibling's flags, merely viewing the exterior |
| Search party option | Existing camp, daytime/needs/safety, actual promise by at least one sibling, at least one unobserved strap | `familyTrailSearchDay`, temporary routes; arrival invokes actual perception | Prior ledger or successful search |
| Report witnessed strap to local family member | Firsthand `dadTrail` memory; both present, safe, close enough; no duplicate | `residentAI.share` records attributed information | Firsthand discovery by recipient (never credited) |
| Forgotten Landing tracks → optional follow-up | Actual local track inspection → actual nearby Amy meeting and conversation | `landingTracks[who]` changes from `seen` to `told`; journal | Strap, ledger, combined lead; no forced mystery progression |

## Directed edges

```text
physical Amy conversation ──> individual promise
physical approach to strap ─> individual strap ─┐
                                               ├─> combined lead (read only)
physical keep ledger read ──> individual ledger ┘
                           both + actual cells ─> private interior presentation
promise + camp conditions + missing strap ──> search route ──> actual strap approach
firsthand strap + real local meeting ──> attributed report (not firsthand strap)
local tracks observation + Amy introduction + local talk ──> optional tracks follow-up
```

The graph is acyclic: the search route is an optional **way** to encounter the independent strap, not a cause of its observation flag; its missing-strap condition retires the optional search, not the source. The combined lead is a presentation derived from two facts, not a separate prerequisite for acquiring either one. Neither clue identifies where Dad is, which person carried the salvage, or what caused the wreck. The starting canon and both siblings' knowledge gap remain unchanged. Do not make an optional inference a mandatory gate for one of its sources.

## Regression coverage

Retain `fresh-ironside-opening.cjs` (fresh Day 1, actual joystick/interaction, both Amy/strap orders, independent save), `family-story.cjs` (truthful recall and actual introduction), and `frosthold-touch-doors.cjs` (physical doors, remote refusal, active sibling only). The regression suite adds actual strap↔ledger order coverage on independent phone and tablet profiles for both siblings, with ordinary reload and no false evidence transfer. The fixture may place actors at dry entry approaches to avoid an unrelated cross-world traversal; it must not set clue flags, infer a meeting, or call a fake discovery. Movement and the ledger action must be real trusted input. The independent Amy introduction test checks both siblings in opposite orders on phone/tablet from a dry local starting point; it observes the real named action, exactly one individual memory and ordinary reload, and rejects advance knowledge or credit to the other sibling.
