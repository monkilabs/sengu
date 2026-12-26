# Manifesto for LLM-driven development

Keep the spec. Treat the code as something a better model can rebuild.

**[Read the manifesto](MANIFESTO.md)**, or start with why it exists.

## Why we wrote this

Language models write more and more of our software, and new ones keep coming, usually better than the last. A part of an app that an older model wrote badly could be written well today. We want to be able to delete that part and have it built again.

In most projects nobody dares to. The code is the only complete description of what the app does, so deleting it deletes the description too.

### The problem

This was already true when people wrote all the code. Models make it worse, because there is more code and fewer people who remember why it is the way it is.

- **Nobody can tell a decision from a guess.** A line may be there because a customer asked for it, or because a model had to fill a gap. Both look the same a month later.
- **The request is lost.** What a person asked for stays in a chat that ends. The next session sees only the code and has to work backwards from it.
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
| The request is lost | Specs, decisions, the look and the shape of stored data are files in the repository, and they outlive the code. Every incident and every complaint adds to them | 3, 6, 12, 13 |
| Models check their own work | Another session writes the acceptance tests, from the spec and the contract alone. Automated gates stop a merge, and we test the tests | 7, 8 |
| Each session does it its own way | Generators and codemods do the repeated work. A model writes only the rest | 5 |
| Nobody knows what to replace first | Every unit records the model that built it and gets a score. Weak code that matters most comes first | 9, 10 |
| Nobody dares to delete code | We delete a unit on purpose and rebuild it, to see whether the spec was good enough. The new version ships only if it beats the old one | 4, 11 |

It is written for any team that builds software with models. It doesn't depend on a company, language, framework or model vendor.

### What it doesn't solve

Tests can all pass on a product that is wrong. It happened to us, so a person has to approve one finished example, its look and its content, before anything is copied from it (rule 14). And some things can't be rebuilt from a spec, above all the data people have already saved. The manifesto has a chapter on [where the idea breaks](MANIFESTO.md#where-the-premise-breaks).

## Status

Version 0.4, a draft. The thresholds, score weights and priority formula are starting guesses.

One small project has followed it so far, three websites with 37 units. It left three field reports:

- [Two static sites](reports/2026-12-two-static-sites.md): which rules held and which slipped.
- [Three units deleted and rebuilt](reports/2026-12-three-rebuilds.md): the central claim, tried for the first time. Everything the specs stated came back. Saved data, which no spec had named, didn't.
- [Two days after the release](reports/2026-12-two-days-after-release.md): all tests green, and a person still found nearly everything that mattered.

## Start with one unit

1. Copy [`templates/manifest.yaml`](templates/manifest.yaml) to the root of your repository and fill it in.
2. Pick a small unit with no migrations. Copy [`templates/unit/SPEC.md`](templates/unit/SPEC.md) beside its code and write the spec.
3. Add a contract and acceptance tests. Then delete the code and have a fresh session rebuild it.
4. Copy [`templates/check.mjs`](templates/check.mjs) and run it in CI. `node check.mjs record` writes who built the unit, and `node check.mjs` fails when a requirement has no test or a record is blank or out of date.
5. If the rebuild passes tests it never saw, go on with [Adoption](MANIFESTO.md#adoption). If it doesn't, the spec was missing something.

## What's here

| Path | What it is |
| --- | --- |
| [`MANIFESTO.md`](MANIFESTO.md) | The 14 rules and how to apply them: specs, documents, scaffolding, gates, model provenance, scoring, testing the tests, model tiers and handover |
| [`reports/`](reports/) | What happened when a project followed it |
| [`templates/manifest.yaml`](templates/manifest.yaml) | A project's version of the manifesto, its choices and its exceptions |
| [`templates/unit/SPEC.md`](templates/unit/SPEC.md) | The spec of one unit, written by people and models |
| [`templates/unit/unit.json`](templates/unit/unit.json) | Who built the unit and how it scores. This is the shape: a tool writes the file, such as `check.mjs record`, so don't copy it blank |
| [`templates/check.mjs`](templates/check.mjs) | Checks what a machine can check: rules 1, 2, 4, 8 and 9, and the exceptions. For Node 22 or newer, no dependencies. Its tests are in [`check.test.mjs`](templates/check.test.mjs) |

## Contributing

Open an issue, or add a report to [`reports/`](reports/). Evidence helps most: what you tried, on how much code, and what happened. Reports of a rule that failed are as welcome as reports of one that worked.

## Licence

The text is under [CC BY 4.0](LICENSE): share and adapt it, with credit. Everything in `templates/` is under the [MIT licence](templates/LICENSE), so you can copy it into any project.
