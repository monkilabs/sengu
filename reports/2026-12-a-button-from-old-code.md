# Field report: a button from old code

The units that we [rebuilt before](2026-12-three-rebuilds.md) were new, and had a spec from their first day. This one had none. We took a piece of old code, wrote down what it does, deleted it and had it built again, as [START.md](../START.md) says.

The new code passed all 73 tests at the first try, and three things about its look were wrong. At the second try nothing was, so the new code took the place of the old.

## The code

A website lists places to visit. One button asks the browser where the visitor is, and opens the list of places nearby. It had no tests of its own, it was a year old, and nobody had noted which model wrote it: 344 lines in two files.

It's small, and less simple than it looks. It asks for a permission, waits for answers that may never come, tries a second time, and does some things differently on a phone. It stores nothing.

## Step by step

One session led the work. Four fresh ones did what needs somebody who hasn't seen the code, or the other tests.

| Step | How long | What came out |
| --- | --- | --- |
| A fresh session lists what the code does | 3 min | 64 behaviours. It marked 14 as likely bugs and 11 as accidents |
| The leading session sorts the list, repairs bugs and writes the spec | 3 min | Six bugs repaired, 22 requirements, and two lines that are always true |
| A fresh session writes tests to keep outside | 2 min | 10 tests. All pass on the old code |
| Another one writes the acceptance tests | 4 min | 60 tests. All pass on the old code |
| The spec is repaired where the two had to guess, and the tests follow | 4 min | 12 sentences changed, one requirement more, 73 tests |
| We put 38 mistakes into the old code, one at a time | 6 min | The acceptance tests caught 37 |
| A fresh session builds the button again, in a copy without the old code | 4 min | 217 lines in one file. All 73 tests pass at the first run |
| Old and new are compared | 4 min | Three holes in the spec, and two sentences that contradict each other |
| The same session repairs its code, from a better spec | 2 min | No difference left that matters |

From the first command to the new code in its place it took about 45 minutes. That leaves out choosing the code and writing this report. Claude Opus 5.6 led and built, and Claude Sonnet 5.6 wrote both sets of tests.

[The spec](2026-12-a-button-from-old-code.spec.md) has 1,300 words, and the acceptance tests have 930 lines. That's more than four times the code.

## Before anything was deleted

**The first code we chose did nothing.** It ranked search results, and had clear rules and nice numbers. Then we followed its result: the next function always sorted the list again. Nobody had ever seen that order. A spec would have been careful work about nothing.

**Making the list found bugs.** Two quick clicks asked for the position twice. A "no" to the second request was read as a time-out. "Enable Location" stayed on the button after the visitor had enabled it. In 344 lines that had worked well enough for a year, six things needed a repair.

**The test writers were the best readers of the spec again.** We asked them for every sentence where they had to guess. One question was what the button does inside a form. It stands in one, and the spec didn't say that it mustn't send it.

**One planted mistake got through.** It left the "no" in place after the visitor had allowed the location. A test that we had kept outside caught it, so that test is in the project now.

## What came back wrong

| | First try | Second try |
| --- | --- | --- |
| The 73 tests it could see | All pass | All pass |
| The 10 tests it never saw | 9 pass. The tenth was wrong itself | All pass, with that one repaired |
| Random situations in a real browser, old against new | 11,000. The same, but for the contradiction and four accidents that the spec had listed | 7,000. The same, but for those accidents |
| Pictures of the states and sizes that the spec showed | The same, one pale pixel aside | The same, one pale pixel aside |
| Pictures of other sizes, under the mouse, and pressed | 10 of 18 differ | All 18 the same |

**The look, three times.** On wide screens the button was 72 pixels high before and 62 now, and it stands above another one that it has to match. On tablets its corners were rounder. And it no longer shrank a little when pressed. The spec said that the look is judged by eye, and had a picture. The picture showed two window sizes and no pressed button, and the new code matched it.

**A contradiction.** One requirement says what happens when the permission is denied, and another what happens when the browser can't tell a position at all. When both are true, the old button followed the first and the new one the second. Nobody needs that case, so it's under *Not covered* now.

**A test that asked for the old way.** It counted how often the button takes back one kind of listener. The new code does the same thing in another way, which browsers have offered for years. The spec allows both, so the test was wrong.

## The copy still had the old code

We deleted the code before Git saw the copy, as the guide says. Then we searched the copy for a few names out of the old code, and found a draft of it in an old plan under `docs/`. Only the prompt would have kept the new session from reading it.

## What the guide says now

| Step | What was missing |
| --- | --- |
| 1 | Check that somebody sees what the code does. One file among many gets a folder of its own first. The ID can be longer than the folder's name |
| 2 | What to do with a bug that needs a decision. Pictures belong in `acceptance/`, in every size and state. What the folder needs from others belongs in the contract |
| 3 | Ask the test writer where it had to guess. Try the tests on planted mistakes |
| 4 | Whose name and date to record after a repair. How an exception can hide everything |
| 5 | Search the copy for the old code. Keep the original out of reach |
| 6 | A difference can also be a mistake in a test. How to compare thousands of situations. What to do when the look differs. The command to record a rebuild lacked `--tests-by` |

One thing waits for the next version: `init` names the first test `.test.ts`, also where the code is in `.tsx` files.

## What this doesn't show

- **Whether a person would have sorted the list in the same way.** The guide wants somebody who knows the product to do it. Here the leading session did, and a person sees the result in the pull request.
- **That the test writers never opened the code.** They were told not to, and we kept no record of it. When the button was rebuilt, the original and the outside tests were out of reach.
- **How it goes with stored data,** with accounts, or with another maker's model.
- **How the new code does in production.** It isn't there yet.
- **That it's worth it.** The button is better than before, but most of that came from making the list and repairing the bugs, before anything was deleted. What the rebuild added is a spec with three fewer holes.
