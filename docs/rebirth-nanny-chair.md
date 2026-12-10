# Rebirth: Big Nanny's approach to the carved chair

This is a regression fixture, not a gameplay or asset change. In a disposable browser context, load canonical `haigen.html?rebirth=woodland`. Stage a previously built chair at the authored dry hearth spot and put Big Nanny 220 world units away in ordinary safe daytime conditions. Do not stage a task or drive the actor after setup: the production routine chooses to sit, walks there, and then draws the existing front-facing seated pose. The chair is drawn separately.

On 390×844, 844×390 and 1024×768 Chromium, the fixture requires all four actual Rebirth side-walk frames, 220 units of dry movement, 166 unit render size and unchanged anchor offset throughout, and the final seated frame at the same anchor as the separate carved chair. The transition is checked against the real 10-unit arrival radius rather than assuming there is no last sub-step. The test can collect approach and seated screenshots with `REBIRTH_QA_OUT`. This is not a native Safari or personal-save test.

Run with the established browser dependencies and the localhost static game server. The Rebirth-only walk workflow also runs it after both independent side-walk fixtures. The current owner playtest and public game are unchanged.
