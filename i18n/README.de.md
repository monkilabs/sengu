<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../brand/sengu-logo-dark.svg">
    <img src="../brand/sengu-logo.svg" alt="Sengu" width="320">
  </picture>
</h1>

[![npm version](https://img.shields.io/npm/v/@monkilabs/sengu)](https://www.npmjs.com/package/@monkilabs/sengu) [![Check](https://github.com/monkilabs/sengu/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/monkilabs/sengu/actions/workflows/check.yml?query=branch%3Amain) [![Node version](https://img.shields.io/node/v/@monkilabs/sengu)](https://nodejs.org/)

[English](../README.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Français](README.fr.md) · **Deutsch** · [简体中文](README.zh-CN.md)

*Übersetzung des [englischen READMEs](../README.md), das im Zweifel gilt. Die verlinkten Dokumente sind auf Englisch.*

**Die Spezifikation bleibt. Der Code wird neu gebaut.**

KI schreibt immer mehr von unserem Code, und es kommen ständig bessere Modelle. Sengu ist für Teams, die einen Teil ihrer App löschen und neu bauen lassen wollen: besser als vorher, und ohne zu verlieren, was er tut.

Das klappt nur, wenn alles, was dieser Teil tun muss, außerhalb des Codes aufgeschrieben ist. Sengu ist ein [Manifest](../MANIFESTO.md) mit 14 Regeln dafür und ein kleiner Befehl, der die sieben prüft, die ein Skript prüfen kann. Es ist kostenlos, hat keine Abhängigkeiten und verschickt keinerlei Daten.

## Probier es an einem Ordner aus

Du brauchst Node 22 oder neuer. Such dir einen kleinen Ordner in deinem Projekt aus:

```bash
npx @monkilabs/sengu init src/basket
```

Das schreibt eine leere Spezifikation, die du ausfüllst, einen Test, der fehlschlägt, bis du ihn schreibst, eine Liste dessen, was dein übriger Code aus diesem Ordner verwendet, und die `manifest.yaml` mit den Einstellungen deines Projekts. Deine eigenen Dateien ändert es nicht. Dann frag, was noch fehlt:

```bash
npx @monkilabs/sengu
```

Es findet fünf Dinge. Drei davon sind:

```text
Rule 2 (requirements and tests)  src/basket/acceptance/basket.test.js: still has the test that init wrote. Write a real one from SPEC.md.
Rule 4 (units)  basket: doesn't say what goes in and what comes out of addItem. Write it in src/basket/contract.md.
Rule 1 (the spec)  basket: has an open question. Ask a person, and write the answer over "OPEN:" in src/basket/SPEC.md.
```

Wenn es nichts mehr findet, machst du die Probe: Lösch in einer Kopie des Projekts den Code und lass ihn von einer frischen KI-Sitzung aus dem Rest neu bauen. Was danach nicht stimmt, zeigt dir, was niemand aufgeschrieben hatte. **[Deine erste Einheit, Schritt für Schritt](../START.md)** enthält die Prompts dafür.

## So sieht es aus

So ein Ordner heißt Einheit (im Englischen „unit“). Alles außer dem Code bleibt erhalten:

```text
src/basket/
├── SPEC.md        what it must do: one sentence for each requirement, with an ID
├── contract.md    what others use from it
├── acceptance/    a test for each requirement, written by another session than the code
├── unit.json      who wrote the code and the tests
└── basket.js      the code, which can go
```

Von oben nach unten: was die Einheit tun muss, mit einem Satz und einer ID je Anforderung; was andere aus ihr verwenden; ein Test je Anforderung, geschrieben in einer anderen Sitzung als der Code; wer den Code und die Tests geschrieben hat; und der Code, der wegkann.

Eine Anforderung ist ein Satz, und der Titel ihres Tests nennt ihre ID:

```markdown
- BAS-1  When a buyer adds a thing twice, the basket shows it once, with the number 2.
```

## Befehle

| Befehl | Was er tut |
| --- | --- |
| `sengu init <folder>` | Macht aus einem Ordner eine Einheit |
| `sengu` | Prüft alles und sagt, was fehlt. Lass ihn in deiner CI laufen |
| `sengu record` | Hält fest, wer den Code und die Tests geschrieben hat |
| `sengu list` | Zeigt alle Einheiten |
| `sengu files <unit>` | Zeigt die Dateien, die ein Neubau löscht |

Stell jedem `npx @monkilabs/` voran. `sengu help record` erklärt einen Befehl und seine Optionen.

## Fragen

**Was ist das Mindeste, das ich diese Woche tun kann?** Lass `init` auf einem Ordner laufen, schreib seine Spezifikation und seine Tests und komm auf 0 Probleme. Dann hast du einen Teil deiner App, den Außenstehende verstehen, ohne den Code zu lesen.

**Muss ich das ganze Repository umstellen?** Nein. Sengu sieht sich nur Ordner an, die eine `SPEC.md` haben. Leg eine an, wenn du einen Teil sowieso ändern willst.

**Was mache ich, wenn es in der CI fehlschlägt?** Jede Zeile nennt die Einheit, die Datei und was zu tun ist. Meist hat jemand den Code oder die Spezifikation geändert und danach `sengu record` nicht ausgeführt. Was du noch nicht beheben kannst, kommt als [Ausnahme](../templates/manifest.yaml) in die `manifest.yaml`, mit einer verantwortlichen Person, einem Grund und einem Enddatum.

**Was soll ich zuerst neu bauen?** Etwas Kleines, bei dem es nicht um Geld oder die Anmeldung geht und das wenige andere Teile verwenden. Später das, was am häufigsten kaputtgeht.

**Was sieht es nicht?** Ob stimmt, was du geschrieben hast. Es liest deine Dateien und führt keine aus. Es weiß also, dass ein Test eine Anforderung nennt, aber nicht, ob der Test gut ist oder durchläuft. Und Imports verfolgt es nur in JavaScript und TypeScript: In einer anderen Sprache kann es nicht erkennen, dass ein Vertrag fehlt.

## Stand der Dinge

Es ist ein Entwurf. Wir haben drei Einheiten eines kleinen Projekts neu gebaut, und dazu [einen Button aus altem Code](../reports/2026-12-a-button-from-old-code.md), der vorher keine Spezifikation hatte. [Die Geschichten dazu](../SCENARIOS.md) erzählen, was schiefging. [Was wir noch nicht ausprobiert haben](../MANIFESTO.md#the-evidence-is-young).

Wenn du es ausprobierst, [erzähl uns, wie es lief](https://github.com/monkilabs/sengu/issues/new/choose). Ein misslungener Neubau hilft am meisten.

## Mehr dazu

| | |
| --- | --- |
| [Deine erste Einheit](../START.md) | Von einem alten Ordner bis zum ersten Neubau, mit Prompts |
| [Manifest](../MANIFESTO.md) | Was eine Einheit ist, die 14 Regeln und wie man sie befolgt |
| [Warum Sengu](../WHY.md) | Das Problem, die Idee und der Schrein, der alle 20 Jahre neu gebaut wird |
| [Szenarien](../SCENARIOS.md) und [Berichte](../reports/) | Was bei echter Arbeit passiert ist, mit den Zahlen |
| [Vorlagen](../templates/) | Eine vollständige Spezifikation, eine vollständige `manifest.yaml` und der Befehl selbst |
| [Richtungen](../DIRECTIONS.md), [Quellen](../SOURCES.md), [Änderungen](../CHANGELOG.md) | Unerprobte Ideen, was andere geschrieben haben und was sich geändert hat |

[Mitmachen](../CONTRIBUTING.md) sagt, wie du helfen kannst. Der Text steht unter [CC BY 4.0](../LICENSE), und alles in `templates/` unter der [MIT-Lizenz](../templates/LICENSE), du kannst es also in jedes Projekt kopieren.
