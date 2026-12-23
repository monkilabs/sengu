# Manifesto for LLM-driven development

Keep the spec. Treat the code as something a better model can rebuild.

**[Read the manifesto](MANIFESTO.md).** It has 14 rules, then how to apply them: specs, documents, scaffolding, gates, model provenance, scoring, testing the tests, model tiers and handover. It also says [where the idea breaks](MANIFESTO.md#where-the-premise-breaks).

It doesn't depend on a company, language, framework or model vendor.

## Status

Version 0.2, a draft. The thresholds, score weights and priority formula are starting guesses.

One small project has followed it so far: two websites, 26 units, one day. The [field report](reports/2026-12-two-static-sites.md) says which rules held, which slipped and what 0.2 changed because of it. The central claim, that a unit can be deleted and rebuilt from what is kept, is still untested.

## Start with one unit

1. Copy [`templates/manifest.yaml`](templates/manifest.yaml) to the root of your repository and fill it in.
2. Pick a small unit with no migrations. Copy [`templates/unit/SPEC.md`](templates/unit/SPEC.md) beside its code and write the spec.
3. Add a contract and acceptance tests. Then delete the code and have a fresh session rebuild it.
4. If the rebuild passes tests it never saw, go on with [Adoption](MANIFESTO.md#adoption). If it doesn't, the spec was missing something.

## What's here

| Path | What it is |
| --- | --- |
| [`MANIFESTO.md`](MANIFESTO.md) | The rules and how to apply them |
| [`reports/`](reports/) | What happened when a project followed it |
| [`templates/manifest.yaml`](templates/manifest.yaml) | A project's version of the manifesto, its choices and its exceptions |
| [`templates/unit/SPEC.md`](templates/unit/SPEC.md) | The spec of one unit, written by people and models |
| [`templates/unit/unit.json`](templates/unit/unit.json) | Who built the unit and how it scores. This is the shape: a tool writes the file after a merge, so don't copy it blank |

## Contributing

Open an issue, or add a report to [`reports/`](reports/). Evidence helps most: what you tried, on how much code, and what happened. Reports of a rule that failed are as welcome as reports of one that worked.

## Licence

The text is under [CC BY 4.0](LICENSE): share and adapt it, with credit. Everything in `templates/` is under the [MIT licence](templates/LICENSE), so you can copy it into any project.
