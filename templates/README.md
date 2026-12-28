# Sengu

**Keep the spec. Rebuild the code.** Sengu checks that your software can be rebuilt from its specs.

It's the script behind [the manifesto for rebuildable software](https://github.com/monkilabs/sengu). The idea: an app is defined by its specs, contracts, acceptance tests and data, and any part of the code can be deleted and written again, by a better model or by a person. That only works while the specs are complete and true, and this is what Sengu looks at.

## What it finds

- A requirement without a test, a test without a requirement, and a question nobody has answered
- Code that belongs to no unit, two units with one ID, and units that use each other in a circle
- A unit that the code imports and its spec doesn't name (in JavaScript and TypeScript)
- Code and tests written by the same session, and critical code without a review by another model
- A unit that has changed since somebody wrote down who built it
- Exceptions without an owner, a reason or an end date
- No rebuild in the last month, once there are more than five units

It needs Node 22 or newer, and has no dependencies.

## Start with one unit

A unit is a folder with a `SPEC.md`: the smallest part of the app that you could hand to a stranger and say "build this again", without showing them the old code.

1. Install it with a fixed version, so that a new one never surprises your CI:

   ```bash
   npm install --save-dev --save-exact @monkilabs/sengu
   ```

2. Put a `manifest.yaml` at the root of your repository. There's [a template with all settings](https://github.com/monkilabs/sengu/blob/main/templates/manifest.yaml). This is enough for a start:

   ```yaml
   manifesto: "0.6"
   last_rebuild: null
   exceptions: []
   ```

3. Write the spec beside the code, here in `src/basket/SPEC.md`. There's [a template](https://github.com/monkilabs/sengu/blob/main/templates/unit/SPEC.md) for this too:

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

4. Test each requirement in `src/basket/acceptance/`, and name its ID in the title of the test:

   ```js
   test('BSK-1 the same thing twice is one line with the number 2', () => { /* … */ });
   ```

5. Write down who made it, and check everything:

   ```bash
   npx sengu record --model vendor/model-5 --tool agent@3 --tests-by vendor/model-7
   npx sengu
   ```

Then run `npx sengu` in your CI on every pull request. It exits with 1 when it finds a problem.

## Commands

Put `npx` before them where the package is installed. Anywhere else, `npx @monkilabs/sengu` does the same as `sengu`.

| Command | What it does |
| --- | --- |
| `sengu` | Checks everything |
| `sengu list` | Writes `docs/units.md`: every unit, what it's for, what it uses and who uses it. `--json` prints it for tools |
| `sengu code <unit>` | Prints the files that a rebuild of this unit deletes, and none of what is kept |
| `sengu record` | Writes down who wrote the code and the tests of each unit that has changed |
| `sengu --help` | Explains every option |

## Versions

Sengu 0.6 checks version 0.6 of the manifesto. The [changelog](https://github.com/monkilabs/sengu/blob/main/CHANGELOG.md) says what changed, and how to move.

## Licence

MIT. The text of the manifesto is under CC BY 4.0.
