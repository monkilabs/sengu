// A gate is tested with changes it must reject. Run it with: node --test
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';

const script = join(import.meta.dirname, 'check.mjs');
const day = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const by = ['--model', 'vendor/model-5', '--tool', 'agent@3', '--tests-by', 'vendor/model-7'];
let root;

const put = (path, text) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
};
const run = (...args) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8' });
  return { status, text: stdout + stderr };
};
const spec = (id, prefix, more = '', risk = 'standard') => `---\nid: ${id}\nrisk: ${risk}\n---\n\n## Requirements\n\n- ${prefix}-1  When asked, it answers.\n${more}`;
const manifest = (exceptions = ' []', rebuild = `{ unit: shop.cart, date: ${day(-3)}, passed: true }`) =>
  put('manifest.yaml', `manifesto: "0.5"  # version\nlast_rebuild: ${rebuild}\nexceptions:${exceptions}\n`);
const exception = (rule, until) => `\n  - rule: ${rule}\n    owner: jana\n    reason: >-\n      It takes: two\n      lines.\n    until: ${until}`;
const rejects = (pattern) => {
  const { status, text } = run();
  assert.equal(status, 1, text);
  assert.match(text, pattern);
};
const passes = () => {
  const { status, text } = run();
  assert.equal(status, 0, text);
  return text;
};

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'check-'));
  manifest();
  put('src/cart/SPEC.md', spec('shop.cart', 'CART'));
  put('src/cart/contract.ts', 'export type Cart = string[];\n');
  put('src/cart/acceptance/cart.test.ts', "test('CART-1 answers', () => {});\n");
  put('src/cart/src/cart.ts', 'export const cart = [];\n');
  assert.equal(run('record', ...by).status, 0);
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

test('a project that follows the rules passes', () => assert.match(passes(), /Units: 1\. Requirements: 1\. Problems: 0\./));

test('rule 1: an open question blocks', () => {
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '\n- OPEN: How many items fit?\n'));
  rejects(/Rule 1 .*open question/);
});

test('rule 4: a unit says which risk it has, in a word that this script knows', () => {
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '', 'critcal'));
  rejects(/Rule 4 .*shop\.cart: .*risk/);
  put('src/cart/SPEC.md', spec('shop.cart', 'CART').replace('risk: standard\n', ''));
  rejects(/Rule 4 .*shop\.cart: .*risk/);
});

test('rule 4: code that belongs to no unit, in the folders that the manifest names', () => {
  put('src/lost/helper.ts', 'export {};\n');
  assert.match(passes(), /names no folders under "code"/);
  const text = readFileSync(join(root, 'manifest.yaml'), 'utf8');
  put('manifest.yaml', `code: [src, apps/web/src]\n${text}`);
  rejects(/Rule 4 .*src\/lost\/helper\.ts/);
  put('src/lost/SPEC.md', '---\nid: shop.lost\nrisk: low\n---\n');
  run('record', ...by.slice(0, 4), 'shop.lost');
  passes();
});

test('rule 1: an open question is found behind an ID and in a flow too', () => {
  put('src/cart/SPEC.md', spec('shop.cart', 'CART').replace('When asked, it answers.', 'OPEN: how fast?'));
  rejects(/Rule 1 .*shop\.cart: has an open question/);
  put('src/cart/SPEC.md', spec('shop.cart', 'CART'));
  put('docs/flows/order.md', '# Order\n\nOPEN: who pays?\n');
  rejects(/Rule 1 .*order\.md: has an open question/);
});

test('rule 2: a requirement without a test, a test without a requirement, an ID used twice', () => {
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '- CART-A1  Never negative.\n'));
  rejects(/Rule 2 .*CART-A1 has no test in acceptance/);
  put('src/cart/acceptance/cart.test.ts', "test('CART-1 and CART-9', () => {});\n");
  rejects(/Rule 2 .*names CART-9/);
  put('src/other/SPEC.md', spec('shop.other', 'CART'));
  rejects(/Rule 2 .*uses CART-1/);
});

test('rule 2: only a test in acceptance/ counts, because a rebuild deletes the ones in src/', () => {
  put('src/cart/acceptance/cart.test.ts', '');
  put('src/cart/src/cart.test.ts', "test('CART-1 answers', () => {});\n");
  rejects(/Rule 2 .*CART-1 has no test/);
});

test('rule 2: a flow and the quality targets have IDs too, and their tests can be anywhere', () => {
  put('docs/flows/order.md', '# Order\n\n- ORDER-1  From the basket to the receipt.\n');
  put('docs/quality-targets.md', '- SPEED-1  Pages load in two seconds.\n');
  rejects(/Rule 2 .*order\.md: ORDER-1 has no test/);
  put('e2e/order.spec.ts', "test('ORDER-1 and SPEED-1', () => {});\n");
  passes();
});

test('rule 4: no rebuild with more than five units, or an old one', () => {
  manifest(' []', `{ unit: shop.cart, date: ${day(-40)}, passed: true }`);
  passes();
  for (const n of [1, 2, 3, 4, 5]) {
    put(`src/u${n}/SPEC.md`, spec(`shop.u${n}`, `U${n}`));
    put(`src/u${n}/acceptance/u.test.ts`, `test('U${n}-1', () => {});\n`);
  }
  run('record', ...by);
  rejects(/Rule 4 .*40 days ago/);
  manifest(' []', 'null           # { unit: area.unit-name, date: 2099-01-31, passed: true }');
  rejects(/Rule 4 .*6 units and none/);
});

test('rule 7: an exception that is incomplete or over, and a project without a manifest', () => {
  manifest('\n  - rule: 8\n    owner: jana');
  rejects(/Rule 7 .*no reason, until/);
  manifest(exception(9, day(-1)));
  rejects(/Rule 7 .*ended on/);
  manifest(exception(9, 'soon'));
  rejects(/Rule 7 .*end date such as/);
  rmSync(join(root, 'manifest.yaml'));
  rejects(/Rule 7 .*missing/);
});

test('rule 7: an exception that is over excuses nothing, and no exception excuses rule 7', () => {
  put('src/cart/src/cart.ts', 'export const cart = [1];\n');
  manifest(exception(9, day(1)));
  passes();
  manifest(exception(9, day(-1)));
  rejects(/Rule 9 .*changed since/);
  manifest(exception(9, day(-1)) + exception(7, day(30)));
  rejects(/Rule 7 .*ended on/);
});

test('rule 8: tests from the same session, whatever the risk, unless an exception says so', () => {
  run('record', ...by.slice(0, 4), '--tests-by', 'same session', 'shop.cart');
  rejects(/Rule 8 .*session that wrote its code/);
  manifest(exception(8, day(30)));
  assert.match(passes(), /and 1 under an exception/);
  manifest();
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '', 'low'));
  run('record');
  rejects(/Rule 8 .*session that wrote its code/);
});

test('rule 8: a critical unit needs tests from another family', () => {
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '', 'critical'));
  for (const [coder, tester] of [['vendor/model-5', 'vendor/model-5'], ['vendor/model-5', 'vendor/model-6'], ['claude-opus-5', 'claude-sonnet-5']]) {
    run('record', '--model', coder, '--tool', 'agent@3', '--rebuilt', '--tests-by', tester, '--reviewed-by', 'third/model', 'shop.cart');
    rejects(/Rule 8 .*critical.*another family/);
  }
  for (const [coder, tester] of [['vendor/model-5', 'other/model-5'], ['claude-opus-5', 'gpt-6']]) {
    run('record', '--model', coder, '--tool', 'agent@3', '--rebuilt', '--tests-by', tester, '--reviewed-by', tester, 'shop.cart');
    passes();
  }
});

test('rule 8: whoever changes a critical unit last must not share a family with its tester or its reviewer', () => {
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '', 'critical'));
  run('record', '--model', 'a/1', '--tool', 'agent@3', '--rebuilt', '--tests-by', 'b/1', 'shop.cart');
  rejects(/Rule 8 .*critical.*review/);
  run('record', '--model', 'a/1', '--tool', 'agent@3', '--rebuilt', '--tests-by', 'b/1', '--reviewed-by', 'a/2', 'shop.cart');
  rejects(/Rule 8 .*critical.*review/);
  run('record', '--model', 'a/1', '--tool', 'agent@3', '--rebuilt', '--tests-by', 'b/1', '--reviewed-by', 'b/2', 'shop.cart');
  passes();
  put('src/cart/src/cart.ts', 'export const cart = [2];\n');
  run('record', '--model', 'b/1', '--tool', 'agent@3', '--reviewed-by', 'a/1', 'shop.cart');
  rejects(/Rule 8 .*critical.*acceptance tests/);
});

test('the record notices when the acceptance tests have changed, and asks again who wrote them', () => {
  put('src/cart/acceptance/cart.test.ts', "test('CART-1 answers, and quickly', () => {});\n");
  rejects(/Rule 9 .*acceptance tests/);
  const { status, text } = run('record', ...by.slice(0, 4), 'shop.cart');
  assert.equal(status, 1);
  assert.match(text, /who wrote the acceptance tests of shop\.cart/);
  run('record', ...by);
  passes();
});

test('a record from before the tests were part of it gets them, and keeps its authors', () => {
  const file = join(root, 'src/cart/unit.json');
  const { tests, rest, ...old } = JSON.parse(readFileSync(file, 'utf8'));
  writeFileSync(file, JSON.stringify(old));
  rejects(/Rule 9 .*acceptance tests/);
  run('record', '--model', 'other/model', '--tool', 'agent@4');
  assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), { ...old, tests, rest });
  passes();
});

test('who changes only the tests or the spec did not write the code', () => {
  const file = join(root, 'src/cart/unit.json');
  const record = () => JSON.parse(readFileSync(file, 'utf8'));
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '', 'critical'));
  run('record', '--model', 'a/1', '--tool', 'agent@3', '--rebuilt', '--tests-by', 'b/1', '--reviewed-by', 'b/2', 'shop.cart');
  passes();
  const { built } = record();
  put('src/cart/acceptance/more.test.ts', "test('CART-1 answers twice', () => {});\n");
  rejects(/Rule 9 .*acceptance tests/);
  assert.equal(run('record').status, 1);
  assert.equal(run('record', '--tests-by', 'b/1', '--reviewed-by', 'c/1').status, 0);
  assert.deepEqual([record().built, record().changed], [built, null]);
  passes();
  put('src/cart/SPEC.md', `${spec('shop.cart', 'CART', '', 'critical')}\nMore words.\n`);
  assert.equal(run('record', '--reviewed-by', 'c/1').status, 0);
  assert.deepEqual([record().built, record().changed], [built, null]);
  passes();
  put('src/cart/src/cart.ts', 'export const cart = [1];\n');
  assert.match(run('record').text, /who wrote the code of shop\.cart/);
});

test('rule 1: an open question is found anywhere, but not where the template explains it', () => {
  for (const text of ['- CART-1  It answers. OPEN: how fast?', '* OPEN: how fast?', '1. OPEN: how fast?', '- **OPEN:** how fast?', '- `OPEN:` how fast?', '- `OPEN: how fast?`']) {
    put('src/cart/SPEC.md', `${spec('shop.cart', 'CART')}\n${text}\n`);
    rejects(/Rule 1 .*open question/);
  }
  put('src/cart/SPEC.md', `${spec('shop.cart', 'CART')}\nWrite each one as \`OPEN: …\`.\n`);
  run('record');
  passes();
});

test('a spec that several apps share has tests, and no author of the code', () => {
  put('specs/limit/SPEC.md', spec('shared.limit', 'LIM'));
  put('specs/limit/contract.ts', 'export type Limit = number;\n');
  put('specs/limit/acceptance/limit.test.ts', "test('LIM-1 answers', () => {});\n");
  assert.equal(run('record', '--tests-by', 'vendor/model-7').status, 0);
  passes();
});

test('rule 8: nobody reviews a critical unit in the session that wrote it', () => {
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '', 'critical'));
  run('record', '--model', 'a/1', '--tool', 'agent@3', '--rebuilt', '--tests-by', 'b/1', '--reviewed-by', 'same session', 'shop.cart');
  rejects(/Rule 8 .*needs a review/);
});

test('two people count as two makers', () => {
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '', 'critical'));
  const record = (coder, tester) => run('record', '--model', coder, '--tool', 'editor', '--rebuilt', '--tests-by', tester, '--reviewed-by', tester, 'shop.cart');
  record('person/jana', 'person/petr');
  passes();
  record('person/jana', 'person/jana');
  rejects(/Rule 8 .*another family/);
  record('unknown', 'unknown');
  rejects(/Rule 8 .*another family/);
});

test('rule 2: only a low-risk unit, or one with a shared spec, can do without requirements', () => {
  put('src/limits/SPEC.md', '---\nid: shop.limits\nrisk: standard\n---\n');
  run('record', ...by, 'shop.limits');
  rejects(/Rule 2 .*shop\.limits: has no requirement/);
  put('src/limits/SPEC.md', '---\nid: shop.limits\nrisk: standard\nshared: specs/rate-limit@1.2.0\n---\n');
  run('record', 'shop.limits');
  passes();
});

test('in a Git repository only ignored files are left out, whatever their folder is called', () => {
  const git = (...args) => assert.equal(spawnSync('git', args, { cwd: root }).status, 0);
  const before = readFileSync(join(root, 'src/cart/unit.json'), 'utf8');
  put('src/build/lost.ts', 'export {};\n');
  put('src/cart/dist/cart.js', '// made by a build\n');
  put('src/cart/src/templates/mail.html', '<p></p>\n');
  put('src/cart/templates/unit/SPEC.md', spec('area.unit-name', 'ABC'));
  put('.gitignore', '/src/cart/dist\n');
  put('manifest.yaml', `code: [src]\n${readFileSync(join(root, 'manifest.yaml'), 'utf8')}`);
  git('init', '-q');
  rejects(/Rule 4 .*src\/build\/lost\.ts/);
  rejects(/Rule 9 .*shop\.cart: has changed .*\(code\)/);
  rmSync(join(root, 'src/build'), { recursive: true });
  rmSync(join(root, 'src/cart/src/templates'), { recursive: true });
  rmSync(join(root, 'src/cart/templates'), { recursive: true });
  git('add', '-A');
  assert.match(passes(), /Units: 1\./);
  assert.equal(readFileSync(join(root, 'src/cart/unit.json'), 'utf8'), before);
});

test('a review counts for one change only', () => {
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '', 'critical'));
  run('record', '--model', 'a/1', '--tool', 'agent@3', '--rebuilt', '--tests-by', 'b/1', '--reviewed-by', 'b/2', 'shop.cart');
  put('src/cart/src/cart.ts', 'export const cart = [2];\n');
  run('record', '--model', 'a/1', '--tool', 'agent@3', 'shop.cart');
  rejects(/Rule 8 .*critical.*review/);
});

test('a low-risk unit needs no requirements, no tests and nobody who wrote them', () => {
  put('src/page/SPEC.md', '---\nid: shop.page\nrisk: low\n---\n\n## Purpose\n\nSays who we are.\n');
  put('src/page/src/page.ts', '1;\n');
  assert.equal(run('record', ...by.slice(0, 4), 'shop.page').status, 0);
  assert.equal(JSON.parse(readFileSync(join(root, 'src/page/unit.json'), 'utf8')).acceptance_tests_by, 'none');
  passes();
});

test('rule 7: a gate that is missing is listed by its name, and excuses nothing that this script finds', () => {
  const gate = `\n  - gate: Fails first\n    owner: jana\n    reason: Nobody has built it.\n    until: ${day(30)}`;
  manifest(gate);
  passes();
  put('src/cart/acceptance/cart.test.ts', '');
  rejects(/Rule 2/);
  manifest(gate.replace(/until.*/, `until: ${day(-1)}`));
  rejects(/Rule 7 .*Fails first/);
  manifest('\n  - owner: jana\n    reason: Why?\n    until: 2099-01-01');
  rejects(/Rule 7 .*no rule or gate/);
});

test('rule 7: an exception can name the units it is for, and excuses no other', () => {
  put('src/other/SPEC.md', spec('shop.other', 'OTHER'));
  put('src/other/acceptance/o.test.ts', "test('OTHER-1', () => {});\n");
  run('record', ...by.slice(0, 4), '--tests-by', 'same session', 'shop.cart', 'shop.other');
  manifest(`${exception(8, day(30))}\n    units: [shop.cart]`);
  rejects(/Rule 8 .*shop\.other/);
  assert.doesNotMatch(run().text, /shop\.cart/);
  manifest(`${exception(8, day(30))}\n    units: [shop.cart, shop.other]`);
  passes();
});

test('a contract, a migration and content are kept, so a change needs a record and a review, and no author of the code', () => {
  const file = join(root, 'src/cart/unit.json');
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '', 'critical'));
  run('record', '--model', 'a/1', '--tool', 'agent@3', '--rebuilt', '--tests-by', 'b/1', '--reviewed-by', 'b/2', 'shop.cart');
  const { built } = JSON.parse(readFileSync(file, 'utf8'));
  for (const [path, text] of [['contract.ts', 'export type Cart = number[];\n'], ['migrations/0001.sql', 'create table cart ();\n'], ['content/en.json', '{ "empty": "Nothing yet" }\n']]) {
    passes();
    put(`src/cart/${path}`, text);
    rejects(/Rule 9 .*contract, content or migrations/);
    assert.equal(run('record').status, 0);
    rejects(/Rule 8 .*needs a review/);
    assert.equal(run('record', '--reviewed-by', 'b/2', 'shop.cart').status, 0);
    const now = JSON.parse(readFileSync(file, 'utf8'));
    assert.deepEqual([now.built, now.changed], [built, null]);
  }
  passes();
});

test('rule 9: a record that is missing, blank, or older than the spec or the code', () => {
  const record = readFileSync(join(root, 'src/cart/unit.json'), 'utf8');
  put('src/cart/src/cart.ts', 'export const cart = [1];\n');
  rejects(/Rule 9 .*changed since .*code/);
  put('src/cart/src/cart.ts', 'export const cart = [];\n');
  passes();
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '\n## Why\n'));
  rejects(/Rule 9 .*changed since .*spec/);
  put('src/cart/SPEC.md', spec('shop.cart', 'CART'));
  put('src/cart/unit.json', record.replace('"vendor/model-5"', 'null'));
  rejects(/Rule 9 .*blank record: built\.model/);
  rmSync(join(root, 'src/cart/unit.json'));
  rejects(/Rule 9 .*no unit\.json/);
});

test('rules 8 and 9 can be left to a job after the merge, and only those', () => {
  rmSync(join(root, 'src/cart/unit.json'));
  rejects(/Rule 9/);
  const { status, text } = run('--records-after-merge');
  assert.equal(status, 0, text);
  assert.match(text, /Rules 8 and 9 were left out/);
  put('src/cart/acceptance/cart.test.ts', '');
  const other = run('--records-after-merge');
  assert.equal(other.status, 1);
  assert.match(other.text, /Rule 2/);
});

test('an argument it does not know is not a pass', () => {
  for (const args of [['--record-after-merge'], ['chekc'], ['--records-after-merge', 'more']]) assert.equal(run(...args).status, 1, args.join(' '));
});

test('the record keeps who built a unit apart from who changed it, and what other tools wrote', () => {
  const file = join(root, 'src/cart/unit.json');
  writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), strength: 83 }));
  put('src/cart/src/cart.ts', 'export const cart = [1];\n');
  run('record', '--model', 'vendor/model-6', '--tool', 'agent@4');
  let now = JSON.parse(readFileSync(file, 'utf8'));
  assert.deepEqual([now.built.model, now.changed.model, now.acceptance_tests_by, now.strength], ['vendor/model-5', 'vendor/model-6', 'vendor/model-7', 83]);
  passes();
  run('record', '--model', 'vendor/model-6', '--tool', 'agent@4', '--rebuilt', 'shop.cart');
  now = JSON.parse(readFileSync(file, 'utf8'));
  assert.deepEqual([now.built.model, now.changed], ['vendor/model-6', null]);
});

test('the record asks for what it does not know', () => {
  put('src/cart/src/cart.ts', 'export const cart = [1];\n');
  assert.equal(run('record', '--model', 'vendor/model-5').status, 1);
  assert.match(run('record', ...by, '--rebuilt').text, /Name the units that were rebuilt/);
  assert.match(run('record', ...by, 'shop.nothing').text, /No unit is called shop\.nothing/);
  rmSync(join(root, 'src/cart/unit.json'));
  assert.match(run('record', ...by.slice(0, 4)).text, /who wrote the acceptance tests of shop\.cart/);
});

test('a unit inside another one has its own code', () => {
  put('src/cart/coupon/SPEC.md', spec('shop.coupon', 'COUP'));
  put('src/cart/coupon/acceptance/c.test.ts', "test('COUP-1', () => {});\n");
  put('src/cart/coupon/src/c.ts', '1;\n');
  run('record', ...by);
  passes();
  put('src/cart/coupon/src/c.ts', '2;\n');
  const { text } = run();
  assert.match(text, /shop\.coupon: has changed/);
  assert.doesNotMatch(text, /shop\.cart: has changed/);
});

test('nothing to check is not a pass', () => {
  rmSync(join(root, 'src'), { recursive: true });
  rejects(/nothing was checked/);
});
