# Security

The script in [`templates/`](templates/) reads the files of your repository. It writes `unit.json` files, `docs/units.md`, and the files that start a unit, and only when you ask it to. It never overwrites a file that you wrote. It has no dependencies and makes no network calls.

If you find a way to make it do anything else, please report it in private: on GitHub, open the **Security** tab and choose [Report a vulnerability](https://github.com/monkilabs/sengu/security/advisories/new). Fixes go into the latest version of `@monkilabs/sengu`.
