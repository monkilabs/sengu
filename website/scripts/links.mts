// Every link and anchor in the built site leads somewhere, as a browser at the site's address would follow it. A
// link to this repository on GitHub has to name a file that is here, and so does the preview picture.
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dist = resolve(import.meta.dirname, '../dist');
const repository = resolve(import.meta.dirname, '../..');
const site = 'https://monkilabs.github.io';
const base = '/sengu/';
const onGitHub = /^https:\/\/github\.com\/monkilabs\/sengu\/(?:blob|tree)\/main\/([^#]*)/;

const pages = globSync('**/*.html', { cwd: dist });
const idsOf = (file: string) => new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id));
/** The file that GitHub Pages answers with. */
function served(pathname: string): string | undefined {
  const file = join(dist, decodeURI(pathname).slice(base.length));
  return [file, join(file, 'index.html')].find((path) => existsSync(path) && statSync(path).isFile());
}

const broken: string[] = [];
let count = 0;
for (const page of pages) {
  const at = new URL(base + page.replace(/index\.html$/, ''), site);
  for (const [, address] of readFileSync(join(dist, page), 'utf8').matchAll(/<(?:a|link|img|script|use|meta)\s[^>]*?(?:(?:href|src)="|content="(?=https:))([^"]+)"/g)) {
    const target = new URL(address.replaceAll('&amp;', '&'), at);
    const file = onGitHub.exec(target.href)?.[1];
    count++;
    if (file !== undefined) {
      if (!existsSync(join(repository, decodeURI(file)))) broken.push(`${page}: ${address} names no file of this repository`);
    } else if (target.origin === site) {
      const found = target.pathname.startsWith(base) ? served(target.pathname) : undefined;
      if (!found) broken.push(`${page}: ${address} has no page`);
      else if (target.hash && !idsOf(found).has(decodeURIComponent(target.hash.slice(1)))) broken.push(`${page}: ${address} has no such heading`);
    }
  }
}
for (const line of broken) console.error(line);
console.log(`${count} links on ${pages.length} pages, ${broken.length} broken.`);
if (broken.length > 0 || pages.length === 0) process.exit(1);
