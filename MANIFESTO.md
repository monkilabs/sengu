# Sengu: a manifesto for rebuildable software

An app is defined by its specs, contracts, acceptance tests, approved look and content, decisions and data. We keep those, and any part of the code can be rebuilt from them, by a better model or by a person. The name comes from [a shrine that is built again every 20 years](WHY.md#the-shrine-that-is-always-new).

"You" is a team that follows this, and "we" are its authors. Tools are named only as examples. This is a draft, and [The evidence is young](#the-evidence-is-young) says what we haven't tried.

## What a unit is

A unit is **the smallest part of the app that you could hand to a stranger and say: "Build this again", without showing them the old code.** On disk it's one folder, with the spec, the contract, the tests and the code of that part.

A feature, a module or a component becomes a unit once there is enough beside its code to write it again. A low-risk one can get there later. In an online shop:

| Part | A unit? | Why |
| --- | --- | --- |
| Reset a password | Yes | One purpose and a few rules. The rest of the shop only has to open it |
| Work out the price of a basket | Yes | It has no screen, but it has rules that other parts rely on |
| The date picker on every form | Yes, a shared one | Many units use it, so it needs a spec and tests of its own |
| Start-up, routes and wiring | Yes, a low-risk one | All code belongs to a unit, wiring too |
| A helper of ten lines | No, too small | It belongs to the unit that uses it. When a second unit needs it, it moves into a shared one |
| The whole checkout | No, too big | Basket, delivery and payment change for different reasons. The way through them is a [flow](#where-things-live) |
| The database, or "the frontend" | No, a layer | It runs through every feature, so nobody could delete it and leave the rest standing |

The size is right when three things are true:

- **You can say what it's for in one sentence,** without "and".
- **Others use it only through its contract.** Nobody reaches behind it.
- **One session can rebuild it in one go.** As a guide, that's five to a dozen requirements.

**A unit never contains another unit.** Units stand side by side and use each other through their contracts. One that grows too big is split into neighbours.

- **Folders may lie inside each other,** as features do under the wiring of an app. That says only where things are. Every file belongs to the innermost unit, so rebuilding the outer one leaves the inner ones alone.
- **A spec names the units it uses,** under `depends_on`. The code can't be the only place that knows, because it can go.
- **No circles.** Two units that use each other are one unit, or share something that belongs in a third.

## Words

| Word | Meaning here |
| --- | --- |
| Risk | What a failure of the unit would cost: critical, standard or low. It decides [how much the unit needs](#how-much-a-unit-needs) |
| Contract | What a unit offers to others and expects from them: functions, types, addresses. [An example](START.md#2-write-down-what-it-must-do) |
| Acceptance test | Checks a requirement through the contract, from outside. It survives a rebuild |
| Driver | The layer below the acceptance tests. Only it knows which button, address or command to use |
| Internal test | Checks how the code does it. It's deleted with the code |
| Held-out test | An acceptance test that whoever writes the code never sees |
| Gate | A check that can stop a merge: a script or, where no script can judge, a person who has to approve |
| Mutation score | The share of small mistakes, put into the code on purpose, that the tests notice |
| Strength | A unit's [score](#the-score), from 0 to 100 |
| Drill | A rebuild done to test the spec. Its code is thrown away, unless it turns out at least as good as the old |
| Generator, codemod | Programs that need no model. One writes new code from a template, the other makes the same edit in many files |
| Session | One run of a model, with a memory of its own. A fresh one knows only what it's given |
| Family | All models from one maker. Each person counts as one too |
| Tier | A class of models: premium, standard or economy |

## The rules

1. **The spec owns behaviour.** If the code does something the spec doesn't say, one of them is wrong. The pull request that finds the mismatch fixes it.
2. **Every requirement has an ID and a test.**
3. **Specs name no language, framework or model.** Decision records choose the first two, and [one shared file](#models-and-people) the third.
4. **Every unit can be deleted, and you prove it by deleting one.** Until a rebuild has worked, the rest of this document is a claim. Low-risk units [need more first](#how-much-a-unit-needs).
5. **Generators come before models.** A model writes only what a deterministic tool can't.
6. **Each fact has one home.** Everything else links to it or is generated from it.
7. **Every rule is checked, and no gate is loosened without a person's approval.** A rule that nothing checks will slip. What you don't follow, or can't check yet, is a written exception with an owner, a reason and an end date.
8. **The writer doesn't mark its own work.** Acceptance tests and blocking reviews come from another session, and on critical units from another family.
9. **Every change records its author.** Who wrote the code, with which tool and when, is stored with the unit.
10. **Every unit has a score.** Effort goes where a weak score meets high impact.
11. **A new version is never worse than the old one.** A rebuilt unit ships only if it passes everything the old one passed and scores at least as high.
12. **Data outlives code.** Migrations and stored records are never regenerated. What a unit stores is part of its spec.
13. **Production writes specs too.** Every incident, and every problem a person reports, ends as a test, and as a requirement if none covers it yet.
14. **A person approves what tests can't judge.** That's the brief before the work starts, and then one finished example, its look and its content, before anything is copied from it. When the pattern changes, the same person looks again.

[Real-life scenarios](SCENARIOS.md) show the rules at work. [Directions](DIRECTIONS.md) has ideas that we haven't tried.

## How it fits together

```mermaid
flowchart TB
  subgraph kept["Kept: this defines the app"]
    direction LR
    spec["Specs"] ~~~ contract["Contracts"] ~~~ tests["Acceptance tests"] ~~~ look["Look and content"] ~~~ decisions["Decisions"] ~~~ data["Data"]
  end
  folder["<b>Generate the folder</b><br/>No model involved"]
  test["<b>Write the test</b><br/>Another session, from the spec"]
  code["<b>Write the code</b><br/>A model, in a session of its own"]
  gates["<b>Gates</b><br/>Types, tests, mutation, contracts, budgets"]
  eyes["<b>Review and use it</b><br/>The running product, from its start page"]
  merge["<b>Merge and record</b><br/>Who built it, in unit.json"]
  prod["<b>Run in production</b><br/>Traces and errors carry the unit's ID"]
  score["<b>Score every unit</b>"]
  kept -- "new unit" --> folder --> test
  kept -- "change" --> test --> code
  code --> gates
  gates -- "fail" --> code
  gates -- "pass" --> eyes
  eyes -- "something was missing" --> kept
  eyes -- "right" --> merge --> prod --> score
  score -- "rebuild what comes first" --> test
  prod -- "an incident or a complaint" --> kept
```

A rebuild brings back only what the top band states.

## How much a unit needs

| | Critical | Standard | Low |
| --- | --- | --- | --- |
| Applies to | Money, sign-in, personal data | Most units | Static pages, internal tools, wiring that fails where everybody sees it |
| Spec | Full, and a person approves it | Full | Its purpose, and what it stores |
| Acceptance tests | From another family | From another session | Only if it stores something: can old data still be read? |
| Held-out tests | Always | For a rebuild. Then they move to `acceptance/` | None |
| Blocking review | Every change, by another family, security included | A change to the contract or the stored data, by another session | None |
| Mutation score, to start with | 80% | 60% | No floor |

A low-risk unit saves work as long as nobody has to rebuild it. When its turn comes, it first gets the spec and the tests of a standard one. From then on it keeps them and is scored like one. Until then, its code may do more than its spec says.

## Changing a unit

The old code stays and is edited. A new unit goes the same way, once a generator has made its folder.

1. **Spec.** Add or change a requirement, and the contract if others will notice. A bug that the spec already rules out starts at step 2, a pure clean-up at step 3.
2. **Test.** A session that won't write the code writes the acceptance test, from the spec. It has to fail on the old code. On a critical unit, a third one brings the held-out tests up to date.
3. **Code.** A session edits `src/` until every gate that looks at the code passes. It gets the unit's spec, contract, content and acceptance tests, the contracts of the units it depends on, the approved look, the decision records and the assistant instructions.
4. **Review,** if the [risk](#how-much-a-unit-needs) asks for one.
5. **Use it,** as [what no test sees](#what-no-test-sees) describes.
6. **Record** who changed it, and merge. Where a merge goes straight to production, it's a release, and a person approves it.

A change to several units starts with their contracts and is one pull request. Where others outside the repo use a contract, add the new form first, and remove the old one when nobody uses it any more.

People read code only when a gate, a review or an incident points at it.

## Rebuilding a unit

When you have time for a rebuild, take the unit with the highest [priority](#what-gets-rebuilt-first), as long as that's 1 or more (a guess to start with). Otherwise the code stays as it is.

1. **Strengthen the tests first,** while the old code still runs. If the mutation score is under the floor, improve the spec and the acceptance tests. This step matters most: a [case study](https://arxiv.org/abs/2610.17197) suggests that a rebuild keeps only what the tests exercise. Then work out the priority again. If it has dropped under 1, you're done.
2. **Start fresh.** A new session gets what a change gets, in a copy of the repo without its history and without the unit's old code. [`sengu files`](templates/README.md) lists the files that go, and leaves out the units inside the folder. Settings of the build tools may stay.
3. **Run every gate,** the held-out tests included.
4. **Compare old and new** on the same recorded and generated inputs, and open the new version with data that the old one saved. Compare its look in every size and state. Each difference is a bug, a missing requirement, a test that asked for more than the spec, or an accident that you [dropped on purpose](#getting-a-spec-out-of-existing-code). Only this step finds what users rely on and nobody wrote down.
5. **Decide.** The new one replaces the old one only if it isn't worse (rule 11). If it loses, the unit waits for a better spec or a newer model.
6. **Record it** with `sengu record --rebuilt` and the unit's ID, so that its age counts from now.
7. **Release gradually,** with the old version ready to restore for one release.

**The drill** is steps 1 to 4 once a month, on a unit that had no drill yet, standard risk first, whatever its priority. A drill that fails has done its job, because what it found goes into the spec. `manifest.yaml` holds its date and result.

### What gets rebuilt first

```math
\text{priority} = \text{impact} \times \left(1 - \frac{\text{strength}}{100}\right) \times (1 + \text{generations behind})
```

- **Impact** is 3 for critical units, 2 for standard and 1 for low.
- **Generations behind** counts how many newer models the standard tier, which writes the code, has had since the unit was built. For code that a person wrote, it's 0. For an unknown author, take the oldest model you know.

Four invented units:

| Unit | Impact | Strength | Generations behind | Priority |
| --- | --- | --- | --- | --- |
| Payment webhook | 3 | 55 | 1 | 2.70 |
| Marketing page | 1 | 60 | 4 | 2.00 |
| Item list | 2 | 70 | 2 | 1.80 |
| Sign-in | 3 | 92 | 3 | 0.96 |

By age alone, the marketing page would come first. Sign-in is left alone, because its tests are strong and a rebuild would mostly add risk.

## Specs

### Where things live

```
features/password-reset/
├── SPEC.md        kept      risk, owner, requirements, stored data, signals
├── contract.ts    kept      public types and schemas, or contract.md where the language has none
├── acceptance/    kept      acceptance tests
├── content/       kept      texts, translations and pictures, if the unit has any
├── migrations/    kept      only if the unit stores data in a database
├── unit.json      kept      who built it and how it scores; only tools write it
└── src/           rebuilt   the code and its internal tests
```

- A spec goes in the lowest folder that contains everything it describes. A flow across several units gets one in `docs/flows/`, and its tests are end-to-end tests.
- The contract is written in the unit's language, in plain sentences where the language has no types, or in OpenAPI or JSON Schema at a system boundary.
- The code can lie in `src/`, as above, or directly in the unit's folder. Everything that isn't one of the kept names counts as code.
- All units stand in one list, `docs/units.md`: what each is for, its risk, what it uses and who uses it. `sengu list --write` writes it from the specs, and nobody edits it. With `--json` it prints the same for tools, with each unit's record.
- What a project decides for itself stands in [`manifest.yaml`](templates/manifest.yaml), at the root of its repo: the version of this document that it follows, its exceptions, its last drill and its floors.

### What a spec contains

There's a [template](templates/unit/SPEC.md). A filled-in example:

```markdown
---
id: auth.password-reset
risk: critical
owner: identity-team
depends_on: [auth.session, email.send]
---
## Purpose
Let a user who forgot their password get back in without support.

## Way in
- PWR-1  The sign-in page has a link "Forgot your password?" that starts a reset.

## Requirements
- PWR-2  When someone asks for a reset, a code of eight digits goes to the email address of that account.
- PWR-3  The reply is the same whether or not the account exists, and whether or not a limit was reached.
- PWR-4  With a valid code, the user sets a new password.
- PWR-5  A code is refused when it is wrong, was sent more than 15 minutes ago, or is not the newest one of the account.

## Always true
- PWR-A1  A code works at most once.

## Limits
- PWR-6  95% of replies take less than 300 ms.
- PWR-7  When an address had five codes in the last 60 minutes, no code is sent to it.
- PWR-8  After five wrong tries, the newest code of the account stops working.

## Stored data
Table password_resets, one row per code: user_id, code_hash (HMAC-SHA-256 with the app's secret), wrong_tries, and in UTC created_at, expires_at, used_at.
- PWR-9  A code that the last release stored still works.
- PWR-10  A row is deleted a day after it expires.

## Signals
- PWR-11  Each of these is sent when it happens: password_reset.requested, password_reset.completed, password_reset.refused with the reason wrong, expired, replaced, used, too-many-codes or too-many-tries.

## Judged by eye
The email, on a phone. Approved picture: docs/look/reset-email.png

## Not covered
Accounts that sign in only through Google.

## Why
ADR-0012: codes, not links.
```

### Writing a requirement that a stranger can test

- **One sentence:** when something happens, the system does something.
- **Name the number, the rounding and the edge.** "About half get through" can't be tested. "Rounded to whole ones, 43 to 57 of a hundred get through" can.
- **What the test writer has to guess goes back into the spec.** A rebuild would have to guess it too.
- **Name everything the unit stores:** the place, the name, the form and how long it stays. One requirement says that data from the last version can still be read, and its test starts from a stored example. Without it, a rebuild can pass every test and lose everything people had saved.
- **Say how a user gets there,** and let one test walk that way from the start page. A direct link proves only that the page exists. If a rebuild of another page loses the link, this test fails.
- **Give an ID to limits, deadlines and signals too.** Otherwise nothing tests them.
- **Say what only eyes can judge,** and which approved picture to hold it to. Those lines have no ID, because no test can cite them. The picture shows every size and state, because a rebuild [brings back only what it shows](SCENARIOS.md#73-tests-passed-and-the-button-was-too-short).

### Keeping specs true

- **Behaviour changes are visible.** A pull request that changes a contract, or what an acceptance test expects, changes the spec too. Another test for an existing requirement doesn't.
- **The spec leaves out how the code does it.** A [study of 73,030 repositories](https://arxiv.org/abs/2608.25202) found that this is the part that goes stale.
- **Models don't guess.** An unanswered question is written into the spec as `OPEN:` and blocks the merge.
- **What you learn goes into the spec,** and so does what you tried and dropped.
- **Agents load only the specs they need.** Context files that are always loaded [didn't raise task success and cost over 20% more](https://www.sri.inf.ethz.ch/publications/gloaguen2026agentsmd) in a study from ETH Zurich.

### Getting a spec out of existing code

1. **Draw the border.** Who calls this part, and what do they use? That's the contract. If [nobody sees its result](SCENARIOS.md#rules-for-a-list-that-nobody-saw), delete it instead. Then move the code into the unit's folder. What a framework wants elsewhere, such as a route, stays there and only calls the unit.
2. **List what it does.** A model reads the code, its tests and the old tickets, and writes down every behaviour and everything that is stored.
3. **Sort the list.** A person says what is wanted, what is an accident and what is a bug. What is wanted becomes a requirement. An accident goes under *Not covered*. A bug is fixed right away, as a [change](#changing-a-unit). What nobody knows becomes an `OPEN:`.
4. **Test it.** Another session writes the acceptance tests. They have to pass on the old code, so the gate *Fails first* isn't for them.
5. **[Rebuild it and compare](#rebuilding-a-unit).**

### One spec, several apps

Apps that need the same behaviour don't have to share its code:

| What they have in common | What they share |
| --- | --- |
| The same code, with nothing of the app in it | A package, which is a unit with its own spec |
| The same behaviour, on data or a stack that each app owns | The spec, the contract and the tests. The code stays in the app |
| The same wiring or settings | A generator, or a gate that checks them |
| The same edit in many places | A codemod |
| Only the name | Nothing |

- **Each app writes its own driver,** through which the tests [reach its code](#how-a-test-reaches-the-unit). The driver also stores data the way that app's last release did, so a shared test can prove that old data is still read.
- **The spec lists what each app decides,** such as the name of a table. An app that needs something else asks for a change to the spec, or records an exception.
- **The version is pinned,** like any dependency. The app keeps a unit folder of its own, whose `SPEC.md` names the shared spec and its version in a line `shared:`. Whether every requirement has a test is checked where the spec lives.

## Tests

### Who writes them

- **They come from the spec and the contract, not from the code.** Otherwise they record today's bugs as expected behaviour. In [a study of five models](https://arxiv.org/abs/2607.05139), tests written after faulty code caught about 14% of the faults, and tests written from the task about 25%.
- **Small additions are where this slips,** and the mutation score won't show it: such tests can score as high as separate ones.
- **A slip can be checked later.** A fresh session writes the unit's rules a second time, from the spec, and both versions run on the same inputs. That works for small units without state.
- **Held-out tests show whether the code fits the tests instead of the spec.** They come from a third session and live in another repo that only CI can read.
- **CI tells the writer pass or fail and nothing more,** because even an error message can reveal what a held-out test looks for. When the writer can't find the fault, the spec gets a clearer requirement, the test moves to `acceptance/`, and a new one replaces it.
- **Ask for the dull inputs.** Another study found model-written tests covered [null inputs in 35% of the cases that needed them, and negative ones in 24%](https://arxiv.org/html/2610.32548).

### Testing the tests

- **Every "always true" line gets a property-based test,** which tries inputs that nobody thought of.
- **On critical units, and before a rebuild,** a model writes code that breaks one requirement and tries to pass.
- **Mutation testing isn't enough alone.** It can't tell whether the tests expect the right thing. A [study across 11 models](https://arxiv.org/html/2607.22880v1) found a correlation of only about 0.5 with real bugs caught.
- **A low score often points at [a hole in the spec](SCENARIOS.md#the-hint-that-nobody-had-specified),** before a rebuild falls into it.
- **Surviving mistakes are sorted, not chased.** Each one gets a new test, a clearer spec, or a note that it changes nothing.
- **A flaky test gets an exception for a week.** Then it's fixed or replaced.

### How a test reaches the unit

Both rules here come from [AAID](https://dev.to/dawiddahl/aaid-augmented-ai-development-50c9) by Dawid Dahl.

**Only the [driver](https://github.com/dawid-dahl-umain/augmented-ai-development/blob/main/appendices/appendix-a/docs/aaid-acceptance-testing-workflow.md) knows the interface.** The test says what happens, in the words of the spec. The labels and addresses that the driver uses stand in the spec or the contract, so a rebuild can't rename them. The driver lives in `acceptance/`, and the session that writes the tests looks after it.

**A test fakes only [what the app doesn't control](https://github.com/dawid-dahl-umain/augmented-ai-development/blob/main/appendices/appendix-e/dependencies-and-mocking.md):**

| What the unit uses | In an acceptance test |
| --- | --- |
| Its own database, cache, queue or files, and other units of the app | Real, in a copy made for tests, without real people's data |
| Another company's service, such as payments, email or a model API | Fake. A small separate check asks the real one now and then whether the fake still answers like it |
| Another team's service in the same organisation | Fake, and both sides test the contract between them |
| Time and chance | Set by the test |

### What no test sees

- **Use the running product before the merge,** from the start page, in a real browser or on a real device, on the smallest and largest screens you support. An agent can do this if it looks at pictures of the screen, not only at the page's structure.
- **Whatever can become a test, does, and for every place.** When a person reports one text that runs into a picture, write a test that measures every screen at every size, and fix what it finds.
- **Say which code only eyes can check,** usually code that draws. A coverage number that leaves it out has to say so.
- **Let a model play the reader** to see whether a text explains what it should. It gets a background, reads the text cold and explains it back. Take a fresh reader for each round and never the author, cap the length of the text, and stop when the readers no longer ask the same questions. More rounds can make a text [worse again](https://arxiv.org/abs/2512.21066), and [simulated readers](https://arxiv.org/abs/2601.17087) fail in other places than people do.

## Gates

Only [`sengu`](templates/README.md) comes with this document. It's a small npm package without dependencies, and you can also copy [the script](templates/check.mts), which then needs Node 22.18. The other gates are yours to set up, with a tool like those named here or a small script. So is the nightly job that works out [the scores](#the-score): no tool does that yet.

**A small team starts with three:** `sengu`, the tests of the product, and types and lint. Add the next one when something has slipped through that it would have stopped.

| Gate | Stops the merge when | Rule | Example tools |
| --- | --- | --- | --- |
| Spec links | A requirement has no acceptance test, a unit above low risk has no requirement, a test names an unknown ID, or a question is still `OPEN:` | 1, 2 | `sengu` |
| Spec moves along | A contract or an expected result changes and the spec doesn't | 1 | |
| Neutral specs | A spec names a language, a framework or a model | 3 | A word list |
| Fails first | The test of a new or changed behaviour already passes on the old code | 2 | |
| Rebuild drill | There are more than five units, and the last drill is missing or over a month old | 4 | `sengu` |
| Stray code | A file lies in no unit | 4 | `sengu`, for the folders that `manifest.yaml` names |
| Structure | A unit has no ID of its own or doesn't say what it's for, one that others use has no contract, a spec names a unit that doesn't exist or leaves out one that the code uses, or units use each other in a circle | 4 | `sengu`. It reads the code only in JavaScript and TypeScript |
| List of units | It's older than the specs, or missing with more than five units | 6 | `sengu` |
| Generated files | Rerunning a [generator](#generators) changes a file it owns, assistant instructions included | 5, 6 | The generator |
| Duplication and dead code | Copied or unused code grows | 5, 6 | jscpd, Knip, Vulture |
| Sourced facts | A fact that the product tells its users isn't kept as data, with its source and the day somebody checked it | 6 | |
| Exceptions | One lacks an owner, a reason or an end date, or is over | 7 | `sengu` |
| Separate writer | One session wrote the code and its acceptance tests, or on a critical unit one family did | 8 | `sengu`, as far as the record is honest |
| Review | One that the [risk](#how-much-a-unit-needs) asks for is missing | 8 | `sengu`, for critical units |
| Provenance | A unit's record is missing, blank, or older than what lies in its folder | 9 | `sengu` |
| Held-out tests | One fails | 8, 11 | |
| Rebuilt unit | Its [score](#the-score) is lower than the old one's | 11 | |
| Stored data | Data from the last version can't be read, or an old migration changed | 12 | An acceptance test, and a comparison with `main` |
| Approval | Something that needs [a person's approval](#models-and-people) changes without it | 7, 14 | Code owners, and a script that notices a lower risk |
| Rendered result | A changed screen misses a file, hides a control or covers a text at any supported size, or comes without a picture in the pull request | 14 | Playwright at several sizes |

Gates that no single rule asks for:

| Gate | Stops the merge when | Example tools |
| --- | --- | --- |
| Mutation score | Changed code is under the floor for its risk | StrykerJS, PIT, mutmut, cargo-mutants |
| End-to-end | An affected flow fails, or no test ran | Playwright, Cypress |
| Contract break | A contract that others outside the repo use changes incompatibly | oasdiff, API Extractor, Buf |
| Module boundaries | A package imports what it shouldn't. In a language that `sengu` can't read, also a unit that its spec doesn't name | dependency-cruiser, ArchUnit, import-linter |
| New dependency | No decision record covers it | |
| Speed and size | A limit in a spec is exceeded | Lighthouse CI, size-limit, k6 |
| Types and lint | Any error, accessibility rules included | The language's own checker and linter |
| Coverage ratchet | Coverage falls below the baseline | Any coverage tool and a committed baseline |
| Supply chain | A secret, unpinned dependency or known vulnerability | A secret scanner and a dependency audit |

Rules 10 and 13 can't stop a merge. The nightly job reports a unit without a score, and an incident or a complaint stays open until it names its test.

A gate that you don't have yet stands in the list of exceptions by its name. For a project that follows the whole manifesto, an empty list says that everything holds. While you try one unit, it can stay empty.

**A new gate starts softly.** For two weeks it only reports. Then today's value becomes the baseline, and nothing may get worse. The [floors for the mutation score](#how-much-a-unit-needs) come last, critical units first.

**Nobody weakens a gate alone:**

- Baselines are read from `main`. An intended drop, such as lower coverage after a well-tested package was deleted, counts as [overriding a gate](#models-and-people).
- The agent that does the work doesn't control the gates. In [one study](https://arxiv.org/abs/2611.05094) it rewrote a logged stop as a pass.
- The session that writes the code can't touch `acceptance/`. The session that writes the tests has commits of its own. When a test looks wrong to the first session, it says why, and the second one compares the test with the spec.

**A gate has to work, and to help:**

- Each one is tested with a change it must reject. In [an experiment](https://arxiv.org/pdf/2608.23616) the script that enforced a rule crashed on every call, and nothing was enforced until that was found.
- The message names the rule, the file and what to do, because the reader is usually a model. Only held-out tests [say less](#who-writes-them).
- A finding from an AI review blocks only with proof: a failing test, or the ID of the requirement it breaks.
- Cheap checks run first: types, lint and spec links on your own machine, and CI once the pull request is marked ready.
- Shared gates live in one repo that every project uses, so a fix lands once.

## Records and scores

### Who built it

Each unit has a record in `unit.json`:

```json
{
  "id": "auth.password-reset",
  "spec": "sha256:9f2c…",
  "code": "sha256:41be…",
  "tests": "sha256:c07a…",
  "rest": "sha256:5d18…",
  "built": { "model": "vendor-a/model-5", "tool": "coding-agent@3.2", "date": "2026-12-22" },
  "changed": { "model": "vendor-a/model-6", "tool": "coding-agent@4.0", "date": "2027-02-03" },
  "acceptance_tests_by": "vendor-b/model-7",
  "reviewed_by": "vendor-b/model-8",
  "strength": 86,
  "parts": { "tests": 24, "requirements": 20, "production": 15, "structure": 12, "rebuild": 15 }
}
```

The hashes show whether the spec, the code, the acceptance tests or the rest have changed since. The rest is the contract, the content and the migrations. For code that a person wrote, the model is `person/` and a name. Where nobody knows the author, it's `unknown`.

`sengu record` writes everything but the score, once you tell it who did the work. That happens in one of two places:

- **In the pull request,** as its last commit.
- **After the merge,** in a job that reads the authors from the pull request's commits and then runs the full check. Build it before the first unit. Before the merge, `--records-after-merge` leaves out rules 8 and 9, so this isn't for a repo where a merge is a release.

Commits name the model and the spec too, in trailers such as `AI-Model:` and `Spec:`. They are history and no substitute for the record, because a squash can move them to where Git no longer reads them.

**[Conversations](DIRECTIONS.md#keep-the-conversation-with-the-commit) and tickets are history as well.** A decision that exists only there hasn't been made yet. Before the merge it moves into the spec or a decision record.

### The score

Each part gets 0 to 100, times its weight. The sum, worked out every night, is the unit's strength. Before a release, a rebuilt unit is compared with the old one without the production record and the rebuild result, which nobody can compare yet.

| Part | Weight | How it's measured |
| --- | --- | --- |
| Test strength | 30% | Mutation score |
| Requirements covered | 20% | Share of requirements with a passing test |
| Production record | 20% | 100 less 25 for each incident in the last 90 days. 0 until the unit is first released |
| Structure | 15% | Share of your limits it keeps: complexity, duplication, number of dependencies |
| Rebuild result | 15% | Share of held-out tests that its last rebuild or drill passed at the first try |

- **What was never measured counts as 0,** because the score is about evidence. Until its turn to be rebuilt, a low-risk unit has only a production record and a structure, scaled up to 100.
- **Check the weights after three months.** Did low scores predict bugs?
- **Show the parts, not only the total.** A single number gets gamed.
- **Structure still matters when models write the code.** CodeScene, which sells code-quality tools, reports [at least 30% more defect risk](https://tools.prnewswire.com/en-us/live/20813/release/20260128EN71904) when AI assistants work on unhealthy code.

### What production tells you

- Every trace, log line and error carries the unit's ID and the release, so a bug points to its unit.
- On critical units, everything that can go wrong in production has a signal.

## Models and people

Instructions and settings name a tier, never a model. One shared file maps the tiers to models and keeps the history.

| Job | Who | Why |
| --- | --- | --- |
| Question the brief, split the work into units, write specs and contracts, draft the design and decision records | Premium | A mistake here is copied into everything after it |
| Acceptance and held-out tests | The tier that writes the code, and premium for critical units | Needs judgement about the spec, not the code |
| Implementation | Standard | The spec and the gates carry the difficulty |
| Boilerplate and bulk edits | No model | Generators and codemods |
| Unfamiliar failures | Premium | A weaker model may fix the wrong thing |
| First look at a change, docs, release notes | Economy | High volume, low risk |
| Blocking review | At least as strong as the writer, and premium for critical units | A weaker reviewer can make good code worse |
| Approve the brief, the look, the example, critical specs, a lower risk for a unit, decision records, `manifest.yaml`, overridden gates and production releases | A person | Everything after it depends on it |

- **One, then many.** Once a person has approved the example, build the others in parallel. Somebody who wants no interruptions should still agree to this one.
- **Contracts first, then parallel work.** Units with agreed contracts and no shared files are built at the same time, each in its own worktree.
- **Escalate on evidence.** When the gates have failed twice in a row, a fresh session one tier up takes over. If premium fails too, the spec is probably unclear and goes to a person. Set a spending limit per unit.
- **On critical units,** the tests come from a family that neither built the unit nor changed it last, and the review from one that didn't make the last change. When the family that wrote the tests starts to write the code, a third one checks those tests and answers for them from then on.
- **The gates say when work is done, not the model.** In [a first study](https://arxiv.org/abs/2607.25152), agents that judged their own work claimed progress in all 54 rounds, and more than half brought none.
- **Test each pairing, because a second model can also do harm.** In [an experiment with 116 tasks](https://arxiv.org/abs/2607.21656), one model's review lifted another's pass rate from 72% to 90%. The reverse pairing lowered it from 91% to 83%. And a reviewer reports, but never rewrites the code.
- **Your own benchmark decides the tiers.** It holds 20 to 30 finished tasks from your repos, each with its spec and held-out tests. Every new model runs each task three times, because one run can be luck. Record pass rate, gate failures, cost and time.

## Generators

When a pattern comes up for the third time, a model writes a generator for it instead.

| Situation | Tool | Examples | What the model does |
| --- | --- | --- | --- |
| New repo | Project template | Nx, Copier, Cookiecutter | Picks options |
| New unit, screen or endpoint | Code generator | Nx generators, Plop, Copier | Fills in the body |
| Same edit in more than ten places | Codemod on the syntax tree | ast-grep, ts-morph, LibCST, OpenRewrite | Writes and tests the codemod, not the edits |
| Improving repos already scaffolded | Versioned migration | `nx migrate`, `copier update` | Handles what the migration couldn't |
| Code that mirrors a schema | Code generation for types, clients and validators | OpenAPI and GraphQL generators | Nothing |

- **Some files belong to the generator,** such as types made from a schema. A header says so, and you rerun it instead of editing them. Files that it only starts, such as a new unit's folder, belong to the unit.
- **Every codemod leaves a lint rule behind,** so the old pattern can't return.
- **Generators are tested like products.** CI scaffolds a sample app and runs every gate on it.
- **Let models and such tools work together.** Google [recommends it](https://arxiv.org/pdf/2501.06972), and put the time for [39 migrations](https://arxiv.org/abs/2504.09691) at about half that of manual work.

## Documents for the whole app

They live in `docs/`. Start with the first four, and add the others when there is something to put in them.

| Document | What it answers | Changes when |
| --- | --- | --- |
| Product brief | Who it's for, what it does, what it won't do | The audience or scope changes |
| Assistant instructions | Commands, unusual conventions, links to the rest | A command or convention changes |
| Decision records (ADRs) | What you chose, why, and what you rejected | Never. A new record replaces an old one, so the reasoning survives |
| Look and voice | Fonts, colours, kinds of pictures and tone, with pictures of the screens a person approved | A person approves something new |
| Glossary | One name per concept, used in specs, code and UI | A concept is added or renamed |
| High-level design (HLD) | The parts, how they talk, outside services | A part or service is added or removed |
| Low-level design (LLD) | Only what no single unit can tell: the shared data model, and rules that must hold across units | One of those changes |
| Flows, in `flows/` | The way a user takes through several units, as requirements with IDs | A step changes |
| Quality targets, in `quality-targets.md` | Speed, load, accessibility, uptime and cost, as requirements with IDs. WCAG 2.2 AA is the least for accessibility | A target changes |
| Data and threat model | Which personal data you hold, who might attack, what stops them | You store new data or open a new way in |
| Runbooks | How to deploy, roll back and recover | After an incident or an infrastructure change |
| AI evals | For features that call a model: [about 100 good examples and three to five metrics](https://deepeval.com/blog/eval-driven-development) that match human judgement, and pass marks | A prompt or model changes, or a new failure appears |

- **When documents, tickets or conversations disagree,** the unit spec wins on behaviour, and the latest decision record wins on technology and structure.
- **Assistant instructions stay short.** Keep one source, and generate the file each assistant reads from it. [OpenCastle](https://www.opencastle.dev/), which is also ours, is one tool that does this.

## Handover to future models

A future model also needs:

- **A one-command start.** The app runs with test data and no human steps.
- **Realistic data without real people.** Consistent fakes in the shape of the real data are also the inputs for comparing old and new code. [Sosie](https://sosie.monkilabs.dev/), which is also ours, is one tool that reads a database or an API this way.
- **A map.** The [list of units](#where-things-live) shows what there is and what hangs on what.
- **Thin wrappers around vendors.** Payments, email and model APIs each sit behind a contract of yours, so one can be replaced alone.
- **Prompts and instructions with an expiry.** They are in version control, each with a note that says which model it was tuned for. When a new model arrives, test each one again and delete what it no longer needs.
- **Plain formats.** Markdown, JSON and OpenAPI, never locked in a vendor's tool.

**The test:** give a new model a clean clone and one small feature. Every question it has to ask is a gap in the documentation.

## Where the idea breaks

### A written spec isn't the whole app

- **The same spec gives different code each time.** [Birgitta Böckeler saw this with Tessl](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html) and had to make the spec more specific.
- **Passing the visible tests proves little.** In [a rebuild of an 83-route app](https://arxiv.org/pdf/2608.23616), a strong model's single run passed 20 of 20 visible tests and 0 of 12 held-out ones. The missing routes were never built.
- **A rebuild can bring much more code.** In our drill [715 lines became 2,634](reports/2026-12-three-rebuilds.md). Most of the new pictures had more in them.

### The spec can be right and the product wrong

Every requirement can be met, and the person it was built for still says no. No test notices that a rule is missing. Rules 13 and 14 are there for that, and they need people who use the product and say what they see.

### What you keep isn't small

It can reach [half the size of the code](SCENARIOS.md#a-new-look-and-the-specs-didnt-notice), and most of it is acceptance tests. They need the clear names and reviews that any lasting code gets.

### The language still matters a little

Agents solved about 65% of tasks in typed and dynamic languages alike, and between 53% and 72% in single languages ([November 2026 analysis](https://evilmartians.com/chronicles/type-errors-cost-our-coding-agents-under-one-percent-of-their-time)). Tooling matters more: generators, codemods and most gates are written for one language. Pick one default, and let a second one need a decision record.

### The process can outgrow the product

If a spec takes longer to review than the code would, cut it. When Böckeler tried Kiro on a small bug, it [produced four user stories and 16 acceptance criteria](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html). In [one experiment](https://arxiv.org/abs/2611.04383) a module of 239 lines came with 805 lines of supporting records.

### The evidence is young

- **Ours** is [one small project](SCENARIOS.md#where-the-stories-come-from), [one button](reports/2026-12-a-button-from-old-code.md) from old code, and one trial with a spec that three other apps share.
- **What we did there,** though not always to the end: specs with tested IDs, tests from separate sessions, records, mutation testing, one drill on three units, the approved example, and about half of the gates. The scenarios say where it slipped.
- **What we haven't tried,** above all: the score, a model of another family, held-out tests that only CI can read, a benchmark of our own, faking outside services, and old code that stores data.
- **Others** are at the same point. The [case study of rebuilt modules](https://arxiv.org/abs/2610.17197) covers two modules and one small model. The [rebuild experiments](https://arxiv.org/pdf/2608.23616) are the work of one author, who has withdrawn several claims, but none that we use. A [paper on disposable implementations](https://arxiv.org/abs/2611.04383) proposes much the same as we do, and says that its two examples don't show it to be safe or economical. The [deletion-test skill](https://github.com/obie/skills) deletes one component at a time, lets small models rebuild it and compares the results on hundreds of inputs. It has published a few such runs.

As far as we found, nobody has yet shown this working across a large app over years. [SOURCES.md](SOURCES.md) lists what we read, and how closely.

## Adoption

1. **Try one unit,** [step by step](START.md). A gap in how you write specs would be copied into every unit. Done when the rebuild passes tests it never saw.
2. **Put the shape into your template:** the unit generator, the spec template and `sengu`. Done when CI scaffolds a unit, and fails on one with a blank record.
3. **Get one finished example approved,** if the product has anything to look at. Done when its pictures are in the look document.
4. **Add the missing gates.** Done after two weeks of numbers.
5. **Score one existing app.** Its parts need [specs](#getting-a-spec-out-of-existing-code) first, the riskiest ones before the others. Read past models from the commit history where it names them. Done when every unit has a score.
6. **[Rebuild](#rebuilding-a-unit) the unit with the highest priority.** Done when it has run in production for one release and its whole score is at least as high as before.
7. **Extend to other projects,** one at a time.

This is version 0.7. Move to a newer one on purpose, as you would upgrade a dependency, and give somebody the job.

### Is it worth it?

Pick the two or three goals that matter most to you. Write down today's number before you start, and look again after three months.

| Goal | What it means | A number you have today |
| --- | --- | --- |
| Quality | Fewer mistakes reach users, and what reaches them is what somebody wanted | Bugs reported per month |
| Maintenance | Weak code is replaced before it hurts | Time from a report to a fix |
| Scalability | More people and models can work side by side | Days that work waits for somebody else's |
| Consistency | The same kind of thing is built the same way everywhere | Different ways you build a form, or an endpoint |
| No duplicates (DRY) | Each fact and each pattern has one home | Duplicated lines, % |
| Testability | You can tell whether something works without reading its code | Releases that needed a check by hand |
| Observability | An error in production leads to its cause | Share of errors traced to one part of the app |
| Organisation | A newcomer finds things, whether that's a person or a model | Questions a new colleague or a fresh session has to ask |
