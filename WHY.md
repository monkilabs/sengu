# Why Sengu

Where the name comes from, which problem we saw, and what we think helps. To try it, start with the [README](README.md).

## The shrine that is always new

Ise, Japan's most important shrine, was first rebuilt in the year 690. Its main buildings today are from 2013.

Every 20 years, carpenters build it again on the empty plot next door, to the same design and from new wood. The old shrine stays until the new one is finished. Then the deity moves across in a ceremony, and the old building is taken apart. That move is called *sengu* (遷宮, say "sen-goo").

What lasts at Ise isn't the wood. We want to look after software the same way:

| At Ise | In software |
| --- | --- |
| The design outlives the wood | The spec outlives the code |
| The new shrine goes up beside the old one, and the deity moves only when it's finished | The new version is built beside the old one, and replaces it only if it isn't worse |
| Building it again and again hands the craft on to the next generation | Rebuilding a part on purpose shows whether what we wrote down is enough |

It hasn't always gone to plan. Wars once stopped the rebuilding for 124 years, and then it started again. There is also one difference. Ise wants the same shrine again, and we want better code that keeps every promise of the old.

Sengu is a living religious ceremony. We borrow the word with respect, and we have no connection with the shrine. [Where the story comes from](SOURCES.md#the-story-of-ise).

## Why we wrote this

Language models write more and more of our software, and new ones keep coming, usually better than the last. A part of an app that an older model wrote badly could be written well today. We want to be able to delete that part and have it built again.

In most projects nobody dares to. Much of what the app should do is written down somewhere: in tickets, in commit messages, in documents. How much depends on the team, and a disciplined one has a lot. But it's spread over many places, and nothing checks that it's complete or still true. So when it matters, people read the code. Delete it, and you find out what nobody had written down.

## The problem

This was already true when people wrote all the code. Models make it worse, because there is more code and fewer people who remember why it is the way it is.

- **Nobody can tell a decision from a guess.** A line may be there because a customer asked for it, or because a model had to fill a gap. Both look the same a month later.
- **The request gets separated from the code.** What a person asked for is in a ticket at best, and more and more often in a chat that ends. The next session sees only the code and has to work backwards from it.
- **Models check their own work.** When the same session writes the code and the tests, a mistake in one becomes the expected result in the other. Everything is green.
- **Each session does it its own way.** The same form, endpoint or folder gets written again and again, a little differently every time.
- **Nobody knows what to replace first.** There is no record of which model wrote what, or of which parts are weak.

## The idea

Turn it around. The app is defined by what we would need to build it again: its requirements, contracts, acceptance tests, approved look and content, decisions and data. We keep those and look after them. The code is built from them, and any part of it can go when a better version is ready.

We aren't the only ones who think so. The closest is Chad Fowler with [Regenerative Software](https://chadfowler.com/regenerative-software/3majnyfydzs2y/): the code is meant to be thrown away, and what stays is the spec, the tests that judge any version of the code, the boundaries, and the record of where the code came from. We found his essays after we had written our rules, and we agree with most of what we read.

What we add is how to do it in a project, week after week:

- **The deletion is real, and it has a date.** His [deletion test](https://chadfowler.com/regenerative-software/3md5ftetaes2e/) asks you to imagine that the code is gone, and [a skill built on it](https://github.com/obie/skills) deletes one component for real when you ask it to. Here a unit is deleted and rebuilt every month, and from six units on, `sengu` complains when that is late.
- **Somebody else writes the tests.** The essays we read don't say who should. Here the writer never marks its own work.
- **A score says what to rebuild first,** and when to leave the code alone. That's a proposal so far: [the formula](MANIFESTO.md#the-score) is written down, and no tool works it out yet.

Spec Kit, eval-driven development and Documentation-Driven Development put something before the code too. [Sources](SOURCES.md) has all of them.

## How it tackles each problem

| Problem | What the manifesto asks for | [Rules](MANIFESTO.md#the-rules) |
| --- | --- | --- |
| Nobody can tell a decision from a guess | Each requirement is one sentence with an ID and a test, beside the code it describes. A question nobody has answered blocks the merge | 1, 2 |
| The request gets separated from the code | Specs, decisions, the look and the shape of stored data are files in the repository, and they outlive the code. Every incident and every complaint adds to them. The [conversation](DIRECTIONS.md#keep-the-conversation-with-the-commit) that led to a change can stay with its commit, as history and not as a second truth | 3, 6, 9, 12, 13 |
| Models check their own work | Another session writes the acceptance tests, from the spec and the contract alone. Automated gates stop a merge, and we test the tests | 7, 8 |
| Each session does it its own way | Generators and codemods do the repeated work. A model writes only the rest | 5 |
| Nobody knows what to replace first | Every unit records the model that built it and gets a score. Weak code that matters most comes first | 9, 10 |
| Nobody dares to delete code | We delete a unit on purpose and rebuild it, to see whether the spec was good enough. The new version ships only if it isn't worse than the old one | 4, 11 |

It is written for any team that wants to be able to rebuild its software. Models write most of the code today, but the rules hold for code that people write, too. Nothing here depends on a company, language, framework or model vendor.

## What it doesn't solve

Tests can all pass on a product that is wrong. That's why a person has to approve one finished example, its look and its content, before anything is copied from it (rule 14). And some things can't be rebuilt from a spec, above all the data people have already saved. The manifesto has a chapter on [where the idea breaks](MANIFESTO.md#where-the-idea-breaks).
