// The package as npm would deliver it: packed, installed into an empty project, and used the way its README says.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, test } from 'node:test';

const here = import.meta.dirname;
const pkg = JSON.parse(readFileSync(join(here, 'package.json'), 'utf8'));
const readme = readFileSync(join(here, 'README.md'), 'utf8');
const npm = (args: string[], cwd: string) => execFileSync('npm', args, { cwd, encoding: 'utf8', shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'pipe'] });
let root: string;
let packed: { filename: string; files: { path: string }[] };

const put = (path: string, text: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
};
const sengu = (...args: string[]) => {
  const { status, stdout, stderr } = spawnSync('npx', ['--no-install', 'sengu', ...args], { cwd: root, encoding: 'utf8', shell: process.platform === 'win32' });
  return { status, text: stdout + stderr };
};
/** The example in the README that starts with these words, as somebody would copy it. */
const example = (start: string) => {
  const block = [...readme.matchAll(/^( *)```\w*\n([\s\S]*?)^ *```$/gm)].find(([, , text]) => text.trimStart().startsWith(start));
  assert.ok(block, `the README has no example that starts with ${start}`);
  return block[2].split('\n').map((line) => line.slice(block[1].length)).join('\n');
};

before(() => {
  root = mkdtempSync(join(tmpdir(), 'sengu-'));
  [packed] = JSON.parse(npm(['pack', '--json', '--foreground-scripts=false', '--pack-destination', root], here));
  put('package.json', '{ "name": "shop", "private": true }\n');
  npm(['install', '--offline', '--no-audit', '--no-fund', '--save-dev', `./${packed.filename}`], root);
});
after(() => rmSync(root, { recursive: true, force: true }));

test('it holds the script, the two templates, the README and the licence, and nothing else', () => {
  assert.deepEqual(packed.files.map(({ path }) => path).sort(), ['LICENSE', 'README.md', 'check.mjs', 'manifest.yaml', 'package.json', 'unit/SPEC.md']);
  assert.equal(pkg.dependencies, undefined);
});

test('the script, the package and the manifesto have the same version', () => {
  assert.equal(sengu('--version').text.trim(), pkg.version);
  const [, manifesto] = /This is version (\d+\.\d+)\./.exec(readFileSync(join(here, '..', 'MANIFESTO.md'), 'utf8'))!;
  assert.ok(pkg.version.startsWith(`${manifesto}.`), `${pkg.version} is not a version of ${manifesto}`);
  assert.match(example('manifesto:'), new RegExp(`"${manifesto}"`));
  assert.match(readFileSync(join(here, 'manifest.yaml'), 'utf8'), new RegExp(`^manifesto: "${manifesto}"`, 'm'));
});

test('the help names every command, and works in an empty folder', () => {
  const { status, text } = sengu('--help');
  assert.equal(status, 0);
  for (const word of ['init', 'record', 'list', 'files', 'help record']) assert.ok(text.includes(`npx sengu ${word}`), word);
  const inReadme = [...readme.matchAll(/^\| `sengu ?(\w*)/gm)].map(([, name]) => name).filter((name) => name && name !== 'help');
  assert.deepEqual(inReadme, ['init', 'record', 'list', 'files']);
});

test('the two commands that the README starts with', () => {
  const [first, second] = example('npx @monkilabs/sengu init').trim().split('\n');
  const { status, text } = sengu(...first.split(' ').slice(2));
  assert.equal(status, 0, text);
  assert.match(text, /src\/basket is a new folder, and a unit now/);
  assert.equal(second, 'npx @monkilabs/sengu');
  assert.match(sengu().text, /Rule 1 .*basket: has an open question/);
  rmSync(join(root, 'src'), { recursive: true });
});

test('the start in the README works as it is written', () => {
  put('manifest.yaml', example('manifesto:'));
  put('src/basket/SPEC.md', example('---'));
  put('src/basket/acceptance/basket.test.js', example("test('BSK-1"));
  put('src/basket/src/basket.js', 'export const basket = [];\n');
  assert.match(sengu().text, /shop\.basket: has no unit\.json\. Say who wrote it: npx sengu record --model <maker\/model>/);
  const [record] = example('npx @monkilabs/sengu record').split('\n');
  const made = sengu(...record.split(' ').slice(2));
  assert.equal(made.status, 0, made.text);
  const { status, text } = sengu();
  assert.equal(status, 0, text);
  assert.match(text, /Units: 1\. Requirements: 1\. Problems: 0\./);
  assert.equal(sengu('list').status, 0);
  assert.match(sengu('code', 'shop.basket').text, /^src\/basket\/src\/basket\.js$/m);
  assert.match(sengu('nonsense').text, /npx sengu help/);
});

test('where it is not installed, it never tells anybody to run a package of another name', () => {
  // The way npx keeps a package that a project doesn't have.
  const elsewhere = mkdtempSync(join(tmpdir(), 'sengu-npx-'));
  const project = mkdtempSync(join(tmpdir(), 'sengu-none-'));
  try {
    mkdirSync(join(elsewhere, 'node_modules', '@monkilabs', 'sengu'), { recursive: true });
    const script = join(elsewhere, 'node_modules', '@monkilabs', 'sengu', 'check.mjs');
    writeFileSync(script, readFileSync(join(root, 'node_modules', '@monkilabs', 'sengu', 'check.mjs')));
    const { stderr } = spawnSync(process.execPath, [script, 'nonsense'], { cwd: project, encoding: 'utf8' });
    assert.match(stderr, /: npx @monkilabs\/sengu help$/m);
  } finally {
    for (const dir of [elsewhere, project]) rmSync(dir, { recursive: true, force: true });
  }
});
