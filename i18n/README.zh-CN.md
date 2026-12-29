<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../brand/sengu-logo-dark.svg">
    <img src="../brand/sengu-logo.svg" alt="Sengu" width="320">
  </picture>
</h1>

[![npm version](https://img.shields.io/npm/v/@monkilabs/sengu)](https://www.npmjs.com/package/@monkilabs/sengu) [![Check](https://github.com/monkilabs/sengu/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/monkilabs/sengu/actions/workflows/check.yml?query=branch%3Amain) [![Node version](https://img.shields.io/node/v/@monkilabs/sengu)](https://nodejs.org/)

[English](../README.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **简体中文**

*本文译自[英文版 README](../README.md)，如有出入，以英文版为准。文中链接的文档均为英文。*

**保留规格，重建代码。**

AI 写的代码越来越多，更好的模型也不断出现。Sengu 面向这样的团队：想删掉应用的某一部分，让 AI 重新构建一遍，做得更好，又不丢掉它原有的功能。

只有把这一部分必须做到的一切都写在代码之外，这件事才行得通。Sengu 是一份包含 14 条规则的[宣言](../MANIFESTO.md)，外加一个小命令，用来检查其中脚本能够检查的七条。它免费，没有依赖，也不会向任何地方发送任何内容。

## 先拿一个文件夹试试

你需要 Node 22 或更高版本。在项目里选一个小文件夹：

```bash
npx @monkilabs/sengu init src/basket
```

它会写出一份等你填写的空白规格、一个在你写好之前一直失败的测试、一份清单（列出其余代码用到了这个文件夹里的哪些东西），以及保存项目设置的 `manifest.yaml`。它不会改动你的任何文件。然后问它还缺什么：

```bash
npx @monkilabs/sengu
```

它会发现五个问题，下面是其中三个：

```text
Rule 2 (requirements and tests)  src/basket/acceptance/basket.test.js: still has the test that init wrote. Write a real one from SPEC.md.
Rule 4 (units)  basket: doesn't say what goes in and what comes out of addItem. Write it in src/basket/contract.md.
Rule 1 (the spec)  basket: has an open question. Ask a person, and write the answer over "OPEN:" in src/basket/SPEC.md.
```

等它什么问题都找不到了，就可以真正试一次：在项目的副本里删掉代码，让一个全新的 AI 会话根据剩下的内容重新构建。哪里做错了，就说明那里的要求没有人写下来。**[你的第一个单元，一步一步来](../START.md)** 提供了所需的提示词。

## 它长什么样

这样的文件夹叫作“单元”（unit）。除了代码，其余全部保留：

```text
src/basket/
├── SPEC.md        what it must do: one sentence for each requirement, with an ID
├── contract.md    what others use from it
├── acceptance/    a test for each requirement, written by another session than the code
├── unit.json      who wrote the code and the tests
└── basket.js      the code, which can go
```

从上到下依次是：它必须做什么，每条需求一句话，并带一个 ID；其他代码用到它的哪些东西；每条需求对应一个测试，由与写代码不同的会话编写；代码和测试是谁写的；以及可以删掉的代码。

一条需求就是一句话，对应测试的标题里写着它的 ID：

```markdown
- BAS-1  When a buyer adds a thing twice, the basket shows it once, with the number 2.
```

## 命令

| 命令 | 作用 |
| --- | --- |
| `sengu init <folder>` | 把一个文件夹变成单元 |
| `sengu` | 检查全部内容，并指出缺少什么。请在 CI 中运行 |
| `sengu record` | 记录代码和测试是谁写的 |
| `sengu list` | 列出所有单元 |
| `sengu files <unit>` | 列出重建时会删除的文件 |

在每条命令前加上 `npx @monkilabs/`。`sengu help record` 会解释某一条命令及其选项。

## 常见问题

**这周我最少可以做些什么？** 对一个文件夹运行 `init`，写好它的规格和测试，直到问题数为 0。这样，你的应用里就有了一个部分，外人不看代码也能明白。

**需要改造整个仓库吗？** 不需要。Sengu 只看含有 `SPEC.md` 的文件夹。等你本来就要改动某一部分时，再给它加上一份。

**CI 里失败了怎么办？** 每一行都会写明单元、文件以及该怎么做。最常见的原因是有人改了代码或规格，之后没有运行 `sengu record`。暂时修不了的，作为[例外](../templates/manifest.yaml)写进 `manifest.yaml`，并注明负责人、原因和截止日期。

**应该先重建什么？** 选一个小的、与钱和登录无关、也很少被其他部分使用的。之后再处理最常出问题的部分。

**它看不到什么？** 看不到你写的内容是否正确。它只读取文件，不运行任何文件，所以它知道某个测试提到了某条需求，却不知道这个测试写得好不好、能不能通过。此外，它只在 JavaScript 和 TypeScript 中跟踪导入：换成其他语言，它无法发现缺少了契约。

## 目前的进展

这还是一份草案。我们重建过一个小项目里的三个单元，还重建过[一个来自旧代码的按钮](../reports/2026-12-a-button-from-old-code.md)，它原本没有规格。[这些经历](../SCENARIOS.md)讲述了哪里出了问题。[我们还没有尝试过的事情](../MANIFESTO.md#the-evidence-is-young)。

如果你试用了，[请告诉我们结果如何](https://github.com/monkilabs/sengu/issues/new/choose)。失败的重建对我们帮助最大。

## 延伸阅读

| | |
| --- | --- |
| [你的第一个单元](../START.md) | 从一个旧文件夹到第一次重建，附提示词 |
| [宣言](../MANIFESTO.md) | 什么是单元、14 条规则以及如何遵循 |
| [为什么是 Sengu](../WHY.md) | 问题、想法，以及每 20 年重建一次的神宫 |
| [场景](../SCENARIOS.md)和[报告](../reports/) | 实际工作中发生了什么，附数据 |
| [模板](../templates/) | 一份完整的规格、一份完整的 `manifest.yaml`，以及命令本身 |
| [方向](../DIRECTIONS.md)、[来源](../SOURCES.md)、[更新日志](../CHANGELOG.md) | 尚未尝试的想法、他人的论述，以及变更记录 |

[参与贡献](../CONTRIBUTING.md)介绍了如何帮忙。文本采用 [CC BY 4.0](../LICENSE) 许可，`templates/` 中的全部内容采用 [MIT 许可](../templates/LICENSE)，可以复制到任何项目中。
