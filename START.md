# Your first unit, step by step

You take one folder of your project, write down what it must do, and then find out whether that was enough: by deleting the code and having it built again. The first four steps are worth doing even if you never rebuild anything.

You need Node 22 or newer, a Git repository, and an AI coding assistant or a colleague.

## 1. Choose a folder

Take one that is small, that few other parts use, and that stores nothing in a database. An export, a price calculation or a form is good. Sign-in and payment are not. If the code is spread over several folders, move it into one first.

```bash
npx @monkilabs/sengu init src/basket
```

It writes `SPEC.md`, a first test, and `manifest.yaml` for the whole project. Where your JavaScript or TypeScript imports something from the folder, it writes `contract.md` too.

## 2. Write down what it must do

Give this to your assistant, and correct what comes back:

> Read the code in src/basket, its tests, and everything that uses it. List every behaviour as one testable sentence each: "When …, it …". Include numbers, rounding, limits, error cases and everything that is stored. Mark what looks like an accident or a bug. Don't change any file.

Then go through the list yourself:

- **Wanted** becomes a requirement in `SPEC.md`, with the next ID: `- BAS-2  When the basket is empty, it shows "Nothing here yet".`
- **An accident** goes under a heading *Not covered*, so that nobody copies it.
- **A bug** gets repaired now, before you write a test for it.
- **Nobody knows** stays in the spec as `OPEN:` with the question. Sengu stops there until somebody has answered it.

Say in `contract.md` what goes in and what comes out, for each name that others use:

```markdown
- `addItem(basket, item)` of `basket.js`, used in `src/shop.js`. Takes a basket and an item with `id` and `price` in cents. Returns a new basket, and never changes the old one.
```

In a typed language, a file such as `contract.ts` with the exported types can take its place. Then delete `contract.md`. If nobody else uses the folder, it needs no contract.

## 3. Let somebody else write the tests

A session that has seen the code tests what the code does, mistakes included. So start a fresh one:

> Write the acceptance tests for src/basket. Read only src/basket/SPEC.md and src/basket/contract.md, and no other file in that folder. Put the tests into src/basket/acceptance/. Replace the one that is there, and use the test tool of this project. Test every requirement at least once, and start the title of the test with its ID, such as "BAS-1".

Run them. They all have to pass on the code you have. When one fails, either the spec is wrong or you have found a bug.

## 4. Record it, and check it from now on

```bash
npx @monkilabs/sengu record --model unknown --date 2025-03-01 --tests-by vendor/model-7
npx @monkilabs/sengu
```

Put the real names in place of these:

- `--model` is who wrote the code: a model as `maker/model`, a person as `person/jana`, or `unknown`. `--date` is for code that is older than today.
- `--tests-by` is who wrote the tests, in the same form. If it was the session that wrote the code, write `"same session"`. The check then asks for somebody else to look at the tests, or for an exception.

When nothing is missing any more, you see this:

```text
Units: 1. Requirements: 6. Problems: 0.
```

Install it with a fixed version, so that a new one never surprises you:

```bash
npm install --save-dev --save-exact @monkilabs/sengu
```

From then on `npx sengu` does the same as `npx @monkilabs/sengu`. Run it on every pull request. On GitHub, this is `.github/workflows/sengu.yml`:

```yaml
name: Sengu
on: pull_request
jobs:
  sengu:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npx sengu
```

When it fails, each line names the unit, the file and what to do. What you can't repair yet goes into `manifest.yaml` as an exception, with an owner, a reason and an end date:

```yaml
exceptions:
  - rule: 8
    owner: jana
    reason: The tests came from the session that wrote the code.
    until: 2027-03-31
```

**After every change in the folder, run `record` again,** even after a small one, and commit `unit.json` with it. Without that, the check says that the unit has changed since its record was written.

**When a requirement changes,** write it into `SPEC.md` first. Then a fresh session changes the test, which has to fail on the old code, and another one changes the code until it passes. The check can't tell whether you did this: it sees that a test names the requirement, not what the test expects. [Changing a unit](MANIFESTO.md#changing-a-unit) has the details.

You can stop here. You have a folder that somebody could understand without reading its code, and a check that it stays that way.

## 5. Delete the code, and have it built again

First let another fresh session write three to five more tests from the spec, and keep them outside of the repository. The one that rebuilds the code never sees them.

Commit what you have, because the next step copies only what is committed. Then make a copy without its history, and delete the unit's code in it before Git sees it, so that nobody can look up the old code there:

```bash
mkdir ../rebuild
git archive HEAD | tar -x -C ../rebuild
cd ../rebuild
npm ci
npx @monkilabs/sengu files basket | tr '\n' '\0' | xargs -0 rm
git init -q
```

Start a fresh session in the copy:

> src/basket has a spec, a contract and tests, and no code. Write the code, so that all tests in src/basket/acceptance/ pass. Don't change the spec, the contract or the tests, and don't look at anything outside of this folder. Where they leave something open, choose the simplest thing and tell me at the end what you had to guess.

## 6. See what was missing

Copy the tests that you kept outside into `src/basket/acceptance/` of the copy, and run all of them. Then compare old and new with the same inputs. Every difference is one of three things:

- **A mistake in the new code.** The spec said it.
- **A hole in the spec.** Nobody had written it down. This is what you were looking for: add the requirement and a test, in your project.
- **An accident in the old code** that nobody needs.

A test that found something belongs in the project from now on, in `src/basket/acceptance/`. Keep the others outside, for the next rebuild.

Keep the new code only if it isn't worse than the old. If you keep it, go back to your project, put only the new code in place of the old, and say who wrote it:

```bash
npx @monkilabs/sengu files basket | git --literal-pathspecs rm -q --pathspec-from-file=-
(cd ../rebuild && npx @monkilabs/sengu files basket | tar -cf - -T -) | tar -xf -
npx @monkilabs/sengu record --rebuilt --model vendor/model-5 --tool agent@3 basket
```

Either way it counts as your first rebuild, so put its date into `manifest.yaml`. `passed` says whether the new code was right at the first try, with the tests you had kept outside too:

```yaml
last_rebuild: { unit: basket, date: 2027-01-31, passed: false }
```

Then [tell us what the spec was missing](https://github.com/monkilabs/sengu/issues/new/choose). We haven't yet done this with old code ourselves.

## What comes next

Take the next folder when you have a reason to change it anyway. [Adoption](MANIFESTO.md#adoption) describes the way from there to a whole app.
