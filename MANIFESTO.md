# Manifesto for LLM-driven development

We keep the spec and treat the code as replaceable. An app is defined by its specs, contracts, acceptance tests, approved look, decisions and data. A better model can rebuild any part of the code from those.

"You" is a team that follows this, and "we" are its authors. Tools are named only as examples. This is a draft, and [The evidence is young](#the-evidence-is-young) says what we haven't tried.

## What a unit is

Nearly every rule speaks of units. A unit is **the smallest part of the app that you could hand to a stranger and say: "Build this again", without showing them the old code.** On disk it's one folder, with the spec, the tests and the code of that part.

You may know such a part as a feature, a module or a component. It becomes a unit once there is enough beside the code to write the code again. Take an online shop:

| Part | A unit? | Why |
| --- | --- | --- |
| Reset a password | Yes | One purpose and a few rules. The rest of the shop only has to open it |
| Work out the price of a basket | Yes | It has no screen, but it has rules that other parts rely on |
| The date picker on every form | Yes, a shared one | Many units use it, so it needs a spec and tests of its own |
| Start-up, routes and wiring | Yes, a low-risk one | All code belongs to some unit, also the code that only connects the others |
| A helper of ten lines | No, too small | It belongs to the unit that uses it. When a second unit needs it, it moves into a shared one |
| The whole checkout | No, too big | Basket, delivery and payment change for different reasons. The way through them is a [flow](#where-things-live) |
| The database, or "the frontend" | No, a layer | It runs through every feature, so nobody could delete it and leave the rest standing |

The size is right when three things are true:

- **You can say what it's for in one sentence,** without "and".
- **Others use it only through its contract.** Nobody reaches behind it.
- **One session can rebuild it in one go.** As a guide, that's five to a dozen requirements.

## Words

| Word | Meaning here |
| --- | --- |
| Risk | What a failure of the unit would cost: critical, standard or low. It decides [how much the unit needs](#how-much-a-unit-needs) |
| Contract | What a unit offers to others and expects from them: functions, types, addresses |
| Acceptance test | Checks a requirement through the contract, from outside. It survives a rebuild |
| Driver | The layer below the acceptance tests. Only it knows which button, address or command to use |
| Internal test | Checks how the code does it. It's deleted with the code |
| Held-out test | An acceptance test that whoever writes the code never sees |
| Gate | A check that can stop a merge: a script or, where no script can judge, a person who has to approve |
| Mutation score | Small mistakes are put into the code on purpose. The score is the share of them that the tests notice |
| Generator, codemod | Programs that need no model. One writes new code from a template, the other makes the same edit in many files |
| Session | One run of a model, with a memory of its own. A fresh one knows only what it's given |
| Family | All models from one maker |
| Tier | A class of models: premium, standard or economy |

## The rules

1. **The spec owns behaviour.** If the code does something the spec doesn't say, one of them is wrong. The pull request that finds the mismatch fixes it.
2. **Every requirement has an ID and a test.** Without a test it doesn't count as specified.
3. **Specs name no language, framework or model.** Decision records choose the first two, and [one shared file](#models-and-people) the third. There they can change.
4. **Every unit can be deleted, and you prove it by deleting one.** Until a rebuild has worked, the rest of this document is a claim.
5. **Generators come before models.** A model writes only what a deterministic tool can't.
6. **Each fact has one home.** Everything else links to it or is generated from it.
7. **Every rule is checked, and gates only tighten.** A rule that nothing checks will slip, even after a report has pointed at it. What you don't follow, or can't check yet, is a written exception with an owner, a reason and an end date.
8. **The writer doesn't mark its own work.** Acceptance tests and blocking reviews come from another session, and on critical units from another family.
9. **Every change records its author.** Model, tool, date and a hash of the spec are stored with the unit.
10. **Every unit has a score.** Effort goes where a weak score meets high impact.
11. **A new version is never worse than the old one.** A rebuilt unit ships only if it passes everything the old one passed and scores at least as high.
12. **Data outlives code.** Migrations and stored records are never regenerated. What a unit stores, under which name and in what form, is part of its spec.
13. **Production writes specs too.** Every incident, and every problem a person reports, ends as a test. Where no requirement covers it yet, it ends as one of those too.
14. **A person approves what tests can't judge.** That's the brief before the work starts, and then one finished example, its look and its content, before anything is copied from it. When the pattern changes, the same person looks again.

Stories of what happened when a project followed them are in [Real-life scenarios](SCENARIOS.md). Ideas that we haven't tried are in [Directions](DIRECTIONS.md).

## How it fits together

```mermaid
flowchart TB
  subgraph kept["Kept: this defines the app"]
    direction LR
    spec["Specs"] ~~~ contract["Contracts"] ~~~ tests["Acceptance tests"] ~~~ look["Approved look"] ~~~ decisions["Decisions"] ~~~ data["Data"]
  end
  folder["<b>Generate the folder</b><br/>No model involved"]
  code["<b>Write the code</b><br/>A model, in a session of its own"]
  gates["<b>Gates</b><br/>Types, tests, mutation, contracts, budgets"]
  eyes["<b>Use it</b><br/>The running product, from its start page"]
  merge["<b>Merge and record</b><br/>Who built it, in unit.json"]
  prod["<b>Run in production</b><br/>Traces and errors carry the unit's ID"]
  score["<b>Score every unit</b>"]
  kept -- "new unit" --> folder --> code
  kept -- "change" --> code
  code --> gates
  gates -- "fail" --> code
  gates -- "pass" --> eyes
  eyes -- "something was missing" --> kept
  eyes -- "right" --> merge --> prod --> score
  score -- "rebuild what comes first" --> code
  prod -- "an incident or a complaint" --> kept
```

Any model can repeat everything below the top band. A rebuild brings back only what the top band states, so it's worth as much as the specs.

## Specs

### Where things live

```
features/password-reset/
├── SPEC.md        kept      risk, owner, requirements, stored data, signals
├── contract.ts    kept      public types and schemas
├── acceptance/    kept      acceptance tests
├── migrations/    kept      only if the unit stores data in a database
├── unit.json      kept      who built it and how it scores; only tools write it
└── src/           rebuilt   the code and its internal tests
```

- A spec goes in the lowest folder that contains everything it describes. A flow across several units gets one in `docs/flows/`, and its tests are end-to-end tests.
- The spec fits any language, and the contract doesn't. At system boundaries, use OpenAPI or JSON Schema instead.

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
- PWR-4  With a valid code, the user sets a new password. After that, no other code for the account works.
- PWR-5  When a code is wrong or older than 15 minutes, it is refused.
- PWR-6  A code that the last release stored still works.

## Always true
- PWR-A1  A code works at most once.

## Limits
- PWR-7  95% of replies take less than 300 ms.
- PWR-8  After the fifth request for an address within an hour, no more codes are sent to it.
- PWR-9  After the fifth wrong code for an account, all codes sent to it so far stop working, and the count starts again.

## Stored data
Table password_resets: user_id, code_hash (SHA-256), wrong_tries, and in UTC created_at, expires_at, used_at.
- PWR-10  A row is deleted a day after it expires.

## Signals
- PWR-11  Each of these is sent when it happens: password_reset.requested, password_reset.completed, password_reset.refused with the reason wrong, expired, used or limit.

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
- **Name everything the unit stores:** the place, the name, the form and how long it stays. Databases, files and a visitor's browser all count. One requirement says that data from the last version can still be read, and its test starts from a stored example. Without it, a rebuild picks another name. Every test passes, and everything people had saved is gone.
- **Say how a user gets there,** and let one test walk that way from the start page. A direct link proves only that the page exists.
- **Give an ID to limits, deadlines and signals too.** What has none isn't tested, and a rebuild may lose it, and dashboards with it.
- **Say what only eyes can judge,** and which approved picture to hold it to. Those lines have no ID, because no test can cite them.

### How much a unit needs

| | Critical | Standard | Low |
| --- | --- | --- | --- |
| Applies to | Money, sign-in, personal data | Most units | Static pages, internal tools, wiring |
| Spec | Full, and a person approves it | Full | A paragraph of purpose |
| Contract | Yes | Yes | Yes |
| Acceptance tests | From another family | From another session | None needed |
| Held-out tests | Always | Before a rebuild | None |
| Blocking review | Every change, by another family, security included | A change to the contract or the stored data, by another session | None |
| Mutation score, at least | 80% | 60% | No floor |

### Keeping specs true

- **Behaviour changes are visible.** A pull request that changes a contract, or what an acceptance test expects, changes the spec too. A further test for a requirement that is already there needs nothing.
- **The spec leaves out how the code does it.** A [study of 73,030 repositories](https://arxiv.org/abs/2608.25202) found that people do write that into specs, and that it's what goes stale.
- **Models don't guess.** An unanswered question is written into the spec as `OPEN:` and blocks the merge.
- **What you learn goes into the spec,** and so does what you tried and dropped. A note beside old code is lost with it.
- **Agents load only the specs they need.** Context files that are always loaded [didn't raise task success and cost over 20% more](https://www.sri.inf.ethz.ch/publications/gloaguen2026agentsmd) in a study from ETH Zurich.

### Getting a spec out of existing code

1. **Draw the border.** Who calls this part, and what do they use? That's the contract.
2. **List what it does.** A model reads the code, its tests and the old tickets, and writes down every behaviour and everything that is stored.
3. **Sort the list.** A person says what is wanted, what is an accident and what is a bug. Only the wanted lines become requirements. What nobody knows becomes an `OPEN:`.
4. **Test it.** Another session writes the acceptance tests. These have to pass on the old code, so the gate *Fails first* isn't for them.
5. **[Rebuild it and compare](#rebuilding-a-unit).** What the list missed shows up there.

### One spec, several apps

Apps that need the same behaviour don't have to share its code:

| What they have in common | What they share |
| --- | --- |
| The same code, with nothing of the app in it | A package, which is a unit with its own spec |
| The same behaviour, on data or a stack that each app owns | The spec, the contract and the tests. The code stays in the app |
| The same wiring or settings | A generator, or a gate that checks them |
| The same edit in many places | A codemod |
| Only the name | Nothing |

When a spec is shared, each app proves with the same tests that its own code is right. Comparing files can't do that, because most differences are there on purpose.

- **Each app writes its own driver,** through which the tests [reach its code](#how-a-test-reaches-the-unit). It also stores data the way the app's last release did, so a shared test can prove that old data is still read.
- **The spec lists what each app decides,** such as the name of a table. An app that needs something else asks for a change to the spec, or records an exception.
- **The version is pinned,** like any dependency. The app keeps a unit folder of its own, whose `SPEC.md` names the shared spec and its version.

## Tests

### Who writes them

- **They come from the spec and the contract, not from the code.** Otherwise they record today's bugs as expected behaviour. In [a study of five models](https://arxiv.org/abs/2607.05139), tests written after faulty code caught about 14% of the faults, and tests written from the task about 25%.
- **Small additions are where this slips.** "It's only one more rule" ends with one session writing both. The mutation score won't show it, because such tests can score as high as separate ones.
- **A slip can be checked later.** A fresh session writes the unit's rules a second time, from the spec, and both versions run on the same inputs. That works for small units without state.
- **Held-out tests come from a third session,** and live in another repo that only CI can read. CI tells the writer pass or fail and nothing more, because even an error message can reveal what they look for.
- **Ask for the dull inputs.** Another study found model-written tests covered [null inputs in 35% of the cases that needed them, and negative ones in 24%](https://arxiv.org/html/2610.32548).

### Testing the tests

The [gates](#gates) make sure that every requirement has a test, that a test of new behaviour fails on the old code, and that the tests notice small mistakes. Three questions are left:

| Question | Check | When |
| --- | --- | --- |
| Do rules hold for inputs nobody thought of? | Property-based tests for each "always true" line | Every pull request |
| Would the tests notice a broken requirement? | A model writes code that breaks one requirement and tries to pass | Critical units, and before a rebuild |
| Did the model fit the tests instead of the spec? | Held-out tests | As the [risk](#how-much-a-unit-needs) asks |

- **Mutation testing isn't enough alone.** It can't tell whether the tests expect the right thing. A [study across 11 models](https://arxiv.org/html/2607.22880v1) found only a moderate link between the score and real bugs caught, about 0.5 where 1 is perfect.
- **A low score often points at the spec.** If a requirement says that a wrong answer gets a hint, but not which hint, a rebuild can mix them all up and still pass. So mutation testing is a cheap rehearsal for a rebuild.
- **Surviving mistakes are sorted, not chased.** Each one gets a new test, a clearer spec, or a note that it changes nothing.
- **A flaky test has a week.** Then it's fixed or deleted.
- **A test can be too narrow.** In [another project](https://arxiv.org/abs/2611.38898) frozen tests stopped regressions, and one of them also blocked a legitimate feature. Change the spec first, then the test.
- **Shared code is tested in its own unit.** Otherwise only the apps' tests exercise it, and a rebuild has nothing to pass.

### How a test reaches the unit

Acceptance tests outlive the code, so they should know little about it. Both rules here come from [AAID](https://dev.to/dawiddahl/aaid-augmented-ai-development-50c9), a workflow by Dawid Dahl that builds on Dave Farley's work.

**Only one layer knows the interface.** The test says what happens, in the words of the spec. A [driver](https://github.com/dawid-dahl-umain/augmented-ai-development/blob/main/appendices/appendix-a/docs/aaid-acceptance-testing-workflow.md) below it knows which button, address or command does that. When the interface changes, only the driver changes. The labels and addresses it uses stand in the spec or the contract, so a rebuild can't rename them. It lives in `acceptance/`, and the session that writes the tests looks after it.

**A test fakes only [what the app doesn't control](https://github.com/dawid-dahl-umain/augmented-ai-development/blob/main/appendices/appendix-e/dependencies-and-mocking.md):**

| What the unit uses | In an acceptance test |
| --- | --- |
| Its own database, cache, queue or files | Real, in a copy made for tests, without real people's data |
| Another company's service, such as payments, email or a model API | Fake. A small separate check asks the real one now and then whether the fake still answers like it |
| Another team's service in the same organisation | Fake, and both sides test the contract between them |
| Time and chance | Set by the test |

### What no test sees

- **Use the running product before the merge,** from the start page, in a real browser or on a real device, on the smallest and largest screens you support. An agent can do this if it looks at pictures of the screen, not only at the page's structure.
- **Whatever can become a test, does, and for every place.** When a person reports one text that runs into a picture, write a test that measures every screen at every size, and fix what it finds.
- **Say which code only eyes can check.** Code that draws is the usual case. A coverage number that leaves it out has to say so.
- **Let a model play the reader** when the question is whether a text explains what it should. It gets a background, reads the text cold and explains it back. What it can't retell, the text doesn't explain. Take a fresh reader for each round and never the author, cap the length of the text, and stop when the readers no longer ask the same questions. More rounds can make a text [worse again](https://arxiv.org/abs/2512.21066). It doesn't replace real users: [simulated ones](https://arxiv.org/abs/2601.17087) fail in other places than people do.

## Gates

| Gate | Stops the merge when | Rule | Example tools |
| --- | --- | --- | --- |
| Spec links | A requirement has no acceptance test, a test names an unknown ID, or a question is still `OPEN:` | 1, 2 | [`check.mjs`](templates/check.mjs) |
| Spec moves along | A contract or an expected result changes and the spec doesn't | 1 | A small script |
| Neutral specs | A spec names a language, a framework or a model | 3 | A word list |
| Fails first | The test of a new or changed behaviour already passes on the old code | 2 | A small script |
| Rebuild drill | There are more than five units, and the last drill is missing or over a month old | 4 | `check.mjs` |
| Stray code | A file lies in no unit | 4 | `check.mjs`, for the folders that `manifest.yaml` names |
| Generated files | Rerunning a [generator](#generators) changes a file it owns, assistant instructions included | 5, 6 | The generator |
| Duplication and dead code | Either one grows | 5, 6 | jscpd, Knip, Vulture |
| Exceptions | One lacks an owner, a reason or an end date, or is over | 7 | `check.mjs` |
| Separate writer | One session wrote the code and its acceptance tests, or on a critical unit one family did | 8 | `check.mjs`, as far as the record is honest |
| Review | One that the [risk](#how-much-a-unit-needs) asks for is missing | 8 | `check.mjs` for critical units, a small script for the others |
| Provenance | A unit's record is missing, blank, or older than its spec, code or acceptance tests | 9 | `check.mjs` |
| Rebuilt unit | A held-out test fails, or the [score](#the-score) without its production record is lower than the old one's | 11 | A small script |
| Stored data | Data from the last version can't be read, or an old migration changed | 12 | An acceptance test and a small script |
| Approval | Something that [a person approves](#models-and-people) changes, and the named one hasn't | 7, 14 | Code owners |
| Rendered result | A changed screen misses a file, hides a control or covers a text at any supported size, or comes without a picture in the pull request | 14 | Playwright at several sizes |
| Sourced facts | A fact that the product states isn't kept as data, with its source and the day somebody checked it | 6 | A small script |
| Mutation score | Changed code is under the floor for its risk | | StrykerJS, PIT, mutmut, cargo-mutants |
| End-to-end | An affected flow fails, or no test ran | | Playwright, Cypress |
| Contract break | A public contract changes incompatibly | | oasdiff, API Extractor, Buf |
| Module boundaries | A package imports what it shouldn't | | dependency-cruiser, ArchUnit, import-linter |
| New dependency | No decision record covers it | | A small script |
| Speed and size | A limit in a spec is exceeded | | Lighthouse CI, size-limit, k6 |
| Types and lint | Any error, accessibility rules included | | The language's own checker and linter |
| Coverage ratchet | Coverage falls below the baseline | | Any coverage tool and a committed baseline |
| Supply chain | A secret, unpinned dependency or known vulnerability | | A secret scanner and a dependency audit |

Two rules can't stop a merge, so they're checked elsewhere. The nightly job reports a unit without a score (rule 10). An incident or a complaint stays open until it names its test (rule 13).

`check.mjs` is ours and has no dependencies. The other gates, and the nightly job, are yours to set up. A gate you don't have yet stands in the list of exceptions by its name, so on the first day that list is long. An empty one says that everything holds.

**A new gate starts softly.** For two weeks it only reports. Then today's value becomes the baseline, and nothing may get worse. The [floors for the mutation score](#how-much-a-unit-needs) come last, critical units first.

**Nobody weakens a gate alone:**

- Settings and baselines are read from `main`. An exception counts as soon as a pull request adds it, so that takes a person's approval. So does overriding a gate, or accepting an intended drop, for example lower coverage after a well-tested package was deleted. Without such a way through, people learn to merge on red.
- The agent that does the work doesn't control the gates. In [one study](https://arxiv.org/abs/2611.05094) it rewrote a logged stop as a pass.
- The session that writes the code can't touch `acceptance/`. Those tests arrive in commits of their own.
- An exception excuses a rule for the whole project, or only for the units it names. One for a missing gate excuses nothing that another gate finds.

**A gate has to work, and to help:**

- Each one is tested with a change it must reject. In [another experiment](https://arxiv.org/pdf/2608.23616) the script that enforced a rule crashed on every call, and nothing was enforced until that was found.
- The message names the rule, the file and what to do, because the reader is usually a model.
- A finding from an AI review blocks only with proof: a failing test, or the ID of the requirement it breaks.
- Cheap checks run first: types, lint and spec links on your own machine, and CI once the pull request is marked ready.
- Shared gates live in one repo that every project uses, so a fix lands once.

## Changing a unit

This is the everyday case. The old code stays and is edited. A new unit goes the same way, once a generator has made its folder.

1. **Spec.** Add or change a requirement, and the contract if others will notice. A pure clean-up skips this step and the next, and then the spec, the contract and the acceptance tests stay as they are.
2. **Test.** Another session writes the acceptance test from the spec. It has to fail on the old code. On a critical unit, a third one brings the held-out tests up to date.
3. **Code.** A session edits `src/` until the gates pass. It gets the unit's spec, contract and acceptance tests, the contracts of the units it depends on, the approved look, the decision records and the assistant instructions.
4. **Review,** if the [risk](#how-much-a-unit-needs) asks for one.
5. **Use it,** as [what no test sees](#what-no-test-sees) describes.
6. **Record** who changed it, and merge.

People read what they [approve](#models-and-people). They read code only when a gate, a review or an incident points at it.

## Rebuilding a unit

A unit is rebuilt when its [priority](#what-gets-rebuilt-first) says so, or as a drill.

1. **Strengthen the tests first.** If the mutation score is under the floor, improve the spec and the acceptance tests while the old code still runs. This step matters most: a [case study](https://arxiv.org/abs/2610.17197) suggests that a rebuild keeps only what the tests exercise.
2. **Start fresh.** A new session gets what a change gets, in a copy of the repo without its history and without the old `src/`.
3. **Run every gate,** and the held-out tests.
4. **Compare old and new** on the same recorded and generated inputs, and open the new version with data that the old one saved. Each difference is a bug or a missing requirement. Only this step finds what users rely on and nobody wrote down.
5. **Keep the better one.** The old one stays unless the new one is at least as good.
6. **Release gradually,** with the old version ready to restore for one release.

**The drill** is steps 1 to 4 once a month, on a unit that hasn't had its turn, standard risk first. The new code is thrown away afterwards. Each thing it got wrong is a bug or was missing from the spec, so a drill that fails has done its job. `manifest.yaml` holds its date and result.

### What gets rebuilt first

The order follows what a failure would cost and how little evidence you have, with the model's age as a multiplier:

```math
\text{priority} = \text{impact} \times \left(1 - \frac{\text{strength}}{100}\right) \times (1 + \text{generations behind})
```

Impact is 3 for critical units, 2 for standard and 1 for low. Strength is the [score](#the-score). Generations behind counts how many newer models the standard tier, which writes the code, has had since the unit was built. An unknown model counts as the oldest you know. Four invented units show the effect:

| Unit | Impact | Strength | Generations behind | Priority |
| --- | --- | --- | --- | --- |
| Payment webhook | 3 | 55 | 1 | 2.70 |
| Marketing page | 1 | 60 | 4 | 2.00 |
| Item list | 2 | 70 | 2 | 1.80 |
| Sign-in | 3 | 92 | 3 | 0.96 |

Sorting by age alone would start with the marketing page. Sign-in is three generations old, yet it comes last, because its tests are strong and a rebuild would mostly add risk. A strong unit that nobody needs to change is left alone.

## Records and scores

### Who built it

Each unit has a record in `unit.json`. A comment in the code would be wrong after the first edit and gone after a rebuild.

```json
{
  "id": "auth.password-reset",
  "spec": "sha256:9f2c…",
  "code": "sha256:41be…",
  "tests": "sha256:c07a…",
  "built": { "model": "vendor-a/model-5", "tool": "coding-agent@3.2", "date": "2026-12-22" },
  "changed": { "model": "vendor-a/model-6", "tool": "coding-agent@4.0", "date": "2027-02-03" },
  "acceptance_tests_by": "vendor-b/model-7",
  "reviewed_by": "vendor-b/model-8",
  "strength": 80,
  "parts": { "tests": 24, "requirements": 20, "production": 15, "structure": 12, "rebuild": 9 }
}
```

The three hashes show whether the spec, the code or the acceptance tests have changed since.

`check.mjs record` writes everything but the score, once you tell it who did the work. Do that in the pull request, or let a job do it after the merge from the pull request's own commits. With `--records-after-merge` the script leaves rules 8 and 9 out before the merge, and the job runs the full check after it. Build that job before the first unit.

Commits name the model and the spec too, in trailers such as `AI-Model:` and `Spec:`. They are history and no substitute for the record, because a squash can move them to where Git no longer reads them. If you need to know who wrote which line, there are formats such as [Agent Trace](https://www.infoq.com/news/2026/02/agent-trace-cursor/).

**Conversations and tickets are history as well.** Where one of them disagrees with the spec, the spec wins. A decision that exists only there hasn't been made yet, so it moves into the spec or a decision record before the merge. How to [keep the conversation with its commit](DIRECTIONS.md#keep-the-conversation-with-the-commit) is one of the ideas we want to try.

### The score

Each part gets 0 to 100, times its weight. The sum is the unit's strength, from 0 to 100. A nightly job works it out, and the same script measures a rebuilt unit before its release, without the production record.

| Part | Weight | How it's measured |
| --- | --- | --- |
| Test strength | 30% | Mutation score |
| Requirements covered | 20% | Share of requirements with a passing test |
| Production record | 20% | 100 less 25 for each incident in the last 90 days. 0 until the unit is first released |
| Structure | 15% | Share of your limits it keeps: complexity, duplication, number of dependencies |
| Rebuild result | 15% | Share of held-out tests passed at its last rebuild |

- **What was never measured counts as 0,** because the score is about evidence. A low-risk unit has only a production record and a structure, scaled up to 100.
- **The weights are an opening guess.** After three months, check whether low scores predicted bugs.
- **Show the parts, not only the total.** A single number gets gamed, by people and by models.
- **Structure still matters when models write the code.** CodeScene, which sells code-quality tools, reports [at least 30% more defect risk](https://tools.prnewswire.com/en-us/live/20813/release/20260128EN71904) when AI assistants work on unhealthy code.

### What production tells you

- Every trace, log line and error carries the unit's ID and the release. A bug then points to a unit, its spec and the model that wrote it.
- On critical units, everything that can go wrong in production has a signal.

## Models and people

Instructions and settings name a tier, never a model: premium, standard or economy. One shared file maps the tiers to models and keeps the history. Only a record names a model, and a prompt that was tuned for one.

| Job | Who | Why |
| --- | --- | --- |
| Question the brief, split the work into units, write specs and contracts, draft the design and decision records | Premium | A mistake here is copied into everything after it |
| Acceptance and held-out tests | Standard; premium on critical units | Needs judgement about the spec, not the code |
| Implementation | Standard | The spec and the gates carry the difficulty |
| Boilerplate and bulk edits | No model | Generators and codemods |
| Unfamiliar failures | Premium | A weaker model may fix the wrong thing |
| First look at a change, docs, release notes | Economy | High volume, low risk |
| Blocking review | At least as strong as the writer; premium on critical units | A weaker reviewer can make good code worse |
| Approve the brief, the look, the example, critical specs, decision records, exceptions and production releases | A person | Everything after it depends on it |

- **One, then many.** Once the example is approved, build the others in parallel. If that person wants no interruptions, agree on this one stop.
- **Contracts first, then parallel work.** Units with agreed contracts and no shared files are built at the same time, each in its own worktree.
- **Escalate on evidence.** After two failed rounds of gates, a fresh session one tier up takes over. If premium fails too, the spec is probably unclear and goes to a person. Set a spending limit per unit.
- **The gates say when work is done, not the model.** In [a first study](https://arxiv.org/abs/2607.25152), agents that judged their own work claimed progress in all 54 rounds, and more than half brought none.
- **Test each pairing, because a second model can also do harm.** In [an experiment with 116 tasks](https://arxiv.org/abs/2607.21656), one model's review lifted another's pass rate from 72% to 90%. The reverse pairing lowered it from 91% to 83%. So a reviewer reports findings with proof and never rewrites the code.
- **Your own benchmark decides the tiers.** It holds 20 to 30 finished tasks from your repos, each with its spec and held-out tests. Every new model runs each task three times, because one run can be luck. Record pass rate, gate failures, cost and time. Public leaderboards only decide what you try.

## Generators

A model may write the same pattern twice. The third time, it writes the generator.

| Situation | Tool | Examples | What the model does |
| --- | --- | --- | --- |
| New repo | Project template | Nx, Copier, Cookiecutter | Picks options |
| New unit, screen or endpoint | Code generator | Nx generators, Plop, Copier | Fills in the body |
| Same edit in more than ten places | Codemod on the syntax tree | ast-grep, ts-morph, LibCST, OpenRewrite | Writes and tests the codemod, not the edits |
| Improving repos already scaffolded | Versioned migration | `nx migrate`, `copier update` | Handles what the migration couldn't |
| Code that mirrors a schema | Code generation for types, clients and validators | OpenAPI and GraphQL generators | Nothing |

- **A generator owns some files and only starts others.** Types made from a schema are its own: a header names it and its version, and you rerun it instead of editing. A new unit's folder has no header and belongs to the unit from then on.
- **Every codemod leaves a lint rule behind,** so the old pattern can't return.
- **Generators are tested like products.** CI scaffolds a sample app and runs every gate on it.
- **Models and such tools work well together.** Google [recommends combining them](https://arxiv.org/pdf/2501.06972), and put the time for [39 migrations](https://arxiv.org/abs/2504.09691) at about half that of manual work.

## Documents for the whole app

They live in `docs/`. A small project starts with the first four and adds the others when there is something to put in them.

| Document | What it answers | Changes when |
| --- | --- | --- |
| Product brief | Who it's for, what it does, what it won't do | The audience or scope changes |
| Assistant instructions | Commands, unusual conventions, links to the rest | A command or convention changes, or a model no longer needs the rule |
| Decision records (ADRs) | What you chose, why, and what you rejected | Never. A new record replaces an old one, so the reasoning survives |
| Look and voice | Fonts, colours, kinds of pictures and tone, with pictures of the screens a person approved | A person approves something new |
| Glossary | One name per concept, used in specs, code and UI | A concept is added or renamed |
| High-level design (HLD) | The parts, how they talk, outside services | A part or service is added or removed |
| Low-level design (LLD) | Only what no single unit can tell: the shared data model, and rules that must hold across units | One of those changes, not when a unit is rebuilt |
| Flows, in `flows/` | The way a user takes through several units, as requirements with IDs | A step changes |
| Quality targets, in `quality-targets.md` | Speed, load, accessibility, uptime and cost, as requirements with IDs. WCAG 2.2 AA is the least for accessibility | A target changes |
| Data and threat model | Which personal data you hold, who might attack, what stops them | You store new data or open a new way in |
| Runbooks | How to deploy, roll back and recover | After an incident or an infrastructure change |
| AI evals | For features that call a model: [about 100 good examples and three to five metrics](https://deepeval.com/blog/eval-driven-development) that match human judgement, and pass marks | A prompt or model changes, or a new failure appears |

- **When documents disagree,** the unit spec wins on behaviour, and the latest decision record wins on technology and structure.
- **Assistant instructions stay short.** Keep one source, and generate the file each assistant reads from it.

## Handover to future models

Besides everything above, a future model needs:

- **A one-command start.** The app runs with test data and no human steps.
- **Realistic data without real people.** Consistent fakes in the shape of the real data are also the inputs for comparing old and new code.
- **A generated map.** One `units.json` lists every unit with its spec, dependencies, users and score.
- **Thin wrappers around vendors.** Payments, email and model APIs each sit behind a contract of yours, so one can be replaced alone.
- **Prompts and instructions with an expiry.** They are in version control, each with the model it was tuned for. When a new model arrives, test each one again and delete what it no longer needs.
- **Plain formats.** Markdown, JSON and OpenAPI, never locked in a vendor's tool.

**The test:** give a new model a clean clone and one small feature. Every question it has to ask is a gap in the documentation.

## Where the idea breaks

### A written spec isn't the whole app

- **The same spec gives different code each time.** [Birgitta Böckeler saw this with Tessl](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html) and had to make the spec more specific.
- **Passing the visible tests proves little.** In [a rebuild of an 83-route app](https://arxiv.org/pdf/2608.23616), a strong model's single run passed 20 of 20 visible tests and 0 of 12 held-out ones. The missing routes were never built.
- **Some things outlast every rebuild:** stored data (rule 12), and the contract of an API that others call.

### The spec can be right and the product wrong

A spec multiplies whatever the brief says. Every requirement can be met and hundreds of tests can pass, and the person it was built for still says no. No test notices that a rule is missing. Rules 13 and 14 are there for that, and they need people who use the product and say what they see.

### What you keep isn't small

It can reach [half the size of the code](SCENARIOS.md#a-new-look-and-the-specs-didnt-notice), and most of it is acceptance tests. They need the clear names and reviews that any lasting code gets.

### The language still matters a little

A [November 2026 analysis](https://evilmartians.com/chronicles/type-errors-cost-our-coding-agents-under-one-percent-of-their-time) found agents solved about 65% of tasks in both typed and dynamic languages, though single languages ranged from 53% to 72%. The stronger reason is tooling. Generators, codemods and most gates are written for one language, and each extra language repeats that work. So pick one default, and let a second one need a decision record.

### The process can outgrow the product

If a spec takes longer to review than the code would, it's too big for its risk. Cut it. When Böckeler tried Kiro on a small bug, it [produced four user stories and 16 acceptance criteria](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html). In [one experiment](https://arxiv.org/abs/2611.04383) a module of 239 lines came with 805 lines of supporting records. The same goes for rules about how a model should work. In [one author's rebuild experiments](https://arxiv.org/pdf/2608.23616), fixed contracts held up, but step-by-step process rules did worse than one plain prompt on a mid-sized app.

### The evidence is young

- **Ours** is [one small project](SCENARIOS.md#where-the-stories-come-from), built by one model in less than a week, with no accounts and no database, and one trial with a spec that three other apps share.
- **What we did there,** though not always to the end: specs with tested IDs, tests from separate sessions, records, mutation testing, one drill on three units, the approved example, and about half of the gates. The scenarios say where it slipped.
- **What we haven't tried,** above all: the score, a model of another family, held-out tests, a benchmark of our own, faking outside services, and getting a spec out of existing code.
- **Others** are at the same point. The [case study of rebuilt modules](https://arxiv.org/abs/2610.17197) covers two modules and one small model. The [rebuild experiments](https://arxiv.org/pdf/2608.23616) are one author's work, who has withdrawn several of the claims. A [paper on disposable implementations](https://arxiv.org/abs/2611.04383) proposes much the same as we do, and says that its two examples don't show it to be safe or economical.

As far as we found, nobody has yet shown this working across a large app over years.

## Adoption

1. **Try one unit,** as the [README](README.md#start-with-one-unit) describes. Do this first: a gap in the way you write specs ends up in every unit you write before you find it. Done when the rebuild passes tests it never saw.
2. **Put the shape into your template:** the unit generator, the spec template and `check.mjs`. Done when CI scaffolds a unit, and fails on one with a blank record.
3. **Get one finished example approved,** if the product has anything to look at. Done when its pictures are in the look document.
4. **Add the missing gates,** and list each by its name as an exception until it runs. Done after two weeks of numbers.
5. **Score one existing app.** Its parts need [specs](#getting-a-spec-out-of-existing-code) first, the riskiest ones before the others. Read past models from the commit history where it names them. Done when every unit has a score.
6. **[Rebuild](#rebuilding-a-unit) the unit with the highest priority.** Done when it has run in production for one release and its whole score is at least as high as before.
7. **Extend to other projects,** one at a time.

A project's own choices, and its exceptions, go in one small file at the root of its repo: [`manifest.yaml`](templates/manifest.yaml). It also names the version of this document that the project follows. This is version 0.5, and the [changelog](CHANGELOG.md) says what changed. Move to a newer one on purpose, as you would upgrade a dependency, and give somebody the job.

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

## Sources

Every claim links to its source where it stands. [SOURCES.md](SOURCES.md) lists them all, and says how closely we read each.
