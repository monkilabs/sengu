# Your first unit, step by step

You take one folder of your project, write down what it must do, and then find out whether that was enough: by deleting the code and having it built again. The first four steps are worth doing even if you never rebuild anything.

You need Node 22 or newer, a Git repository, and an AI coding assistant or a colleague.

## 1. Choose a folder

Take one that is small, that few other parts use, and that stores nothing in a database. An export, a price calculation or a form is good. Sign-in and payment are not. If the code is spread over several folders, or is one file among many, move it into a folder of its own first.

Check that somebody sees what it does: follow its result up to a screen, a file or a message. The first code that we chose for this sorted a list, and the next function sorted it again.

```bash
npx @monkilabs/sengu init src/basket
```

It prints the unit's ID, which can be longer than the folder's name, such as `shop.basket`. Use that one wherever a command below ends with `basket`.

It writes `SPEC.md`, a first test, and `manifest.yaml` for the whole project. Where your JavaScript or TypeScript imports something from the folder, it writes `contract.md` too.

## 2. Write down what it must do

Give this to your assistant, and correct what comes back:

> Read the code in src/basket, its tests, and everything that uses it. List every behaviour as one testable sentence each: "When …, it …". Include numbers, rounding, limits, error cases and everything that is stored. Mark what looks like an accident or a bug. Don't change any file.

The list is long: we got 64 entries out of 344 lines, and 25 requirements out of those. Go through it yourself:

- **Wanted** becomes a requirement in `SPEC.md`, with the next ID: `- BAS-2  When the basket is empty, it shows "Nothing here yet".`
- **An accident** goes under a heading *Not covered*, so that nobody copies it.
- **A bug** gets repaired now, before you write a test for it. If somebody has to decide something first, write it under *Not covered* as a known gap.
- **Nobody knows** stays in the spec as `OPEN:` with the question. Sengu stops there until somebody has answered it.

Say in `contract.md` what goes in and what comes out, for each name that others use:

```markdown
- `addItem(basket, item)` of `basket.js`, used in `src/shop.js`. Takes a basket and an item with `id` and `price` in cents. Returns a new basket, and never changes the old one.
```

Say there too what the folder needs from others, and what the rest relies on without calling it, such as that a component runs in the browser.

In a typed language, a file such as `contract.ts` with the exported types can take its place. Then delete `contract.md`. If nobody else uses the folder, it needs no contract.

**If it has a look, only what you keep of it comes back.** Take pictures in every size where something changes, and in every state: also under the mouse, pressed, and reached by key. Put them into `acceptance/`, because a picture beside `SPEC.md` counts as code and is deleted with it. Write what a picture can't show, such as sizes and movement, under *Judged by eye* in the spec.

## 3. Let somebody else write the tests

A session that has seen the code tests what the code does, mistakes included. So start a fresh one:

> Write the acceptance tests for src/basket. Read only src/basket/SPEC.md and src/basket/contract.md, and no other file in that folder. Put the tests into src/basket/acceptance/. Replace the one that is there, and use the test tool of this project. Test every requirement at least once, and start the title of the test with its ID, such as "BAS-1". At the end, name every sentence where you had to guess, and what you couldn't test.

Run them. They all have to pass on the code you have. When one fails, either the spec is wrong or you have found a bug.

Repair the sentences that they had to guess about, because a rebuild would have to guess too. Then try the tests: let your assistant put a mistake into the code, run them, and take it out again, 20 times or more. Each mistake that no test notices needs a test, or a clearer sentence in the spec.

## 4. Record it, and check it from now on

```bash
npx @monkilabs/sengu record --model unknown --date 2025-03-01 --tests-by vendor/model-7
npx @monkilabs/sengu
```

Put the real names in place of these:

- `--model` is who wrote the code: a model as `maker/model`, a person as `person/jana`, or `unknown`. `--date` is for code that is older than today. If you have only repaired bugs in it, it's still the old code, with its old author and date.
- `--tests-by` is who wrote the tests, in the same form. If it was the session that wrote the code, write `"same session"`. The check then asks for somebody else to look at the tests, or for an exception.

When nothing is missing any more, you see this:

```text
Units: 1. Requirements: 6. Problems: 0.
```

If it says `Problems: 0, and 25 under an exception`, an entry in `manifest.yaml` hides them. Take it out, or limit it to the units that need it.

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

Search the copy for a few names out of the old code. We found a draft of ours in an old plan under `docs/`. Delete what you find, in the copy only. Keep the original and the tests from outside where the new session can't open them.

Start a fresh session in the copy:

> src/basket has a spec, a contract and tests, and no code. Write the code, so that all tests in src/basket/acceptance/ pass. Don't change the spec, the contract or the tests, and don't look at anything outside of this folder. Where they leave something open, choose the simplest thing and tell me at the end what you had to guess.

## 6. See what was missing

Copy the tests that you kept outside into `src/basket/acceptance/` of the copy, and run all of them. Then compare old and new with the same inputs. Let your assistant write a small program for it, which gives both the same few thousand random inputs and names each kind of difference once. It leaves out what stands under *Not covered*, so that this doesn't hide the rest. If the unit has a look, compare pictures of it in every size and state.

Every difference is one of four things:

- **A mistake in the new code.** The spec said it.
- **A hole in the spec.** Nobody had written it down. This is what you were looking for: add the requirement and a test, in your project. What only eyes can judge needs a sentence and a picture.
- **An accident in the old code** that nobody needs. Add it to *Not covered*.
- **A mistake in the test.** It asks for the way in which the old code did it, and the spec doesn't.

If the spec had a hole, repair it in the copy too, and let the session that wrote the code try again. It still doesn't get to see the old one.

A test that found something belongs in the project from now on, in `src/basket/acceptance/`. Keep the others outside, for the next rebuild.

Keep the new code only if it isn't worse than the old. If you keep it, go back to your project, put only the new code in place of the old, and say who wrote it:

```bash
npx @monkilabs/sengu files basket | git --literal-pathspecs rm -q --pathspec-from-file=-
(cd ../rebuild && npx @monkilabs/sengu files basket | tar -cf - -T -) | tar -xf -
npx @monkilabs/sengu record --rebuilt --model vendor/model-5 --tool agent@3 --tests-by vendor/model-7 basket
```

Either way it counts as your first rebuild, so put its date into `manifest.yaml`. `passed` says whether the new code was right at the first try, with the tests you had kept outside too:

```yaml
last_rebuild: { unit: basket, date: 2027-01-31, passed: false }
```

Then [tell us what the spec was missing](https://github.com/monkilabs/sengu/issues/new/choose). When [we did this with a button](reports/2026-12-a-button-from-old-code.md), all tests passed at the first try, and three things about its look were wrong.

## What comes next

Take the next folder when you have a reason to change it anyway. Your assistant has to know how to work on a unit, so write it into its instructions, or let it read a skill such as [`unit-specs`](https://github.com/monkilabs/opencastle/blob/main/src/orchestrator/skills/unit-specs/SKILL.md), which comes with our OpenCastle. [Adoption](MANIFESTO.md#adoption) describes the way from there to a whole app.
