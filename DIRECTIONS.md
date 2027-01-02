# Directions

Ideas that we believe in and haven't tried. None of them is a rule of [the manifesto](MANIFESTO.md), and no gate checks them. An idea leaves this list when somebody has tried it and written down [what happened](SCENARIOS.md).

## Keep the conversation with the commit

*Belongs to [who built it](MANIFESTO.md#who-built-it), which says that a conversation is history and decides nothing.*

Every commit carries the conversation that led to it. Whoever wonders why a line is there can read what was asked, what was answered and what was turned down. Nobody edits a conversation later, and no session takes orders from it.

| Where it's kept | Good | Watch out |
| --- | --- | --- |
| The request itself, in the commit message, in the person's words | Everybody who clones the repo has it | Only for a few sentences. It can't be taken back later |
| The whole conversation, in Git but beside the branch, linked by a line in the commit message | The log stays readable, and a clone can leave it out | It has to be pushed and fetched on purpose. Git notes hang on one commit, and a squash makes a new one |
| The whole conversation, somewhere else, linked the same way | It follows your access rules and can be deleted | The link dies with the tool |

We'd start with the first two: the request in the message, the rest beside the branch. Tools for the second exist, among them [Entire](https://github.com/entireio/cli), [Agent Note](https://dev.to/wasabeef/introducing-agent-note-saving-the-why-behind-ai-assisted-code-in-git-30a8) and Git AI.

- **Clean it before it's stored.** Chats contain passwords, customers' data and remarks about colleagues. Entire removes the secrets it recognises, and calls that best effort. Where an assistant reads its data through [Sosie](https://sosie.monkilabs.dev/), which is also ours, `sosie scan` finds the real values from there that got into a chat another way. In a public repo everybody can read the rest, so the conversations of a public project belong in a private place.
- **People know that it's kept,** and who can read it.
- **Use it to check the spec.** A model reads the conversations behind a unit and lists every request that no requirement covers. Each one is a gap, or something that was dropped on purpose and should say so.
- **A rebuild doesn't get to see it.** The new session works only from what is kept. Otherwise the conversation fills the gaps, and the drill no longer shows them.

**How we'd know that it's worth it:** after a month, count how often somebody opened a conversation to answer a question, and how many missing requirements the check found.

## Several model families, not only for checking

*Goes beyond [rule 8](MANIFESTO.md#the-rules), which asks for a second family only where something critical is checked.*

Models from different makers were trained differently, so they should also think of different things. That could help early, while ideas are still cheap:

- **Two first drafts.** Two models from different families write the spec from the same brief, and neither sees the other's. A person or a third model compares them. What only one of them thought of is the interesting part.
- **Questions to the brief.** Each family lists what it would have to guess. Together the lists cover more.
- **Designs for a hard decision.** Each one proposes a design and then criticises the other's. The decision record keeps the losing one, with the reason.
- **A second version to compare with.** Another family builds a critical unit again, and both run on the same inputs. Every difference is a bug or a question to the spec.

What others have measured is encouraging, with a catch. In [a study with ten models from five families](https://arxiv.org/abs/2510.21513), the group could in theory solve up to 83% more tasks than its best member. Letting the majority decide wasted that, because models often agree on the same wrong answer. Picking for variety kept up to 95% of it. In [another study with twelve models](https://arxiv.org/abs/2607.02808), different models still failed the same tests far more often than chance would explain. So a second family helps, but it isn't a second independent mind.

**How we'd know that it's worth it:** over ten specs, count what each family added that the other had missed and that a person kept. If that's close to nothing, one family is enough.

## Add yours

Say what you would do, why it might help, what could go wrong, and how anybody would notice that it worked.
