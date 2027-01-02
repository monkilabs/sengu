# Contributing to Sengu

What helps most is a report from a real project: you deleted a unit and had it built again, and something surprised you. By taking part you agree to the [code of conduct](CODE_OF_CONDUCT.md).

## Tell us about a rebuild

[Open an issue](https://github.com/monkilabs/sengu/issues/new/choose) and choose "I rebuilt a unit". A failed one is worth more than one that went well. Leave out what your company wouldn't want to be public: the kind of unit and what was missing from its spec are enough.

## Say what's wrong

- **A rule is unclear, or it asks too much:** open an issue, name the rule, and say what you tried.
- **The script is wrong:** open an issue with the command, what it printed, and the smallest repository that shows it.
- **You believe in something that nobody has tried:** add it to the [directions](DIRECTIONS.md). An idea becomes a rule only when somebody has tried it and written down what happened.

## Change it

| You change | Do this |
| --- | --- |
| The manifesto, or any other text | Keep to plain words and short sentences. Say a thing once. Don't name a company, a product or a model as the way to do it |
| The script in [`templates/`](templates/) | Add a test, run `npm run check`, and raise the version in `templates/package.json` and `check.mts`. You need Node 22.18 or newer, and `npm install` once. The script is TypeScript, and `check.mjs` in the package is built from it |
| The [README](README.md) | Change its commands in the translations in [`i18n/`](i18n/) too, which `npm test` checks. Their text may follow later. A correction from somebody who speaks the language is very welcome |
| The site in [`website/`](website/) | Its texts are these documents, so change those. For the look, run `npm install` and `npm run dev` in that folder, and `npm run check` at the end, which follows every link. You need Node 22.23 or newer. A merge puts it online |
| A rule | Open an issue first. A rule needs a check, or a reason why a machine can't check it |

Write the pull request for somebody who hasn't followed the discussion: what was wrong, what is different now, and how you know. Start its title and the first line of each commit with a type, such as `docs:`, `fix:` or `feat:`.

## Licences

The text is under [CC BY 4.0](LICENSE), and everything in `templates/` is under [MIT](templates/LICENSE). What you contribute goes out under the same ones.
