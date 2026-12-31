// Fails when the package would ship something else than npm has under the same version. A new README is no reason
// for a new version: it goes out with the next one.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const folder = join(import.meta.dirname, '..', 'templates');
const { name, version } = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'));
const { status } = await fetch(`https://registry.npmjs.org/${name.replace('/', '%2f')}/${version}`);
if (status === 404) {
  console.log(`${name} ${version} is new.`);
  process.exit(0);
}
if (status !== 200) throw new Error(`npm answered ${status}`);

const contents = (what: string): Record<string, string> => {
  const dir = mkdtempSync(join(tmpdir(), 'pack-'));
  try {
    // Packing builds check.mjs, and what the build prints must not get into the JSON.
    const [{ filename }] = JSON.parse(execFileSync('npm', ['pack', what, '--json', '--foreground-scripts=false', '--pack-destination', dir], { cwd: folder, encoding: 'utf8' }));
    execFileSync('tar', ['-xzf', filename], { cwd: dir });
    return Object.fromEntries(readdirSync(join(dir, 'package'), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name !== 'README.md')
      .map((entry) => join(entry.parentPath, entry.name))
      .map((file) => [file.slice(dir.length), readFileSync(file, 'utf8')]));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};
const [here, there] = [contents('.'), contents(`${name}@${version}`)];
const changed = [...new Set([...Object.keys(here), ...Object.keys(there)])].filter((file) => here[file] !== there[file]);
if (changed.length) {
  console.error(`npm has ${name} ${version} with other contents: ${changed.join(', ')}. Raise the version in templates/package.json and in check.mts.`);
  process.exit(1);
}
console.log(`npm has ${name} ${version} already, with the same contents.`);
