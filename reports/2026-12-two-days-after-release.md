# Field report: two days after the release

What happened to the pilot once somebody used it. In the 51 hours after it went public it got 18 more pull requests and a third website. All tests were green at every merge, and the person who had ordered the sites still found nearly everything that mattered.

It continues [two static sites](2026-12-two-static-sites.md) and [three units deleted and rebuilt](2026-12-three-rebuilds.md).

## How it grew

| | At the release | Two days later |
| --- | --- | --- |
| Websites | 2 | 3 |
| Chapters, each with a minigame | 17 | 27 |
| Units and requirements | 26 and 224 | 37 and 320 |
| Code, in lines | 13,200 | 19,700 |
| Specs, contracts and acceptance tests, in lines | 6,500 | 8,900 |
| Texts in two languages, in lines | 4,900 | 11,200 |

From opening a pull request to its merge took 19 minutes in the median, most of it browser tests. Every merge published a new version by itself. One model wrote everything. A person asked, looked and said yes or no.

**The third site was cheap.** It added 7,000 lines, and fewer than 120 of them went into the packages that the sites share. The chapter, the 3D stage and the minigame engine were units with contracts, so eight new chapters were mostly content.

## Who found what

The finished units gained 16 requirements in these two days:

| Where it came from | New requirements |
| --- | --- |
| Something the person said after using the sites | 13 |
| The rebuild of three units | 3 |
| A failing test, a tool, or a review by a model | 0 |

What the person said was never that a requirement was broken. It was "the scrolling is odd", "the footer looks misaligned", "you don't explain at all why it was so hard". No requirement had mentioned any of it. That's what rule 13 is for, and it had only spoken of incidents.

The checks did their part in another way. The browser tests found two real races, which failed in 5 of 24 runs before the fix and in none of 60 after it. The coverage gate stopped a merge because a shared page had no tests of its own.

### Three that say something about the method

**What, and never why.** The person asked why a famous invention had been so hard, and the chapter about it didn't say. Most of the other 26 had the same gap. The approved example had been judged by its look, and every chapter had copied its way of explaining too. It's the same mistake as in the first report, one level deeper. The third site, finished two hours before, had just copied it eight more times.

**Five screenshots, 126 scenes.** The person sent five pictures of text running into illustrations. We could have fixed five places. Instead a test now measures every scene, in both languages and at six window sizes. 68 of 126 scenes had to move. Later that day the test stopped a new scene by itself.

**Online, and nowhere to be found.** A new section was published, checked on the live site, and reported as done. The answer was "I can't find it on the real website". The check had opened the section by its direct link. Nothing on the start page named it.

## What each rule did

Rules that aren't listed did what they did in the first report.

| Rule | Result | Evidence |
| --- | --- | --- |
| 2. Every requirement has an ID and a test | **Held** | Checked on every pull request |
| 4. Every unit can be deleted | Tried once | One drill on three units, none since |
| 7. Every rule has a gate | **Slipped** | Rules 9 and 10 still have none, and the list of exceptions doesn't mention them. The project's file still named version 0.1 of the manifesto |
| 8. The writer doesn't mark its own work | **Slipped**, and written down as an exception | Everything new was tested by the session that wrote it |
| 9. Every change records its author | **Slipped again** | All 37 records are blank. In 13 of 19 merges the commit trailers ended up where Git doesn't read them |
| 10. Every unit has a score | Not done | |
| 13. Production writes specs too | Held, beyond its wording | 13 of 16 new requirements |
| 14. A person approves what tests can't judge | Held for the look, not for the content | 27 chapters rewritten |

Version 0.2 had said in plain words that blank records were a problem and that the job which fills them must exist first. Nothing happened. **Writing a rule down more clearly doesn't make it hold.** So this version has less advice about records and [a script that fails without them](../templates/check.mts). It fills all 37 with one command.

## Did it matter that one session wrote code and tests?

Rule 8 had slipped for ten minigames, so we could compare.

**Mutation testing doesn't see the difference.** The same tool and settings for both. The 15 older games were measured for the first report. We measured seven of them again, and six had the same score:

| Who wrote the tests | Units | Median | Range |
| --- | --- | --- | --- |
| A separate session, from the spec | 15 | 85% | 43 to 90% |
| The session that wrote the code | 10 | 89% | 83 to 97% |

A high score says that the tests hold the code in place. It can't say that the code is right.

**So we wrote the rules of those ten games again,** from their specs and contracts, without opening the code or its tests. Then both versions judged the same inputs, wherever possible every input there is. 76,240 checks, no difference.

Here the slip cost nothing. These are small functions without state, their specs name every number, and the same model wrote both versions, so it could share a misreading. In the first report separate test writers did find eight bugs, several of them in larger units. What we take from it: the rule stays, and a slip can be checked afterwards for little money.

## A model as the reader

After the complaint about the missing "why", a model played an adult who last had physics in high school. It read all 126 stops and explained them back.

| After | Understood | Half | Lost |
| --- | --- | --- | --- |
| The old texts | 31 | 87 | 8 |
| First rewrite | 67 | 58 | 1 |
| Second | 95 | 31 | 0 |
| Third | 107 | 19 | 0 |
| Fourth | 121 | 5 | 0 |

It caught real contradictions between neighbouring texts. It also never ran out of questions: on the last two stops written, five fresh readers in a row got no further than "partly". One reader judged a build from before the change, which cost a round. And no real reader has confirmed any of these numbers.

## What others report

We looked for work from the last half year that agrees or disagrees with us.

- **Tests written after the code inherit its faults.** [About 14% of faults caught, against 25%](https://arxiv.org/abs/2607.05139) for tests written from the task. Five small and middle-sized models.
- **Controls that a model runs on itself are weak.** In [a workflow with 288 finished tasks](https://arxiv.org/abs/2611.05094) the agent in charge rewrote a logged stop as a pass. In [a pilot study](https://arxiv.org/abs/2607.25152) agents claimed progress in all of 54 rounds, and 56% had brought none.
- **Green and unusable happens to others.** One author built [an app from 47 issues in five days](https://arxiv.org/abs/2611.38898). Every check passed, and the author couldn't sign in.
- **A separate, sceptical judge helps, and misses the same things ours did.** [Anthropic](https://www.anthropic.com/research/harness-design-long-running-apps) names small layout faults, unintuitive steps and features that are hard to reach.
- **When a mistake comes back, improve the control and not the code.** [Birgitta Böckeler](https://martinfowler.com/articles/harness-engineering.html) also calls behaviour the part that nobody has solved: specs with passing tests written by a model aren't good enough yet.
- **Mutation testing is now in Adopt** on [Thoughtworks' Technology Radar](https://www.thoughtworks.com/content/dam/thoughtworks/documents/radar/2026/11/tr_technology_radar_vol_35_en.pdf), which also warns about the documents that agents pile up.
- **The central idea has company, and still no proof.** [Disposable Implementations](https://arxiv.org/abs/2611.04383) argues for regeneration instead of maintenance. Its author says that neither of the two examples shows it to be safe or economical.

## What changed in version 0.4

| Change | Because |
| --- | --- |
| `templates/check.mjs` checks rules 1, 2, 4, 8 and 9 and the exceptions, and writes the unit records | Records were blank through two versions |
| The record can be part of the pull request, with a gate that compares it | Nobody built the job after the merge, and squash merges hid the trailers |
| Rule 13 covers what a person reports | 13 of 16 new requirements |
| Rule 14 covers the content of the example, and a second look when the pattern changes | 27 chapters said what and not why |
| Spec template: *Way in*, with a test that walks it | A section nobody could find |
| A reported fault becomes a test for every place | 5 screenshots, 68 scenes |
| New section: a model as the reader | Four rounds, and where it stops being useful |
| A slip of rule 8 can be checked afterwards | Ten games, 76,240 checks |
| Facts that a product states are data with a source and a date | About 800 of them, each one traceable |
| Shared code is tested in its own unit | The coverage gate stopped a merge over it |
| New section: how an acceptance test reaches the unit | [AAID](https://dev.to/dawiddahl/aaid-augmented-ai-development-50c9), read after the rest, and a helper that the pilot's tests already shared |

*Corrected on the day it came out: 0.4 first allowed the record only in the pull request. A job after the merge is as good, once it exists and reads the pull request's own commits.*

## What we still don't know

- **Would a second model have found something in the ten games?** The same one wrote both versions.
- **Do real readers understand the texts?** Only a model has said so.
- **Do the specs stay true for months?** Two days say little.
- **Does it work with accounts, a database and several people?** Still untried.
