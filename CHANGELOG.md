# Changelog

Rules keep their numbers, so an exception still points at the right one.

## 0.7.1, December 2026

The command does what it did in 0.7.0. If you have it from npm, nothing changes for you: it still needs Node 22 and has no dependencies.

| Change | Because |
| --- | --- |
| The script is written in TypeScript. The package holds `check.mjs` as before, built from it | A wrong name or a missing value shows while somebody writes, and not only when a test happens to meet it |
| If you copy the script, copy `check.mts` now. It runs as it is, from Node 22.18 on | `check.mjs` is no longer in the repository |

## After 0.7, December 2026

Only the texts have changed, so there is nothing to install.

| Change | Because |
| --- | --- |
| [Your first unit](START.md) is corrected in every step | We followed it with [a button from old code](reports/2026-12-a-button-from-old-code.md), from the first step to the last |
| A unit with a look keeps pictures of every size and state | All tests passed, and the look came back wrong in three places |
| Old code moves into the unit's folder before its spec is written, and only if somebody sees its result | The guide and the manifesto said different things. And the first code that we chose had no effect |
| A difference between old and new can also be a mistake in a test | One test asked for the way in which the old code did it |
| The texts name OpenCastle and Sosie as examples, and say that we make them too | Each does what a sentence here asks for. You need neither of them |

## 0.7, December 2026

Easier to start with. A reader who had never seen Sengu tried it on a small project, and this version answers what stopped them. The rules are the same. To move from 0.6, write `"0.7"` into `manifest.yaml`, and say `sengu list --write` where a script says `sengu list`. Units that other code imports from may need a contract now.

| Change | Because |
| --- | --- |
| `sengu init <folder>` writes a spec, a failing test, the settings, and what others use from the folder | The start took three files by hand, and two of them had to be fetched from GitHub |
| [Your first unit, step by step](START.md), with prompts | The README had six dense steps and no command for any of them |
| The README is half as long, and starts with the command. The background is in [Why Sengu](WHY.md) | The first screen was about a shrine, and nothing on it said that there is something to try |
| Only the title of a test counts: no comment, no other text, no notes in a `.md` file, and nothing in a skipped test or a skipped group | One line with three IDs in a comment made three requirements look tested |
| A requirement counts also in bold, with `*`, with a number or in a table, and the check names one without an ID or without a text | `- **BAS-1** …` was no requirement at all, and nothing said so |
| A unit that others import from needs a contract, unless its risk is low. A `contract.md` names what they use | The contract could be deleted, and the check still found 0 problems |
| The test and the contract that `init` writes count only once somebody has filled them in | They made an empty unit look finished |
| `record` points at the tests when a requirement has changed and they haven't. What it prints to copy has blanks in place of names, and keeps what you have typed | A changed number went green without a look, and an example's name was recorded as the author |
| Typing errors in `manifest.yaml` are found: a folder that doesn't exist, an unknown rule, a missing colon, `unit:` for `units:` | The setting was ignored, without a word, and an exception for one unit became one for the whole project |
| `sengu record --correct` repairs a wrong author, and a run that changes nothing says so | A second try with the right name did nothing, without a word |
| `sengu record` asks for everything it needs at once, with an example. A person and an unknown author need no `--tool` | It took one failed run for each missing answer |
| `sengu list` shows the units, and writes `docs/units.md` only with `--write` | Somebody who only wanted to look had a new file to keep up to date |
| `sengu files` is the new name of `sengu code`. The old one still works | It sounded as if it wrote code |
| A typing error gets "Did you mean …?", also in an option. Each command has a help of its own | A wrong option was ignored, and the help was 50 lines for everything |
| It works from any folder of a Git repository, and takes a unit's folder in place of its ID | From a subfolder it said that `manifest.yaml` was missing |
| Every problem says what its rule is about, and problems go to the normal output | "Rule 9" means nothing to somebody who hasn't read the rules |
| The manifesto says that no tool works out the score yet, names three gates for a small team, and shows a contract | A reader wanted the score most, and learned late that it's only a proposal |

## 0.6, December 2026

The manifesto is called Sengu now, and units have a structure that a script can draw and check. To move from 0.5, install the npm package [`sengu`](templates/README.md), or copy `check.mjs` again, and run it. It says which specs name the wrong units. Then run it with `list`.

| Change | Because |
| --- | --- |
| "Manifesto for LLM-driven development" is now "Sengu: a manifesto for rebuildable software" | It was never only about language models, and others already use the short form LLMDD |
| [The story behind the name](WHY.md#the-shrine-that-is-always-new) opens the README | It explains the idea before the first rule does |
| The README credits Chad Fowler, and says what we add to his work | We hadn't known his essays, and they are the closest to ours |
| We no longer say that nobody proves a rebuild | [Somebody does](SOURCES.md#read-as-pages) |
| [A unit never contains another one](MANIFESTO.md#what-a-unit-is), though its folder may lie inside another's | Nothing said so. A rebuild of the outer unit, taken literally, would have deleted the inner ones |
| The checks are an npm package, with a help and a version. The file can still be copied | A copy never hears of a new version |
| `sengu code` lists what a rebuild deletes | The files that stay shouldn't depend on how somebody reads a sentence |
| `sengu list` writes `docs/units.md`, and the check fails when it's old | A person asked where the list of units was, and there was none |
| The check compares `depends_on` with the imports, and finds unknown units, shared IDs and circles | [34 of 39 specs were wrong](SCENARIOS.md#the-wrong-neighbours) |

## 0.5, December 2026

After the comments of several readers. One had followed the work. The others were models that had never heard of it, and listed every gap, contradiction and repetition. The text has a new order: the rules, what a unit needs, how to change and rebuild one, and only then the details.

**New**

| Change | Because |
| --- | --- |
| [What a unit is](MANIFESTO.md#what-a-unit-is), with examples from an online shop, and a list of [words](MANIFESTO.md#words) | Every rule used the word, and it stayed abstract |
| [Changing a unit](MANIFESTO.md#changing-a-unit), step by step | The everyday case had no steps at all |
| [Getting a spec out of existing code](MANIFESTO.md#getting-a-spec-out-of-existing-code) | The first step for nearly everybody, and it was missing |
| [One table](MANIFESTO.md#how-much-a-unit-needs) says which tests and reviews each risk needs | Four places said four different things |
| [When to rebuild](MANIFESTO.md#rebuilding-a-unit), and when to leave the code alone | The formula gave an order and no end |
| People as authors, and code whose author nobody knows | Every record asked for a model |
| How each part of [the score](MANIFESTO.md#the-score) is worked out, and what "generations behind" means | Nobody could have calculated either |
| [Real-life scenarios](SCENARIOS.md) and [Directions](DIRECTIONS.md) | Stories and untried ideas got in the way of the rules |
| Conversations with models are history. What counts moves into the spec or a decision record | An idea from the first reader |

**Different**

| Change | Because |
| --- | --- |
| Rule 8 asks for another *family* on critical units | Models of one family make more of the same mistakes |
| Rule 11 says "never worse" | It said "beat the old one" in one place and "at least as high" in another |
| Rule 7 asks that every rule is *checked* | Two rules can't stop a merge |
| Low-risk units need no acceptance tests, unless they store something | One table said so, and rule 4 the opposite |
| A low-risk unit says what it stores, and gets a full spec before anybody rebuilds it | A paragraph of purpose isn't enough to rebuild from |
| Texts, translations and pictures are kept, in `content/` | Nothing said where they belong, and a rebuild could throw them away |
| Before a release, old and new are compared without the production record and the rebuild result | An old unit had no rebuild result, so a worse one could win |
| Limits, signals and the way in are requirements with an ID | Otherwise nothing tests them |
| The goals stand at the end, as a way to tell [whether it's worth it](MANIFESTO.md#is-it-worth-it) | They came from nowhere, and nobody knew who they were for |
| The README no longer says that the code is the only complete description of an app | Teams do write things down, and good ones a lot |

**`check.mjs`:**

- A requirement's test has to be in `acceptance/`, because a rebuild deletes the ones beside the code.
- It reads flows and quality targets too, and finds an `OPEN:` anywhere in a line.
- Every unit needs a known risk, and a requirement unless the risk is low. On critical ones it asks for tests and a review from another family, and low ones can go without tests. A session that tests its own code is reported at every risk.
- It finds files that belong to no unit, in the folders that `manifest.yaml` names. In a Git repository it looks at everything that Git doesn't ignore, except names that start with a dot.
- The record has two more hashes: one of the acceptance tests, and one of the contract, the content and the migrations. When you move up, run `record` once: it adds them and keeps the authors.
- Only a change to the code makes somebody its author.
- An exception can be for single units, or name a gate that is missing.
- `--records-after-merge` leaves out rules 8 and 9.

## 0.4, December 2026

A script that checks the rules, and more weight on what people report. [What changed, and why](reports/2026-12-two-days-after-release.md#what-changed-in-version-04)

## 0.3, December 2026

What three rebuilds had shown: stored data belongs into the spec. [What changed, and why](reports/2026-12-three-rebuilds.md#what-changed-in-version-03)

## 0.2, December 2026

What the first project had shown: rule 14, and a gate for every rule. [What changed, and why](reports/2026-12-two-static-sites.md#what-changed-in-version-02)

## 0.1, December 2026

The first version.
