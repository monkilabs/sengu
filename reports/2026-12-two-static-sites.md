# Field report: two static sites

The first project to follow the manifesto (version 0.1) from its first commit. It shows that specs and tests outlive the code around them, and that a rule without a gate slips. It doesn't show that a unit can be deleted and rebuilt, because nobody tried.

*Somebody has since: [three of these units were deleted and rebuilt](2026-12-three-rebuilds.md).*

## What was built

Two interactive websites about science, for curious adults, in two languages. Each chapter is a journey past 3D pictures and ends in a minigame.

| | |
| --- | --- |
| Size | 17 chapters, 17 minigames, 26 units, 221 requirements |
| Code | 12,800 lines, without tests |
| Kept files | 6,400 lines: 26 specs, 22 contracts, 28 files of acceptance tests |
| Tests | 611 unit and acceptance tests and 229 browser tests before the redesign |
| Time | A little over eleven hours from the first commit to the last merge, breaks included |
| Written by | One model, Claude Opus 5.6, in several sessions. A person gave the brief, reviewed twice and wrote no code |
| Production | None yet. There is no backend and there are no accounts |

Two things make this an easy case. A static site stores no data, and the project was small enough for one session to know all of it.

## What each rule did

| Rule | Result | Evidence |
| --- | --- | --- |
| 1. The spec owns behaviour | Held, where a spec existed | Nothing in the kept files said how the sites should look |
| 2. Every requirement has an ID and a test | **Held** | Checked on every pull request: 221 requirements, no problems |
| 3. Specs name no language or framework | Held | Checked by reading, not by a gate |
| 4. Every unit can be deleted | **Not tried** | Every unit has the right shape, and none was ever deleted |
| 5. Generators before models | Partly | The repo and each unit's folder came from a generator. The 16 chapters after the first were written by a model from a shared component |
| 6. Each fact has one home | Held | The second site is content on top of four shared packages |
| 7. Gates are automated and only tighten | **Slipped once** | The coverage check was overridden once, for a package deleted on purpose. Nobody recorded that as an exception |
| 8. The writer doesn't mark its own work | **Slipped** | It held for the first 215 requirements. The six added later were tested by the session that changed the code |
| 9. Every change records its author | **Slipped** | Commits name the model. All 26 unit records are blank, because nothing fills them |
| 10. Every unit has a score | **Not done** | No tool, so no score. We measured the strength of the tests afterwards |
| 11. A new version must beat the old one | Not tried | It needs rule 4 and rule 10 |
| 12. Data outlives code | Not relevant | No stored data |
| 13. Production writes specs too | Not relevant | Not in production |

The list of exceptions in `manifest.yaml` was empty from start to finish.

## What worked

**The kept part outlived a rewrite.** After the first release the person asked for a different look. The redesign replaced nearly every picture, style and text:

| | Files changed | Lines removed |
| --- | --- | --- |
| Code | 101 of 195 | 2,864 of 10,616 (27%) |
| Specs, contracts and acceptance tests | 5 of 75 | 13 of 6,298 (0.2%) |

No contract changed. The old acceptance tests kept running against the new code, so the minigames, the navigation and the facts stayed in place. The sessions could see the old code, so this is a rewrite and not a rebuild.

**Tests written from the spec found real mistakes.** Separate sessions wrote them from specs and contracts, without the code. They found eight bugs that the writer of the code had missed. Among them: light bent wrongly far from a black hole, a result exactly 15% over par that earned one star instead of two, arrow keys that skipped the first stop, and two kinds of text that lost their "scientists still argue" mark.

**Those tests are strong, and the weak spot was in a spec.** Afterwards we ran mutation testing on the rules of 16 minigames and on two shared units: 1,000 small deliberate errors, checked with the acceptance tests alone.

| Mutation score | |
| --- | --- |
| Median of the 18 units | 85% |
| Range | 43% to 92% |
| Units above the 60% floor for standard risk | 17 of 18 |

The unit at 43% sorts galaxies by shape. Its requirement said that a wrong answer gets a hint about the picture, but not which hint. 25 of the 27 errors that no test noticed only changed which hint appears. A rebuild could mix them up and still pass. So the score found a hole in the spec that nobody had seen, without a rebuild.

Most of the other survivors were at the exact edge of a range, in an error message, or in a drawing. The seventeenth minigame is missing here, because one run of its tests takes two and a half minutes. The run used StrykerJS 10.2 on two processor cores and took half an hour.

**The test writer was the spec's best reviewer.** It reported where a spec had left out a number, a limit or a rounding rule, and the specs were completed from that list.

**Contracts let work run in parallel.** With the first chapter as the pattern and a contract for each minigame, 16 chapters were built side by side in under three hours.

## What didn't

**All green, and wrong.** The person who had ordered the sites rejected the look with nine points: too childish, too many fonts and colours, links that didn't look like links, a header that scrolled away, and more. No requirement was broken. The brief said "from about nine years old", which was a wrong reading of the request, and 17 chapters followed it. The person had commented on the first chapter and had asked for no more questions until the end. One more stop, to show that chapter again after the changes, would probably have caught it before 16 others copied it.

**840 green tests missed what one look found.** Opened in a real browser, one minigame had no pictures, and a two-line title pushed the start button off a laptop screen. An earlier change had deleted the pictures, and no test asked whether they loaded.

**Rules without a gate slipped.** Rules 8, 9 and 10 had no check behind them, and none was followed to the end. The spec-link check ran on every pull request, and that rule never broke.

**A gate without a way out taught the wrong habit.** The coverage check couldn't tell a deleted package from lost coverage. The merge went ahead on red, with a note in the pull request.

**Local tests weren't enough.** CI ran on slower machines without a graphics card, where one page froze. That became a requirement and a test.

**What we keep is mostly tests.** The kept files are half the size of the code. A spec has 26 lines on average, and 81% of all kept lines are acceptance tests.

## What changed in version 0.2

| Change | Because |
| --- | --- |
| New rule 14: a person approves the brief, the look and one finished example | All green, and wrong |
| Rule 4 now asks for a rebuild, with a gate and a date in `manifest.yaml` | 26 units and no rebuild |
| Rule 7 now says that every rule has a gate; a rule that can't be checked yet is listed as an exception | Rules 8, 9 and 10 slipped behind an empty list |
| New gates: separate test writer, rebuild drill, rendered result; blank records now fail | The same |
| Gates need a way to accept an intended drop, and an override is recorded | The coverage check on a deleted package |
| "Look and voice" is a document, and part of what is kept | Nothing described the look |
| How to write a requirement: name the number, the rounding and the edge | What the test writers had to guess |
| New section: what no test sees | 840 green tests and a missing picture |
| A low mutation score is read as a question to the spec first | The unit at 43% |

## What we still don't know

- **Does a rebuild work?** This is the claim everything rests on. The next step is to delete the code of a few units and let a fresh session write it again from the kept files.
- **Is it worth it?** Nobody built the same sites without specs, so there is no comparison of cost or quality.
- **Does it last?** One day says nothing about upkeep over months, several people, or a second model.
- **Does it work with data?** Migrations, accounts and payments are the hard part, and this project had none.
