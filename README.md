# Manifesto for LLM-driven development

Keep the spec. Treat the code as something a better model can rebuild.

**[Read the manifesto](MANIFESTO.md).** It has 13 rules, then how to apply them: specs, documents, scaffolding, gates, model provenance, scoring, mutation testing, model tiers and handover. It also says [where the idea breaks](MANIFESTO.md#where-the-premise-breaks).

It doesn't depend on a company, language, framework or model vendor.

## Status

Version 0.1, a draft. The thresholds, score weights and priority formula are starting guesses. Nobody has yet run a whole project on this version.

## Start with one unit

1. Copy [`templates/manifest.yaml`](templates/manifest.yaml) to the root of your repository and fill it in.
2. Pick a small unit with no migrations. Copy [`templates/unit/`](templates/unit/) beside its code and write the spec.
3. Add a contract and acceptance tests. Then delete the code and have a fresh session rebuild it.
4. If the rebuild passes tests it never saw, go on with [Adoption](MANIFESTO.md#adoption). If it doesn't, the spec was missing something.

## What's here

| Path | What it is |
| --- | --- |
| [`MANIFESTO.md`](MANIFESTO.md) | The rules and how to apply them |
| [`templates/manifest.yaml`](templates/manifest.yaml) | A project's version of the manifesto, its choices and its exceptions |
| [`templates/unit/SPEC.md`](templates/unit/SPEC.md) | The spec of one unit, written by people and models |
| [`templates/unit/unit.json`](templates/unit/unit.json) | Who built the unit and how it scores, written only by tools |

## Contributing

Open an issue. Evidence helps most: what you tried, on how much code, and what happened. Reports of a rule that failed are as welcome as reports of one that worked.

## Licence

The text is under [CC BY 4.0](LICENSE): share and adapt it, with credit. Everything in `templates/` is under the [MIT licence](templates/LICENSE), so you can copy it into any project.
