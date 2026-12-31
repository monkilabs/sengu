# Real-life scenarios

What happened when a project followed [the manifesto](MANIFESTO.md). Each story is short, says which rule it's about, and links to the report with the numbers. Many of them are about something that went wrong, because those changed the rules.

| If you wonder | Read |
| --- | --- |
| Can all tests pass and the product still be wrong? | [Everything was green, and the answer was no](#everything-was-green-and-the-answer-was-no), [840 tests and a missing picture](#840-tests-and-a-missing-picture), [Online, and nowhere to be found](#online-and-nowhere-to-be-found) |
| Does deleting and rebuilding work? | [The rebuild worked and lost everybody's progress](#the-rebuild-worked-and-lost-everybodys-progress), [The hint that nobody had specified](#the-hint-that-nobody-had-specified) |
| Does it work with old code that has no spec? | [Rules for a list that nobody saw](#rules-for-a-list-that-nobody-saw), [73 tests passed, and the button was too short](#73-tests-passed-and-the-button-was-too-short) |
| Do specs outlive the code? | [A new look, and the specs didn't notice](#a-new-look-and-the-specs-didnt-notice) |
| Do rules hold by themselves? | [Blank records, twice](#blank-records-twice), [The empty list](#the-empty-list), [The wrong neighbours](#the-wrong-neighbours) |
| Does it matter who writes the tests? | [Who wrote the tests](#who-wrote-the-tests) |
| Can apps share more than code? | [One spec, three apps](#one-spec-three-apps) |

## Where the stories come from

Three websites about science, for curious adults, in two languages: 27 chapters with 3D pictures, each with a minigame at the end. 37 units and 320 requirements. One model wrote everything in less than a week, and one person asked, looked and said yes or no. There are no accounts and there is no database, so these stories say nothing about the hardest kind of app.

[One story](#one-spec-three-apps) comes from three other apps, and [two](#rules-for-a-list-that-nobody-saw) come from old code in a website of its own.

## A person sees what tests don't

### Everything was green, and the answer was no

*Rule 14*

Two websites were finished, with every requirement met and every test passed. The person who had ordered them rejected the look with nine points: too childish, too many fonts, links that didn't look like links. No requirement was broken. The brief said "from about nine years old", which was a wrong reading of the request, and 17 chapters had copied it.

**What we took from it:** a person approves one finished example before anything is copied from it. The approved look became part of what we keep. [Report](reports/2026-12-two-static-sites.md#what-didnt)

### The example that never said why

*Rule 14*

Two days later the same person asked why a famous invention had been so hard. The chapter about it didn't say. Neither did most of the other 26: they told what is so, and never why. The approved example had been judged by its look, and everything else about it had been copied too.

**What we took from it:** the approval covers the content of the example as well. When the pattern changes, the same person looks again. [Report](reports/2026-12-two-days-after-release.md#three-that-say-something-about-the-method)

### 840 tests and a missing picture

*[What no test sees](MANIFESTO.md#what-no-test-sees)*

840 tests passed. Opened in a real browser, one minigame had no pictures, and a long title had pushed the start button off a laptop screen. An earlier change had deleted the pictures, and no test asked whether they loaded.

**What we took from it:** somebody uses the running product before the merge, on a small and a large screen. [Report](reports/2026-12-two-static-sites.md#what-didnt)

### Online, and nowhere to be found

*Rules 2 and 14*

A new section was published, checked on the live site and reported as done. The answer was "I can't find it on the real website". The check had opened the section by its direct link. Nothing on the start page named it.

**What we took from it:** each spec names the way in, and one test walks it from the start page. [Report](reports/2026-12-two-days-after-release.md#three-that-say-something-about-the-method)

### Five screenshots, 126 scenes

*Rule 13*

The person sent five pictures of text that ran into illustrations. Fixing five places would have been quick. Instead a test now measures every scene, in both languages and at six window sizes. 68 of 126 scenes had to move. Later that day the test stopped a new scene by itself.

**What we took from it:** what a person reports becomes a requirement and a test for every place, not a fix for one. Of the 16 requirements that finished units gained in those two days, 13 came from something the person had said, and none from a tool. [Report](reports/2026-12-two-days-after-release.md#who-found-what)

### A model that read 126 texts

*[What no test sees](MANIFESTO.md#what-no-test-sees)*

A model played an adult who last had physics in high school, read every text cold and explained it back. At first it understood 31 of 126 and got lost in 8. After four rewrites it was 121 and none. It found real contradictions. It also never ran out of questions, one reader judged an old build, and none of them noticed that a section was hard to find.

**What we took from it:** useful for finding what a text doesn't explain. It's neither a gate nor a replacement for real readers, and no real reader has confirmed these numbers. [Report](reports/2026-12-two-days-after-release.md#a-model-as-the-reader)

## Deleting code for real

### The rebuild worked and lost everybody's progress

*Rules 4 and 12*

We deleted the code of three units. Fresh sessions wrote it again from the specs, contracts and tests, in 11 to 45 minutes. Everything the specs stated came back, and every test passed. The new code was also nearly four times as long. But the spec had never said under which name a visitor's stars are saved, so the new code picked its own. Everybody's stars would have been gone.

**What we took from it:** what a unit stores, under which name and in what form, is part of the spec. When old and new are compared, the new version opens data that the old one saved. [Report](reports/2026-12-three-rebuilds.md)

### The hint that nobody had specified

*Rules 2 and 10*

One minigame's requirement said that a wrong answer gets a hint. It didn't say which. Mutation testing gave that unit the lowest score of all, 43%: of the 27 deliberate mistakes that no test noticed, 25 only changed the hint. When the unit was rebuilt later that day, two of 20 answers got another hint.

**What we took from it:** when the tests come from the spec, a low score points at a hole in the spec, before a rebuild falls into it. [Report](reports/2026-12-three-rebuilds.md#what-the-specs-had-left-out)

### Rules for a list that nobody saw

*[Getting a spec out of existing code](MANIFESTO.md#getting-a-spec-out-of-existing-code)*

For our first unit from old code we chose the part that ranks search results. It was small and stored nothing, and it was full of rules with numbers. Before writing them down we followed the result to the screen. It never got there: the next function sorted the list again, every time. Nobody had ever seen that order.

**What we took from it:** before you specify old code, check that somebody sees what it does. If not, delete it. [Report](reports/2026-12-a-button-from-old-code.md#before-anything-was-deleted)

### 73 tests passed, and the button was too short

*Rule 4, and [what no test sees](MANIFESTO.md#what-no-test-sees)*

Then we took a button that asks where the visitor is. We listed what it did, repaired six bugs, wrote the spec, and had the button built again. All 73 tests passed at the first run, and in 11,000 random situations it did what the old one did, but for four listed accidents and one contradiction in the spec. But on wide screens it was 10 pixels too short, on tablets its corners were too round, and it no longer moved when pressed. The spec had a picture. It showed two window sizes, and no pressed button. With a better picture and a table of sizes, the second try was right.

**What we took from it:** what isn't in the spec or its pictures doesn't come back, however many tests pass. The guide now asks for a picture of every size and state. [Report](reports/2026-12-a-button-from-old-code.md#what-came-back-wrong)

### A new look, and the specs didn't notice

*Rule 1*

After the first release nearly every picture, style and text was replaced. That removed 27% of the code's lines and 0.2% of the lines in specs, contracts and acceptance tests. No contract changed, and the old tests kept running against the new code. Later a third website took 7,000 new lines, and fewer than 120 of them went into the code that the sites share.

**What we took from it:** the kept part does outlive the code. It isn't small, though. It's half the size of the code, and eight of ten of its lines are acceptance tests. [Report](reports/2026-12-two-static-sites.md#what-worked)

## Rules without a gate

### Blank records, twice

*Rules 7 and 9*

Every unit has a file that says which model built it. After the first release all 26 files were blank. The next version of the manifesto said in plain words that this was a problem, and that a job had to fill them. Nobody built the job. Two days later 37 of 37 were blank.

**What we took from it:** writing a rule down more clearly doesn't make it hold. The templates now bring [a script](templates/check.mts) that fails on a blank record and fills it with one command. [Report](reports/2026-12-two-days-after-release.md#what-each-rule-did)

### The empty list

*Rule 7*

A project lists the rules it doesn't follow yet. This list was empty from start to finish, while several rules weren't being followed at all. An empty list says that everything holds, and everybody believed it.

**What we took from it:** a rule that nothing checks yet goes on the list too, with an owner and an end date. [Report](reports/2026-12-two-static-sites.md#what-each-rule-did)

### The wrong neighbours

*[What a unit is](MANIFESTO.md#what-a-unit-is)*

A person asked where all the units were listed. Nowhere, so we wanted to make a list from the specs, which name the units that each one uses. First we compared them with the imports in the code. 34 of the 39 specs that the project had by then were wrong. Nearly every chapter left out the unit that draws its pictures, and named one that it didn't use. Two units used each other. The specs had been copied from one another, and nothing had ever compared that line with the code.

**What we took from it:** a list made from unchecked specs would have looked tidy and been wrong. The [script](templates/check.mts) now compares the two on every pull request.

### Who wrote the tests

*Rule 8*

At first separate sessions wrote the tests, from specs and contracts alone. They found eight bugs in finished code. Everything added later got its tests from the session that had written the code. Mutation scores didn't show the difference: a median of 85% for the separate tests, and 89% for the others. So the rules of ten small games were written a second time, without opening the code. 76,240 comparisons found no difference.

**What we took from it:** the slip cost nothing there, and it can be checked afterwards for little money. The rule stays, because these were small functions and the same model wrote both versions. [Report](reports/2026-12-two-days-after-release.md#did-it-matter-that-one-session-wrote-code-and-tests)

## Sharing between apps

### One spec, three apps

*Rule 6, and [one spec, several apps](MANIFESTO.md#one-spec-several-apps)*

Three apps each had a rate limiter, and the plan was to move the third onto the code of the other two. We wrote one spec instead, and tests that every app runs through a small driver of its own. That stopped the plan in time: the third app has a limit of 30 days, and the shared code refuses anything over 24 hours. A paid feature would have broken. The tests also found three real faults in the third app. All three were fixed in its own code.

**What we took from it:** apps that need the same behaviour can share the spec and the tests, and keep their own code. [Report](reports/2026-12-three-rebuilds.md#one-spec-against-three-apps)

## Add yours

A good story says what happened, which rule it's about and what you'd do differently, in about 100 words. If you have numbers, put them in [a report](reports/) and link it.
