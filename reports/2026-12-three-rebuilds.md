# Field report: three units deleted and rebuilt

The central claim, tried for the first time: delete a unit's code, and let a session that never saw it write it again from what is kept. Everything the specs stated came back. What they hadn't stated didn't, and one gap would have hurt real users: their saved progress was gone.

## What was done

The three units come from [the two static sites](2026-12-two-static-sites.md): two chapters with a minigame each, and the small unit that keeps a visitor's stars.

- Each unit's `src/` was deleted. A fresh session got the spec, the contract, the acceptance tests and the texts, in a copy of the repository without its history.
- It could read the rest of the repository: the shared packages, the other chapters and the documents.
- Afterwards the old and the new code ran on the same inputs, and their pictures were put side by side.

The same model had written the old code. For the two chapters, file access times show that no old copy was opened. For the progress unit there is only the session's word.

## How close it came

| | Old against new |
| --- | --- |
| First minigame, bending light | The same verdict for all 5,901 aims in four levels. Angles differ by 0.03 degrees at most |
| Second minigame, sorting galaxies | The same for 18 of 20 answers. Two wrong answers get another hint |
| Progress, while you play | The same stars in 2,000 random series of results |
| Progress saved by the old code | **Lost.** The new code looks for it under another name |
| The pictures | The same style, other scenes, most of them with more in them |
| The code | 5 to 8% of the new lines also stood in the old code. 715 lines became 2,634 |
| Time | 11, 39 and 45 minutes, side by side |
| Gates | Types, lint and every acceptance test passed |

## What the specs had left out

Every difference that mattered was a gap in a spec, never a rule that the new session broke.

- **Where and how progress is saved.** The spec said that stars last until the visitor clears them. It didn't say under which name they are stored, so the new code picked its own. No test caught it, because a test starts with an empty browser.
- **Which hint belongs to which mistake.** Mutation testing had pointed at this hole the same morning, before anything was deleted: 25 of the 27 errors it couldn't catch only changed the hint.
- **A function that other units use.** The contract listed one of two.
- **What each scene shows,** and what a press or a drag does in it. The style held because the shared parts carry it.
- **Two open tabs.** The new code handles them. The old code lets the older tab overwrite newer stars.

## What it found in the kept code

The three sessions read the shared packages closely, because they had to build on them. They reported five mistakes there. One was checked by hand and is real: with reduced motion switched on, pressing a picture changes the text and leaves the picture as it was. A rebuild is also a review by somebody who has to use what they read.

## One spec against three apps

A second trial on the same day asked the opposite question. Instead of one spec building code again, can one spec hold several existing versions together?

Three code bases had a rate limiter each. Two of them had a common origin, and the third was written on its own. The plan was to move the third onto the code of the others.

We wrote one spec instead, and a session that saw only the spec and the contract wrote the tests. Each app got an adapter of about 40 lines.

- **It cancelled the move.** The third app has a limit that runs for 30 days, and the shared code refuses anything over 24 hours. Moving it would have broken a paid feature. Its own code allowed and refused the same 40,000 random attempts as the other two.
- **It found what was really different.** The third app failed 9 of the 17 tests, all for three reasons: it told people to wait for the whole window instead of the time left, it never deleted old counters, and it didn't refuse a window longer than it could keep. Three small changes in its own code, and all 17 pass.
- **The other two pass without a change.**
- **The test writer was again the spec's best reviewer.** It came back with 18 places where it had to guess. Most of them became a sentence in the spec.
- **The tests were tried on wrong code first:** 55 limiters, each broken in one way. Every one is caught by a test named after the requirement it breaks.

## What changed in version 0.3

| Change | Because |
| --- | --- |
| Rule 12 covers the names and the form of stored data | Saved progress was lost while every test passed |
| Spec template: a *Stored data* section, and a requirement that data from the last version can still be read | The same |
| The contract lists everything other units use | One function was missing |
| Comparing old and new includes data that the old version saved | The tests alone said that all was well |
| New section: one spec, several apps | [The trial above](#one-spec-against-three-apps) |

## What we still don't know

- **Does it work with a database and accounts?** These units had neither.
- **Does another model do as well?** The same model wrote both versions.
- **Does the size settle?** The new code was two to five times longer, and nobody has maintained it yet.
- **Is it better?** Most of the new pictures have more in them. Nobody asked users.
