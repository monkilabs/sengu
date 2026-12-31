// A gate is tested with changes it must reject. Run it with: npm test
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';

const script = join(import.meta.dirname, 'check.mts');
const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const by = ['--model', 'vendor/model-5', '--tool', 'agent@3', '--tests-by', 'vendor/model-7'];
let root: string;

const put = (path: string, text: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
};
const run = (...args: string[]) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8' });
  return { status, text: stdout + stderr };
};
const spec = (id: string, prefix: string, more = '', risk = 'standard') => `---\nid: ${id}\nrisk: ${risk}\n---\n\n## Purpose\n\nSomebody needs ${id}.\n\n## Requirements\n\n- ${prefix}-1  When asked, it answers.\n${more}`;
const manifest = (exceptions = ' []', rebuild = `{ unit: shop.cart, date: ${day(-3)}, passed: true }`) =>
  put('manifest.yaml', `manifesto: "0.5"  # version\nlast_rebuild: ${rebuild}\nexceptions:${exceptions}\n`);
const exception = (rule: number | string, until: string) => `\n  - rule: ${rule}\n    owner: jana\n    reason: >-\n      It takes: two\n      lines.\n    until: ${until}`;
const rejects = (pattern: RegExp) => {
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
  passes();
  const text = readFileSync(join(root, 'manifest.yaml'), 'utf8');
  put('apps/web/src/readme.md', '');
  put('manifest.yaml', `code: [src, apps/web/src]\n${text}`);
  rejects(/Rule 4 .*src\/lost\/helper\.ts/);
  put('src/lost/SPEC.md', '---\nid: shop.lost\nrisk: low\n---\n\n## Purpose\n\nTo help.\n');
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
  rejects(/Rule 8 .*shop\.cart: one session wrote the code and its tests.*record --tests-by <maker\/model> shop\.cart/);
  manifest(exception(8, day(30)));
  assert.match(passes(), /and 1 under an exception/);
  manifest();
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '', 'low'));
  run('record');
  rejects(/Rule 8 .*shop\.cart: one session wrote the code and its tests.*record --tests-by <maker\/model> shop\.cart/);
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
  const record = (coder: string, tester: string) => run('record', '--model', coder, '--tool', 'editor', '--rebuilt', '--tests-by', tester, '--reviewed-by', tester, 'shop.cart');
  record('person/jana', 'person/petr');
  passes();
  record('person/jana', 'person/jana');
  rejects(/Rule 8 .*another family/);
  record('unknown', 'unknown');
  rejects(/Rule 8 .*another family/);
});

test('rule 2: only a low-risk unit, or one with a shared spec, can do without requirements', () => {
  put('src/limits/SPEC.md', '---\nid: shop.limits\nrisk: standard\n---\n\n## Purpose\n\nTo slow down.\n');
  run('record', ...by, 'shop.limits');
  rejects(/Rule 2 .*shop\.limits: has no requirement/);
  put('src/limits/SPEC.md', '---\nid: shop.limits\nrisk: standard\nshared: specs/rate-limit@1.2.0\n---\n\n## Purpose\n\nTo slow down.\n');
  run('record', 'shop.limits');
  passes();
});

test('in a Git repository only ignored files are left out, whatever their folder is called', () => {
  const git = (...args: string[]) => assert.equal(spawnSync('git', args, { cwd: root }).status, 0);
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

/** A second unit, and a way to say what each one uses. */
const unit = (path: string, id: string, { uses = [], risk = 'low', purpose = `Somebody needs ${id}.`, code = 'export {};\n' }: { uses?: string[]; risk?: string; purpose?: string; code?: string } = {}) => {
  put(`${path}/SPEC.md`, `---\nid: ${id}\nrisk: ${risk}\ndepends_on: [${uses.join(', ')}]\n---\n\n## Purpose\n\n${purpose}\n`);
  put(`${path}/src/index.ts`, code);
};
const recorded = () => assert.equal(run('record', ...by).status, 0);

test('rule 4: a unit has an ID of its own, and says what it is for', () => {
  unit('src/pay', 'shop.pay');
  recorded();
  passes();
  unit('src/pay', 'shop.cart');
  rejects(/Rule 4 .*shop\.cart: .*src\/cart, src\/pay/);
  unit('src/pay', '@shop.pay-2');
  recorded();
  passes();
  put('src/pay/SPEC.md', '---\nrisk: low\n---\n\n## Purpose\n\nTo pay.\n');
  rejects(/Rule 4 .*src\/pay: needs an ID/);
  put('src/pay/SPEC.md', '---\nid: shop pay\nrisk: low\n---\n\n## Purpose\n\nTo pay.\n');
  rejects(/Rule 4 .*needs an ID/);
  for (const purpose of ['', 'One sentence: who needs this, and what they can do with it.']) {
    unit('src/pay', 'shop.pay', { purpose });
    rejects(/Rule 4 .*shop\.pay: .*what it is for/);
  }
});

test('an ID in the text of a spec is not the ID of the unit', () => {
  put('src/pay/SPEC.md', '# Pay\n\nid: shop.pay\nrisk: low\n\n## Purpose\n\nTo pay.\n');
  rejects(/Rule 4 .*src\/pay: needs an ID/);
});

test('rule 4: a spec names only units that exist, and not itself', () => {
  unit('src/pay', 'shop.pay', { uses: ['shop.cart'] });
  recorded();
  passes();
  unit('src/pay', 'shop.pay', { uses: ['shop.basket'] });
  rejects(/Rule 4 .*shop\.pay: .*shop\.basket, which is no unit/);
  unit('src/pay', 'shop.pay', { uses: ['shop.pay'] });
  rejects(/Rule 4 .*shop\.pay: .*itself/);
  put('src/pay/SPEC.md', '---\nid: shop.pay\nrisk: low\ndepends_on:   # more than one line\n  - "shop.cart"\n  - shop.basket  # gone\nowner: jana\n---\n\n## Purpose\n\nTo pay.\n');
  const { text } = run();
  assert.match(text, /shop\.basket, which is no unit/);
  assert.doesNotMatch(text, /shop\.cart, which is no unit/);
});

test('rule 4: units that use each other in a circle', () => {
  unit('src/a', 'shop.a', { uses: ['shop.b'] });
  unit('src/b', 'shop.b', { uses: ['shop.c'] });
  unit('src/c', 'shop.c', { uses: ['shop.a'] });
  unit('src/d', 'shop.d', { uses: ['shop.a'] });
  recorded();
  const { status, text } = run();
  assert.equal(status, 1);
  assert.equal(text.match(/in a circle/g)?.length, 3, text);
  assert.doesNotMatch(text, /shop\.d: /);
  unit('src/c', 'shop.c');
  recorded();
  passes();
});

test('rule 4: the code uses a unit that its spec does not name', () => {
  const uses = (code: string, path = 'src/pay') => {
    unit(path, 'shop.pay', { code });
    recorded();
    return run().text;
  };
  const found = /Rule 4 .*shop\.pay: uses shop\.cart in src\/pay\/src\/index\.ts/;
  assert.match(uses("import { cart } from '../../cart/contract';\n"), found);
  assert.match(uses("import type { Cart } from '../../cart/contract';\n"), found);
  assert.match(uses("export * from '../../cart';\n"), found);
  assert.match(uses("import {\n  cart,\n} from '../../cart/src/cart';\n"), found);
  assert.match(uses("const cart = await import('../../cart/contract');\n"), found);
  assert.match(uses("const cart = require('../../cart/contract');\n"), found);
  assert.match(uses("import '../../cart/src/cart';\n"), found);
  for (const harmless of ["import fs from 'node:fs';\n", "import { x } from './x';\n", "// import { cart } from '../../cart/contract';\n", "import { x } from '../../cartoon/x';\n"])
    assert.doesNotMatch(uses(harmless), /shop\.pay: uses/, harmless);
  unit('src/pay', 'shop.pay', { uses: ['shop.cart'], code: "import { cart } from '../../cart/contract';\n" });
  recorded();
  passes();
});

test('rule 4: tests may use what their unit does not', () => {
  unit('src/pay', 'shop.pay');
  put('src/pay/src/index.test.ts', "import { cart } from '../../cart/contract';\n");
  put('src/pay/acceptance/pay.test.ts', "import { cart } from '../../cart/contract';\n");
  recorded();
  passes();
});

test('rule 4: a short name for a folder is followed, wherever it is written down', () => {
  put('tsconfig.base.json', '{\n  // short names\n  "compilerOptions": { "baseUrl": ".", "paths": { "@cart": ["src/cart/src/cart.ts"], "@cart/*": ["src/cart/src/*"], }, },\n}\n');
  unit('src/pay', 'shop.pay', { code: "import { cart } from '@cart';\n" });
  recorded();
  rejects(/shop\.pay: uses shop\.cart/);
  unit('src/pay', 'shop.pay', { code: "import { cart } from '@cart/cart';\n" });
  recorded();
  rejects(/shop\.pay: uses shop\.cart/);
  // The names can come from a file that another one extends, and they count from the place of that file.
  rmSync(join(root, 'tsconfig.base.json'));
  put('config/tsconfig.json', '{ "compilerOptions": { "paths": { "~cart/*": ["../src/cart/*"] } } }\n');
  put('src/pay/tsconfig.json', '{ "extends": "../../config/tsconfig.json" }\n');
  unit('src/pay', 'shop.pay', { code: "import { cart } from '~cart/contract';\n" });
  recorded();
  rejects(/shop\.pay: uses shop\.cart/);
});

test('rule 4: a package of the same repository is followed by its name', () => {
  put('src/cart/package.json', '{ "name": "@shop/cart" }\n');
  unit('src/pay', 'shop.pay', { code: "import { cart } from '@shop/cart/contract';\n" });
  recorded();
  rejects(/shop\.pay: uses shop\.cart/);
  unit('src/pay', 'shop.pay', { code: "import { cart } from '@shop/cartoon';\n" });
  recorded();
  passes();
});

test('rule 4: what an outer unit imports from an inner one counts too', () => {
  unit('src', 'shop.start', { code: "import { cart } from '../cart/contract';\n" });
  recorded();
  rejects(/shop\.start: uses shop\.cart/);
  unit('src', 'shop.start', { uses: ['shop.cart'], code: "import { cart } from '../cart/contract';\n" });
  recorded();
  passes();
});

test('rule 7: an exception names units that exist', () => {
  manifest(`${exception(8, day(30))}\n    units: [shop.cart, shop.gone]`);
  rejects(/Rule 7 .*shop\.gone/);
  manifest(`${exception(4, day(30))}\n    units: [shop.cart, src/cart/src/cart.ts]`);
  passes();
});

test('the code of a unit is what a rebuild deletes, and never a unit inside it', () => {
  unit('src/cart/src/discount', 'shop.discount');
  put('src/cart/content/en.json', '{}\n');
  put('src/cart/migrations/1.sql', 'select 1;\n');
  put('src/cart/src/[slug] page.ts', 'export {};\n');
  recorded();
  const { status, stdout } = spawnSync(process.execPath, [script, 'code', 'shop.cart'], { cwd: root, encoding: 'utf8' });
  assert.equal(status, 0);
  assert.deepEqual(stdout.trim().split('\n').sort(), ['src/cart/src/[slug] page.ts', 'src/cart/src/cart.ts']);
  assert.equal(run('code').status, 1);
  assert.equal(run('code', 'shop.gone').status, 1);
  assert.equal(run('code', 'shop.cart', 'shop.discount').status, 1);
});

test('the list says what every unit is for, what it uses and who uses it', () => {
  put('src/cart/SPEC.md', '---\nid: shop.cart\nrisk: standard\n---\n\n## Purpose\n\nA buyer collects [things](../../x.md) | and\nkeeps them. More words that nobody needs here.\n\n## Requirements\n\n- CART-1  When asked, it answers.\n');
  unit('src/pay', 'shop.pay', { uses: ['shop.cart', 'mail.send'] });
  unit('lib/mail', 'mail.send');
  put('docs/flows/checkout.md', '# From the cart to the receipt\n');
  recorded();
  assert.equal(run('list', '--write').status, 0);
  const list = readFileSync(join(root, 'docs/units.md'), 'utf8');
  assert.match(list, /3 units/);
  assert.match(list, /^## mail$/m);
  assert.match(list, /^## shop$/m);
  assert.match(list, /\| \[shop\.cart\]\(\.\.\/src\/cart\/SPEC\.md\) \| A buyer collects things \\\| and keeps them\. \| standard \| \| shop\.pay \|/);
  assert.match(list, /\| \[shop\.pay\]\(\.\.\/src\/pay\/SPEC\.md\) \| Somebody needs shop\.pay\. \| low \| mail\.send, shop\.cart \| \|/);
  assert.match(list, /shop.*-->.*mail/s);
  assert.match(list, /\[From the cart to the receipt\]\(flows\/checkout\.md\)/);
  passes();
});

test('rule 6: a list that is out of date, whatever a formatter did to its table', () => {
  unit('src/pay', 'shop.pay');
  recorded();
  run('list', '--write');
  const file = join(root, 'docs/units.md');
  const list = readFileSync(file, 'utf8');
  writeFileSync(file, list.replaceAll(' | ', '   | ').replaceAll('---', '--------').replaceAll('\n', '\r\n'));
  passes();
  unit('src/pay', 'shop.pay', { purpose: 'Somebody pays.' });
  recorded();
  rejects(/Rule 6 .*docs\/units\.md: .*out of date/);
  run('list', '--write');
  passes();
});

test('rule 6: more than five units need a list, and fewer can do without', () => {
  for (const name of ['a', 'b', 'c', 'd']) unit(`src/${name}`, `shop.${name}`);
  recorded();
  passes();
  unit('src/e', 'shop.e');
  recorded();
  rejects(/Rule 6 .*docs\/units\.md: is missing/);
  run('list', '--write');
  passes();
});

test('the list for tools has the same units, with the record of each', () => {
  unit('src/pay', 'shop.pay', { uses: ['shop.cart'] });
  recorded();
  const { status, stdout } = spawnSync(process.execPath, [script, 'list', '--json'], { cwd: root, encoding: 'utf8' });
  assert.equal(status, 0);
  const [cart, pay] = JSON.parse(stdout).units;
  assert.deepEqual([cart.id, cart.folder, cart.risk, cart.used_by, cart.requirements], ['shop.cart', 'src/cart', 'standard', ['shop.pay'], ['CART-1']]);
  assert.deepEqual([pay.uses, pay.record.built.model], [['shop.cart'], 'vendor/model-5']);
  assert.equal(run('list', '--xml').status, 1);
});

test('a list is not written over a mistake that would make it wrong', () => {
  unit('src/pay', 'shop.cart');
  const { status, text } = run('list', '--write');
  assert.equal(status, 1);
  assert.match(text, /shop\.cart/);
});

test('of two short names that fit, the nearest file and then the longest name wins', () => {
  unit('src/tax', 'shop.tax');
  put('tsconfig.json', '{ "compilerOptions": { "paths": { "~/*": ["./src/cart/*"], "~/tax/*": ["./src/tax/*"], "~end/*/index": ["./src/tax/*"] } } }\n');
  const used = (from: string) => {
    unit('src/pay', 'shop.pay', { code: `import { x } from '${from}';\n` });
    return [...run().text.matchAll(/shop\.pay: uses (\S+)/g)].map(([, id]) => id);
  };
  assert.deepEqual(used('~/contract'), ['shop.cart']);
  assert.deepEqual(used('~/tax/src/index'), ['shop.tax']);
  assert.deepEqual(used('~end/src/index'), ['shop.tax']);
  assert.deepEqual(used('~end/src/other'), []);
  assert.deepEqual(used('~other/src'), []);
  put('src/pay/tsconfig.json', '{ "compilerOptions": { "paths": { "~/tax/*": ["../cart/*"] } } }\n');
  assert.deepEqual(used('~/tax/src/index'), ['shop.cart']);
  // A name counts only for files beside and below the file that has it.
  put('src/tax/tsconfig.json', '{ "compilerOptions": { "paths": { "tax-only/*": ["./*"] } } }\n');
  assert.deepEqual(used('tax-only/src'), []);
});

test('settings that cannot be read, or that extend each other, stop nothing', () => {
  put('tsconfig.json', '{ "extends": "./tsconfig.base.json" }\n');
  put('tsconfig.base.json', '{ "extends": ["./tsconfig", "./gone.json", "@shop/settings"] }\n');
  put('src/pay/tsconfig.json', 'not JSON\n');
  unit('src/pay', 'shop.pay', { code: "import { x } from '@cart';\n" });
  recorded();
  passes();
});

test('a package with several units does not say which one is meant, so nothing is claimed', () => {
  put('src/lib/package.json', '{ "name": "lib" }\n');
  unit('src/lib/one', 'lib.one');
  unit('src/pay', 'shop.pay', { code: "import { x } from 'lib/one';\n" });
  recorded();
  rejects(/shop\.pay: uses lib\.one/);
  unit('src/lib/two', 'lib.two');
  recorded();
  passes();
  // A package inside a unit belongs to it.
  put('src/cart/src/deep/package.json', '{ "name": "deep" }\n');
  unit('src/pay', 'shop.pay', { code: "import { x } from 'deep';\n" });
  recorded();
  rejects(/shop\.pay: uses shop\.cart/);
});

const listed = () => {
  assert.equal(run('list', '--write').status, 0);
  return readFileSync(join(root, 'docs/units.md'), 'utf8');
};

test('the list draws the units of one area, or the areas when there are several', () => {
  unit('src/a-last', 'shop.zoo', { uses: ['shop.cart'] });
  unit('src/z-first', 'shop.art');
  const one = listed();
  assert.match(one, /n0\["shop\.art"\]\n  n1\["shop\.cart"\]\n  n2\["shop\.zoo"\]\n  n2 --> n1\n```/);
  assert.deepEqual([...one.matchAll(/^\| \[([\w.]+)/gm)].map(([, id]) => id), ['shop.art', 'shop.cart', 'shop.zoo']);
  assert.deepEqual(JSON.parse(run('list', '--json').text).units.map(({ id }: { id: string }) => id), ['shop.art', 'shop.cart', 'shop.zoo']);
  unit('lib/mail', 'mail.send');
  assert.doesNotMatch(listed(), /```mermaid/, 'areas that use nothing of each other need no drawing');
  unit('src/a-last', 'shop.zoo', { uses: ['shop.cart', 'mail.send'] });
  assert.match(listed(), /n0\["mail<br>1 unit"\]\n  n1\["shop<br>3 units"\]\n  n1 --> n0\n```/);
});

test('the list stays readable when a unit has many users, and when there are too many to draw', () => {
  const names = Array.from({ length: 29 }, (_, index) => `u${index + 10}`);
  for (const name of names) unit(`src/${name}`, `shop.${name}`, { uses: name < 'u15' ? ['shop.cart'] : [] });
  const five = listed();
  assert.match(five, /\| shop\.u10, shop\.u11, shop\.u12, shop\.u13, shop\.u14 \|/);
  assert.match(five, /```mermaid/);
  unit('src/u15', 'shop.u15', { uses: ['shop.cart'] });
  assert.match(listed(), /\| 6 units \|/);
  unit('src/u99', 'shop.u99');
  assert.doesNotMatch(listed(), /```mermaid/);
});

test('a link in the list works for any folder name, also for the root of the repository', () => {
  unit('app/(shop)/[slug] #1', 'shop.page');
  unit('.', 'shop.root');
  const list = listed();
  assert.match(list, /\]\(\.\.\/app\/%28shop%29\/%5Bslug%5D%20%231\/SPEC\.md\)/);
  assert.match(list, /\[shop\.root\]\(\.\.\/SPEC\.md\)/);
});

test('no list is written when a unit has no ID, or names one that does not exist', () => {
  put('src/pay/SPEC.md', '---\nrisk: low\n---\n\n## Purpose\n\nTo pay.\n');
  assert.equal(run('list', '--write').status, 1);
  unit('src/pay', 'shop.pay', { uses: ['shop.gone'] });
  assert.equal(run('list', '--write').status, 1);
  unit('src/pay', 'shop.pay', { uses: ['shop.pay'] });
  assert.equal(run('list', '--write').status, 1);
  assert.throws(() => readFileSync(join(root, 'docs/units.md')));
  unit('src/pay', 'shop.pay');
  listed();
});

test('the code of a unit is not listed when two units have its ID', () => {
  unit('src/pay', 'shop.cart');
  assert.equal(run('code', 'shop.cart').status, 1);
});

test('the purpose in the list is the first sentence, wherever that ends', () => {
  const shown = (purpose: string) => {
    unit('src/pay', 'shop.pay', { purpose });
    return /\[shop\.pay\]\([^)]*\) \| (.*?) \| low/.exec(listed())![1];
  };
  assert.equal(shown('To pay with a card, e.g. a blue one, at 2.5 percent. `src/pay.ts` does it.'), 'To pay with a card, e.g. a blue one, at 2.5 percent.');
  assert.equal(shown('Who pays?\nEverybody does.'), 'Who pays?');
  assert.equal(shown('To pay\n\nSomething else.'), 'To pay');
  assert.equal(shown('Zaplatit. Číslo karty nikdo neuvidí.'), 'Zaplatit.');
});

test('a copy says how to call it, and the help and the version need no repository that is in order', () => {
  put('scripts/rules.mts', readFileSync(script, 'utf8'));
  put('src/cart/src/cart.ts', 'export const cart = [1];\n');
  const copy = (...args: string[]) => spawnSync(process.execPath, ['scripts/rules.mts', ...args], { cwd: root, encoding: 'utf8' });
  assert.match(copy().stdout, /shop\.cart: has changed .*Run: node scripts\/rules\.mts record --model <maker\/model> --tool <tool> shop\.cart$/m);
  put('src/cart/unit.json', 'not JSON');
  for (const word of ['--help', '-h', 'help', '--version', '-v']) assert.equal(copy(word).status, 0, word);
});

test('rule 2: a comment and a skipped test are no test', () => {
  const says = (text: string) => {
    put('src/cart/acceptance/cart.test.ts', text);
    run('record', '--tests-by', 'vendor/model-7');
    return run().text;
  };
  for (const text of [
    '// CART-1 to do\n',
    '/*\n * CART-1 to do\n */\n',
    '# CART-1 to do\n',
    "test.skip('CART-1 answers', () => {});\n",
    "it.todo(\n  'CART-1 answers',\n);\n",
    "xit('CART-1 answers', () => {});\n",
    "test('CART-1 answers', { skip: true }, () => {});\n",
    "test('CART-1 answers', { todo: 'later' }, () => {});\n",
    "test('another one', () => {}); // CART-1 comes later\n",
    "/*\nCART-1 to do\n*/\ntest('another one', () => {});\n",
    "describe.skip('money', () => {\n  test('CART-1 answers', () => {});\n});\n",
    "describe('money', { skip: true }, () => {\n  test('CART-1 answers', () => {});\n});\n",
    "test.skip.each([[1, ')']])('CART-1 answers', () => {});\n",
    "const note = 'see CART-1';\n",
    "console.log('CART-1');\n",
    "test('CART-1 answers');\n",
  ])
    assert.match(says(text), /CART-1 has no test in acceptance.*only the title of a test counts/, text);
  for (const text of [
    "test('CART-1 answers', () => {});\n",
    "test.skip('another one', () => {});\ntest('CART-1 answers', () => {});\n",
    "test('CART-1 answers', { timeout: 100 }, () => {});\n",
    "describe.skip('money', () => { test('x', () => {}); });\nit(\n  `CART-1 answers // \\` now`,\n  () => {},\n);\n",
    "test('it\\'s // no comment', () => {}); test(\"CART-1 answers\", () => {});\n",
    "test.each([[1], [2]])('CART-1 answers %i', () => {});\n",
    "for (const [id, text] of [['CART-1', 'answers']]) test(`${id} ${text}`, () => {});\n",
    "Deno.test({ name: 'CART-1 answers', fn() {} });\n",
    "test.skipIf(false)('CART-1 answers', () => {});\n",
  ])
    assert.match(says(text), /Problems: 0/, text);
  rmSync(join(root, 'src/cart/acceptance/cart.test.ts'));
  const inPython = (text: string) => {
    put('src/cart/acceptance/test_cart.py', text);
    run('record', '--tests-by', 'vendor/model-7');
    return run().text;
  };
  assert.match(inPython('def test_it():\n    """CART-1 answers"""\n    assert True\n'), /Problems: 0/);
  assert.match(inPython('def test_it():\n    assert True  # CART-1 comes later\n'), /CART-1 has no test/);
  assert.match(inPython('@pytest.mark.skip(reason="later")\ndef test_it():\n    """CART-1 answers"""\n    assert True\n\n\ndef test_two():\n    assert True\n'), /CART-1 has no test/);
  rmSync(join(root, 'src/cart/acceptance/test_cart.py'));
  put('src/cart/acceptance/notes.md', 'CART-1 is hard to test.\n');
  run('record', '--tests-by', 'vendor/model-7');
  assert.match(run().text, /CART-1 has no test/);
});

test('what it does not know, it says, with what was probably meant', () => {
  for (const [args, said] of [
    [['recrod'], /no command "recrod"\. Did you mean "record"\?/],
    [['lst'], /Did you mean "list"\?/],
    [['record', '--modle', 'x'], /no option --modle\. Did you mean --model\?/],
    [['record', '--model'], /--model needs a value/],
    [['record', '--model', '--tool', 'x'], /--model needs a value/],
    [['--records-after-mrge'], /Did you mean --records-after-merge\?/],
    [['files', 'shop.crat'], /No unit is called shop\.crat\. Did you mean shop\.cart\?/],
    [['files'], /Which unit\? .*files shop\.cart/],
    [['check', 'shop.cart'], /takes no names/],
  ] as [string[], RegExp][]) {
    const { status, text } = run(...args);
    assert.equal(status, 1, args.join(' '));
    assert.match(text, said);
  }
  assert.equal(run('check').status, 0);
});

test('every command explains itself, and every option is in the help', () => {
  assert.match(run('help').text, /init src\/basket/);
  for (const [command, words] of Object.entries({
    check: ['--records-after-merge'],
    init: ['SPEC.md'],
    record: ['--model', '--tool', '--tests-by', '--reviewed-by', '--date', '--rebuilt', '--correct'],
    list: ['--write', '--json'],
    files: ['git'],
  })) {
    const { status, text } = run('help', command);
    assert.equal(status, 0);
    for (const word of words) assert.ok(text.includes(word), `${command} ${word}`);
    assert.equal(run(command, '--help').text, text);
  }
  assert.equal(run('code', '--help').text, run('help', 'files').text);
});

test('a unit can be named by its folder, from anywhere in the project', () => {
  assert.equal(run('files', 'src/cart').text, 'src/cart/src/cart.ts\n');
  assert.equal(run('code', 'shop.cart').text, 'src/cart/src/cart.ts\n');
  spawnSync('git', ['init', '-q'], { cwd: root });
  const inside = (...args: string[]) => spawnSync(process.execPath, [script, ...args], { cwd: join(root, 'src/cart'), encoding: 'utf8' });
  assert.match(inside().stdout, /Problems: 0\./);
  assert.equal(inside('files', '.').stdout, 'src/cart/src/cart.ts\n');
});

test('a record with the wrong author can be corrected, and nothing else looks like a change', () => {
  const file = join(root, 'src/cart/unit.json');
  const now = () => JSON.parse(readFileSync(file, 'utf8'));
  assert.match(run('record', '--model', 'person/jana').text, /Nothing has changed since the last record, so nothing was written\. To correct one/);
  const { status, text } = run('record', '--model', 'person/jana', 'shop.cart');
  assert.equal(status, 1);
  assert.match(text, /hasn't changed since vendor\/model-5 was written down\. If that's wrong, add --correct/);
  assert.equal(now().built.model, 'vendor/model-5');
  assert.equal(run('record', '--correct', '--model', 'person/jana', '--date', '2025-03-01', 'shop.cart').status, 0);
  assert.deepEqual([now().built, now().changed], [{ model: 'person/jana', tool: 'none', date: '2025-03-01' }, null]);
  // After a change, the last author is the one that is corrected.
  put('src/cart/src/cart.ts', 'export const cart = [1];\n');
  run('record', '--model', 'a/1', '--tool', 'agent@3');
  run('record', '--correct', '--model', 'b/1', 'shop.cart');
  assert.deepEqual([now().built.model, now().changed.model, now().changed.tool], ['person/jana', 'b/1', 'agent@3']);
  run('record', '--correct', '--tests-by', 'c/1', 'shop.cart');
  assert.deepEqual([now().changed.model, now().acceptance_tests_by], ['b/1', 'c/1']);
  passes();
  assert.match(run('record', '--correct', '--model', 'b/1').text, /Name the units that you want to correct/);
  assert.equal(run('record', '--correct', '--rebuilt', '--model', 'b/1', 'shop.cart').status, 1);
});

test('a person and an unknown author need no tool, and everything that is missing is asked for at once', () => {
  rmSync(join(root, 'src/cart/unit.json'));
  const { text } = run('record');
  assert.match(text, /who wrote the code of shop\.cart .* and who wrote the acceptance tests of shop\.cart/);
  assert.match(text, /record --model <maker\/model> --tool <tool> --tests-by <maker\/model>/);
  assert.match(run('record', '--model', 'a/1', 'shop.cart').text, /record --model a\/1 --tool <tool> --tests-by <maker\/model> shop\.cart/);
  assert.match(run('record', '--model', 'a/1', '--tests-by', 'b/1').text, /with which tool/);
  assert.equal(run('record', '--model', 'unknown', '--tests-by', 'b/1').status, 0);
  passes();
  assert.match(run('record', '--correct', '--tests-by', 'same session', 'shop.cart').text, /check will stop at shop\.cart/);
});

test('the list is shown, and written only when somebody asks for it', () => {
  const { status, text } = run('list');
  assert.equal(status, 0);
  assert.match(text, /^shop\.cart {2}standard {2}Somebody needs shop\.cart\.$/m);
  assert.equal(existsSync(join(root, 'docs')), false);
  assert.match(run('list', '--write').text, /Wrote docs\/units\.md \(1 unit\)/);
  assert.match(run('list', '--write').text, /is up to date/);
});

test('a record that is no JSON is named, instead of a crash', () => {
  put('src/cart/unit.json', '{');
  rejects(/src\/cart\/unit\.json can't be read/);
});

test('init makes a unit out of code that is there already', () => {
  rmSync(join(root, 'manifest.yaml'));
  put('src/notes/notes.js', 'exports.listNotes = () => [];\n');
  put('src/export/csv.js', "const { listNotes } = require('../notes/notes.js');\nconst { cart } = require('../cart');\n");
  put('src/server.js', "const { toCsv, toText: text } = require('./export/csv.js');\n");
  put('src/page.ts', "import all, { toCsv } from './export/csv';\nimport * as every from './export/csv';\n");
  const { status, text } = run('init', 'src/export');
  assert.equal(status, 0, text);
  assert.match(text, /src\/export is a unit now, called export/);
  assert.match(text, /It uses src\/notes\/notes\.js, which belongs to no unit/);
  assert.match(readFileSync(join(root, 'src/export/SPEC.md'), 'utf8'), /^id: export\nrisk: standard .*\nowner: .+\ndepends_on: \[shop\.cart\]/m);
  const contract = readFileSync(join(root, 'src/export/contract.md'), 'utf8');
  assert.match(contract, /^- `toCsv` of `csv\.js`, used in `src\/page\.ts`, `src\/server\.js`$/m);
  assert.match(contract, /^- `toText` of `csv\.js`, used in `src\/server\.js`$/m);
  assert.match(contract, /^- The default export of `csv\.js`, used in `src\/page\.ts`$/m);
  assert.match(contract, /^- The whole module of `csv\.js`, used in `src\/page\.ts`$/m);
  // The spec that nobody has filled in yet can't pass.
  const { text: said } = run();
  assert.match(said, /Rule 1 .*export: has an open question.*src\/export\/SPEC\.md/);
  assert.match(said, /Rule 4 .*export: doesn't say what it is for/);
  assert.match(said, /Rule 9 .*export: has no unit\.json/);
  assert.match(said, /Rule 2 .*src\/export\/acceptance\/export\.test\.js: still has the test that init wrote/);
  assert.match(said, /Rule 4 .*export: doesn't say what goes in and what comes out of toCsv, .*Write it in src\/export\/contract\.md/);
  assert.doesNotMatch(said, /manifest\.yaml/);
  // The test that it wrote runs, and fails.
  const made = spawnSync(process.execPath, ['src/export/acceptance/export.test.js'], { cwd: root, encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined } });
  assert.equal(made.status, 1);
  assert.match(made.stdout, /Not written yet/);
});

test('init never changes a file, and says why it cannot make a unit', () => {
  const before = readFileSync(join(root, 'manifest.yaml'), 'utf8');
  assert.match(run('init', 'src/cart').text, /is a unit already/);
  assert.match(run('init').text, /Which folder\?/);
  assert.match(run('init', '..').text, /outside of this project/);
  put('src/one.js', '');
  assert.match(run('init', 'src/one.js').text, /is a file, and a unit is a folder/);
  put('src/new/contract.md', 'Ours.\n');
  put('src/uses.js', "import { a } from './new/a.js';\n");
  assert.equal(run('init', 'src/new').status, 0);
  assert.equal(readFileSync(join(root, 'src/new/contract.md'), 'utf8'), 'Ours.\n');
  assert.equal(readFileSync(join(root, 'manifest.yaml'), 'utf8'), before);
});

test('init writes the test for the language and the tool of the project', () => {
  const made = (folder: string, name: string) => {
    const { status, text } = run('init', folder);
    assert.equal(status, 0, text);
    return readFileSync(join(root, folder, 'acceptance', name), 'utf8');
  };
  put('src/typed/a.ts', '1;\n');
  assert.match(made('src/typed', 'typed.test.ts'), /import \{ test \} from 'node:test'/);
  put('package.json', '{ "devDependencies": { "vitest": "4" } }');
  assert.match(made('src/later', 'later.test.ts'), /import \{ test \} from 'vitest'/);
  put('package.json', '{ "devDependencies": { "jest": "30" } }');
  assert.doesNotMatch(made('src/jested', 'jested.test.ts'), /import/);
  put('src/snake/a.py', '');
  assert.match(made('src/snake', 'test_snake.py'), /def test_.*"""SNA-1/s);
  put('src/rust/a.rs', '');
  rmSync(join(root, 'src/cart'), { recursive: true });
});

test('init finds an ID and a prefix that nobody has', () => {
  const start = (folder: string) => {
    assert.equal(run('init', folder).status, 0, folder);
    const text = readFileSync(join(root, folder, 'SPEC.md'), 'utf8');
    return [/^id: (.+)$/m.exec(text)![1], /^- (\w+)-1/m.exec(text)![1]];
  };
  assert.deepEqual(start('src/shop/basket'), ['shop.basket', 'BAS']);
  assert.deepEqual(start('apps/shop/basket'), ['apps.shop.basket', 'BASK']);
  assert.deepEqual(start('src/shop/cart'), ['src.shop.cart', 'CAR']);
  assert.deepEqual(start('features/password-reset'), ['password-reset', 'PAS']);
  assert.deepEqual(start('src/v2'), ['v2', 'V2']);
  assert.deepEqual(start('lib/a/b/v2'), ['b.v2', 'V22']);
});

test('nothing is set up yet, so it says how to start', () => {
  rmSync(join(root, 'src'), { recursive: true });
  rmSync(join(root, 'manifest.yaml'));
  for (const command of ['check', 'list', 'record']) {
    const { status, text } = run(command);
    assert.equal(status, 1);
    assert.match(text, /Start with one folder: .* init src\/basket/);
  }
});

test('rule 2: a requirement counts however its line is written, and one that nobody could test is named', () => {
  for (const line of ['- **CART-2** Is empty at first.', '* CART-2 Is empty at first.', '1. CART-2 Is empty at first.', '  - CART-2  Is empty at first.', '| CART-2 | Is empty at first. |', '- `CART-2` Is empty at first.']) {
    put('src/cart/SPEC.md', spec('shop.cart', 'CART', `${line}\n`));
    rejects(/Rule 2 .*CART-2 has no test in acceptance/);
  }
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '- When it is empty, it says so.\n  - with a picture\n'));
  rejects(/Rule 2 .*shop\.cart: has a requirement without an ID: "- When it is empty, it says so\."\. Start it with one/);
  assert.doesNotMatch(run().text, /with a picture/);
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '- cart-2  Is empty at first.\n'));
  rejects(/Rule 2 .*requirement without an ID: "- cart-2/);
  put('src/cart/acceptance/more.test.ts', "test('CART-2', () => {});\n");
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '- CART-2\n'));
  rejects(/Rule 2 .*CART-2 says nothing/);
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '- CART-2  When …, the system …\n'));
  rejects(/Rule 2 .*CART-2 is still the sentence from the template/);
  put('src/cart/SPEC.md', `${spec('shop.cart', 'CART', '- CART-2  Is empty at first.\n')}\n## Not covered\n\n- Anything about taxes.\n`);
  run('record', '--tests-by', 'b/1');
  passes();
});

test('rule 4: a unit that others use needs a contract, and one in plain words names what they use', () => {
  put('src/shop.js', "import { total, add as plus } from './cart/src/cart';\n");
  passes();
  rmSync(join(root, 'src/cart/contract.ts'));
  run('record');
  rejects(/Rule 4 .*shop\.cart: has no contract, and src\/shop\.js uses total\. Write into src\/cart\/contract\.md/);
  put('src/cart/contract.md', '- `total` of `src/cart.ts`\n- `adder`\n');
  run('record');
  rejects(/Rule 4 .*shop\.cart: doesn't name add in its contract, and src\/shop\.js uses it/);
  put('src/cart/contract.md', '- `total` of `src/cart.ts`\n- `add(cart, item)`\n');
  run('record');
  passes();
  // Wiring that nobody has to rebuild needs none.
  rmSync(join(root, 'src/cart/contract.md'));
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '', 'low'));
  run('record');
  passes();
});

test('rule 7: what is mistyped in manifest.yaml is named', () => {
  const says = (text: string, pattern: RegExp) => {
    put('manifest.yaml', text);
    rejects(pattern);
  };
  says('code: [srcc]\nexceptions: []\n', /Rule 7 .*names the folder srcc under "code", which doesn't exist/);
  says('exceptions\n  - rule: 9\n', /Rule 7 .*a line that is no setting: "exceptions"/);
  says('exeptions: []\n', /Rule 7 .*a setting "exeptions"\. Did you mean "exceptions"\?/);
  says(`exceptions:${exception(99, day(3))}\n`, /Rule 7 .*is for rule 99, and there are 14/);
  says('last_rebuild: { unit: shop.cart, date: 28.12.2026 }\n', /Rule 7 .*last_rebuild without a day/);
  says('last_rebuild: { unit: shop.crat, date: 2026-12-28 }\n', /Rule 7 .*Did you mean shop\.cart\?/);
  says('last_rebuild: { unit: shop.gone, date: 2026-12-28 }\n', /Rule 7 .*no unit is called that\. If it has gone since, leave out its name/);
  says(`last_rebuild: { unit: shop.cart, date: ${day(40)} }\n`, /Rule 7 .*which is still to come/);
  // A mistyped name in an exception must not make it one for the whole project.
  const mistyped = (lines: string) => `exceptions:\n  - rule: 9\n    owner: jana\n${lines}`;
  says(mistyped('    reason: Later.\n    unit: [shop.other]\n    until: 2099-01-01\n'), /exception 1: has "unit", which is nothing that an exception can say\. Did you mean "units"\? Until that is right, it excuses nothing/);
  says(mistyped('    reason: Later.\n    until: 2099-01-01\n    unit: [shop.other]\n'), /Did you mean "units"\?/);
  says('exceptions: [{ rule: 9, owner: jana, reason: Later, until: 2099-01-01 }]\n', /has its exceptions on one line/);
  says('apiVersion: v1\nkind: Pod\n', /has none of Sengu's settings, only apiVersion, kind/);
  put('manifest.yaml', mistyped('    reason: >\n      Later, because\n      unit: this is text\n    until: 2099-01-01\n'));
  passes();
  put('manifest.yaml', 'last_rebuild: { date: 2026-12-28 }\nour_own_gate: 3\nexceptions:\n- rule: 9\n  owner: jana\n  reason: Later.\n  until: 2099-01-01\n');
  passes();
});

test('the record says what is true: an exception, a rebuild, and a folder without code', () => {
  const file = join(root, 'src/cart/unit.json');
  manifest(exception(8, day(30)));
  assert.doesNotMatch(run('record', '--tests-by', 'same session', 'shop.cart').text, /will stop/);
  // The tests came from the session that wrote the old code, so somebody else wrote the new one.
  const { text } = run('record', '--rebuilt', '--model', 'a/1', '--tool', 'agent@3', 'shop.cart');
  assert.match(text, /built by a\/1, tests by vendor\/model-5/);
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).acceptance_tests_by, 'vendor/model-5');
  rmSync(join(root, 'src/cart/src'), { recursive: true });
  assert.match(run('record').text, /shop\.cart: no code in its folder/);
  assert.match(passes(), /Without any code in its folder: shop\.cart\./);
  assert.match(run('record', '--tests-by', 'b/1').text, /To say who checked the tests of a unit, name it: .*record --tests-by b\/1 shop\.cart/);
  assert.match(run('record', '--correct', '--tests-by', 'me', 'shop.cart').text, /--tests-by me doesn't say who that is/);
});

test('init takes the test runner from what "npm test" runs, and says when the folder is new', () => {
  put('package.json', '{ "scripts": { "test": "node --test" }, "devDependencies": { "vitest": "4" } }');
  assert.match(run('init', 'src/later').text, /src\/later is a new folder, and a unit now/);
  assert.match(readFileSync(join(root, 'src/later/acceptance/later.test.ts'), 'utf8'), /from 'node:test'/);
  assert.match(run('src/cart').text, /There is no command "src\/cart"\. To make it a unit: .* init src\/cart/);
});

test('rule 1: a question counts in other words too, where a requirement or the purpose should stand', () => {
  for (const line of ['CART-2  TODO: how many?', 'CART-2  Holds ??? things.', 'CART-2  Open: how many?', 'CART-2  At most TBD things.']) {
    put('src/cart/SPEC.md', spec('shop.cart', 'CART', `- ${line}\n`));
    rejects(/Rule 1 .*shop\.cart: has an open question/);
  }
  put('src/cart/SPEC.md', spec('shop.cart', 'CART').replace('Somebody needs shop.cart.', 'TODO'));
  rejects(/Rule 4 .*shop\.cart: doesn't say what it is for/);
  put('src/cart/SPEC.md', `${spec('shop.cart', 'CART')}\n## Why\n\nThe TODO list of 2024 asked for it.\n`);
  run('record');
  passes();
});

test('rule 4: of a module that is taken whole, the contract names what is used of it', () => {
  rmSync(join(root, 'src/cart/contract.ts'));
  put('src/cart/contract.md', '- `total(cart)` returns cents.\n');
  put('src/shop.js', "import * as cart from './cart/src/cart';\ncart.total([]);\n");
  run('record');
  passes();
  put('src/shop.js', "import * as cart from './cart/src/cart';\ncart.total([]);\ncart.empty();\n");
  rejects(/Rule 4 .*doesn't name empty in its contract/);
  put('src/shop.js', "const cart = await import('./cart/src/cart');\ncart?.empty();\nnew Other().cart.total();\n");
  rejects(/Rule 4 .*doesn't name empty in its contract/);
  // The name of the file in the path is no use of the variable that is called like it.
  for (const line of ["import * as cart from './cart/src/cart.js';", "const cart = require('./cart/src/cart.js');"]) {
    put('src/shop.js', `${line}\ncart.total([]);\n`);
    passes();
  }
  put('src/cart/contract.md', '\n');
  rejects(/Rule 4 .*shop\.cart: has an empty contract, and src\/shop\.js uses total/);
  rmSync(join(root, 'src/cart/contract.md'));
  put('src/cart/contract.ts', '// Later.\n');
  rejects(/Rule 4 .*shop\.cart: has an empty contract/);
});

test('rule 8: tests by nobody knows whom prove nothing', () => {
  run('record', '--tests-by', 'unknown', 'shop.cart');
  rejects(/Rule 8 .*shop\.cart: has tests by nobody knows whom/);
});

test('the record points at the tests when a requirement has changed and they have not', () => {
  const git = (...args: string[]) => assert.equal(spawnSync('git', ['-c', 'user.name=a', '-c', 'user.email=a@example.com', ...args], { cwd: root }).status, 0);
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '- CART-2  Holds 10 things.\n'));
  put('src/cart/acceptance/two.test.ts', "test('CART-2', () => {});\n");
  run('record', '--tests-by', 'b/1');
  git('init', '-q');
  git('add', '-A');
  git('commit', '-qm', 'one');
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '- CART-2  Holds 20 things.\n'));
  assert.match(run('record').text, /CART-2 of shop\.cart has changed, and no test has\. Look at the tests/);
  put('src/cart/SPEC.md', spec('shop.cart', 'CART', '- CART-2  Holds 30 things.\n'));
  put('src/cart/acceptance/two.test.ts', "test('CART-2 holds 30', () => {});\n");
  assert.doesNotMatch(run('record', '--tests-by', 'b/1').text, /Look at the tests/);
});

test('a command that it prints can be copied', () => {
  assert.match(run('record', '--tests-by', 'same session').text, /record --tests-by "same session" shop\.cart/);
  // It keeps what was typed already: without --rebuilt, the new code would go down as a change of the old.
  put('src/cart/acceptance/more.test.ts', "test('CART-1 answers twice', () => {});\n");
  assert.match(run('record', '--rebuilt', '--model', 'vendor/model-8', '--tool', 'agent@4', 'shop.cart').text, /record --rebuilt --model vendor\/model-8 --tool agent@4 --tests-by <maker\/model> shop\.cart\n/);
  put('src/pay/SPEC.md', spec('shop.pay', 'PAY'));
  put('src/pay/src/pay.ts', 'export const pay = 1;\n');
  assert.match(run('record', '--date', '2025-03-01', '--model', 'unknown', 'shop.pay').text, /record --date 2025-03-01 --model unknown --tool unknown --tests-by <maker\/model> shop\.pay\n/);
});
