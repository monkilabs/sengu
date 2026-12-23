# Manifesto for LLM-driven development

Keep the spec. Treat the code as something a better model can rebuild.

**[Read the manifesto](MANIFESTO.md).** It has 14 rules, then how to apply them: specs, documents, scaffolding, gates, model provenance, scoring, testing the tests, model tiers and handover. It also says [where the idea breaks](MANIFESTO.md#where-the-premise-breaks).

It doesn't depend on a company, language, framework or model vendor.

## Status

Version 0.3, a draft. The thresholds, score weights and priority formula are starting guesses.

One small project has followed it so far, two websites with 26 units. It left two field reports:

- [Two static sites](reports/2026-12-two-static-sites.md): which rules held and which slipped.
- [Three units deleted and rebuilt](reports/2026-12-three-rebuilds.md): the central claim, tried for the first time. Everything the specs stated came back. Saved data, which no spec had named, didn't.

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
