<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/sengu-logo-dark.svg">
    <img src="brand/sengu-logo.svg" alt="Sengu" width="320">
  </picture>
</h1>

[![npm version](https://img.shields.io/npm/v/@monkilabs/sengu)](https://www.npmjs.com/package/@monkilabs/sengu) [![Check](https://github.com/monkilabs/sengu/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/monkilabs/sengu/actions/workflows/check.yml?query=branch%3Amain) [![Node version](https://img.shields.io/node/v/@monkilabs/sengu)](https://nodejs.org/)

**English** · [Español](i18n/README.es.md) · [Português (Brasil)](i18n/README.pt-BR.md) · [Français](i18n/README.fr.md) · [Deutsch](i18n/README.de.md) · [简体中文](i18n/README.zh-CN.md)

**Keep the spec. Rebuild the code.**

AI writes more and more of our code, and better models keep coming. Sengu is for teams that want to delete a part of their app and have it built again, better, without losing what it does.

That works only if everything the part must do is written down outside the code. Sengu is a [manifesto](MANIFESTO.md) of 14 rules for doing that, and a small command that checks the seven that a script can check. It's free, has no dependencies, and sends nothing anywhere.

**[Read it as a site: monkilabs.github.io/sengu](https://monkilabs.github.io/sengu/)**

## Try it on one folder

You need Node 22 or newer. Pick a small folder of your project:

```bash
npx @monkilabs/sengu init src/basket
```

This writes an empty spec for you to fill in, one test that fails until you write it, a list of what the rest of your code uses from that folder, and `manifest.yaml` with your project's settings. It changes none of your files. Then ask what is missing:

```bash
npx @monkilabs/sengu
```

It finds five things. These are three of them:

```text
Rule 2 (requirements and tests)  src/basket/acceptance/basket.test.js: still has the test that init wrote. Write a real one from SPEC.md.
Rule 4 (units)  basket: doesn't say what goes in and what comes out of addItem. Write it in src/basket/contract.md.
Rule 1 (the spec)  basket: has an open question. Ask a person, and write the answer over "OPEN:" in src/basket/SPEC.md.
```

Once it finds nothing any more, you try it: in a copy of the project, delete the code and let a fresh AI session build it again from what's left. What comes back wrong shows you what nobody had written down. **[Your first unit, step by step](START.md)** has the prompts for it.

## What it looks like

A folder like this is called a unit. Everything but the code is kept:

```text
src/basket/
├── SPEC.md        what it must do: one sentence for each requirement, with an ID
├── contract.md    what others use from it
├── acceptance/    a test for each requirement, written by another session than the code
├── unit.json      who wrote the code and the tests
└── basket.js      the code, which can go
```

A requirement is one sentence, and the title of its test names it:

```markdown
- BAS-1  When a buyer adds a thing twice, the basket shows it once, with the number 2.
```

## Commands

| Command | What it does |
| --- | --- |
| `sengu init <folder>` | Makes a folder a unit |
| `sengu` | Checks everything, and says what is missing. Run it in your CI |
| `sengu record` | Writes down who wrote the code and the tests |
| `sengu list` | Shows every unit |
| `sengu files <unit>` | Shows the files that a rebuild deletes |

Put `npx @monkilabs/` in front of each. `sengu help record` explains one command and its options.

## Questions

**What's the least I can do this week?** Run `init` on one folder, write its spec and its tests, and get to 0 problems. Then you have one part of your app that a stranger could understand without reading its code.

**Do I have to convert the whole repository?** No. Sengu looks only at folders that have a `SPEC.md`. Add one when you're about to change a part anyway.

**What do I do when it fails in CI?** Each line names the unit, the file and what to do. Most often somebody changed the code or the spec and didn't run `sengu record` after it. What you can't repair yet goes into `manifest.yaml` as an [exception](templates/manifest.yaml), with an owner, a reason and an end date.

**What should I rebuild first?** Something small that isn't about money or sign-in, and that few other parts use. Later, take what breaks most often.

**What doesn't it see?** Whether what you wrote is right. It reads your files and runs none of them, so it knows that a test names a requirement, not that the test is good or that it passes. And it follows imports only in JavaScript and TypeScript: in another language it can't tell that a contract is missing.

## Where it stands

It's a draft. We have rebuilt three units of a small project, and [a button from old code](reports/2026-12-a-button-from-old-code.md) that had no spec before. [The stories](SCENARIOS.md) say what went wrong. [What we haven't tried](MANIFESTO.md#the-evidence-is-young).

If you try it, [tell us how it went](https://github.com/monkilabs/sengu/issues/new/choose). A failed rebuild helps most.

## Read more

| | |
| --- | --- |
| [Your first unit](START.md) | From an old folder to its first rebuild, with prompts |
| [Manifesto](MANIFESTO.md) | What a unit is, the 14 rules, and how to follow them |
| [Why Sengu](WHY.md) | The problem, the idea, and the shrine that is built again every 20 years |
| [Scenarios](SCENARIOS.md) and [reports](reports/) | What happened in real work, with the numbers |
| [Templates](templates/) | A full spec, a full `manifest.yaml`, and the command itself |
| [Directions](DIRECTIONS.md), [sources](SOURCES.md), [changelog](CHANGELOG.md) | Untried ideas, what others wrote, and what changed |

[Contributing](CONTRIBUTING.md) says how to help. The text is under [CC BY 4.0](LICENSE), and everything in `templates/` is under the [MIT licence](templates/LICENSE), so you can copy it into any project.
