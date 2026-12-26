# Manifesto for LLM-driven development

We keep the spec and treat the code as replaceable. An app is defined by its requirements, contracts, acceptance tests, approved look, decisions and data. Any part of the code can be deleted and rebuilt from those by a better model.

"We" here means any team that adopts this document. It's independent of company, language, framework and model vendor. Tools are named only as examples.

## The rules

1. **The spec owns behaviour.** If the code does something the spec doesn't say, one of them is wrong. The pull request that finds the mismatch fixes it.
2. **Every requirement has an ID and a test.** Until a test cites it, a requirement doesn't count as specified.
3. **Behaviour specs name no language, framework or model.** Those choices live in decision records, where they can change.
4. **Every unit can be deleted, and we prove it by deleting one.** A unit is one folder with one public interface, one spec and its own acceptance tests. Until a rebuild has worked, the rest of this document is a claim.
5. **Generators and codemods come before models.** A model writes only what a deterministic tool can't.
6. **Each fact has one home.** Everything else links to it or is generated from it.
7. **Every rule has a gate, and gates only tighten.** A rule that nothing checks will slip, even after a report has pointed at it. An exception is written down with an owner, a reason and an end date.
8. **The writer doesn't mark its own work.** Acceptance tests and blocking reviews come from a different session, and on critical units from a different model.
9. **Every change records its author.** Model, tool, spec version and date are stored with the unit.
10. **Every unit has a score.** We spend effort where a weak score meets high impact.
11. **A new version must beat the old one.** A rebuilt unit ships only if it passes everything the old one passed and scores at least as high.
12. **Data outlives code.** Migrations and stored records are never regenerated. What a unit stores, under which name and in what form, is part of what we keep.
13. **Production writes specs too.** Every incident, and every problem a person reports, ends as a new requirement and a test.
14. **A person approves what tests can't judge.** The brief and one finished example, its look and its content, are approved before anything is copied from them. When the pattern changes, the same person looks again.

The rules build on four sources. GitHub's Spec Kit [separates the stable "what" from the flexible "how"](https://blog.github.com/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/). DeepEval [defines "good" before building](https://deepeval.com/blog/eval-driven-development). Documentation-Driven Development [wants a project rebuildable from its documents](https://documentationfirst.ai/). Apiiro [treats model output as unproven until checked](https://apiiro.com/glossary/llm-driven-development).

We add three things we didn't find there: proof that a rebuild works, a record of which model wrote what, and a way to pick what to rebuild first.

Several rules were sharpened by our pilot, three websites with 37 units:

- [Building the first two](reports/2026-12-two-static-sites.md). The rules that had a gate held. The ones without a gate slipped, usually without anybody noticing. That gave us rule 14 and the wording of rules 4 and 7.
- [Deleting three units](reports/2026-12-three-rebuilds.md). The rebuilt code worked, and couldn't find what visitors had saved. That gave us the second half of rule 12.
- [Two days after the release](reports/2026-12-two-days-after-release.md). Every test passed, and a person still found nearly everything that mattered. Rules 13 and 14 now cover what people report and what the content says. And because the rules without a gate had slipped again, the templates now bring [the check](templates/check.mjs) with them.

### What each goal rests on

| Goal | What carries it | How we see it |
| --- | --- | --- |
| Consistency | Generators, codemods, shared gates | Units that still match their generator |
| Quality | Hard gates, writer kept apart from reviewer, a person's approval of the look | Bugs reaching production, per unit |
| Scalability | Explicit contracts, so units are built in parallel; load targets with numbers | Tasks blocked by another unit; load-test results |
| Testability | Requirement IDs, tests through the public interface | Mutation score; requirements with no test |
| Observability | Signals named in each spec, unit ID on every trace | Share of errors traced to a unit |
| Organisation | One folder per unit, one map of documents | Questions a fresh session has to ask |
| Maintenance | Scores, provenance, a rebuild queue | The weakest unit's score over time |
| DRY | One home per fact, a duplication gate | Duplicated lines, % |

## How it fits together

```mermaid
flowchart TB
  subgraph kept["Kept: this defines the app"]
    direction LR
    spec["Spec"] ~~~ contract["Contract"] ~~~ tests["Acceptance tests"] ~~~ look["Approved look"] ~~~ decisions["Decisions"] ~~~ data["Data"]
  end
  shell["<b>Generate the shell</b><br/>A code generator, no model involved"]
  code["<b>Write the code</b><br/>A model, in a session of its own"]
  gates["<b>Hard gates</b><br/>Types, tests, mutation, contracts, budgets"]
  eyes["<b>Use it</b><br/>The running product, from its start page, on a small and a large screen"]
  merge["<b>Merge and record</b><br/>Model, date and spec version in unit.json"]
  prod["<b>Run in production</b><br/>Traces and errors carry the unit ID"]
  score["<b>Score every unit</b><br/>Strength, impact, age of the model"]
  kept -- "new unit" --> shell
  shell --> code
  code --> gates
  gates -- "fail: fix or escalate" --> code
  gates -- "pass" --> eyes
  eyes -- "wrong: fix the code, the look or the brief" --> kept
  eyes -- "right" --> merge
  merge --> prod
  prod --> score
  score -- "rebuild the weakest" --> shell
  prod -- "an incident becomes a requirement and a test" --> kept
```

The top band is what we would need to rebuild the app from nothing. Everything below it can be repeated, by any model, as often as it pays off.

The kept part does outlive the code. In [the pilot](reports/2026-12-two-static-sites.md) a redesign removed 27% of the code's lines and 0.2% of the kept ones, and no contract changed. Small units with clear contracts also make growth cheap. The third site took 7,000 new lines, and fewer than 120 of them went into the code that the sites share.

It can also bring the code back, with limits. When [three units were deleted](reports/2026-12-three-rebuilds.md), every rule that a spec stated came back. What no spec stated didn't: two hints changed, and saved progress was lost.

## Specs

Unit specs sit beside the code, as unit tests do, but they outlive it. A unit test describes one implementation and dies with it. The spec, the contract and the acceptance tests survive a rebuild.

### Where things live

```
features/password-reset/
├── SPEC.md        kept      risk, owner, requirements with IDs, limits, signals
├── contract.ts    kept      public types and schemas
├── acceptance/    kept      tests through the public interface only
├── unit.json      kept      who built it and how it scores
└── src/           rebuilt   implementation and its own unit tests
```

- A spec goes in the lowest folder that contains everything it describes.
- A flow that crosses units gets its spec in `docs/flows/`.
- The example uses TypeScript, but the layout works in any language. The contract is the one kept file tied to it, so at system boundaries we use OpenAPI or JSON Schema.
- People and models write `SPEC.md`. Only tools write `unit.json`. No fact appears in both, apart from the ID that links them.

### What a unit spec contains

Each requirement is one testable sentence: when something happens, the system does something. For example:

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
Sign-in page, link "Forgot your password?"

## Requirements
- PWR-1  When someone asks for a reset, the reply is the same whether or not the account exists.
- PWR-2  When a code is used, every other code for that account stops working.
- PWR-3  When a code is older than 15 minutes, it is refused.

## Always true
- PWR-A1  A code works at most once.

## Limits
Reply within 300 ms for 95% of requests. Five requests per account per hour.

## Stored data
Table password_resets: user_id, code_hash (SHA-256), expires_at (UTC). A row is deleted after a day.

## Signals
password_reset.requested, password_reset.completed, password_reset.refused{reason}

## Not covered
Accounts that sign in only through Google.

## Why
ADR-0012: codes, not links.
```

### Writing a requirement that a stranger can test

- **Name the number, the rounding and the edge.** "About half get through" can't be tested. "Rounded to whole ones, 43 to 57 of a hundred get through" can.
- **What the test writer has to guess goes back into the spec.** That session reads the spec the way a rebuild will. In the pilot it guessed wherever a spec gave no number, limit or rounding.
- **Name everything the unit stores:** the place, the name, the form and how long it stays. That covers database tables, files, and what sits in a visitor's browser. One requirement then says that data written by the last version can still be read, and its test starts from a stored example. In our rebuilds a new session picked another name for the same data. Every test passed, and everybody's saved progress was gone.
- **Say how a user gets there.** *Way in* names the path from the start page, and one test walks it. In the pilot a new section passed every check through its direct link. The person who had asked for it couldn't find it.
- **Name everything other units use.** The contract lists each function and type that is used from outside. In the same rebuilds one contract had left one out.
- **Say what only eyes can judge.** A section *Judged by eye* says what to look at and which approved picture to hold it to. Its lines have no ID, because no test can cite them.

### How much spec a unit needs

The size follows the stakes. When Birgitta Böckeler tried Kiro on a small bug, it [produced four user stories and 16 acceptance criteria](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html).

| Risk | Applies to | Needs |
| --- | --- | --- |
| Critical | Money, sign-in, personal data | Full spec, read by a person, plus held-out tests that the implementing model never sees |
| Standard | Most features | Requirements, contract, acceptance tests |
| Low | Static pages, internal tools | One paragraph of purpose and a contract |

### Keeping specs true

- **Order of work:** spec, then a failing acceptance test, then code.
- **Behaviour changes are visible.** A pull request that edits a contract or an acceptance test must also edit the spec. One marked "no behaviour change" must leave all three alone.
- **The spec leaves out how the code does it.** A [2026 study of 73,030 repositories](https://arxiv.org/abs/2608.25202) found that people do write implementation detail into specs, and that this is what goes stale.
- **IDs are checked in CI.** It fails on a requirement no test cites, and on a test citing an ID that doesn't exist.
- **Models don't guess.** An unanswered question is written into the spec as `OPEN:` and blocks the merge.
- **Rebuild drill, monthly.** We delete one unit's `src/` and a fresh session rebuilds it without seeing the old code. Whatever it gets wrong was missing from the spec. The first drill comes early, while there are few units and a gap in the way we write specs is cheap to fix. `manifest.yaml` holds the date of the last one, so CI can ask for the next.
- **Agents load only the specs they need.** Context files that are always loaded [didn't raise task success and cost over 20% more](https://www.sri.inf.ethz.ch/publications/gloaguen2026agentsmd) in a study from ETH Zurich.
- **What we learn about a unit goes into its spec.** A note tied to old code is lost when the code is rebuilt.

### One spec, several apps

Two apps that need the same behaviour don't have to share its code. They can share the spec and its acceptance tests, and each proves that its own code passes them.

| What the apps have in common | What they share |
| --- | --- |
| The same code, with nothing of the app in it | A package, which is a unit with its own spec |
| The same behaviour, on data or a stack that each app owns | The spec, the contract and the tests. The code stays in the app |
| The same wiring or settings | A generator, or a gate that checks them |
| The same edit in many places | A codemod, and the lint rule it leaves behind |
| Only the name | Nothing |

Comparing files doesn't tell whether two copies still agree, because most differences are there on purpose. Running one set of tests against both does.

- **The tests reach the unit through a small adapter** that each app writes around its own code. They name no test runner, so every app uses the one it has.
- **The adapter also writes stored data the way the app's last release did.** That's how a shared test can prove that a new version still reads the old data.
- **The spec lists what each app decides,** such as the name of a table or the longest time allowed. An app that needs something else asks for a change to the spec, or records an exception.
- **The version is pinned.** An app takes a new version of a shared spec on purpose, like any dependency.

We tried this once, on [a rate limiter that existed three times](reports/2026-12-three-rebuilds.md#one-spec-against-three-apps).

## App-level documents

We keep both a high-level design (HLD) and a low-level design (LLD), but shrink the LLD. An LLD that describes current internals goes stale at every rebuild. It should hold only what no single unit can tell you: the data model, rules that must always hold, and flows across units.

| Document | What it answers | Changes when |
| --- | --- | --- |
| Product brief | Who it's for, what it does, what it won't do | The audience or scope changes |
| Look and voice | Fonts, colours, kinds of pictures and tone, with pictures of the screens a person approved | A person approves something new |
| HLD | The parts, how they talk, main flows, outside services | A part or service is added or removed |
| LLD | Data model, invariants, flows across units | One of those changes, not when a unit is rebuilt |
| Decision records (ADRs) | What we chose, why, and what we rejected | Never; a new record replaces an old one |
| Glossary | One name per concept, used in specs, code and UI | A concept is added or renamed |
| Quality targets | Speed, load, accessibility, uptime and cost, as numbers | A target changes |
| Data and threat model | Which personal data we hold, who might attack, what stops them | We store new data or open a new way in |
| Runbooks | How to deploy, roll back and recover | After an incident or an infrastructure change |
| AI evals | For features that call a model: the example set and pass marks | A prompt or model changes, or a new failure appears |
| Assistant instructions | Commands, unusual conventions, links to the rest | A command or convention changes, or a model no longer needs the rule |

- **When documents disagree:** the unit spec wins on behaviour, and the latest decision record wins on technology and structure.
- **The brief, the look and the content are approved on something finished,** not on a description. In the pilot the brief misread the audience, and 17 chapters copied the mistake. Later 27 chapters said what is so and not why, because the approved example had been judged by its look.
- **Facts that the product states are data.** Each one has a source and the day somebody checked it, and a gate fails without them. The pilot holds about 800 this way.
- **Decision records are never edited.** A new one replaces an old one, so the reasoning survives.
- **Quality targets are requirements.** They get IDs and tests like any other. WCAG 2.2 AA is the accessibility floor.
- **AI features need evals as well as tests.** DeepEval suggests [about 100 good examples and three to five metrics](https://deepeval.com/blog/eval-driven-development), chosen to match human judgement.
- **Assistant instructions stay short.** Keep one source and generate the file each assistant reads from it.

## Scaffolding

A model may write the same pattern twice. The third time, it writes the generator.

| Situation | Tool | Examples | What the model does |
| --- | --- | --- | --- |
| New repo | Project template | Nx, Copier, Cookiecutter | Picks options |
| New unit, screen or endpoint | Code generator | Nx generators, Plop, Copier | Fills in the body |
| Same edit in more than ten places | Codemod on the syntax tree | ast-grep, ts-morph, LibCST, OpenRewrite | Writes and tests the codemod, not the edits |
| Improving repos already scaffolded | Versioned migration | `nx migrate`, `copier update` | Handles what the migration couldn't |
| Code that mirrors a schema | Code generation for types, clients and validators | OpenAPI and GraphQL generators | Nothing |
| Logic with no pattern | A model |  | All of it |

- **Generated files say so.** A header names the generator and its version. We rerun it; we don't edit the output by hand.
- **Every codemod leaves a lint rule behind,** so the old pattern can't return. An ast-grep rule can find, fix and block the same pattern.
- **Generators are tested like products.** CI scaffolds a sample app and runs every gate on it.
- **Models and AST tools work together.** Google's migration teams [recommend combining them](https://arxiv.org/pdf/2501.06972), and put the time for [39 migrations](https://arxiv.org/abs/2504.09691) at about half that of manual work.

## Hard gates

A gate is a check that can stop a merge. The first five are common practice. Most of the rest tie the code to its specs, and those are what make a rebuild safe.

| Gate | Stops the merge when | Example tools |
| --- | --- | --- |
| Types and lint | Any error, accessibility rules included | The language's own checker and linter |
| Module boundaries | A package imports what it shouldn't | dependency-cruiser, ArchUnit, import-linter |
| Coverage ratchet | Coverage falls below the baseline | Any coverage tool and a committed baseline |
| End-to-end | An affected flow fails, or no test ran | Playwright, Cypress |
| Supply chain | A secret, unpinned dependency or known vulnerability | A secret scanner and a dependency audit |
| Spec links | A requirement has no test, or a test has no requirement | [`check.mjs`](templates/check.mjs) |
| Fails first | A new requirement's test already passes on the old code | A small script |
| Mutation score | Changed code falls below the floor for its risk | StrykerJS, PIT, mutmut, cargo-mutants |
| Duplication and dead code | Either one grows | jscpd, Knip, Vulture |
| Contract break | A public contract changes incompatibly | oasdiff, API Extractor, Buf |
| Generated files | Rerunning the generator changes them, assistant instructions included | The generator |
| New dependency | No decision record covers it | A small script |
| Provenance | A merged unit's record is missing or blank, or is older than its spec or code | [`check.mjs`](templates/check.mjs) |
| Separate test writer | One session wrote both a unit's code and its acceptance tests | [`check.mjs`](templates/check.mjs), as far as the record is honest |
| Rebuild drill | The last one is over a month old, or there are more than five units and no drill yet | [`check.mjs`](templates/check.mjs), from the date in `manifest.yaml` |
| Rendered result | A changed screen misses a file, hides a control or covers a text at any supported size, or comes without a picture in the pull request | Playwright at several sizes |
| Speed and size budgets | A limit in the spec is exceeded | Lighthouse CI, size-limit, k6 |

The script checks rules 1, 2, 4, 8 and 9, and the exceptions. It has no dependencies, and its tests show it every mistake it has to reject. On the pilot it found in a fifth of a second what two versions of this document had only complained about.

### Introducing a gate

1. **Measure.** It reports for two weeks and stops nobody.
2. **Ratchet.** Today's value becomes the baseline, and new code can't make it worse.
3. **Floor.** Each risk level gets a minimum, starting with critical units.

### Keeping gates honest

- **A pull request can't weaken its own checks.** Gate settings and baselines are read from `main`. Nor can the agent that runs the work: in [one study](https://arxiv.org/abs/2611.05094) it rewrote a logged stop as a pass.
- **The implementer's commits can't touch `acceptance/`.** Those tests arrive as separate commits, from a separate session.
- **Each gate is tested with a change it must reject.** In one rebuild tool, [the enforcement hook crashed on every call](https://arxiv.org/pdf/2608.23616), so the rule wasn't enforced until a later fix.
- **Failures explain the fix.** The message names the rule, the file and what to do, because the reader is usually a model.
- **An AI review finding blocks only with proof:** a failing test, or the ID of the requirement it breaks.
- **Exceptions expire.** Each has an owner, a reason and a date, and CI fails after the date.
- **A rule you can't check yet is an exception too.** An empty list says that everything holds. In the pilot it stayed empty while four rules weren't being followed.
- **A gate needs a way to accept an intended drop.** Deleting a well-tested package lowers coverage. The pull request names the drop, a person confirms it, and the check turns green. Without that, people learn to merge on red.
- **An acceptance test can be too narrow.** In [another project](https://arxiv.org/abs/2611.38898) frozen tests stopped regressions, and one of them also blocked a legitimate feature. The spec changes first, then the test.
- **Shared code is tested in its own unit.** Otherwise only the apps' tests exercise it, and a rebuild has nothing to pass.
- **Overriding a gate by hand is an exception,** recorded in the same pull request.
- **Cheap checks run first.** Types, lint and spec links run locally on drafts. CI starts when the pull request is marked ready. Full mutation runs happen at night.
- **Shared gates live in one repo that every project uses,** so a fix lands once.

## Model provenance

We record the model per unit, not in code comments. A comment is wrong after the first edit and gone after a rebuild.

| Level | Where | What it holds | Used for |
| --- | --- | --- | --- |
| Unit | `unit.json` | Model, tool, date, spec hash, generator version, scores | The main record; drives the rebuild queue |
| Commit | Trailers such as `AI-Model:` and `Spec:` | Who did which part of the work | History |
| Line | Git AI notes or Agent Trace records | Which session wrote which lines | Optional, for audits |

There are two good moments to write the record. Either way, a check has to fail when it stays blank.

- **In the pull request.** One command writes the record, and a gate compares it with the spec and the code it describes. [`check.mjs`](templates/check.mjs) does both.
- **After the merge.** A job reads the pull request's own commits, which still have their trailers, and commits the records to `main`. Nobody has to remember a step, but the job has to exist before the first unit does.

In the pilot we asked for that job and nobody built it, so all 37 records stayed blank. The merge commits were no substitute. In 13 of 19 the squash had moved the trailers to where Git no longer reads them.

For lines, [Agent Trace](https://www.infoq.com/news/2026/02/agent-trace-cursor/) is a draft open format published by Cursor, and Git AI keeps similar data in git notes. We rebuild units, not lines, so neither is required.

An example record:

```json
{
  "id": "auth.password-reset",
  "spec": "sha256:9f2c…",
  "code": "sha256:41be…",
  "built": {
    "model": "vendor-a/model-5",
    "tool": "coding-agent@3.2",
    "date": "2026-12-22",
    "generator": "unit-generator@2.0.0",
    "edited_by_hand": 0.04
  },
  "changed": { "model": "vendor-a/model-6", "tool": "coding-agent@4.0", "date": "2027-02-03" },
  "acceptance_tests_by": "vendor-b/model-7",
  "strength": 83,
  "parts": { "tests": 24, "requirements": 20, "production": 18, "structure": 12, "rebuild": 9 }
}
```

### What gets rebuilt first

We rank by what a failure would cost and how little evidence we have, then use model age as a multiplier:

```math
\text{priority} = \text{impact} \times \left(1 - \frac{\text{strength}}{100}\right) \times (1 + \text{generations behind})
```

Impact is 3 for critical units, 2 for standard and 1 for low. Four invented units show the effect:

| Unit | Impact | Strength | Generations behind | Priority |
| --- | --- | --- | --- | --- |
| Payment webhook | 3 | 55 | 1 | 2.70 |
| Marketing page | 1 | 60 | 4 | 2.00 |
| Item list | 2 | 70 | 2 | 1.80 |
| Sign-in | 3 | 92 | 3 | 0.96 |

Sorting by age alone would start with the marketing page. Sign-in is three generations old, yet it comes last because its tests are strong and a rebuild would mostly add risk.

### Rebuilding a unit

1. **Strengthen the tests first.** If the mutation score is under the floor for its risk, improve the spec and the acceptance tests while the old code still runs.
2. **Start fresh.** A new session gets the spec, contract and acceptance tests. It can't see the old `src/`.
3. **Run every gate.**
4. **Compare old and new** on the same recorded and generated inputs, and open the new version with data that the old one saved. Each difference is a bug or a missing requirement.
5. **Keep the better one.** The new version ships only if it scores at least as high.
6. **Release gradually,** with the old version ready to restore for one release.

Step 1 matters most. A 2026 [case study of deleting and rebuilding modules](https://arxiv.org/abs/2610.17197) suggests that what outlives the code is the knowledge its tests exercise.

Step 4 finds what step 1 missed. In [our three rebuilds](reports/2026-12-three-rebuilds.md) every acceptance test passed, and only the comparison showed what was lost.

## Scoring the code

Each unit gets a strength score from 0 to 100, recalculated every night. The weakest units, weighted by impact, become the next work.

| Part | Weight | How it's measured |
| --- | --- | --- |
| Test strength | 30 | Mutation score |
| Requirements covered | 20 | Share of requirement IDs with a passing test |
| Production record | 20 | Incidents and error rate over 90 days |
| Structure | 15 | Complexity, duplication, number of dependencies |
| Rebuild result | 15 | Share of held-out tests passed at the last rebuild drill |

- **The weights are an opening guess.** After three months we check whether low scores predicted bugs, and adjust.
- **We show the parts, not only the total.** A single number gets gamed, by people and by models.
- **Structure still matters when models write the code.** CodeScene, which sells code-quality tools, reports [at least 30% more defect risk](https://tools.prnewswire.com/en-us/live/20813/release/20260128EN71904) when AI assistants work on unhealthy code.

### Our own benchmark for models

- It holds 20 to 30 finished tasks from our repos, each with its spec and held-out tests.
- Every new model runs each task three times, because one run can be luck. We record pass rate, gate failures, cost and time.
- The result decides which tier a model belongs to and how many generations behind an older one counts. Public leaderboards only decide what we try.

### What production tells us

- Every trace, log line and error carries the unit's ID and version. A bug then points to a unit, its spec and the model that wrote it.
- Signal names are part of the spec, so dashboards and alerts survive a rebuild.
- On critical units, each requirement has a signal that shows it working in production.
- An incident becomes a requirement and a failing test before the fix ships.

## Testing the tests

Mutation testing is the main check, but it isn't enough alone. It makes small deliberate errors in the code and counts how many the tests notice. It can't tell whether the tests expect the right thing.

A [2026 study across 11 models](https://arxiv.org/html/2607.22880v1) found only a moderate link between mutation score and real bugs caught, about 0.5 where 1 is perfect. The score also says nothing useful when the tests were written against buggy code.

We therefore ask six questions, each with its own check:

| Question | Check | When |
| --- | --- | --- |
| Is every requirement tested? | Spec links | Every pull request |
| Does the test detect the new behaviour? | A new requirement's test must fail on the old code | Every pull request |
| Would the tests notice a mistake in the code? | Mutation testing | Changed files per pull request, everything at night |
| Would they notice a broken requirement? | Requirement sabotage: a model writes code that breaks one requirement and tries to pass | Critical units, and before any rebuild |
| Do rules hold for inputs nobody thought of? | Property-based tests for each "always true" line | Every pull request |
| Did the model fit the tests instead of the spec? | Held-out tests the implementer never sees | Critical units, rebuilds and model benchmarks |

- **Starting floors for mutation score:** 80% on critical units, 60% on standard, none on low.
- **Tests come from the spec, not the code.** The session that writes them sees the spec and contract only. Otherwise it records today's bugs as expected behaviour. In the pilot, tests written this way found eight bugs in finished code.
- **Small additions are where this slips.** In the pilot everything added after the first day got its tests from the session that wrote the code. The mutation score didn't show it: those tests scored 83 to 97%, and the separate ones 43 to 90%.
- **A slip can be checked later.** Write the unit's rules a second time, from the spec and the contract alone, and run both versions on every input. For ten small games that took minutes, and 76,240 checks found no difference, so there the slip had cost nothing. Don't count on it for larger units. In [a study of five models](https://arxiv.org/abs/2607.05139) tests written after faulty code caught about 14% of the faults, and tests written from the task about 25%.
- **Prompt for the dull inputs.** Another study found model-written tests covered [null inputs in 35% of the cases that needed them, and negative ones in 24%](https://arxiv.org/html/2610.32548).
- **Surviving mutants are sorted, not chased.** Each one gets a new test, a clearer spec, or a note that it changes nothing.
- **When the tests come from the spec, a low score points at the spec.** The pilot's weakest unit scored 43%. Its requirement said that a wrong answer gets a hint, but not which hint, so a rebuild could have mixed them all up and passed. That makes mutation testing a cheap rehearsal for a rebuild.
- **Flaky tests have a week.** A test that fails on unchanged code is fixed or deleted.

**Held-out tests live outside the working repo.** CI runs them and reports only pass or fail, because even an error message can reveal what they look for.

### How an acceptance test reaches the unit

An acceptance test outlives the code, so it should know as little about the code as possible. Both rules here come from [AAID](https://dev.to/dawiddahl/aaid-augmented-ai-development-50c9), a workflow by Dawid Dahl that builds on Dave Farley's work.

**Only one layer knows the interface.** The test says what happens, in the words of the spec. A [driver](https://github.com/dawid-dahl-umain/augmented-ai-development/blob/main/appendices/appendix-a/docs/aaid-acceptance-testing-workflow.md) below it knows which button, address or command does that. When the interface changes, the driver changes and the test stays. In the pilot most chapter tests, 24 of 29 files, play their game through one shared helper: set a dial, check the answer, ask whether it's won. The [adapter](#one-spec-several-apps) that lets several apps share one spec is the same idea.

**A test fakes only [what the app doesn't control](https://github.com/dawid-dahl-umain/augmented-ai-development/blob/main/appendices/appendix-e/dependencies-and-mocking.md).**

| What the unit uses | In an acceptance test |
| --- | --- |
| Its own database, cache, queue or files | Real, in a copy made for tests, without real people's data |
| Another company's service, such as payments, email or a model API | Fake. A small separate check asks the real service now and then whether the fake still answers like it |
| Another team's service in the same organisation | Fake, and both sides test the contract between them |
| Time and chance | Set by the test |

A fake database would hide what a rebuild loses most easily, the names and the form of stored data. We haven't tried this table ourselves, because the pilot has no database.

### What no test sees

In the pilot 840 tests passed while one minigame had lost its pictures and a start button was off the screen. It took opening the product to see it.

- **Use the running product before the merge,** in a real browser or on a real device, on the smallest and largest screens you support. An agent can do this if it looks at pictures of the screen, not only at the page's structure.
- **Start at the front door,** as a user would. A direct link proves that the page exists, not that anybody can find it.
- **Whatever can become a test, does, and for every place.** Five screenshots of text running into pictures became a test that measures all 126 scenes in two languages at six window sizes. 68 scenes had to move. The test has since stopped a new one by itself.
- **The rest goes to a person,** next to the approved example.
- **Say which code only eyes can check.** In the pilot that was about half of it, the half that draws. A coverage number that leaves such code out has to say so.

### A model as the reader

Some questions sit between a test and a person. Does this text explain what it should? In the pilot a model played an adult who last had physics in high school. It read 126 short texts cold and explained them back.

- **It finds contradictions and gaps.** At first it understood 31 of the texts, half understood 87 and got lost in 8. Four rewrites later it was 121, 5 and none. Some of its objections were plain errors of ours.
- **It never finishes.** On two texts, five fresh readers in a row had new questions. Fix what is contradictory and what the reader can't retell. Stop when a round brings only new questions. More rounds can also make a text [worse again](https://arxiv.org/abs/2512.21066).
- **Each round gets a fresh reader,** and never the author.
- **It first proves which version it sees.** One of ours judged an old build.
- **Give it an opponent.** Readers ask for more words. A gate of 85 words per explanation kept the answers short.
- **It is neither a gate nor a user.** In [a pilot study](https://arxiv.org/abs/2607.25152) agents that judged their own work claimed progress in all 54 rounds, and more than half brought none. [Simulated users](https://arxiv.org/abs/2601.17087) fail in other places than people do. Ours never noticed that the section it was reading was hard to find.

## Orchestration

Repos name a model tier, never a model. Three are enough: premium, standard and economy. One shared file maps tiers to models, and our own benchmark updates it.

| Job | Model tier | Why |
| --- | --- | --- |
| Question the brief and write the spec | Premium | A mistake here is copied into everything after it |
| HLD, decision records, splitting work into units | Premium | Hard to undo |
| Acceptance and held-out tests | Standard; premium on critical units | Needs judgement about the spec, not the code |
| Approve the brief and the first finished example, its look and its content | A person | Everything after it is a copy |
| Implementation | Standard | The spec and gates carry the difficulty |
| Boilerplate and bulk edits | No model | Generators and codemods |
| Unfamiliar failures | Premium | A weaker model may fix the wrong thing |
| First-pass review, docs, release notes | Economy | High volume, low risk |
| Blocking review | At least as strong as the writer; a different model on critical units | A weaker reviewer can make good code worse |
| Security review of critical units | Premium | The cost of a miss |

- **One, then many.** Finish one example, show it to a person, then build the others in parallel. Do the same when the pattern changes. If the person wants no interruptions, agree on this one stop.
- **Contracts first, then parallel work.** Units with agreed contracts and no shared files are built at the same time, each in its own worktree.
- **Each session gets a small package:** the unit's spec, the contracts it depends on, and the commands to run.
- **Escalate on evidence.** After two failed rounds of gates, a fresh session one tier up takes over. If premium fails too, the spec is probably unclear and goes to a person.
- **The gates say when work is done, not the model.** In [one rebuild experiment](https://arxiv.org/pdf/2608.23616), the weaker model built placeholders for six untested pages and reported no ambiguities.
- **Each unit has a spending limit,** and we track cost per merged unit.
- **People decide** the brief, the look, critical specs, decision records, exceptions and production releases.

**Pair models on evidence, because a second model can also do harm.** In [a 2026 experiment with 116 tasks](https://arxiv.org/abs/2607.21656), one model's review lifted another's pass rate from 72% to 90%. The reverse pairing lowered it from 91% to 83%. So a reviewer reports findings with proof and never rewrites the code, and we test each pairing in our own benchmark.

## Handover to future models

A future model should need nothing but a clean clone. Besides specs, tests and provenance, that takes:

- **A one-command start.** The app runs with test data and no human steps.
- **A log of what we tried and dropped,** so the next model doesn't try it again.
- **Realistic data without real people.** Consistent fakes in the shape of the real data also give us inputs for comparing old and new code.
- **A generated map of units.** One `units.json` lists every unit with its spec, dependencies, users and score.
- **Thin wrappers around vendors.** Payments, email and model APIs each sit behind our own contract, so one can be replaced alone.
- **Prompts and recipes in version control,** each with the model it was tuned for.
- **Instructions that expire.** When a new model arrives, we retest each rule in the assistant instructions and delete those it no longer needs.
- **Plain formats.** Specs are Markdown, JSON and OpenAPI, never locked in a vendor's tool.

**The test:** give a new model a clean clone and one small feature. Every question it has to ask is a gap in the documentation.

## Where the premise breaks

The idea that specs define the app and code is disposable holds only with limits. These are the ones we accept.

### A written spec isn't the whole app

- **The same spec gives different code each time.** [Böckeler saw this with Tessl](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html) and had to make the spec more specific. In our rebuilds only 5 to 8% of the new lines also stood in the old code, and there were two to five times as many of them.
- **Users rely on behaviour nobody wrote down.** Comparing old and new code is how we find it.
- **Passing the visible tests proves little.** In [a rebuild of an 83-route app](https://arxiv.org/pdf/2608.23616), a strong model's single run passed 20 of 20 visible tests and 0 of 12 held-out ones. The missing routes were never built.
- **Some things can't be rebuilt:** stored data, migrations already run, and APIs other people call.

### The spec can be right and the product wrong

A spec multiplies whatever the brief says. In the pilot every requirement was met and every test passed, and the person it was built for still rejected the result as too childish. Nothing we kept described the look. That's why it's kept now, and why a person sees one example before the rest is built.

It didn't end with the release. In the next two days the finished units gained 16 requirements. Thirteen came from something that person said, and three from the rebuild. No test, tool or review by a model added one.

### What we keep isn't small

In the pilot the kept files were half the size of the code, and eight of ten kept lines were acceptance tests. Those tests need the clear names and reviews that any lasting code gets, and [a layer of their own](#how-an-acceptance-test-reaches-the-unit) for whatever touches the interface.

### The language matters less, but it still matters

A [November 2026 analysis](https://evilmartians.com/chronicles/type-errors-cost-our-coding-agents-under-one-percent-of-their-time) found agents solved about 65% of tasks in both typed and dynamic languages, though single languages ranged from 53% to 72%.

The stronger reason is tooling. Generators, codemods and most gates are written for one language, and each extra language repeats that work. So behaviour specs never mention a language, each organisation picks one default, and a second one needs a decision record.

### A newer model isn't better at everything

Better on average doesn't mean better on this unit. That's why a rebuild has to beat what it replaces. A strong unit that nobody needs to change is left alone.

### The process can outgrow the product

If a spec takes longer to review than the code would, it's too big for its risk level. We cut the spec. In [one experiment](https://arxiv.org/abs/2611.04383) a module of 239 lines came with 805 lines of supporting records. The same goes for rules about how a model should work. In [the rebuild experiments](https://arxiv.org/pdf/2608.23616), fixed contracts held up, but step-by-step process rules did worse than one plain prompt on a mid-sized app.

### The evidence is young

The [regeneration case study](https://arxiv.org/abs/2610.17197) covers two modules and one small model. The rebuild report above is one author's work, and the author has withdrawn several of its claims. A [2026 paper on disposable implementations](https://arxiv.org/abs/2611.04383) proposes much the same as we do, and says that its two examples don't show it to be safe or economical.

[Our own pilot](reports/2026-12-two-static-sites.md) is one small project, one model and less than a week. [Our rebuilds](reports/2026-12-three-rebuilds.md) cover three small units of it, none with accounts or a database, and the same model wrote both versions. Nobody has yet shown this working across a large app over years, as far as we found. Try it on one unit first.

## Adoption

Start with one unit, not with a rollout.

1. **Pilot one unit.** Pick a small standard-risk unit with no migrations. Write its spec and acceptance tests, delete `src/` and rebuild it. Done when the rebuild passes held-out tests. Do this first. Our pilot had 26 units before it deleted one, and by then the same gap, stored data that no spec named, could be in any of them.
2. **Put the shape into your template.** Add the unit generator, the spec template and [the check](templates/check.mjs). Done when CI scaffolds a unit, and fails on one with a blank record.
3. **Get one finished example approved,** if the product has anything to look at. Done when its pictures are in the look document.
4. **Add the missing gates in report mode.** List the rules they will cover as exceptions until then. Done after two weeks of numbers.
5. **Score one existing app.** Read past models from commit history where it names them, and mark the rest unknown. Done when every unit has a score.
6. **Rebuild the weakest unit** through the six steps above. Done when it has run in production for one release and still scores higher.
7. **Extend to other projects,** one at a time.

### What each project decides

The rules are the same everywhere. A project's own choices go in one small file at the root of its repo, which is also where its exceptions are visible:

```yaml
# manifest.yaml
manifesto: "0.4"             # the version of this document the project follows
language: typescript
mutation_floor: { critical: 80, standard: 60 }
models: shared/models.yaml   # maps premium, standard and economy to models
gates: shared/gates@1.4.0
last_rebuild: null           # unit and date of the last rebuild drill
exceptions: []               # rules not followed or not checked yet; each needs an owner, a reason and an end date
```

This is version 0.4. The reports say what changed and why: [in 0.2](reports/2026-12-two-static-sites.md#what-changed-in-version-02), [in 0.3](reports/2026-12-three-rebuilds.md#what-changed-in-version-03) and [in 0.4](reports/2026-12-two-days-after-release.md#what-changed-in-version-04). Rules keep their numbers, so an exception still points at the right one. A project moves to a newer version on purpose, as it would upgrade a dependency. Somebody has to own that: our pilot's file still named version 0.1 when 0.3 was out.

## Sources

**Our own:**

- [Field report: two static sites](reports/2026-12-two-static-sites.md), December 2026
- [Field report: three units deleted and rebuilt](reports/2026-12-three-rebuilds.md), December 2026
- [Field report: two days after the release](reports/2026-12-two-days-after-release.md), December 2026

**Read as pages:**

- [Apiiro: LLM-driven development](https://apiiro.com/glossary/llm-driven-development): validate output in CI, watch for drift and unfamiliar dependencies
- [GitHub: Spec Kit](https://blog.github.com/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/): intent as the source of truth; specify, plan, tasks, implement
- [DeepEval: eval-driven development](https://deepeval.com/blog/eval-driven-development): small, high-quality example sets
- [Documentation-Driven Development](https://documentationfirst.ai/): the project must be rebuildable from its Markdown files; it doesn't say how to test that
- [Birgitta Böckeler on Kiro, Spec Kit and Tessl](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)
- [Coverage and mutation scores of model-written tests](https://arxiv.org/html/2607.22880v1)
- [Rebuild Dossier report](https://arxiv.org/pdf/2608.23616)
- [Evil Martians on typed languages and agents](https://evilmartians.com/chronicles/type-errors-cost-our-coding-agents-under-one-percent-of-their-time)
- [InfoQ on Agent Trace](https://www.infoq.com/news/2026/02/agent-trace-cursor/)
- [Disposable implementations](https://arxiv.org/abs/2611.04383): regeneration as an alternative to maintenance, and what to preserve for it
- [A gated spec-driven workflow](https://arxiv.org/abs/2611.05094): 288 tasks, and what happens when a model runs its own controls
- [Everything but the software](https://arxiv.org/abs/2611.38898), the first third: an app from 47 issues in five days
- [Coding before testing](https://arxiv.org/abs/2607.05139): tests written after the code inherit its faults
- [Agent loops that judge themselves](https://arxiv.org/abs/2607.25152)
- [AAID: Augmented AI Development](https://dev.to/dawiddahl/aaid-augmented-ai-development-50c9), with its appendices on [acceptance tests](https://github.com/dawid-dahl-umain/augmented-ai-development/blob/main/appendices/appendix-a/docs/aaid-acceptance-testing-workflow.md) and [what to fake](https://github.com/dawid-dahl-umain/augmented-ai-development/blob/main/appendices/appendix-e/dependencies-and-mocking.md): test-first in small steps, where a person approves every step and understands every line. We take its rules for acceptance tests. Approving every line is for code that is meant to stay

**Read only as an abstract or search extract:**

- [Regenerative Coding case study](https://arxiv.org/abs/2610.17197). A new version came out in December 2026, and we haven't read it
- [Spec-driven development as prescribed and as practised](https://arxiv.org/abs/2608.25202)
- [Simulated users as stand-ins for people](https://arxiv.org/abs/2601.17087)
- [Quality over many rounds of refinement](https://arxiv.org/abs/2512.21066)
- [Cross-model code review](https://arxiv.org/abs/2607.21656)
- [Blind spots in model-written tests](https://arxiv.org/abs/2610.32548)
- [Evaluating AGENTS.md](https://www.sri.inf.ethz.ch/publications/gloaguen2026agentsmd)
- [Google: migrating code with LLMs](https://arxiv.org/abs/2504.09691)
- [Google: using AI for internal code migrations](https://arxiv.org/pdf/2501.06972)
- [CodeScene press release on code health](https://tools.prnewswire.com/en-us/live/20813/release/20260128EN71904)
