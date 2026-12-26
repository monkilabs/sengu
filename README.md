# Manifesto for LLM-driven development

Keep the spec. Treat the code as something a better model can rebuild.

**[Read the manifesto](MANIFESTO.md)**, or start with why it exists.

## Why we wrote this

Language models write more and more of our software, and new ones keep coming, usually better than the last. A part of an app that an older model wrote badly could be written well today. We want to be able to delete that part and have it built again.

In most projects nobody dares to. Much of what the app should do is written down somewhere: in tickets, in commit messages, in documents. How much depends on the team, and a disciplined one has a lot. But it's spread over many places, and nothing checks that it's complete or still true. So when it matters, people read the code. Delete it, and you find out what nobody had written down.

### The problem

This was already true when people wrote all the code. Models make it worse, because there is more code and fewer people who remember why it is the way it is.

- **Nobody can tell a decision from a guess.** A line may be there because a customer asked for it, or because a model had to fill a gap. Both look the same a month later.
- **The request gets separated from the code.** What a person asked for is in a ticket at best, and more and more often in a chat that ends. The next session sees only the code and has to work backwards from it.
- **Models check their own work.** When the same session writes the code and the tests, a mistake in one becomes the expected result in the other. Everything is green.
- **Each session does it its own way.** The same form, endpoint or folder gets written again and again, a little differently every time.
- **Nobody knows what to replace first.** There is no record of which model wrote what, or of which parts are weak.

### The idea

Turn it around. The app is defined by what we would need to build it again: its requirements, contracts, acceptance tests, approved look, decisions and data. We keep those and look after them. The code is built from them, and any part of it can go when a better version is ready.

Others have [parts of this](MANIFESTO.md#sources). Spec Kit, eval-driven development and Documentation-Driven Development all put something before the code. We didn't find three things we needed: proof that a rebuild works, a record of which model wrote what, and a way to pick what to rebuild first. So we wrote them down, together with the rules they depend on.

### How it tackles each problem

| Problem | What the manifesto asks for | [Rules](MANIFESTO.md#the-rules) |
| --- | --- | --- |
| Nobody can tell a decision from a guess | Each requirement is one sentence with an ID and a test, beside the code it describes. A question nobody has answered blocks the merge | 1, 2 |
| The request gets separated from the code | Specs, decisions, the look and the shape of stored data are files in the repository, and they outlive the code. Every incident and every complaint adds to them. The [conversation](MANIFESTO.md#the-conversation-behind-a-change) that led to a change can stay with its commit, as history and not as a second truth | 3, 6, 9, 12, 13 |
| Models check their own work | Another session writes the acceptance tests, from the spec and the contract alone. Automated gates stop a merge, and we test the tests | 7, 8 |
| Each session does it its own way | Generators and codemods do the repeated work. A model writes only the rest | 5 |
| Nobody knows what to replace first | Every unit records the model that built it and gets a score. Weak code that matters most comes first | 9, 10 |
| Nobody dares to delete code | We delete a unit on purpose and rebuild it, to see whether the spec was good enough. The new version ships only if it beats the old one | 4, 11 |

It is written for any team that builds software with models. It doesn't depend on a company, language, framework or model vendor.

### What it doesn't solve

Tests can all pass on a product that is wrong. That's why a person has to approve one finished example, its look and its content, before anything is copied from it (rule 14). And some things can't be rebuilt from a spec, above all the data people have already saved. The manifesto has a chapter on [where the idea breaks](MANIFESTO.md#where-the-premise-breaks).

## Status

Version 0.5, a draft. The thresholds, score weights and priority formula are starting guesses. The [changelog](CHANGELOG.md) says what changed.

One small project has followed it so far, three websites with 37 units. What happened there, including what went wrong, is in [Real-life scenarios](SCENARIOS.md).

## Start with one unit

1. Copy [`templates/manifest.yaml`](templates/manifest.yaml) to the root of your repository and fill it in.
2. Pick a small [unit](MANIFESTO.md#what-a-unit-is) with no migrations. Copy [`templates/unit/SPEC.md`](templates/unit/SPEC.md) beside its code and write the spec.
3. Add a contract and acceptance tests. Then delete the code and have a fresh session rebuild it.
4. Copy [`templates/check.mjs`](templates/check.mjs) and run it in CI. `node check.mjs record` writes who built the unit, and `node check.mjs` fails when a requirement has no test or a record is blank or out of date.
5. If the rebuild passes tests it never saw, go on with [Adoption](MANIFESTO.md#adoption). If it doesn't, the spec was missing something.

## What's here

| Path | What it is |
| --- | --- |
| [`MANIFESTO.md`](MANIFESTO.md) | What we want, what a unit is, the 14 rules and how to apply them: specs, documents, scaffolding, gates, model provenance, scoring, testing the tests, model tiers and handover |
| [`SCENARIOS.md`](SCENARIOS.md) | Real-life scenarios: short stories of what happened, and which rule each one is about |
| [`DIRECTIONS.md`](DIRECTIONS.md) | Ideas that nobody has tried yet, such as keeping the conversation with each commit |
| [`reports/`](reports/) | The field reports behind the scenarios, with all numbers |
| [`CHANGELOG.md`](CHANGELOG.md) | What changed from version to version, and why |
| [`templates/manifest.yaml`](templates/manifest.yaml) | A project's version of the manifesto, its choices and its exceptions |
| [`templates/unit/SPEC.md`](templates/unit/SPEC.md) | The spec of one unit, written by people and models |
| [`templates/unit/unit.json`](templates/unit/unit.json) | Who built the unit and how it scores. This is the shape: a tool writes the file, such as `check.mjs record`, so don't copy it blank |
| [`templates/check.mjs`](templates/check.mjs) | Checks what a machine can check: rules 1, 2, 4, 8 and 9, and the exceptions. For Node 22 or newer, no dependencies. Its tests are in [`check.test.mjs`](templates/check.test.mjs) |

## Contributing

Open an issue, or add a report to [`reports/`](reports/). Evidence helps most: what you tried, on how much code, and what happened. Reports of a rule that failed are as welcome as reports of one that worked. A story that others can learn from also gets a short version in [`SCENARIOS.md`](SCENARIOS.md).

## Licence

The text is under [CC BY 4.0](LICENSE): share and adapt it, with credit. Everything in `templates/` is under the [MIT licence](templates/LICENSE), so you can copy it into any project.
