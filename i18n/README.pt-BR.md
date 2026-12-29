<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../brand/sengu-logo-dark.svg">
    <img src="../brand/sengu-logo.svg" alt="Sengu" width="320">
  </picture>
</h1>

[![npm version](https://img.shields.io/npm/v/@monkilabs/sengu)](https://www.npmjs.com/package/@monkilabs/sengu) [![Check](https://github.com/monkilabs/sengu/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/monkilabs/sengu/actions/workflows/check.yml?query=branch%3Amain) [![Node version](https://img.shields.io/node/v/@monkilabs/sengu)](https://nodejs.org/)

[English](../README.md) · [Español](README.es.md) · **Português (Brasil)** · [Français](README.fr.md) · [Deutsch](README.de.md) · [简体中文](README.zh-CN.md)

*Tradução do [README em inglês](../README.md), que é o que vale se houver diferença. Os documentos indicados nos links estão em inglês.*

**Guarde a especificação. Reconstrua o código.**

A IA escreve cada vez mais do nosso código, e modelos melhores não param de chegar. O Sengu é para times que querem apagar uma parte do app e fazer com que ela seja construída de novo, melhor, sem perder o que ela faz.

Isso só funciona se tudo o que essa parte precisa fazer estiver escrito fora do código. O Sengu é um [manifesto](../MANIFESTO.md) com 14 regras para chegar lá, e um pequeno comando que verifica as sete que um script consegue verificar. É gratuito, não tem dependências e não envia nada para lugar nenhum.

## Experimente em uma pasta

Você precisa do Node 22 ou mais recente. Escolha uma pasta pequena do seu projeto:

```bash
npx @monkilabs/sengu init src/basket
```

Isso escreve uma especificação vazia para você preencher, um teste que falha até você escrevê-lo, uma lista do que o resto do seu código usa dessa pasta e o `manifest.yaml`, com as configurações do seu projeto. Nenhum arquivo seu é alterado. Depois pergunte o que falta:

```bash
npx @monkilabs/sengu
```

Ele encontra cinco coisas. Estas são três delas:

```text
Rule 2 (requirements and tests)  src/basket/acceptance/basket.test.js: still has the test that init wrote. Write a real one from SPEC.md.
Rule 4 (units)  basket: doesn't say what goes in and what comes out of addItem. Write it in src/basket/contract.md.
Rule 1 (the spec)  basket: has an open question. Ask a person, and write the answer over "OPEN:" in src/basket/SPEC.md.
```

Quando ele não encontrar mais nada, faça o experimento: em uma cópia do projeto, apague o código e deixe uma sessão nova de IA construí-lo de novo com o que sobrou. O que sair errado mostra o que ninguém tinha deixado por escrito. **[Sua primeira unidade, passo a passo](../START.md)** traz os prompts para isso.

## Como fica

Uma pasta assim se chama unidade. Tudo é guardado, menos o código:

```text
src/basket/
├── SPEC.md        what it must do: one sentence for each requirement, with an ID
├── contract.md    what others use from it
├── acceptance/    a test for each requirement, written by another session than the code
├── unit.json      who wrote the code and the tests
└── basket.js      the code, which can go
```

De cima para baixo: o que ela precisa fazer, com uma frase e um ID para cada requisito; o que os outros usam dela; um teste para cada requisito, escrito em outra sessão que não a do código; quem escreveu o código e os testes; e o código, que pode ser descartado.

Um requisito é uma frase, e o título do teste correspondente traz o ID dele:

```markdown
- BAS-1  When a buyer adds a thing twice, the basket shows it once, with the number 2.
```

## Comandos

| Comando | O que faz |
| --- | --- |
| `sengu init <folder>` | Transforma uma pasta em unidade |
| `sengu` | Verifica tudo e diz o que falta. Rode na sua CI |
| `sengu record` | Anota quem escreveu o código e os testes |
| `sengu list` | Mostra todas as unidades |
| `sengu files <unit>` | Mostra os arquivos que uma reconstrução apaga |

Coloque `npx @monkilabs/` na frente de cada um. `sengu help record` explica um comando e suas opções.

## Perguntas

**Qual é o mínimo que posso fazer nesta semana?** Rode `init` em uma pasta, escreva a especificação e os testes dela e chegue a 0 problemas. Aí você terá uma parte do seu app que uma pessoa de fora consegue entender sem ler o código.

**Preciso converter o repositório inteiro?** Não. O Sengu só olha as pastas que têm um `SPEC.md`. Adicione um quando você já for mexer em uma parte.

**O que faço quando ele falha na CI?** Cada linha traz a unidade, o arquivo e o que fazer. Na maioria das vezes, alguém mudou o código ou a especificação e não rodou `sengu record` depois. O que você ainda não consegue consertar vai para o `manifest.yaml` como [exceção](../templates/manifest.yaml), com um responsável, um motivo e uma data de término.

**O que devo reconstruir primeiro?** Algo pequeno que não envolva dinheiro nem login, e que poucas outras partes usem. Mais tarde, o que quebra com mais frequência.

**O que ele não vê?** Se o que você escreveu está certo. Ele lê seus arquivos e não executa nenhum, então sabe que um teste cita um requisito, não que o teste é bom nem que ele passa. E só segue imports em JavaScript e TypeScript: em outra linguagem, não consegue saber que falta um contrato.

## Em que pé está

É um rascunho. Reconstruímos três unidades de um projeto pequeno e [um botão de código antigo](../reports/2026-12-a-button-from-old-code.md), que antes não tinha especificação. [As histórias](../SCENARIOS.md) contam o que deu errado. [O que ainda não testamos](../MANIFESTO.md#the-evidence-is-young).

Se você experimentar, [conte para a gente como foi](https://github.com/monkilabs/sengu/issues/new/choose). Uma reconstrução que falhou é o que mais ajuda.

## Leia mais

| | |
| --- | --- |
| [Sua primeira unidade](../START.md) | De uma pasta antiga à primeira reconstrução, com prompts |
| [Manifesto](../MANIFESTO.md) | O que é uma unidade, as 14 regras e como segui-las |
| [Por que Sengu](../WHY.md) | O problema, a ideia e o santuário que é construído de novo a cada 20 anos |
| [Cenários](../SCENARIOS.md) e [relatórios](../reports/) | O que aconteceu no trabalho real, com os números |
| [Modelos](../templates/) | Uma especificação completa, um `manifest.yaml` completo e o próprio comando |
| [Direções](../DIRECTIONS.md), [fontes](../SOURCES.md), [mudanças](../CHANGELOG.md) | Ideias não testadas, o que outros escreveram e o que mudou |

[Como contribuir](../CONTRIBUTING.md) explica como ajudar. O texto está sob a [CC BY 4.0](../LICENSE), e tudo em `templates/` está sob a [licença MIT](../templates/LICENSE), então você pode copiar para qualquer projeto.
