# Wolf Fang: guardian redesign and animation (P199)

Wolf Fang remains the named camp-allied guardian of Grandad’s Knowledge Stone. The regional wolf pack, guard damage, targets, territory, rewards, and collision are unchanged. His defensive repel still happens at the same gap and cooldown. The new attack pose shows the short follow-through without chasing the retreating target.

The two generated art sheets supply one 768 × 1728 transparent WebP: 36 cells (192 × 192, four columns, nine rows). All frames share a common ground anchor and one scale per art sheet, with a small lift for airborne poses. West mirrors the side art; north and south have their own walking, running, defensive and feeding poses. The artwork is loaded once and uses one image draw per frame. The P198 atlas loads only when the new art cannot load.

| Rows | Poses in column order |
| --- | --- |
| 0 | watching, muzzle dip, left-contact walk, right-contact walk |
| 1 | gather, suspension, reach, landing |
| 2 | crouch, defensive lunge, landing, recover |
| 3 | two side eating poses, two side sleeping/breathing poses |
| 4 | front idle, front walk, rear idle, rear walk |
| 5–6 | four front and four rear running phases |
| 7 | front crouch, front lunge, rear crouch, rear lunge |
| 8 | two front feeding poses, two rear feeding poses |

When the area is quiet after dark, he can doze at his existing dry post. The threat scan stays active and takes priority over resting and feeding. The Knowledge Stone panel offers **Feed Wolf Fang · 1 raw meat** if the selected sibling is close to him with raw meat in their own pack. If Inca has no raw meat, she can instead select a button explicitly labelled for Haigen’s pack. Feeding uses exactly one item from the named source and does not alter hunger stats, relationships or the save schema. Eating, lunge follow-through and sleep poses are transient.

The guardian animation browser test checks all 36 distinct padded frames, directional selectors, the real feed action for each sibling, exact debit through save/reload, and the guard scan waking a dozing wolf to repel an intruder. The existing Stone test retains the original dry guard walk and memorial checks. The previous appearance test forces the new art to fail and exercises the older fallback.

Release playtesting also reproduced an existing wreck tap collision: when Inca stood behind the exact stair target, the invitation capture consumed the door tap. A precise camp door sill now takes priority only in that overlap. The preview test intentionally places Inca at the foot of the wreck to make this regression deterministic.
