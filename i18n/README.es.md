<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../brand/sengu-logo-dark.svg">
    <img src="../brand/sengu-logo.svg" alt="Sengu" width="320">
  </picture>
</h1>

[![npm version](https://img.shields.io/npm/v/@monkilabs/sengu)](https://www.npmjs.com/package/@monkilabs/sengu) [![Check](https://github.com/monkilabs/sengu/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/monkilabs/sengu/actions/workflows/check.yml?query=branch%3Amain) [![Node version](https://img.shields.io/node/v/@monkilabs/sengu)](https://nodejs.org/)

[English](../README.md) · **Español** · [Português (Brasil)](README.pt-BR.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [简体中文](README.zh-CN.md)

*Traducción del [README en inglés](../README.md), que es el que vale si no coinciden. Los documentos que enlaza están en inglés.*

**Conserva la especificación. Reconstruye el código.**

La IA escribe cada vez más de nuestro código, y no dejan de llegar modelos mejores. Sengu es para equipos que quieren borrar una parte de su aplicación y hacer que se construya de nuevo, mejor, sin perder lo que hace.

Eso solo funciona si todo lo que esa parte debe hacer está escrito fuera del código. Sengu es un [manifiesto](../MANIFESTO.md) de 14 reglas para conseguirlo, y un pequeño comando que comprueba las siete que un script puede comprobar. Es gratis, no tiene dependencias y no envía nada a ningún sitio.

## Pruébalo en una carpeta

Necesitas Node 22 o posterior. Elige una carpeta pequeña de tu proyecto:

```bash
npx @monkilabs/sengu init src/basket
```

Esto escribe una especificación vacía para que la rellenes, una prueba que falla hasta que la escribas, una lista de lo que el resto de tu código usa de esa carpeta y `manifest.yaml`, con los ajustes de tu proyecto. No cambia ninguno de tus archivos. Después pregunta qué falta:

```bash
npx @monkilabs/sengu
```

Encuentra cinco cosas. Estas son tres de ellas:

```text
Rule 2 (requirements and tests)  src/basket/acceptance/basket.test.js: still has the test that init wrote. Write a real one from SPEC.md.
Rule 4 (units)  basket: doesn't say what goes in and what comes out of addItem. Write it in src/basket/contract.md.
Rule 1 (the spec)  basket: has an open question. Ask a person, and write the answer over "OPEN:" in src/basket/SPEC.md.
```

Cuando ya no encuentre nada, haz el experimento: en una copia del proyecto, borra el código y deja que una sesión nueva de IA lo construya otra vez con lo que queda. Lo que salga mal te muestra lo que nadie había dejado por escrito. **[Tu primera unidad, paso a paso](../START.md)** tiene los prompts para hacerlo.

## Cómo se ve

Una carpeta así se llama unidad. Se conserva todo menos el código:

```text
src/basket/
├── SPEC.md        what it must do: one sentence for each requirement, with an ID
├── contract.md    what others use from it
├── acceptance/    a test for each requirement, written by another session than the code
├── unit.json      who wrote the code and the tests
└── basket.js      the code, which can go
```

De arriba abajo: lo que debe hacer, con una frase y un ID por requisito; lo que otros usan de ella; una prueba por requisito, escrita en una sesión distinta de la del código; quién escribió el código y las pruebas; y el código, que se puede borrar.

Un requisito es una frase, y el título de su prueba lo nombra:

```markdown
- BAS-1  When a buyer adds a thing twice, the basket shows it once, with the number 2.
```

## Comandos

| Comando | Qué hace |
| --- | --- |
| `sengu init <folder>` | Convierte una carpeta en una unidad |
| `sengu` | Lo comprueba todo y dice qué falta. Ejecútalo en tu CI |
| `sengu record` | Anota quién escribió el código y las pruebas |
| `sengu list` | Muestra todas las unidades |
| `sengu files <unit>` | Muestra los archivos que borra una reconstrucción |

Pon `npx @monkilabs/` delante de cada uno. `sengu help record` explica un comando y sus opciones.

## Preguntas

**¿Qué es lo mínimo que puedo hacer esta semana?** Ejecuta `init` en una carpeta, escribe su especificación y sus pruebas, y llega a 0 problemas. Entonces tendrás una parte de tu aplicación que alguien de fuera puede entender sin leer su código.

**¿Tengo que convertir todo el repositorio?** No. Sengu solo mira las carpetas que tienen un `SPEC.md`. Añade uno cuando de todos modos vayas a cambiar una parte.

**¿Qué hago cuando falla en la CI?** Cada línea nombra la unidad, el archivo y qué hacer. La mayoría de las veces, alguien cambió el código o la especificación y después no ejecutó `sengu record`. Lo que aún no puedas arreglar va a `manifest.yaml` como [excepción](../templates/manifest.yaml), con un responsable, un motivo y una fecha de fin.

**¿Qué reconstruyo primero?** Algo pequeño que no tenga que ver con dinero ni con el inicio de sesión, y que pocas partes más usen. Más adelante, lo que se rompe más a menudo.

**¿Qué no ve?** Si lo que escribiste es correcto. Lee tus archivos y no ejecuta ninguno, así que sabe que una prueba nombra un requisito, no que la prueba sea buena ni que pase. Y solo sigue los imports en JavaScript y TypeScript: en otro lenguaje no puede saber que falta un contrato.

## En qué punto está

Es un borrador. Hemos reconstruido tres unidades de un proyecto pequeño, y [las historias](../SCENARIOS.md) cuentan qué salió mal. Nuestras unidades eran nuevas, así que nosotros mismos todavía no hemos sacado una especificación a partir de código antiguo. [Qué más no hemos probado](../MANIFESTO.md#the-evidence-is-young).

Si lo pruebas, [cuéntanos cómo te fue](https://github.com/monkilabs/sengu/issues/new/choose). Una reconstrucción fallida es lo que más ayuda.

## Para leer más

| | |
| --- | --- |
| [Tu primera unidad](../START.md) | De una carpeta antigua a su primera reconstrucción, con prompts |
| [Manifiesto](../MANIFESTO.md) | Qué es una unidad, las 14 reglas y cómo seguirlas |
| [Por qué Sengu](../WHY.md) | El problema, la idea y el santuario que se vuelve a construir cada 20 años |
| [Escenarios](../SCENARIOS.md) e [informes](../reports/) | Qué pasó en el trabajo real, con los números |
| [Plantillas](../templates/) | Una especificación completa, un `manifest.yaml` completo y el propio comando |
| [Caminos por explorar](../DIRECTIONS.md), [fuentes](../SOURCES.md), [cambios](../CHANGELOG.md) | Ideas sin probar, lo que han escrito otros y qué ha cambiado |

[Contribuir](../CONTRIBUTING.md) explica cómo ayudar. El texto está bajo [CC BY 4.0](../LICENSE), y todo lo que hay en `templates/`, bajo la [licencia MIT](../templates/LICENSE), así que puedes copiarlo en cualquier proyecto.
