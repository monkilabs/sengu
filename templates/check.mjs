#!/usr/bin/env node
// Sengu checks that your software can be rebuilt from its specs.
// https://github.com/monkilabs/sengu
//
// "sengu help" says what it can do. It needs Node 22 or newer and nothing else, so you can also copy this file into
// your repository: then it's "node check.mjs" instead of "npx sengu".
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';

/** The same as in package.json, for a copy that has none beside it. */
const VERSION = '0.7.0';
const HOME = 'https://github.com/monkilabs/sengu';
/** Outside a Git repository nobody can say which folders are generated, so these are taken to be. */
const GENERATED = new Set(['node_modules', 'dist', 'build', 'out', 'coverage']);
const DRILL_DAYS = 31;
/** So few units need no drill and no list. */
const FEW_UNITS = 5;
const LIST = 'docs/units.md';
/** The sentence that stands in the template. */
const NO_PURPOSE = 'One sentence: who needs this, and what they can do with it.';
const SAME = 'same session';
const NOBODY = 'none';
/** What the test says that init writes. */
const NOT_WRITTEN = 'Not written yet';
const RISKS = ['critical', 'standard', 'low'];
/** Specs that belong to no unit. Their tests can be anywhere. */
const APP_SPECS = /^docs\/(flows\/.+|quality-targets)\.md$/;
/** A requirement: an ID at the start of a line of a list or a table, also in bold. */
const ID = /^[ \t]*(?:(?:[-*+]|\d+[.)])[ \t]+|\|[ \t]*)[*_`]*([A-Z][A-Z0-9]*-A?\d+)\b/gm;
/** Settings that manifest.yaml can have. A project may add others. */
const SETTINGS = ['manifesto', 'code', 'last_rebuild', 'exceptions', 'language', 'mutation_floor', 'models', 'gates'];
const IN_EXCEPTIONS = ['rule', 'gate', 'owner', 'reason', 'until', 'units'];
/** What a rule is about, for somebody who hasn't read the manifesto. */
const RULES = { 1: 'the spec', 2: 'requirements and tests', 4: 'units', 6: 'the list of units', 7: 'exceptions', 8: 'who tests', 9: 'who wrote it' };
/** Anywhere but in the template's own sentence about it. */
const isOpen = (text) => /\bOPEN:/.test(text.replaceAll('`OPEN: …`', ''));

const root = rootOf(process.cwd());

/** Where manifest.yaml is, going up as far as the Git repository does. */
function rootOf(start) {
  let top;
  try {
    top = resolve(execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: start, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim());
  } catch {
    return start;
  }
  for (let dir = start; dir !== dirname(dir); dir = dirname(dir)) {
    if (existsSync(join(dir, 'manifest.yaml'))) return dir;
    if (dir === top) break;
  }
  return existsSync(top) ? top : start;
}
/**
 * How to call it here. The short name works only where the package is installed: without it, npx would look for a
 * package called sengu, and that isn't this one. A copy goes by its path.
 */
const isPackage = /[\\/](node_modules[\\/].*|sengu)$/.test(process.argv[1]);
const isInstalled = existsSync(join(root, 'node_modules', '@monkilabs', 'sengu'));
const self = !isPackage ? `node ${relative(root, process.argv[1]).split(sep).join('/')}` : isInstalled ? 'npx sengu' : 'npx @monkilabs/sengu';
const today = new Date().toISOString().slice(0, 10);
const read = (file) => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const hash = (text) => `sha256:${createHash('sha256').update(text).digest('hex').slice(0, 16)}`;

const COMMANDS = {
  check: {
    options: { '--records-after-merge': false },
    help: `${self}

Checks everything, and exits with 1 when it finds a problem. Run it in your CI.

It reads your files and runs none of them: a requirement counts as tested when the title of a test in acceptance/
names its ID. A comment doesn't count, and neither does a test that is skipped.

In JavaScript and TypeScript it also reads the imports, and says when a spec leaves out a unit that the code uses.
For another language, let the gate for module boundaries do that. It can't tell when a spec names a unit that the
code no longer needs.

In a Git repository it looks at every file that Git doesn't ignore. Names that start with a dot are left out. A
SPEC.md under a folder called templates is no unit.

  --records-after-merge   leaves out rules 8 and 9, for a project where a job writes unit.json after the merge. That
                          job then runs Sengu without the option`,
  },
  init: {
    options: {},
    help: `${self} init <folder>

Makes a folder a unit. It writes a short SPEC.md for you to fill in, and one test that fails until you write it. In
JavaScript and TypeScript it also looks up what others use from the folder, and notes it in contract.md. The first time
it writes manifest.yaml too. It never changes a file that is there already.

  ${self} init src/basket`,
  },
  record: {
    options: { '--model': true, '--tool': true, '--tests-by': true, '--reviewed-by': true, '--date': true, '--rebuilt': false, '--correct': false },
    help: `${self} record [options] [unit ...]

Writes down who wrote the code and the tests, in the unit.json of every unit that has changed, or of the units you name.

  ${self} record --model <maker/model> --tool <tool> --tests-by <maker/model>

  --model         who wrote the code, as maker/model. A person is person/jana, and an author nobody knows is unknown.
                  Not needed when the code hasn't changed
  --tool          with which tool. Not needed for a person or an unknown author
  --tests-by      who wrote the acceptance tests, or checked all of them. Needed again when they have changed. Write
                  "same session" if it was the session that wrote the code. A low-risk unit without tests doesn't need it
  --reviewed-by   who reviewed this change. Critical units need it, from another maker than the code
  --date          for code that is older than today, such as 2026-12-26
  --rebuilt       the code was written anew, so its author and its age count from now. Name the units
  --correct       what the record says about the last author is wrong. Name the units, and say what is right`,
  },
  list: {
    options: { '--json': false, '--write': false },
    help: `${self} list

Shows every unit and what it's for.

  --write   writes ${LIST} instead: with what each unit uses, who uses it, and a drawing. From six units on, the check
            wants this file and says when it's old
  --json    prints everything for tools, with the record of each unit`,
  },
  files: {
    options: {},
    help: `${self} files <unit>

Prints the files that a rebuild of this unit deletes, without the units inside its folder. Its spec, contract, tests,
content and migrations aren't among them, because they stay. To delete them:

  ${self} files shop.basket | git --literal-pathspecs rm -q --pathspec-from-file=-`,
  },
};
/** Older names that still work. */
const ALIASES = { code: 'files', ls: 'list' };
const HELP = `Sengu checks that your software can be rebuilt from its specs.

  ${self} init src/basket     makes a folder a unit: a spec, a test and manifest.yaml
  ${self}                     checks everything, and says what is missing
  ${self} record              writes down who wrote the code and the tests
  ${self} list                shows every unit
  ${self} files shop.basket   shows the files that a rebuild deletes

  ${self} help record         explains a command and its options

A unit is a folder with a SPEC.md. More: ${HOME}#readme`;

/** The word that somebody probably meant. */
function closest(word, words) {
  const distance = (a, b) => {
    let row = Array.from({ length: b.length + 1 }, (_, index) => index);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      row = next;
    }
    return row[b.length];
  };
  const [best] = words.map((other) => [distance(word, other), other]).sort(([a], [b]) => a - b);
  return best && best[0] <= (word.length < 4 ? 1 : Math.max(2, Math.floor(word.length / 3))) ? best[1] : undefined;
}

function stop(...lines) {
  console.error(lines.join('\n'));
  process.exit(1);
}

/** The command, its options and the rest. Whatever it doesn't know stops it, so that a typing error is never a pass. */
function readArguments([first, ...more]) {
  if (first === undefined) return { command: 'check', options: {}, names: [] };
  if (['--version', '-v'].includes(first)) {
    console.log(VERSION);
    process.exit(0);
  }
  const isHelp = (word) => ['--help', '-h', 'help'].includes(word);
  const named = isHelp(first) ? more[0] : first.startsWith('-') ? 'check' : first;
  const command = ALIASES[named] ?? named;
  if (command === undefined) {
    console.log(HELP);
    process.exit(0);
  }
  const words = Object.keys(COMMANDS);
  if (!words.includes(command)) {
    const meant = closest(command, words);
    stop(`There is no command "${command}".${meant ? ` Did you mean "${meant}"?` : existsSync(command) ? ` To make it a unit: ${self} init ${command}` : ''}`, `All commands: ${self} help`);
  }
  const rest = first.startsWith('-') ? [first, ...more] : more;
  if (rest.some(isHelp) || isHelp(first)) {
    console.log(COMMANDS[command].help);
    process.exit(0);
  }
  const known = COMMANDS[command].options;
  const options = {};
  const names = [];
  while (rest.length) {
    const [word, given] = rest[0].startsWith('--') ? rest.shift().split(/=(.*)/s) : [rest.shift()];
    if (!word.startsWith('-')) names.push(word);
    else if (!(word in known)) {
      const meant = closest(word, Object.keys(known));
      stop(`"${command}" has no option ${word}.${meant ? ` Did you mean ${meant}?` : ''}`, `Its options: ${self} help ${command}`);
    } else if (!known[word]) options[word.slice(2)] = true;
    else {
      const value = given ?? rest.shift();
      if (!value || value.startsWith('--')) stop(`${word} needs a value. See: ${self} help ${command}`);
      options[word.slice(2)] = value;
    }
  }
  if (command === 'check' && names.length) stop(`The check looks at everything, so it takes no names. Run: ${self}`);
  if (command === 'list' && names.length) stop(`The list shows all units, so it takes no names. Run: ${self} list`);
  return { command, options, names };
}
const { command, options, names } = readArguments(process.argv.slice(2));

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (GENERATED.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

function filesOfGit() {
  try {
    const list = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8', maxBuffer: 2 ** 28, stdio: ['ignore', 'pipe', 'ignore'] });
    // A file that was deleted and not committed yet is still in the list, and a submodule is a folder.
    return list.split('\0').filter(Boolean).map((path) => join(root, path)).filter((file) => statSync(file, { throwIfNoEntry: false })?.isFile());
  } catch {
    return null;
  }
}

/** Folder by folder, so that a hash doesn't depend on who made the list. */
function inOrder(a, b) {
  const [one, two] = [a.split(sep), b.split(sep)];
  const at = one.findIndex((name, index) => name !== two[index]);
  return at === -1 ? 0 : two[at] === undefined || one[at] > two[at] ? 1 : -1;
}

// The few lines of YAML that manifest.yaml uses: plain values, and a list of exceptions.
function readManifest() {
  const file = join(root, 'manifest.yaml');
  if (!existsSync(file)) return null;
  const blocks = {};
  const unread = [];
  let name = null;
  for (const line of read(file).split('\n')) {
    if (/^\s*#/.test(line) || !line.trim()) continue;
    const top = /^(\w+):(.*)$/.exec(line);
    if (top) blocks[(name = top[1])] = [top[2]];
    else if (!/^[\s-]/.test(line)) unread.push(line.trim());
    else if (name) blocks[name].push(line);
  }
  const exceptions = [];
  let field = null;
  let edge = Infinity;
  for (const line of (blocks.exceptions ?? []).slice(1)) {
    const entry = /^(\s*(?:-\s+)?)([\w-]+):(?:\s+(.*))?$/.exec(line);
    // Further in than a text that began with ">" or "|", a line is a part of that text, whatever it looks like.
    if (entry && line.search(/\S/) <= edge) {
      if (entry[1].includes('-')) exceptions.push({});
      if (!exceptions.length) continue;
      field = IN_EXCEPTIONS.includes(entry[2]) ? entry[2] : null;
      edge = /^[>|]/.test(entry[3] ?? '') ? entry[1].length : Infinity;
      if (field) exceptions.at(-1)[field] = (entry[3] ?? '').replace(/^[>|][+-]?$/, '').replace(/\s+#.*$/, '').replace(/^(["'])(.*)\1$/, '$2');
      else exceptions.at(-1).unread = [...(exceptions.at(-1).unread ?? []), entry[2]];
    } else if (field) exceptions.at(-1)[field] = `${exceptions.at(-1)[field]} ${line.trim()}`.trim();
  }
  const inOneLine = /^\s*\[\s*[^\]\s]/.test(blocks.exceptions?.[0] ?? '');
  for (const exception of exceptions) exception.units = exception.units?.match(/[\w./-]+/g);
  const code = (blocks.code ?? []).join(' ').replace(/#.*/, '').match(/[\w./@-]+/g) ?? [];
  const rebuild = (blocks.last_rebuild ?? []).join(' ').replace(/#.*/, '').trim();
  return { exceptions, inOneLine, code, unread, settings: Object.keys(blocks), rebuild, rebuilt: /\bunit:\s*["']?([\w@.-]+)/.exec(rebuild)?.[1], lastRebuild: /\d{4}-\d{2}-\d{2}/.exec(rebuild)?.[0] };
}

const pathOf = (file) => relative(root, file).split(sep).join('/');

/** What a line at the top of a spec says: one value, or a list in brackets or line by line. */
function valuesOf(front, name) {
  const [, first, more] = new RegExp(`^${name}:[ \\t]*(.*)((?:\\n[ \\t]*(?:-[ \\t].*|#.*))*)`, 'm').exec(front) ?? [];
  if (first === undefined) return [];
  const clean = (text) => text.replace(/(^|\s)#.*$/, '').trim().replace(/^(["'])(.*)\1$/, '$2');
  const value = clean(first);
  const list = value ? value.replace(/^\[(.*)\]$/, '$1').split(',') : more.split('\n').map((line) => line.replace(/^\s*-\s/, ''));
  return list.map(clean).filter(Boolean);
}

/** The first sentence under "Purpose", as plain text. */
function purposeOf(spec) {
  const text = /^## Purpose[ \t]*\n([\s\S]*?)(?=^#|$(?![\s\S]))/m.exec(spec)?.[1].trim().split(/\n\s*\n/)[0].replace(/\s+/g, ' ') ?? '';
  const plain = text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  // "e.g. a cart" goes on in small letters, so nothing ends there.
  return plain === NO_PURPOSE || /^\W*(TODO|TBD|FIXME|\?\?\?|open:)/i.test(plain) ? '' : plain.split(/(?<=[.!?])\s+(?=[^\p{Ll}\s])/u)[0];
}
const files = (filesOfGit() ?? [...walk(root)]).filter((file) => !pathOf(file).split('/').some((name) => name.startsWith('.'))).sort(inOrder);
const units = files
  .filter((file) => basename(file) === 'SPEC.md' && !pathOf(file).split('/').includes('templates'))
  .map((file) => {
    const dir = file.slice(0, -'SPEC.md'.length);
    const spec = read(file);
    const front = /^---\n([\s\S]*?)\n---/.exec(spec)?.[1] ?? '';
    const [id] = valuesOf(front, 'id');
    return {
      dir,
      folder: pathOf(dir) || '.',
      spec,
      id: id ?? (pathOf(dir) || '.'),
      hasId: /^[\w@-]+(\.[\w@-]+)*$/.test(id ?? ''),
      risk: valuesOf(front, 'risk')[0],
      owner: valuesOf(front, 'owner')[0],
      uses: [...new Set(valuesOf(front, 'depends_on'))].sort(),
      purpose: purposeOf(spec),
      /** Its requirements stand in a spec that several apps share, and are checked there. */
      shared: valuesOf(front, 'shared')[0],
      ids: [...spec.matchAll(ID)].map((match) => match[1]),
    };
  });
const appSpecs = files
  .filter((file) => APP_SPECS.test(pathOf(file)))
  .map((file) => ({ id: pathOf(file), spec: read(file), ids: [...read(file).matchAll(ID)].map((match) => match[1]) }));
/** A folder of a unit may lie inside another one's. A file belongs to the innermost. */
const byDepth = [...units].sort((a, b) => b.dir.length - a.dir.length);
const unitOf = (path) => byDepth.find((unit) => `${path}${sep}`.startsWith(unit.dir));
for (const unit of units) {
  // Everything in the folder, without the units inside it. A rebuild may replace only the code.
  const parts = { code: [], tests: [], rest: [] };
  for (const file of files) {
    if (unitOf(file) !== unit) continue;
    const name = file.slice(unit.dir.length);
    if (name === 'SPEC.md' || name === 'unit.json') continue;
    parts[/^acceptance[\\/]/.test(name) ? 'tests' : /^(contract\.|(migrations|content)[\\/])/.test(name) ? 'rest' : 'code'].push(file);
  }
  const hashOf = (some) => hash(some.map((file) => `${file.slice(unit.dir.length).replaceAll(sep, '/')}\n${hash(readFileSync(file))}`).join('\n'));
  unit.hashes = { spec: hash(unit.spec), code: hashOf(parts.code), tests: hashOf(parts.tests), rest: hashOf(parts.rest) };
  unit.code = parts.code;
  unit.tested = parts.tests.length > 0;
  unit.coded = parts.code.length > 0;
  unit.file = join(unit.dir, 'unit.json');
  try {
    unit.record = existsSync(unit.file) ? JSON.parse(read(unit.file)) : null;
  } catch {
    stop(`${pathOf(unit.file)} can't be read, because it isn't valid JSON. Take it from Git again, or delete it and run: ${self} record`);
  }
}

/** By its ID or by its folder, seen from where the command runs. */
function unitCalled(name) {
  const twins = units.filter((unit) => unit.id === name);
  if (twins.length > 1) stop(`Several units are called ${name}: ${twins.map((twin) => twin.folder).join(', ')}. Give each its own ID.`);
  const found = twins[0] ?? units.find((unit) => resolve(unit.dir) === resolve(name));
  if (found) return found;
  const all = units.map((unit) => unit.id).sort();
  const meant = closest(name, all);
  return stop(`No unit is called ${name}.${meant ? ` Did you mean ${meant}?` : ''}`, ...(all.length ? [`You have: ${all.slice(0, 10).join(', ')}${all.length > 10 ? `, and ${all.length - 10} more. All of them: ${self} list` : ''}`] : [`You have none yet. Start with one folder: ${self} init src/basket`]));
}

/** Short names for folders, from tsconfig.json and its like, for the files beside and below it. */
function shortNames() {
  const pathsIn = (file, seen = []) => {
    if (seen.includes(file) || !existsSync(file)) return [];
    let config;
    try {
      // Comments and commas at the end are allowed there, and "@app/*" is no comment.
      config = JSON.parse(read(file).replace(/("(?:[^"\\]|\\.)*")|\/\/.*|\/\*[\s\S]*?\*\//g, '$1').replace(/,(?=\s*[}\]])/g, ''));
    } catch {
      return [];
    }
    const { paths, baseUrl = '.' } = config.compilerOptions ?? {};
    if (paths) return Object.entries(paths).flatMap(([name, targets]) => targets.map((target) => ({ name, target: resolve(dirname(file), baseUrl, target) })));
    return [config.extends ?? []].flat().filter((other) => other.startsWith('.')).flatMap((other) => {
      const path = resolve(dirname(file), other);
      return pathsIn(existsSync(path) && statSync(path).isFile() ? path : `${path}.json`, [...seen, file]);
    });
  };
  return files
    .filter((file) => /^(ts|js)config(\.[\w-]+)*\.json$/.test(basename(file)))
    .flatMap((file) => pathsIn(file).map((entry) => ({ ...entry, dir: dirname(file) + sep })))
    // The nearest file counts first, and in it the longest name.
    .sort((a, b) => b.dir.length - a.dir.length || b.name.length - a.name.length);
}

/** Packages of this repository, by name. One that holds several units doesn't say which of them is meant. */
function packages() {
  const found = new Map();
  for (const file of files.filter((path) => basename(path) === 'package.json')) {
    const dir = dirname(file) + sep;
    const inside = units.filter((unit) => unit.dir.startsWith(dir));
    const unit = inside.length ? inside[0] : unitOf(dirname(file));
    const name = /"name"\s*:\s*"([^"]+)"/.exec(read(file))?.[1];
    if (name && unit && inside.length < 2) found.set(name, unit);
  }
  return found;
}

const isScript = (file) => /\.([cm]?[jt]sx?|vue|svelte|astro)$/.test(file) && !/[._](test|spec)\.\w+$/.test(file);
const withoutComments = (text) => text.replace(/^\s*(\/\/|\/?\*).*$/gm, '');

/** The path that an import leads to, often without its ending. A package has none. */
function pathFrom(file, from, short) {
  if (/^\.\.?(\/|$)/.test(from)) return resolve(dirname(file), from);
  for (const { name, target, dir } of short) {
    if (!file.startsWith(dir)) continue;
    const [start, end] = name.split('*');
    if (end === undefined ? from === name : from.length >= name.length - 1 && from.startsWith(start) && from.endsWith(end))
      return target.replace('*', () => from.slice(start.length, from.length - (end?.length ?? 0)));
  }
  return undefined;
}

let statements;
/** Every import in the code that leads to a path: the file it stands in, the names it takes, and the path. */
function importedPaths() {
  if (statements) return statements;
  const short = shortNames();
  statements = [];
  const note = (file, text, what, from, whole) => {
    const path = pathFrom(file, from, short);
    if (!path) return;
    // "{ a, b as c }" and "{ a, b: c }" both take a and b.
    const names = (/\{([^}]*)\}/.exec(what)?.[1] ?? '').split(',').map((name) => name.trim().replace(/^type\s+/, '').split(/\s+as\s+|\s*:\s*/)[0]).filter(Boolean);
    const rest = what.replace(/\{[^}]*\}/, '').replace(/[,\s]+$/, '').trim();
    // Of a module that is taken whole, what counts is what is used of it: "p.total" after "import * as p".
    const [, own] = /^(?:\*\s+as\s+)?([\w$]+)$/.exec(rest.split(',').at(-1).trim()) ?? [];
    if (rest.includes('*') || (rest && whole === '*')) {
      // Not in a string: '../price/price.js' uses no "js" of price.
      const used = own ? [...new Set([...text.replace(/(['"])(?:\\.|(?!\1)[^\\\n])*\1/g, "''").matchAll(new RegExp(`(?<![\\w$.])${own.replaceAll('$', '\\$')}\\s*\\??\\.\\s*([A-Za-z_$][\\w$]*)`, 'g'))].map(([, name]) => name))] : [];
      names.push(...(used.length ? used : ['*']));
      if (rest.includes(',')) names.push('default');
    } else if (rest) names.push(whole);
    statements.push({ file, path, names });
  };
  for (const file of files.filter(isScript)) {
    const text = withoutComments(read(file));
    for (const [, what, , from] of text.matchAll(/\b(?:import|export)\s+(?:type\s+)?([^'"`;]*?)\s*from\s*(['"])([^'"\n]+)\2/g)) note(file, text, what, from, 'default');
    for (const [, what, , from] of text.matchAll(/\b(?:const|let|var)\s+([^=;]+?)\s*=\s*(?:await\s+import|require)\s*\(\s*(['"])([^'"\n]+)\2/g)) note(file, text, what, from, '*');
  }
  return statements;
}

/** The file that a path means, whatever was left out of its name. */
const fileAt = (path) => files.find((file) => file === path || file.startsWith(`${path.replace(/\.[cm]?jsx?$/, '')}.`) || file.startsWith(join(path, 'index.')));

/** Which units the code of each unit imports, with a file that does it. Its tests may use others. */
function importsOf() {
  const short = shortNames();
  const known = packages();
  const target = (file, from) => {
    const path = pathFrom(file, from, short);
    return path ? unitOf(path) : known.get(from.split('/').slice(0, from.startsWith('@') ? 2 : 1).join('/'));
  };
  return new Map(units.map((unit) => {
    const used = new Map();
    for (const file of unit.code) {
      if (!isScript(file)) continue;
      for (const [, , from] of withoutComments(read(file)).matchAll(/\b(?:from|import|require)\s*\(?\s*(['"])([^'"\n]+)\1/g)) {
        const other = target(file, from);
        if (other && other !== unit && !used.has(other)) used.set(other, pathOf(file));
      }
    }
    return [unit, used];
  }));
}

/** What would make the list of units wrong. */
function structure() {
  const problems = [];
  const report = (where, text, breaks = false) => problems.push({ rule: 4, where, text, breaks });
  const byId = new Map(units.map((unit) => [unit.id, unit]));
  for (const unit of units) {
    const { id, folder, uses } = unit;
    const twins = units.filter((other) => other.id === id);
    if (!unit.hasId) report(id, 'needs an ID in its SPEC.md, such as "id: shop.basket".', true);
    else if (twins.length > 1 && twins[0] === unit) report(id, `is the ID of several units: ${twins.map((twin) => twin.folder).join(', ')}. Give each its own.`, true);
    if (!unit.purpose) report(id, `doesn't say what it is for. Write one sentence under "Purpose" in ${folder}/SPEC.md.`);
    for (const other of uses) {
      if (other === id) report(id, 'names itself under depends_on.', true);
      else if (!byId.has(other)) report(id, `depends on ${other}, which is no unit.`, true);
    }
  }
  const reach = new Map(units.map(({ id }) => {
    const seen = new Set();
    const next = [id];
    while (next.length) for (const other of byId.get(next.pop())?.uses ?? []) if (!seen.has(other)) seen.add(other) && next.push(other);
    return [id, seen];
  }));
  for (const { id, uses } of units) {
    const circle = uses.filter((other) => other !== id && reach.get(other)?.has(id));
    if (circle.length) report(id, `and ${circle.join(', ')} use each other in a circle, so neither can be built without the other. Join them, or move what they share into a unit of its own.`);
  }
  for (const { id, dir, folder, risk } of units) {
    if (risk === 'low') continue;
    const { offered } = neighbours(dir);
    if (!offered.size) continue;
    const contracts = files.filter((file) => isContract(file, dir));
    const [[first, { users }]] = offered;
    const isEmpty = contracts.length && contracts.every((file) => !read(file).replace(WORDS, (word) => (/^\/[/*]/.test(word) ? '' : word)).trim());
    if (!contracts.length || isEmpty) report(id, `has ${isEmpty ? 'an empty' : 'no'} contract, and ${[...users][0]} uses ${first === '*' || first === 'default' ? 'it' : first}. Write into ${folder}/contract.md what others use, and what goes in and comes out.`);
    const bare = contracts.filter((file) => file.endsWith('.md')).flatMap((file) => read(file).match(/^- (?:`[\w$]+`|The default export|The whole module)(?: of (?:`[^`]+`(?:, )?)+)?, used in (?:`[^`]+`(?:, )?)+$/gm) ?? []);
    if (bare.length) report(id, `doesn't say what goes in and what comes out of ${bare.map((line) => /^- (`[^`]+`|The \w+ \w+)/.exec(line)[1].replaceAll('`', '')).join(', ')}. Write it in ${folder}/contract.md${contracts.some((file) => !file.endsWith('.md')) ? ', or delete that file if the types say it all' : ''}.`);
    // In a typed language the contract may hold only the types, so it isn't asked for every name.
    else if (contracts.every((file) => file.endsWith('.md')))
      for (const [name, { users }] of offered) if (/\w/.test(name) && name !== 'default' && !contracts.some((file) => new RegExp(`(^|[^\\w$])${name.replaceAll('$', '\\$')}($|[^\\w$])`).test(read(file)))) report(id, `doesn't name ${name} in its contract, and ${[...users][0]} uses it.`);
  }
  for (const [{ id, uses }, used] of importsOf())
    for (const [other, file] of used) if (!uses.includes(other.id)) report(id, `uses ${other.id} in ${file}, and its spec doesn't name it under depends_on.`);
  return problems;
}

/** Every unit in one table for each area, the part of the ID before the first dot. */
function listText() {
  const sorted = [...units].sort((a, b) => (a.id < b.id ? -1 : 1));
  const areaOf = (id) => id.split('.')[0];
  const areas = [...new Set(sorted.map(({ id }) => areaOf(id)))];
  const usersOf = (id) => sorted.filter(({ uses }) => uses.includes(id)).map((unit) => unit.id);
  const cell = (text) => text.replaceAll('|', '\\|');
  const link = (path) => path.split('/').map((name) => encodeURIComponent(name).replaceAll('(', '%28').replaceAll(')', '%29')).join('/');
  const lines = [
    `<!-- Generated by Sengu (${HOME}) from the SPEC.md files. Change those, and generate it again. -->`,
    '',
    '# Units',
    '',
    `${units.length} ${units.length === 1 ? 'unit' : 'units'}. Each one can be deleted and built again from its folder, which its name links to. A unit never contains another one: they use each other.`,
  ];
  // One area is drawn unit by unit, several area by area.
  const nodeOf = areas.length > 1 ? areaOf : (id) => id;
  const nodes = [...new Set(sorted.map(({ id }) => nodeOf(id)))];
  const arrows = [...new Set(sorted.flatMap(({ id, uses }) => uses.filter((other) => nodeOf(other) !== nodeOf(id)).map((other) => `  n${nodes.indexOf(nodeOf(id))} --> n${nodes.indexOf(nodeOf(other))}`)))];
  if (arrows.length && nodes.length <= 30) {
    const size = (node) => sorted.filter(({ id }) => nodeOf(id) === node).length;
    const label = (node) => (areas.length > 1 ? `${node}<br>${size(node)} ${size(node) === 1 ? 'unit' : 'units'}` : node);
    lines.push('', 'An arrow means "uses".', '', '```mermaid', 'flowchart LR', ...nodes.map((node, index) => `  n${index}["${label(node)}"]`), ...arrows, '```');
  }
  for (const area of areas) {
    lines.push('', `## ${area}`, '', "| Unit | What it's for | Risk | Uses | Used by |", '| --- | --- | --- | --- | --- |');
    for (const { id, folder, purpose, risk, uses } of sorted.filter((unit) => areaOf(unit.id) === area)) {
      const users = usersOf(id);
      lines.push(`| [${id}](${link(folder === '.' ? '../SPEC.md' : `../${folder}/SPEC.md`)}) | ${cell(purpose)} | ${risk ?? ''} | ${uses.join(', ')} | ${users.length > 5 ? `${users.length} units` : users.join(', ')} |`.replace(/\|  (?=\|)/g, '| '));
    }
  }
  if (appSpecs.length) {
    lines.push('', '## Across units', '');
    for (const { id, spec } of appSpecs) lines.push(`- [${/^# (.+)$/m.exec(spec)?.[1].trim() ?? id}](${link(id.replace(/^docs\//, ''))})`);
  }
  return `${lines.join('\n')}\n`;
}

/** A formatter may move the columns of a table. That doesn't make the list old. */
function loosely(text) {
  return text.replace(/-{3,}/g, '---').replace(/[ \t]+/g, ' ').replace(/ $/gm, '').trim();
}

function list() {
  const wrong = structure().filter(({ breaks }) => breaks);
  for (const problem of wrong) console.log(lineOf(problem));
  if (wrong.length) stop('The list would be wrong, so there is none. Repair this first.');
  if (!units.length) stop(`There are no units yet. Start with one folder: ${self} init src/basket`);
  const all = [...units].sort((a, b) => (a.id < b.id ? -1 : 1));
  const total = `${all.length} ${all.length === 1 ? 'unit' : 'units'}`;
  if (options.json) {
    console.log(JSON.stringify({
      units: all.map(({ id, folder, purpose, risk, owner, shared, uses, ids, record }) => ({
        id, folder, purpose, risk, owner, shared, uses, used_by: all.filter((other) => other.uses.includes(id)).map((other) => other.id), requirements: ids, record,
      })),
    }, null, 2));
    return;
  }
  if (!options.write) {
    const width = Math.max(...all.map(({ id }) => id.length));
    for (const { id, risk, purpose, folder } of all) console.log(`${id.padEnd(width)}  ${(risk ?? '').padEnd(8)}  ${purpose || `(no purpose yet, see ${folder}/SPEC.md)`}`);
    console.log(`\n${total}. ${self} list --write puts them into ${LIST}, with what uses what.`);
    return;
  }
  mkdirSync(dirname(join(root, LIST)), { recursive: true });
  const text = listText();
  // What a formatter did to the table stays.
  const isOld = !existsSync(join(root, LIST)) || loosely(read(join(root, LIST))) !== loosely(text);
  if (isOld) writeFileSync(join(root, LIST), text);
  console.log(isOld ? `Wrote ${LIST} (${total}).` : `${LIST} is up to date (${total}).`);
}

function filesToDelete() {
  if (names.length !== 1) stop(`${names.length ? 'One unit at a time' : 'Which unit'}${names.length ? '.' : '?'} For example: ${self} files ${units[0]?.id ?? 'shop.basket'}`);
  for (const file of unitCalled(names[0]).code) console.log(pathOf(file));
}

/** A file that starts a unit, unless there is one already. */
function start(path, text, about, made) {
  if (existsSync(join(root, path))) return;
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
  made.push([path, about]);
}

/** An ID from the folder, without the names that every project has: src/shop/basket is shop.basket. */
function idFor(folder) {
  const clean = (name) => name.replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/[^\w@-]/g, '').replace(/^-+|-+$/g, '');
  const parts = (folder ? folder.split('/') : [basename(root)]).map(clean).filter(Boolean);
  const own = parts.filter((name, index) => index === parts.length - 1 || !['src', 'app', 'apps', 'lib', 'libs', 'packages', 'features', 'modules', 'components'].includes(name));
  const taken = new Set(units.map((unit) => unit.id));
  const ids = [own.slice(-2).join('.'), own.join('.'), parts.join('.')].filter(Boolean);
  return ids.find((id) => !taken.has(id)) ?? `${ids[0] ?? 'unit'}-${units.length + 1}`;
}

/** Three letters for the IDs of the requirements, and more when another spec has them. */
function prefixFor(id) {
  const letters = id.split('.').at(-1).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^[0-9]+/, '') || 'REQ';
  const taken = new Set([...units, ...appSpecs].flatMap(({ ids }) => ids.map((one) => one.split('-')[0])));
  const longer = Array.from(letters, (_, index) => letters.slice(0, index + 1)).filter((some) => some.length > 2 || some === letters);
  const numbered = units.map((_, index) => `${letters}${index + 2}`);
  return [...longer, ...numbered, `${letters}1`].find((one) => !taken.has(one));
}

/** What others import from a folder, with who does it, and what it imports itself: units, and files that belong to none. */
function neighbours(dir) {
  const isInside = (path) => `${path}${sep}`.startsWith(dir);
  const offered = new Map();
  const needed = new Set();
  for (const { file, path, names: taken } of importedPaths()) {
    if (isInside(path) === isInside(file)) continue;
    if (isInside(file)) needed.add(path);
    else
      for (const name of taken) {
        const one = offered.get(name) ?? { from: new Set(), users: new Set() };
        const at = fileAt(path);
        if (at) one.from.add(at.slice(dir.length).split(sep).join('/'));
        offered.set(name, { ...one, users: one.users.add(pathOf(file)) });
      }
  }
  const paths = [...needed];
  return {
    offered,
    uses: [...new Set(paths.map((path) => unitOf(path)?.id).filter(Boolean))].sort(),
    loose: [...new Set(paths.filter((path) => !unitOf(path)).map(fileAt).filter(Boolean).map(pathOf))].sort(),
  };
}

const nameOf = (name) => ({ default: 'The default export', '*': 'The whole module' })[name] ?? `\`${name}\``;

const isContract = (file, dir) => file.startsWith(dir) && /^contract(\.|[\\/])/.test(file.slice(dir.length));

/** A test that fails, in the language of the folder and with the tool that the project has. */
function firstTest(dir, id, requirement) {
  const name = id.split('.').at(-1);
  const kinds = [/\.([cm]?tsx?|vue|svelte|astro)$/, /\.[cm]?jsx?$/, /\.py$/];
  const count = (some) => kinds.map((kind) => some.filter((file) => kind.test(file)).length);
  const near = count(files.filter((file) => file.startsWith(dir)));
  // A folder that is still empty gets the language of the project.
  const [typed, plain, python] = near.some(Boolean) ? near : count(files);
  if (!typed && !plain && !python) return null;
  const by = 'Written from SPEC.md, by somebody who has not seen the code.';
  if (python > typed + plain) return [`acceptance/test_${name.replaceAll('-', '_')}.py`, `# ${by}\n\n\ndef test_first_requirement():\n    """${requirement} ..."""\n    raise AssertionError("${NOT_WRITTEN}")\n`];
  let config = {};
  for (let at = resolve(dir); ; at = dirname(at)) {
    if (existsSync(join(at, 'package.json'))) {
      try {
        const one = JSON.parse(read(join(at, 'package.json')));
        config = { type: config.type ?? one.type ?? 'commonjs', script: config.script ?? one.scripts?.test, tools: { ...one.dependencies, ...one.devDependencies, ...config.tools } };
      } catch {}
    }
    if (at === root || at === dirname(at)) break;
  }
  const { type, tools = {}, script = '' } = config;
  // What "npm test" runs counts before what is only installed.
  const runner = /\bvitest\b/.test(script) ? 'vitest' : /\bjest\b/.test(script) ? 'jest' : /--test\b/.test(script) ? 'node' : tools.vitest ? 'vitest' : tools.jest || tools['@jest/globals'] ? 'jest' : 'node';
  const ending = typed >= plain ? 'ts' : 'js';
  const first = runner === 'vitest' ? "import { test } from 'vitest';\n\n" : runner === 'jest' ? '' : ending === 'ts' || type === 'module' ? "import { test } from 'node:test';\n\n" : "const { test } = require('node:test');\n\n";
  return [`acceptance/${name}.test.${ending}`, `// ${by}\n${first}test('${requirement} …', () => {\n  throw new Error('${NOT_WRITTEN}');\n});\n`];
}

function init() {
  if (names.length !== 1) stop(`${names.length ? 'One folder at a time.' : 'Which folder?'} For example: ${self} init ${names[0] ?? 'src/basket'}`);
  const at = resolve(names[0]);
  const folder = pathOf(at);
  if (folder.startsWith('..') || resolve(root, folder) !== at) stop(`${names[0]} is outside of this project. Name a folder inside ${root}.`);
  if (existsSync(at) && !statSync(at).isDirectory()) stop(`${names[0]} is a file, and a unit is a folder. Move the file into one first, such as ${names[0].replace(/\.[^./\\]+$/, '')}/.`);
  if (existsSync(join(at, 'SPEC.md'))) stop(`${names[0]} is a unit already. What it still needs: ${self}`);
  const isNew = !existsSync(at);
  const dir = at + sep;
  const inFolder = (name) => (folder ? `${folder}/${name}` : name);
  const id = idFor(folder);
  const first = `${prefixFor(id)}-1`;
  const { offered, uses, loose } = neighbours(dir);
  let owner = 'team-or-person';
  try {
    owner = execFileSync('git', ['config', 'user.name'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || owner;
  } catch {}
  const title = id.split('.').at(-1).replace(/[-_]+/g, ' ').replace(/^./, (letter) => letter.toUpperCase());
  const made = [];
  start(inFolder('SPEC.md'), `---
id: ${id}
risk: standard   # critical, standard or low
owner: ${owner}
depends_on: [${uses.join(', ')}]   # the IDs of other units it uses
---

# ${title}

## Purpose

${NO_PURPOSE}

## Requirements

One sentence for each thing it must do, with the numbers and what happens at the edge. Whoever writes the tests sees
only this file and the contract.

- ${first}  OPEN: When …, it …

<!-- More sections, such as limits and stored data: ${HOME}/blob/main/templates/unit/SPEC.md -->
`, 'what it must do, for you to fill in', made);
  if (offered.size && !files.some((file) => isContract(file, dir))) {
    const inCode = (some) => [...some].map((one) => `\`${one}\``).join(', ');
    start(inFolder('contract.md'), `# What others use from this unit

A rebuild keeps these names. Say for each one what goes in and what comes out.

${[...offered].map(([name, { from, users }]) => `- ${nameOf(name)}${from.size ? ` of ${inCode(from)}` : ''}, used in ${inCode(users)}`).join('\n')}
`, 'what others use from it, found in the imports', made);
  }
  const test = firstTest(dir, id, first);
  if (test) start(inFolder(test[0]), test[1], 'one test, which fails until you write it', made);
  start('manifest.yaml', `# What this project decides for itself. All settings: ${HOME}/blob/main/templates/manifest.yaml
manifesto: "${VERSION.split('.').slice(0, 2).join('.')}"
code: []             # folders in which every file has to belong to a unit, such as [src]
last_rebuild: null   # { unit: ${id}, date: 2027-01-31, passed: true }
exceptions: []       # rules you don't follow yet, each with an owner, a reason and an end date
`, "your project's settings", made);
  const width = Math.max(...made.map(([path]) => path.length));
  console.log(`${names[0]} is ${isNew ? 'a new folder, and ' : ''}a unit now, called ${id}.\n`);
  for (const [path, about] of made) console.log(`  ${path.padEnd(width)}   ${about}`);
  if (loose.length) console.log(`\nIt uses ${loose.join(', ')}, which ${loose.length === 1 ? 'belongs' : 'belong'} to no unit. Say in the spec what it needs from there, because whoever\nrebuilds it won't see the old code.`);
  console.log(`\nNext: fill in ${inFolder('SPEC.md')}${test ? '' : `, test each requirement in ${inFolder('acceptance/')}`}, and run ${self}. It says what is still missing.`);
}

function changesOf({ record, hashes }) {
  return Object.keys(hashes).filter((part) => record?.[part] !== hashes[part]);
}

function familyOf(model) {
  if (model.startsWith('person/')) return model;
  return model.includes('/') ? model.split('/')[0] : model.split('-')[0];
}

function record() {
  if (!units.length) stop(`There are no units yet. Start with one folder: ${self} init src/basket`);
  const named = names.map((name) => unitCalled(name).id);
  for (const word of ['rebuilt', 'correct']) if (options[word] && !named.length) stop(`Name the units that ${word === 'rebuilt' ? 'were rebuilt' : 'you want to correct'}, after the options.`);
  if (options.rebuilt && options.correct) stop('Take --rebuilt when the code is new, and --correct when the record was wrong. Not both.');
  if (options.date && !/^\d{4}-\d{2}-\d{2}$/.test(options.date)) stop('--date needs a day such as 2026-12-26.');
  for (const word of ['model', 'tests-by', 'reviewed-by'])
    if (options[word] && !/[/-]/.test(options[word]) && !['unknown', SAME].includes(options[word])) stop(`--${word} ${options[word]} doesn't say who that is. Write a model as maker/model, such as vendor/model-5, and a person as person/jana.`);
  // A person needs no tool, and nobody knows the one of an unknown author.
  if (options.model && !options.tool) options.tool = options.model === 'unknown' ? 'unknown' : options.model.startsWith('person/') ? 'none' : undefined;
  const last = (unit) => (unit.record?.changed ?? unit.record?.built)?.model;
  const chosen = units.filter((unit) => (named.length ? named.includes(unit.id) : changesOf(unit).length > 0));
  // What a record from an older version of this script doesn't know counts as unchanged.
  const same = (unit, part) => (unit.record !== null && unit.record[part] === undefined && ['tests', 'rest'].includes(part)) || unit.record?.[part] === unit.hashes[part];
  const isSame = (unit) => Object.keys(unit.hashes).every((part) => same(unit, part));
  // A spec that several apps share has tests and no code, so nobody wrote it.
  const isNew = (unit) => unit.coded && (options.rebuilt || !unit.record?.built?.model);
  // Who changed anything else didn't write the code.
  const isWritten = (unit) => isNew(unit) || (unit.coded && !options.correct && !same(unit, 'code'));
  // The session that wrote the old code and its tests is another one than the session that has written it anew.
  const earlier = (unit) => (options.rebuilt && unit.record?.acceptance_tests_by === SAME ? last(unit) : unit.record?.acceptance_tests_by);
  const testers = (unit) => (unit.risk === 'low' && !unit.tested ? NOBODY : (options['tests-by'] ?? (same(unit, 'tests') ? earlier(unit) : undefined)));
  const listOf = (some) => some.map((unit) => unit.id).join(', ');
  const written = chosen.filter(isWritten);
  const untested = chosen.filter((unit) => !testers(unit));
  const missing = [];
  if (written.length && !options.model) missing.push(`who wrote the code of ${listOf(written)} (--model and --tool)`);
  else if (written.length && !options.tool) missing.push(`with which tool the code of ${listOf(written)} was written (--tool)`);
  if (untested.length) missing.push(`who wrote the acceptance tests of ${listOf(untested)} (--tests-by)`);
  if (missing.length) {
    // Whoever copies the command below gets what they have typed already, too.
    const typed = [options.rebuilt && '--rebuilt', options.correct && '--correct', options.date && `--date ${options.date}`, options['reviewed-by'] && `--reviewed-by ${quoted(options['reviewed-by'])}`].filter(Boolean).join(' ');
    stop(`Say ${missing.join(', and ')}:`, `  ${[self, 'record', typed, asked({ model: options.model, tool: options.tool, tests: options['tests-by'], code: written.length > 0 || Boolean(options.model), tester: untested.length > 0 || Boolean(options['tests-by']) }), ...named].filter(Boolean).join(' ')}`,
      'A model is maker/model, such as vendor/model-5. A person is person/jana, and an author that nobody knows is unknown.', ...(untested.length ? ['If the session that wrote the code wrote the tests too, say so: --tests-by "same session".'] : []));
  }
  // Without this, a wrong name would stay as the builder, and the right one would look like a later change.
  const wrong = chosen.filter((unit) => !isWritten(unit) && !options.correct && options.model && named.length && last(unit) && last(unit) !== options.model);
  if (wrong.length) stop(`The code of ${listOf(wrong)} hasn't changed since ${last(wrong[0])} was written down. If that's wrong, add --correct. If the code was written anew, add --rebuilt.`);
  if (!chosen.length) {
    console.log(`Nothing has changed since the last record, so nothing was written.${options.model ? ` To correct one: ${self} record --correct --model ${options.model} ${units[0].id}` : options['tests-by'] ? ` To say who checked the tests of a unit, name it: ${self} record --tests-by ${quoted(options['tests-by'])} ${units[0].id}` : ''}`);
    return;
  }
  for (const unit of chosen) {
    const old = unit.record ?? {};
    const entry = old.changed ?? old.built ?? {};
    const right = options.correct && (options.model || options.date) ? { model: options.model ?? entry.model, tool: options.tool ?? entry.tool, date: options.date ?? entry.date ?? today } : null;
    const who = { model: options.model, tool: options.tool, date: options.date ?? today };
    const next = {
      ...old,
      id: unit.id,
      ...unit.hashes,
      built: isNew(unit) ? { ...old.built, ...who } : right && !old.changed ? { ...old.built, ...right } : (old.built ?? null),
      changed: isNew(unit) ? null : isWritten(unit) ? who : right && old.changed ? right : (old.changed ?? null),
      acceptance_tests_by: testers(unit),
      reviewed_by: options['reviewed-by'] ?? (isSame(unit) && !isWritten(unit) ? old.reviewed_by : 'reviewed_by' in old ? null : undefined),
    };
    writeFileSync(unit.file, `${JSON.stringify(next, null, 2)}\n`);
    const author = isNew(unit) ? `built by ${who.model}` : isWritten(unit) ? `changed by ${who.model}` : right ? `corrected, ${old.changed ? 'changed' : 'built'} by ${right.model}` : unit.coded ? 'the same code, so its authors stay' : 'no code in its folder';
    console.log(`${unit.id}: ${author}${next.acceptance_tests_by && next.acceptance_tests_by !== NOBODY ? `, tests by ${next.acceptance_tests_by}` : ''}`);
  }
  const moved = chosen.filter((unit) => unit.record && unit.tested && unit.record.spec !== unit.hashes.spec && unit.record.tests === unit.hashes.tests);
  for (const unit of moved) {
    const ids = changedRequirements(unit);
    console.log(`\n${ids.length ? `${ids.join(', ')} of ${unit.id} ${ids.length === 1 ? 'has' : 'have'}` : `The spec of ${unit.id} has`} changed, and no test has. Look at the tests: do they still expect the right thing?`);
  }
  const alone = chosen.filter((unit) => testers(unit) === SAME && !isExcused(readManifest(), { rule: 8, where: unit.id }));
  if (alone.length) console.log(`\nThe check will stop at ${listOf(alone)}: ${sameAdvice(alone[0].id)}`);
}

const quoted = (value) => (/\s/.test(value) ? `"${value}"` : value);
/** What to add to "record", with a blank wherever only a person knows the answer. A name to copy would be recorded as it stands. */
const asked = ({ model, tool, tests, code, tester }) =>
  [...(code ? [`--model ${quoted(model ?? '<maker/model>')}`, `--tool ${quoted(tool ?? '<tool>')}`] : []), ...(tester ? [`--tests-by ${quoted(tests ?? '<maker/model>')}`] : [])].join(' ');
const sameAdvice = (id) => `one session wrote the code and its tests. Let another one check all the tests, and run: ${self} record --tests-by <maker/model> ${id}. Or add an exception for rule 8 to manifest.yaml.`;

/** The requirements that differ from the last commit. Without Git, or when the spec is committed already, nobody can say. */
function changedRequirements(unit) {
  const linesOf = (text) => new Map([...text.matchAll(new RegExp(`${ID.source}.*$`, 'gm'))].map(([line, id]) => [id, line.trim()]));
  try {
    const path = pathOf(join(unit.dir, 'SPEC.md'));
    const before = linesOf(execFileSync('git', ['show', `HEAD:./${path}`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
    return [...linesOf(unit.spec)].filter(([id, line]) => before.has(id) && before.get(id) !== line).map(([id]) => id);
  } catch {
    return [];
  }
}

/** Whether an exception that still runs covers a problem. None covers the exceptions themselves. */
function isExcused(manifest, { rule, where }) {
  return (manifest?.exceptions ?? []).some((entry) => !entry.unread && entry.until >= today && String(entry.rule) !== '7' && String(entry.rule) === String(rule) && (!entry.units || entry.units.includes(where)));
}

/** One problem as one line: the rule, the place and what to do. */
function lineOf({ rule, where, text }) {
  return `Rule ${rule} (${RULES[rule]})  ${where}: ${text}`;
}

/** Comments and strings of JavaScript. What stands in a regular expression can look like one, for the rest of its line at most. */
const WORDS = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|(['"])(?:\\.|(?!\1)[^\\\n])*\1|`(?:\\[\s\S]|[^\\`])*`/g;
const SKIPPED = /\b(?:(?:test|it|describe|suite|context)\b[\w$.]*\.(?:skip|todo|fixme)\b[\w$.]*(?:\s*`[^`]*`)?|x(?:it|test|describe|context))\s*\(/g;
const SKIPPED_BY_OPTION = /\b(?:test|it|describe|suite|context)\b[\w$.]*\s*\(\s*(['"`])[^'"`]*\1\s*,\s*\{[^{}]*\b(?:skip|todo)\s*:\s*(?:true\b|['"`])/g;

/** The titles in a JavaScript or TypeScript test, without those of skipped tests, one on each line. */
function titlesIn(text) {
  const strings = [];
  // The same text and length, with nothing in its strings and no comments, so that every bracket is a real one.
  const mask = text.replace(WORDS, (word, _, at) => {
    const blank = word.replace(/[^\n]/g, ' ');
    if (/^\/[/*]/.test(word)) return blank;
    strings.push({ at, end: at + word.length, word });
    return word[0] + blank.slice(1, -1) + word[0];
  });
  /** Where a call ends that opens its bracket here, and what is called on its result: test.skip.each([…])('…', …). */
  const endOf = (open) => {
    for (let at = open, depth = 0; at < mask.length; at++) {
      if ('([{'.includes(mask[at])) depth++;
      else if (')]}'.includes(mask[at]) && --depth === 0) {
        const next = /\s*\(/y;
        next.lastIndex = at + 1;
        if (!next.test(mask)) return at;
        at = next.lastIndex - 2;
      }
    }
    return mask.length;
  };
  const skipped = [
    ...[...mask.matchAll(SKIPPED)].map((call) => [call.index, endOf(call.index + call[0].length - 1)]),
    ...[...mask.matchAll(SKIPPED_BY_OPTION)].map((call) => [call.index, endOf(call.index + call[0].indexOf('('))]),
  ];
  // A title comes first in a call that takes more, in a row of a table of cases, or after "name:".
  const isTitle = ({ at, end }) => {
    const before = mask.slice(Math.max(0, at - 200), at).trimEnd();
    const after = mask.slice(end, end + 200).trimStart()[0];
    return (/[([]$/.test(before) && (after === ',' || after === '+')) || /\b(?:name|title|id)\s*:$/.test(before);
  };
  return strings.filter((one) => !skipped.some(([from, to]) => one.at > from && one.at < to) && isTitle(one)).map(({ word }) => word).join('\n');
}

/** What a test file says is tested: titles, no comments, and nothing of a test that is skipped. */
function testedIn(file) {
  if (/\.(mdx?|txt|rst|adoc|snap|log)$/i.test(file)) return '';
  const text = read(file);
  if (/\.([cm]?[jt]sx?|vue|svelte|astro)$/.test(file)) return titlesIn(text);
  if (/\.(py|rb|exs?|feature|sh|bats)$/.test(file))
    return text
      .replace(/("""|''')[\s\S]*?\1|(['"])(?:\\.|(?!\2)[^\\\n])*\2|#[^\n]*/g, (word) => (word[0] === '#' ? '' : word))
      .replace(/^([ \t]*)@(?:pytest\.mark|unittest)\.skip\b.*\n(?:\1@.*\n)*\1(?:async +)?(?:def|class) .*\n(?:(?:\1[ \t]+.*|[ \t]*)(?:\n|$))*/gm, '');
  return text.replace(WORDS, (word) => (/^\/[/*]/.test(word) ? '' : word)).replace(/^\s*[#*].*$/gm, '');
}

/** Lines of a spec that somebody took for a requirement, and nobody could test. */
function unreadable(spec) {
  const found = [];
  const short = (text) => (text.length > 50 ? `${text.slice(0, 47)}…` : text);
  for (const [, body] of spec.matchAll(/^## (?:Requirements|Always true)[ \t]*\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm))
    for (const [line] of body.replace(/<!--[\s\S]*?-->/g, '').matchAll(/^(?:[-*+]|\d+[.)])[ \t]+.*$/gm))
      if (!new RegExp(ID.source).test(line)) found.push(`has a requirement without an ID: "${short(line)}". Start it with one, such as "- ABC-1  When …".`);
  for (const [line, id] of spec.matchAll(new RegExp(`${ID.source}.*$`, 'gm'))) {
    const text = line.slice(line.indexOf(id) + id.length).replace(/[*_`|:]/g, '').trim();
    if (!text) found.push(`${id} says nothing. Write what happens, and when.`);
    else if (/^When …, (it|the system) …$/.test(text)) found.push(`${id} is still the sentence from the template. Write what happens, and when.`);
  }
  return found;
}

/** A question written in another way than "OPEN:", in a line that is a requirement. */
function hasGap(spec) {
  return [...spec.matchAll(new RegExp(`${ID.source}(.*)$`, 'gm'))].some(([, , text]) => /\b(TODO|TBD|FIXME)\b|\?\?\?|^\W*open:/i.test(text));
}

function check(withRecords) {
  const problems = [];
  const report = (rule, where, text) => problems.push({ rule, where, text });
  const manifest = readManifest();
  if (!units.length && !manifest) stop('Nothing is set up here yet, so nothing was checked.', `Start with one folder: ${self} init src/basket`);
  if (!manifest) report(7, 'manifest.yaml', `is missing. "${self} init" writes one with your next unit, or copy ${HOME}/blob/main/templates/manifest.yaml`);

  for (const line of manifest?.unread ?? []) report(7, 'manifest.yaml', `has a line that is no setting: "${line}". A setting has a colon, such as "exceptions: []".`);
  for (const setting of manifest?.settings ?? []) {
    const meant = SETTINGS.includes(setting) ? undefined : closest(setting, SETTINGS);
    if (meant) report(7, 'manifest.yaml', `has a setting "${setting}". Did you mean "${meant}"?`);
  }
  if (manifest?.settings.length && !manifest.settings.some((setting) => SETTINGS.includes(setting))) report(7, 'manifest.yaml', `has none of Sengu's settings, only ${manifest.settings.slice(0, 3).join(', ')}. Does another tool use this file? Then add Sengu's own lines to it, such as "exceptions: []".`);
  if (manifest?.inOneLine) report(7, 'manifest.yaml', `has its exceptions on one line, which isn't read. Write each one as in ${HOME}/blob/main/templates/manifest.yaml`);
  for (const folder of manifest?.code ?? []) if (!existsSync(join(root, folder))) report(7, 'manifest.yaml', `names the folder ${folder} under "code", which doesn't exist.`);
  if (manifest?.rebuild && !/^(null|~)?$/.test(manifest.rebuild)) {
    if (!manifest.lastRebuild) report(7, 'manifest.yaml', 'has a last_rebuild without a day such as 2027-01-31.');
    else if (manifest.lastRebuild > today) report(7, 'manifest.yaml', `says that the last rebuild was on ${manifest.lastRebuild}, which is still to come.`);
    if (manifest.rebuilt && !units.some((unit) => unit.id === manifest.rebuilt)) {
      const meant = closest(manifest.rebuilt, units.map((unit) => unit.id));
      report(7, 'manifest.yaml', `says that ${manifest.rebuilt} was rebuilt last, and no unit is called that.${meant ? ` Did you mean ${meant}?` : ' If it has gone since, leave out its name.'}`);
    }
  }

  for (const [index, exception] of (manifest?.exceptions ?? []).entries()) {
    const missing = ['owner', 'reason', 'until'].filter((name) => !exception[name]);
    if (!exception.rule && !exception.gate) missing.unshift('rule or gate');
    const where = `manifest.yaml, exception ${index + 1}`;
    for (const name of exception.unread ?? []) {
      const meant = closest(name, IN_EXCEPTIONS);
      report(7, where, `has "${name}", which is nothing that an exception can say.${meant ? ` Did you mean "${meant}"?` : ''} Until that is right, it excuses nothing.`);
    }
    if (missing.length) report(7, where, `has no ${missing.join(', ')}.`);
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(exception.until)) report(7, where, 'needs an end date such as 2027-03-31.');
    else if (exception.rule && !(Number(exception.rule) >= 1 && Number(exception.rule) <= 14)) report(7, where, `is for rule ${exception.rule}, and there are 14.`);
    else if (exception.units?.some((name) => !units.some((unit) => unit.id === name) && !existsSync(join(root, name))))
      report(7, where, `names ${exception.units.filter((name) => !units.some((unit) => unit.id === name) && !existsSync(join(root, name))).join(', ')}, which doesn't exist. Take it off the list.`);
    else if (exception.until < today) report(7, where, `ended on ${exception.until}. ${exception.rule ? `Follow rule ${exception.rule}` : `Build the gate "${exception.gate}"`}, or agree on a new date.`);
  }

  const cited = new Map();
  /** IDs that stand in a test file, though perhaps only in a comment or on a skipped test. */
  const idle = new Set();
  const pattern = /\b([A-Z][A-Z0-9]*)-A?\d+\b/g;
  for (const file of files) if (pathOf(file).split('/').includes('acceptance') && read(file).includes(NOT_WRITTEN)) report(2, pathOf(file), 'still has the test that init wrote. Write a real one from SPEC.md.');
  const prefixes = new Set([...units, ...appSpecs].flatMap(({ ids }) => ids.map((id) => id.split('-')[0])));
  for (const file of files) {
    if (!pathOf(file).split('/').includes('acceptance') && !/[._](test|spec)\.\w+$|^test_/.test(basename(file))) continue;
    for (const [id, prefix] of testedIn(file).matchAll(pattern)) if (prefixes.has(prefix)) cited.set(id, [...(cited.get(id) ?? []), file]);
    for (const [id] of read(file).matchAll(pattern)) idle.add(id);
  }
  for (const folder of manifest?.code ?? []) {
    for (const file of files) {
      const path = pathOf(file);
      if (path.startsWith(`${folder.replace(/\/$/, '')}/`) && !path.endsWith('.md') && !units.some((unit) => file.startsWith(unit.dir)))
        report(4, path, 'belongs to no unit. Move it into one, or give its folder a SPEC.md.');
    }
  }
  problems.push(...structure());
  if (units.length > FEW_UNITS || existsSync(join(root, LIST))) {
    const old = existsSync(join(root, LIST)) ? loosely(read(join(root, LIST))) : null;
    if (old !== loosely(listText())) report(6, LIST, `${old === null ? 'is missing' : 'is out of date'}. Run: ${self} list --write`);
  }
  const known = new Map();
  const hint = (id) => (idle.has(id) && !cited.has(id) ? " It stands there, but only the title of a test counts: no comment, no other text, and no skipped test." : '');
  const asks = (where, text, file = where) => (isOpen(text) || hasGap(text)) && report(1, where, `has an open question. Ask a person, and write the answer over "OPEN:" in ${file}.`);
  for (const { id: spec, spec: text, ids } of appSpecs) {
    asks(spec, text);
    for (const id of ids) {
      if (known.has(id)) report(2, spec, `uses ${id}, which ${known.get(id)} has already.`);
      known.set(id, spec);
      if (!cited.has(id)) report(2, spec, `${id} has no test. Name it in the title of a test.${hint(id)}`);
    }
  }
  for (const unit of units) {
    for (const id of unit.ids) {
      if (known.has(id)) report(2, unit.id, `uses ${id}, which ${known.get(id)} has already.`);
      known.set(id, unit.id);
      // A rebuild deletes the tests beside the code, so they don't count.
      if (!cited.get(id)?.some((file) => file.startsWith(join(unit.dir, 'acceptance') + sep))) report(2, unit.id, `${id} has no test in acceptance/. Name it in the title of a test.${hint(id)}`);
    }
    for (const text of unreadable(unit.spec)) report(2, unit.id, text);
    if (!unit.ids.length && !unit.shared && unit.risk !== 'low') report(2, unit.id, 'has no requirement with an ID. Only a low-risk unit can do without.');
    if (!RISKS.includes(unit.risk)) report(4, unit.id, `needs a risk in its SPEC.md: ${RISKS.join(', ')}.`);
    asks(unit.id, unit.spec, pathOf(join(unit.dir, 'SPEC.md')));
    if (!withRecords) continue;

    const { record } = unit;
    const blank = ['spec', 'code', 'acceptance_tests_by'].filter((name) => !record?.[name]);
    for (const name of unit.coded ? ['model', 'tool', 'date'] : []) if (!record?.built?.[name]) blank.push(`built.${name}`);
    const changed = changesOf(unit).map((part) => ({ tests: 'acceptance tests', rest: 'contract, content or migrations' })[part] ?? part);
    const codeToo = unit.coded && (!record?.built?.model || record.code !== unit.hashes.code);
    const testsToo = !(unit.risk === 'low' && !unit.tested) && (!record?.acceptance_tests_by || (record.tests !== undefined && record.tests !== unit.hashes.tests));
    const run = [self, 'record', asked({ code: codeToo, tester: testsToo }), unit.id].filter(Boolean).join(' ');
    if (!record) report(9, unit.id, `has no unit.json. Say who wrote it: ${run}`);
    else if (blank.length) report(9, unit.id, `has a blank record: ${blank.join(', ')}. Run: ${run}`);
    else if (changed.length) report(9, unit.id, `has changed since its record was written (${changed.join(', ')}). Run: ${run}`);

    const tester = record?.acceptance_tests_by;
    if (tester === SAME) report(8, unit.id, sameAdvice(unit.id));
    else if (tester === 'unknown') report(8, unit.id, `has tests by nobody knows whom. Let somebody check all of them, and run: ${self} record --tests-by <maker/model> ${unit.id}`);
    // Whoever built it and whoever changed it last both wrote its code.
    const writers = [record?.built?.model, record?.changed?.model].filter(Boolean);
    if (unit.risk === 'critical' && writers.length) {
      const related = (model) => writers.some((writer) => familyOf(writer) === familyOf(model));
      if (tester && tester !== SAME && related(tester)) report(8, unit.id, 'is critical, so a model of another family has to write its acceptance tests, or check all of them.');
      if (!record.reviewed_by || record.reviewed_by === SAME || familyOf(record.reviewed_by) === familyOf(writers.at(-1))) report(8, unit.id, 'is critical, so it needs a review by a model of another family. Name it with --reviewed-by.');
    }
  }
  // Only an ID with a prefix that some spec uses is surely meant as one: UTF-8 looks like an ID too.
  for (const [id, [file]] of cited) if (!known.has(id)) report(2, pathOf(file), `names ${id}, which no spec has.`);

  const age = manifest?.lastRebuild ? Math.floor((Date.parse(today) - Date.parse(manifest.lastRebuild)) / 86_400_000) : Infinity;
  // One that failed counts too: finding holes is what it's for.
  if (manifest && age > DRILL_DAYS && units.length > FEW_UNITS)
    report(4, 'manifest.yaml', `${manifest.lastRebuild ? `The last rebuild was ${age} days ago` : `There are ${units.length} units and none was ever rebuilt`}. Delete one unit's code and rebuild it.`);

  const open = problems.filter((problem) => !isExcused(manifest, problem));
  for (const problem of open) console.log(lineOf(problem));
  if (open.length) console.log(`\nWhat the rules say: ${HOME}/blob/main/MANIFESTO.md#the-rules`);
  const waived = problems.length - open.length;
  console.log(`Units: ${units.length}. Requirements: ${known.size}. Problems: ${open.length}${waived ? `, and ${waived} under an exception` : ''}.`);
  if (!withRecords) console.log('Rules 8 and 9 were left out: the job that writes the records after the merge has to check them.');
  if (manifest && !manifest.code.length && units.length > FEW_UNITS) console.log('To find files that belong to no unit, name your code folders under "code" in manifest.yaml.');
  const empty = units.filter((unit) => !unit.coded && !unit.shared);
  if (empty.length) console.log(`Without any code in ${empty.length === 1 ? 'its folder' : 'their folders'}: ${empty.map((unit) => unit.id).join(', ')}.`);
  if (!units.length) console.error(`There is no SPEC.md yet, so nothing was checked. Start with one folder: ${self} init src/basket`);
  process.exit(open.length || !units.length ? 1 : 0);
}

({ check: () => check(!options['records-after-merge']), init, record, list, files: filesToDelete })[command]();
