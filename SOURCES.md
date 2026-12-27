# Sources

What [the manifesto](MANIFESTO.md) builds on. Our own experience is in [Real-life scenarios](SCENARIOS.md), with the field reports behind it.

The rules started from the first four. Spec Kit separates the stable "what" from the flexible "how", DeepEval defines "good" before building, Documentation-Driven Development wants a project that can be rebuilt from its documents, and Apiiro treats model output as unproven until checked. Chad Fowler's essays are the closest to what we ended up with. We found them only after version 0.5.

## Read as pages

- Chad Fowler, *The Phoenix Architecture*: [Regenerative Software](https://chadfowler.com/regenerative-software/3majnyfydzs2y/), [The Deletion Test](https://chadfowler.com/regenerative-software/3md5ftetaes2e/), [The Regenerative Grain](https://chadfowler.com/regenerative-software/3mfai4nqg6224/), which is close to our unit, [Provenance Is the New Version Control](https://chadfowler.com/regenerative-software/3mcbiyal7jc2y/), and [the essay on what a system can't lose](https://chadfowler.com/regenerative-software/3mjfruwwuck2d/). His book [Regenerative Software](https://www.oreilly.com/library/view/regenerative-software/0642572383954/) is announced for April 2027. We know only its description
- [The deletion-test skill](https://github.com/obie/skills) by obie, built on Fowler's book: delete a component, let several sessions rebuild it, compare them with the original. We read [its description](https://www.typingmind.com/skills/obie-deletion-test), with the numbers
- [Apiiro: LLM-driven development](https://apiiro.com/glossary/llm-driven-development): validate output in CI, watch for drift and unfamiliar dependencies
- [GitHub: Spec Kit](https://blog.github.com/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/): intent as the source of truth; specify, plan, tasks, implement
- [DeepEval: eval-driven development](https://deepeval.com/blog/eval-driven-development): small, high-quality example sets
- [Documentation-Driven Development](https://documentationfirst.ai/): the project must be rebuildable from its Markdown files; it doesn't say how to test that
- [Birgitta Böckeler on Kiro, Spec Kit and Tessl](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)
- [Coverage and mutation scores of model-written tests](https://arxiv.org/html/2607.22880v1)
- [Rebuild Dossier report](https://arxiv.org/pdf/2608.23616)
- [Evil Martians on typed languages and agents](https://evilmartians.com/chronicles/type-errors-cost-our-coding-agents-under-one-percent-of-their-time)
- [InfoQ on Agent Trace](https://www.infoq.com/news/2026/02/agent-trace-cursor/)
- [Disposable implementations](https://arxiv.org/abs/2611.04383): regeneration as an alternative to maintenance, and what to preserve for it
- [A gated spec-driven workflow](https://arxiv.org/abs/2611.05094): 288 tasks, and what happens when a model runs its own controls
- [Everything but the software](https://arxiv.org/abs/2611.38898), the first third: an app from 47 issues in five days
- [Coding before testing](https://arxiv.org/abs/2607.05139): tests written after the code inherit its faults
- [Agent loops that judge themselves](https://arxiv.org/abs/2607.25152)
- [AAID: Augmented AI Development](https://dev.to/dawiddahl/aaid-augmented-ai-development-50c9), with its appendices on [acceptance tests](https://github.com/dawid-dahl-umain/augmented-ai-development/blob/main/appendices/appendix-a/docs/aaid-acceptance-testing-workflow.md) and [what to fake](https://github.com/dawid-dahl-umain/augmented-ai-development/blob/main/appendices/appendix-e/dependencies-and-mocking.md), by Dawid Dahl, who builds on Dave Farley's work: test-first in small steps, where a person approves every step and understands every line. We take its rules for acceptance tests. Approving every line is for code that is meant to stay

## Read only as an abstract or a search extract

- [Regenerative Coding case study](https://arxiv.org/abs/2610.17197). A new version came out in December 2026, and we haven't read it
- [Spec-driven development as prescribed and as practised](https://arxiv.org/abs/2608.25202)
- [Simulated users as stand-ins for people](https://arxiv.org/abs/2601.17087)
- [Quality over many rounds of refinement](https://arxiv.org/abs/2512.21066)
- [Cross-model code review](https://arxiv.org/abs/2607.21656)
- [Blind spots in model-written tests](https://arxiv.org/abs/2610.32548)
- [Evaluating AGENTS.md](https://www.sri.inf.ethz.ch/publications/gloaguen2026agentsmd)
- [Google: migrating code with LLMs](https://arxiv.org/abs/2504.09691)
- [Google: using AI for internal code migrations](https://arxiv.org/pdf/2501.06972)
- [CodeScene press release on code health](https://tools.prnewswire.com/en-us/live/20813/release/20260128EN71904)

## Behind the [directions](DIRECTIONS.md)

- [Ensembles of models for writing and repairing code](https://arxiv.org/abs/2510.21513), the abstract
- [Do different models fail on the same tests?](https://arxiv.org/abs/2607.02808), most of it
- [Entire](https://github.com/entireio/cli) and [Agent Note](https://dev.to/wasabeef/introducing-agent-note-saving-the-why-behind-ai-assisted-code-in-git-30a8), the pages that introduce them

## The story of Ise

- [Encyclopedia of Shinto, Kokugakuin University](https://d-museum.kokugakuin.ac.jp/eos/detail/?id=9063): what the word means, the first rebuilding in 690, the 124 years without one, and the empty plot
- [Japan Tourism Agency on Ise Jingu](https://www.mlit.go.jp/tagengo-db/en/H30-00745.html): the new shrine beside the old one, when the old one is taken apart, the wood, the craft that is handed on, and the 62nd rebuilding in 2013
