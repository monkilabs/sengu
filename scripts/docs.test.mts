// The documents hold together: links and anchors lead somewhere, and what they show is what the command says.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { after, test } from 'node:test';

const root = resolve(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const documents = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '*.md'], { cwd: root, encoding: 'utf8' }).split('\n').filter((path) => path && existsSync(join(root, path)));
/** What GitHub makes of a heading. */
const anchor = (heading: string) => heading.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M} _-]/gu, '').replaceAll(' ', '-');
const withoutCode = (text: string) => text.replace(/^ *```[\s\S]*?^ *```$/gm, '').replace(/`[^`\n]*`/g, (code) => code.replace(/[[\]()]/g, ''));
const anchorsOf = (path: string) => new Set([...read(path).replace(/^ *```[\s\S]*?^ *```$/gm, '').matchAll(/^#+ (.+)$/gm)].map(([, heading]) => anchor(heading)));
const blocks = (path: string) => [...read(path).matchAll(/^```(\w*)\n([\s\S]*?)^```$/gm)].map(([, kind, text]) => ({ kind, text }));

test('every link in the documents leads to a file and a heading that are there', () => {
  const broken: string[] = [];
  for (const path of documents)
    for (const [, target] of withoutCode(read(path)).matchAll(/\]\(([^)\s]+)\)/g)) {
      const own = target.replace(/^https:\/\/github\.com\/monkilabs\/sengu\/blob\/main\//, () => `${relative(dirname(path), '.') || '.'}/`);
      if (/^(https?:|mailto:)/.test(own)) continue;
      const [file, heading] = own.split('#');
      const at = file ? join(dirname(path), file) : path;
      if (!existsSync(join(root, at))) broken.push(`${path}: ${target}`);
      else if (heading && !anchorsOf(at).has(decodeURIComponent(heading))) broken.push(`${path}: ${target}`);
    }
  assert.deepEqual(broken, []);
});

/** The script as the package ships it. It's built apart from the one in templates/, which another test may be packing. */
const out = mkdtempSync(join(tmpdir(), 'sengu-built-'));
const built = join(out, 'check.mjs');
execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '-p', 'tsconfig.build.json', '--outDir', out], { cwd: root });
after(() => rmSync(out, { recursive: true, force: true }));

/** A small project with a folder that becomes a unit, and the package where npx finds it. */
function project() {
  const dir = mkdtempSync(join(tmpdir(), 'sengu-docs-'));
  const put = (path: string, text: string) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  };
  put('src/basket/basket.js', 'export const addItem = (basket, item) => [...basket, item];\n');
  put('src/shop.js', "import { addItem } from './basket/basket.js';\naddItem([], {});\n");
  put('package.json', '{ "type": "module" }\n');
  put('.gitignore', 'node_modules\n');
  cpSync(built, join(dir, 'node_modules/@monkilabs/sengu/check.mjs'));
  const sh = (command: string, cwd = dir) => {
    const script = join(dir, 'node_modules/@monkilabs/sengu/check.mjs');
    const { status, stdout, stderr } = spawnSync('bash', ['-euo', 'pipefail', '-c', `npm() { :; }; npx() { shift; ${JSON.stringify(process.execPath)} ${JSON.stringify(script)} "$@"; }\n${command}`], { cwd, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_NAME: 'a', GIT_AUTHOR_EMAIL: 'a@example.com', GIT_COMMITTER_NAME: 'a', GIT_COMMITTER_EMAIL: 'a@example.com' } });
    return { status, text: stdout + stderr };
  };
  assert.equal(sh('git init -q && git add -A && git commit -qm start').status, 0);
  return { dir, put, sh, clean: () => rmSync(dir, { recursive: true, force: true }) };
}

test('the README shows what the command really says', () => {
  const { sh, clean } = project();
  try {
    const [first, second, shown] = blocks('README.md').map(({ text }) => text.trim());
    assert.equal(sh(first).status, 0);
    const { status, text } = sh(second);
    assert.equal(status, 1);
    const own = (some: string) => some.replaceAll('npx sengu', 'npx @monkilabs/sengu');
    for (const line of shown.split('\n')) assert.ok(own(text).includes(line), `${line}\nis not in\n${own(text)}`);
    assert.match(read('README.md'), /It finds five things/);
    assert.match(text, /Problems: 5\./);
  } finally {
    clean();
  }
});

test('the first unit goes step by step as START.md says, up to the copy without its code', () => {
  const { dir, put, sh, clean } = project();
  const copy = join(dir, '..', 'rebuild');
  rmSync(copy, { recursive: true, force: true });
  try {
    const all = blocks('START.md').filter(({ kind }) => kind === 'bash').map(({ text }) => text);
    const command = (start: string) => all.find((text) => text.startsWith(start)) ?? assert.fail(start);
    assert.equal(sh(command('npx @monkilabs/sengu init')).status, 0);
    writeFileSync(join(dir, 'src/basket/contract.md'), '- `addItem(basket, item)` of `basket.js` returns a new basket.\n');
    const spec = join(dir, 'src/basket/SPEC.md');
    writeFileSync(spec, readFileSync(spec, 'utf8').replace('One sentence: who needs this, and what they can do with it.', 'A buyer collects things.').replace('OPEN: When …, it …', 'When a thing is added, it is in the basket.'));
    put('src/basket/acceptance/basket.test.js', "test('BAS-1 a thing that is added is there', () => {});\n");
    const { status, text } = sh(command('npx @monkilabs/sengu record --model unknown'));
    assert.equal(status, 0, text);
    assert.match(text, /Units: 1\. Requirements: 1\. Problems: 0\./);
    assert.equal(sh('git add -A && git commit -qm unit').status, 0);
    const made = sh(command('mkdir ../rebuild'));
    assert.equal(made.status, 0, made.text);
    assert.equal(existsSync(join(copy, 'src/basket/basket.js')), false);
    // Not in Git's store either, where a curious session would find it.
    assert.equal(sh('git add -A && git grep -c addItem $(git write-tree) -- src/basket', copy).text.includes('basket.js'), false);
    assert.equal(sh('git cat-file --batch-all-objects --batch | grep -c "\\[...basket, item\\]" || true', copy).text.trim(), '0');
    for (const kept of ['SPEC.md', 'contract.md', 'unit.json', 'acceptance/basket.test.js']) assert.equal(existsSync(join(copy, 'src/basket', kept)), true, kept);
    assert.equal(existsSync(join(copy, 'src/shop.js')), true);
    writeFileSync(join(copy, 'src/basket/basket.js'), 'export const addItem = (basket, item) => basket.concat(item);\n');
    writeFileSync(join(copy, 'src/basket/helper.js'), 'export {};\n');
    // What was missing is in the spec by now, and the copy still has the old one.
    writeFileSync(spec, readFileSync(spec, 'utf8').replace(/^(- BAS-1.*)$/m, '$1\n- BAS-2  The old basket stays as it is.'));
    put('src/basket/acceptance/two.test.js', "test('BAS-2 the old one stays', () => {});\n");
    const rebuilt = sh(all.find((text) => text.includes('record --rebuilt'))!);
    assert.equal(rebuilt.status, 0, rebuilt.text);
    assert.match(readFileSync(join(dir, 'src/basket/basket.js'), 'utf8'), /concat/);
    assert.equal(existsSync(join(dir, 'src/basket/helper.js')), true);
    assert.match(readFileSync(spec, 'utf8'), /BAS-2/);
    assert.equal(existsSync(join(dir, 'src/basket/acceptance/two.test.js')), true);
    assert.match(sh('npx @monkilabs/sengu').text, /Requirements: 2\. Problems: 0\./);
    assert.match(rebuilt.text, /basket: built by vendor\/model-5/);
  } finally {
    clean();
    rmSync(copy, { recursive: true, force: true });
  }
});

/** The README's languages, by the name its language bar shows. A translation's prose may trail, and says that the English README is current. */
const languages = [['README.md', 'English'], ['i18n/README.es.md', 'Español'], ['i18n/README.pt-BR.md', 'Português (Brasil)'], ['i18n/README.fr.md', 'Français'], ['i18n/README.de.md', 'Deutsch'], ['i18n/README.zh-CN.md', '简体中文']];

test('every translation of the README has its commands and pictures, and links the others', () => {
  const code = (path: string) => read(path).match(/^```[^\n]*\n[\s\S]*?^```$/gm);
  const commands = (path: string) => [...read(path).matchAll(/^\| (`[^|]+`) \|/gm)].map(([, command]) => command);
  const pictures = (path: string) => [...read(path).matchAll(/(?:src|srcset)="([^"]+)"/g)].map(([, target]) => join(dirname(path), target));
  for (const [path] of languages) {
    const bar = languages.map(([other, name]) => (other === path ? `**${name}**` : `[${name}](${relative(dirname(path), other)})`)).join(' · ');
    assert.ok(read(path).includes(`\n${bar}\n`), `${path} has no language bar, or another one`);
    assert.deepEqual(code(path), code('README.md'), path);
    assert.deepEqual(commands(path), commands('README.md'), path);
    assert.deepEqual(pictures(path), pictures('README.md'), path);
    if (path !== 'README.md') assert.match(read(path), /^\*.*\]\(\.\.\/README\.md\).*\*$/m, `${path} doesn't say that the English README is current`);
  }
});
