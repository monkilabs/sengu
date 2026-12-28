# Sengu

**Keep the spec. Rebuild the code.** Sengu checks that a part of your app could be deleted and built again from what is written down about it: its spec, its contract and its tests.

It's the command behind [the manifesto for rebuildable software](https://github.com/monkilabs/sengu). It needs Node 22 or newer, has no dependencies, and sends nothing anywhere.

## Try it on one folder

```bash
npx @monkilabs/sengu init src/basket
npx @monkilabs/sengu
```

The first command writes a short spec for you to fill in, one test that fails until you write it, a list of what the rest of your code uses from that folder, and `manifest.yaml` with your project's settings. It changes none of your files. The second one says what is still missing, line by line. [Your first unit, step by step](https://github.com/monkilabs/sengu/blob/main/START.md) goes on from there, up to the first rebuild.

A spec can be as short as this:

```markdown
---
id: shop.basket
risk: standard
owner: jana
depends_on: []
---

## Purpose

A buyer collects things and sees what they cost together.

## Requirements

- BSK-1  When a buyer adds a thing twice, the basket shows it once, with the number 2.
```

A test in `src/basket/acceptance/` names the requirement in its title:

```js
test('BSK-1 the same thing twice is one line with the number 2', () => { /* … */ });
```

And one command writes down who made both:

```bash
npx @monkilabs/sengu record --model vendor/model-5 --tool agent@3 --tests-by vendor/model-7
```

## In your CI

Install it with a fixed version, so that a new one never surprises you. Then run `npx sengu` on every pull request. It exits with 1 when it finds a problem. After every change in a unit's folder, run `npx sengu record` and commit `unit.json` with it.

```bash
npm install --save-dev --save-exact @monkilabs/sengu
```

## Commands

| Command | What it does |
| --- | --- |
| `sengu init <folder>` | Makes a folder a unit |
| `sengu` | Checks everything, and says what is missing |
| `sengu record` | Writes down who wrote the code and the tests of each unit that has changed |
| `sengu list` | Shows every unit. `--write` puts them into `docs/units.md`, with what uses what, and `--json` is for tools |
| `sengu files <unit>` | Shows the files that a rebuild of this unit deletes, and none of what is kept |
| `sengu help <command>` | Explains a command and its options |

## What it finds

- A requirement without a test, a test without a requirement, and a question nobody has answered
- A requirement without an ID, or one that says nothing
- Code that belongs to no unit, in the folders you name
- A unit that others use and that has no contract, or one that leaves out a name they use (in JavaScript and TypeScript)
- Two units with one ID, units that use each other in a circle, and a unit that the code imports and its spec doesn't name (in JavaScript and TypeScript)
- Code and tests written by the same session, and critical code without a review by another model
- A unit that has changed since somebody wrote down who built it
- Exceptions without an owner, a reason or an end date, and typing errors in `manifest.yaml`
- No rebuild in the last month, once there are more than five units

It reads your files and runs none of them. A requirement counts as tested when the title of a test names it. A comment doesn't count, and neither does any other text or a skipped test. Whether the test is any good, your test runner and a person have to say.

## The settings

`init` writes a short `manifest.yaml` at the root of your repository. This is all it needs:

```yaml
manifesto: "0.7"
last_rebuild: null
exceptions: []
```

[The full one](https://github.com/monkilabs/sengu/blob/main/templates/manifest.yaml) explains every setting, and so does [the full spec](https://github.com/monkilabs/sengu/blob/main/templates/unit/SPEC.md). Both are in this package too.

## Versions

Sengu 0.7 checks version 0.7 of the manifesto. The [changelog](https://github.com/monkilabs/sengu/blob/main/CHANGELOG.md) says what changed, and how to move.

## Licence

MIT. The text of the manifesto is under CC BY 4.0.
