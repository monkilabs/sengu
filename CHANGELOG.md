# Changelog

Rules keep their numbers, so an exception still points at the right one.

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
| Conversations with models are history, and the spec is the only truth | An idea from the first reader |

**Different**

| Change | Because |
| --- | --- |
| Rule 8 asks for another *family* on critical units | Models of one family make more of the same mistakes |
| Rule 11 says "never worse" | It said "beat the old one" in one place and "at least as high" in another |
| Rule 7 asks that every rule is *checked* | Two rules can't stop a merge |
| Low-risk units need no acceptance tests | One table said so, and rule 4 the opposite |
| A low-risk unit that stores something says so, and has a test that old data can still be read | Its spec could leave out what a rebuild loses most easily |
| Before a release, old and new are compared without the production record and the rebuild result | An old unit had no rebuild result, so a worse one could win |
| Limits, signals and the way in are requirements with an ID | Otherwise nothing tests them |
| The goals stand at the end, as a way to tell [whether it's worth it](MANIFESTO.md#is-it-worth-it) | They came from nowhere, and nobody knew who they were for |
| The README no longer says that the code is the only complete description of an app | Teams do write things down, and good ones a lot |

**`check.mjs`:**

- A requirement's test has to be in `acceptance/`, because a rebuild deletes the ones beside the code.
- It reads flows and quality targets too, and finds an `OPEN:` behind an ID.
- Every unit needs a known risk, and a requirement unless the risk is low. On critical ones it asks for tests and a review from another family, and low ones can go without tests.
- It finds files that belong to no unit, in the folders that `manifest.yaml` names. In a Git repository it looks at everything that Git doesn't ignore.
- The record has a hash of the acceptance tests. When you move up, run `record` once: it adds the hash and keeps the authors.
- A change to the spec or the tests alone doesn't make anybody an author of the code.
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
