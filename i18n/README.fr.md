<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../brand/sengu-logo-dark.svg">
    <img src="../brand/sengu-logo.svg" alt="Sengu" width="320">
  </picture>
</h1>

[![npm version](https://img.shields.io/npm/v/@monkilabs/sengu)](https://www.npmjs.com/package/@monkilabs/sengu) [![Check](https://github.com/monkilabs/sengu/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/monkilabs/sengu/actions/workflows/check.yml?query=branch%3Amain) [![Node version](https://img.shields.io/node/v/@monkilabs/sengu)](https://nodejs.org/)

[English](../README.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · **Français** · [Deutsch](README.de.md) · [简体中文](README.zh-CN.md)

*Traduction du [README anglais](../README.md), qui fait foi en cas de différence. Les documents vers lesquels il renvoie sont en anglais.*

**Gardez la spec. Reconstruisez le code.**

L'IA écrit une part toujours plus grande de notre code, et de meilleurs modèles ne cessent d'arriver. Sengu s'adresse aux équipes qui veulent supprimer une partie de leur application et la faire reconstruire, en mieux, sans perdre ce qu'elle fait.

Cela ne marche que si tout ce que cette partie doit faire est écrit hors du code. Sengu est un [manifeste](../MANIFESTO.md) de 14 règles pour y arriver, et une petite commande qui vérifie les sept qu'un script peut vérifier. C'est gratuit, sans dépendance, et rien n'est envoyé nulle part.

## Essayez sur un dossier

Il vous faut Node 22 ou plus récent. Choisissez un petit dossier de votre projet :

```bash
npx @monkilabs/sengu init src/basket
```

La commande écrit une spec vide à remplir, un test qui échoue tant que vous ne l'avez pas écrit, la liste de ce que le reste de votre code utilise dans ce dossier, et `manifest.yaml`, avec les réglages de votre projet. Elle ne modifie aucun de vos fichiers. Demandez ensuite ce qui manque :

```bash
npx @monkilabs/sengu
```

Elle trouve cinq choses. En voici trois :

```text
Rule 2 (requirements and tests)  src/basket/acceptance/basket.test.js: still has the test that init wrote. Write a real one from SPEC.md.
Rule 4 (units)  basket: doesn't say what goes in and what comes out of addItem. Write it in src/basket/contract.md.
Rule 1 (the spec)  basket: has an open question. Ask a person, and write the answer over "OPEN:" in src/basket/SPEC.md.
```

Quand elle ne trouve plus rien, faites l'expérience : dans une copie du projet, supprimez le code et laissez une nouvelle session d'IA le reconstruire avec ce qui reste. Ce qui est mal reconstruit vous montre ce que personne n'avait écrit. **[Votre première unité, pas à pas](../START.md)** donne les prompts pour cela.

## À quoi cela ressemble

Un tel dossier s'appelle une unité. On garde tout sauf le code :

```text
src/basket/
├── SPEC.md        what it must do: one sentence for each requirement, with an ID
├── contract.md    what others use from it
├── acceptance/    a test for each requirement, written by another session than the code
├── unit.json      who wrote the code and the tests
└── basket.js      the code, which can go
```

De haut en bas : ce qu'elle doit faire, avec une phrase et un identifiant par exigence ; ce que les autres en utilisent ; un test par exigence, écrit dans une autre session que le code ; qui a écrit le code et les tests ; et le code, qui peut disparaître.

Une exigence est une phrase, et le titre de son test porte son identifiant :

```markdown
- BAS-1  When a buyer adds a thing twice, the basket shows it once, with the number 2.
```

## Commandes

| Commande | Ce qu'elle fait |
| --- | --- |
| `sengu init <folder>` | Fait d'un dossier une unité |
| `sengu` | Vérifie tout et dit ce qui manque. À lancer dans votre CI |
| `sengu record` | Note qui a écrit le code et les tests |
| `sengu list` | Affiche toutes les unités |
| `sengu files <unit>` | Affiche les fichiers qu'une reconstruction supprime |

Mettez `npx @monkilabs/` devant chacune. `sengu help record` explique une commande et ses options.

## Questions

**Quel est le minimum que je puisse faire cette semaine ?** Lancez `init` sur un dossier, écrivez sa spec et ses tests, et arrivez à 0 problème. Vous aurez alors une partie de votre application qu'une personne extérieure peut comprendre sans en lire le code.

**Dois-je convertir tout le dépôt ?** Non. Sengu ne regarde que les dossiers qui ont un `SPEC.md`. Ajoutez-en un quand vous devez de toute façon modifier une partie.

**Que faire quand cela échoue dans la CI ?** Chaque ligne nomme l'unité, le fichier et ce qu'il faut faire. Le plus souvent, quelqu'un a modifié le code ou la spec sans lancer `sengu record` ensuite. Ce que vous ne pouvez pas encore réparer va dans `manifest.yaml` comme [exception](../templates/manifest.yaml), avec un responsable, une raison et une date de fin.

**Que reconstruire en premier ?** Quelque chose de petit, sans rapport avec l'argent ni la connexion, et que peu d'autres parties utilisent. Plus tard, ce qui casse le plus souvent.

**Que ne voit-elle pas ?** Si ce que vous avez écrit est juste. La commande lit vos fichiers et n'en exécute aucun : elle sait qu'un test nomme une exigence, pas que ce test est bon ni qu'il passe. Et elle ne suit les imports qu'en JavaScript et en TypeScript : dans un autre langage, elle ne peut pas savoir qu'il manque un contrat.

## Où en est le projet

C'est une ébauche. Nous avons reconstruit trois unités d'un petit projet, et [un bouton issu d'un code ancien](../reports/2026-12-a-button-from-old-code.md), qui n'avait pas de spec auparavant. [Les récits](../SCENARIOS.md) disent ce qui a mal tourné. [Ce que nous n'avons pas encore essayé](../MANIFESTO.md#the-evidence-is-young).

Si vous l'essayez, [dites-nous comment cela s'est passé](https://github.com/monkilabs/sengu/issues/new/choose). Une reconstruction ratée est ce qui nous aide le plus.

## Pour aller plus loin

| | |
| --- | --- |
| [Votre première unité](../START.md) | D'un vieux dossier à sa première reconstruction, avec les prompts |
| [Manifeste](../MANIFESTO.md) | Ce qu'est une unité, les 14 règles et comment les suivre |
| [Pourquoi Sengu](../WHY.md) | Le problème, l'idée, et le sanctuaire que l'on reconstruit tous les 20 ans |
| [Scénarios](../SCENARIOS.md) et [rapports](../reports/) | Ce qui s'est passé en conditions réelles, chiffres à l'appui |
| [Modèles](../templates/) | Une spec complète, un `manifest.yaml` complet et la commande elle-même |
| [Pistes](../DIRECTIONS.md), [sources](../SOURCES.md), [changements](../CHANGELOG.md) | Des idées pas encore essayées, ce que d'autres ont écrit, et ce qui a changé |

[Contribuer](../CONTRIBUTING.md) dit comment aider. Le texte est sous [CC BY 4.0](../LICENSE), et tout ce qui se trouve dans `templates/` est sous [licence MIT](../templates/LICENSE) : vous pouvez le copier dans n'importe quel projet.
