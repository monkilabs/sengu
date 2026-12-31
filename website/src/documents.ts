// The documents of the repository, as this site shows them. Nothing here repeats what they say: the pages are the
// documents, and the front page takes its parts out of them. A part that is no longer there stops the build.
import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri';
import katex from 'katex';
import manifesto from '../../MANIFESTO.md?raw';
import readme from '../../README.md?raw';
import scenarios from '../../SCENARIOS.md?raw';
import start from '../../START.md?raw';
import why from '../../WHY.md?raw';
import { REPO, url } from './url.ts';

/** The documents that are pages here, in reading order. The others stay on GitHub. */
export const pages = [
  { path: 'manifesto/', file: 'MANIFESTO.md', name: 'Manifesto', text: manifesto },
  { path: 'start/', file: 'START.md', name: 'Your first unit', text: start },
  { path: 'why/', file: 'WHY.md', name: 'Why', text: why },
  { path: 'scenarios/', file: 'SCENARIOS.md', name: 'Stories', text: scenarios },
];

function missing(what: string): never {
  throw new Error(`The site shows ${what}, which is no longer in the documents. Change src/documents.ts, or the page that asks for it.`);
}

/** Leaves blocks of code alone, and gives everything between them to `change`. */
const outsideCode = (text: string, change: (prose: string) => string) =>
  text.split(/(^ *```[\s\S]*?^ *```$)/m).map((part, i) => (i % 2 ? part : change(part))).join('');

/** Where a link in the document leads from here: to a page of this site, or to the file on GitHub. */
function address(target: string): string {
  if (/^(https?:|mailto:|#)/.test(target)) return target;
  const [file, heading] = target.split('#');
  const anchor = heading ? `#${heading}` : '';
  if (file === 'README.md') return url() + anchor;
  const page = pages.find((other) => other.file === file);
  return page ? url(page.path) + anchor : `${REPO}/${file.endsWith('/') ? 'tree' : 'blob'}/main/${file}${anchor}`;
}

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * GitHub draws the manifesto's diagram from Mermaid. Here it's a list of the same steps, each with where it leads
 * next, because that can be read on a phone and by a screen reader, and needs no script.
 */
function flow(source: string): string {
  const steps = new Map<string, { title: string; note: string; next: string[] }>();
  const links: { from: string; to: string; when: string }[] = [];
  let group = '';
  for (const line of source.split('\n').map((text) => text.trim()).filter(Boolean)) {
    const name = (text: string) => text.replace(/<\/?b>/g, '').split('<br/>');
    const opened = /^subgraph (\w+)\["(.+)"\]$/.exec(line);
    if (opened) {
      const [title, note] = opened[2].split(': ');
      steps.set((group = opened[1]), { title, note, next: [] });
    } else if (line === 'end') group = '';
    else if (group && line.includes('["')) steps.get(group)!.note = [...line.matchAll(/\["([^"]+)"\]/g)].map(([, part]) => part).join(', ');
    else if (/^\w+\["/.test(line)) {
      const [, id, text] = /^(\w+)\["(.+)"\]$/.exec(line) ?? missing(`the step ${line}`);
      const [title, note = ''] = name(text);
      steps.set(id, { title, note, next: [] });
    } else if (line.includes('-->')) {
      const parts = line.split(/\s*(-- "[^"]+" -->|-->)\s*/);
      for (let i = 0; i + 2 < parts.length; i += 2) links.push({ from: parts[i], to: parts[i + 2], when: /"(.+)"/.exec(parts[i + 1])?.[1] ?? '' });
    } else if (!/^(flowchart|direction) /.test(line)) missing(`a diagram without the line "${line}"`);
  }
  for (const { from, to, when } of links) (steps.get(from) ?? missing(`the step ${from}`)).next.push(`${when ? `<i>${escape(when)}:</i> ` : ''}${escape((steps.get(to) ?? missing(`the step ${to}`)).title)}`);
  const items = [...steps.values()].map(({ title, note, next }) => `<li><b>${escape(title)}</b><span>${escape(note)}</span><ul>${next.map((to) => `<li>${to}</li>`).join('')}</ul></li>`);
  return `<ol class="flow">${items.join('')}</ol>`;
}

const formula = (source: string) => `<div class="formula">${katex.renderToString(source, { displayMode: true, output: 'mathml' })}</div>`;

const markdown = await createSatteriMarkdownProcessor({ syntaxHighlight: false });

/** A text of the repository as HTML, with its headings. */
export async function render(text: string) {
  const drawn = text
    .replace(/^```mermaid\n([\s\S]*?)^```$/gm, (_, source) => flow(source))
    .replace(/^```math\n([\s\S]*?)^```$/gm, (_, source) => formula(source));
  const linked = outsideCode(drawn, (prose) => prose.replace(/\]\(([^)\s]+)\)/g, (_, target) => `](${address(target)})`));
  const { code, metadata } = await markdown.render(linked);
  const html = code.replace(/<table>[\s\S]*?<\/table>/g, (table) => {
    // A table whose first column has no title is one with a heading in front of every row.
    const named = /<th[^>]*><\/th>/.test(table) ? table.replace(/(<tr>\s*)<td>([\s\S]*?)<\/td>/g, '$1<th scope="row">$2</th>') : table;
    return `<div class="table" tabindex="0">${named}</div>`;
  });
  return { html, headings: metadata.headings };
}

/** The same without the paragraph around it, for a text that is one. */
export const line = async (text: string) => (await render(text)).html.trim().replace(/^<p>([\s\S]*)<\/p>$/, '$1');

/** The title and the first paragraph, without any Markdown. */
export function summary(text: string) {
  const [title, first] = text.split('\n\n').map((part) => part.replace(/^# /, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`]/g, '').trim());
  return { title, first };
}

/** What stands under a heading, up to the next one of the same rank. */
function under(text: string, heading: string): string {
  const [, rank] = new RegExp(`^(#+) ${heading}$`, 'm').exec(text) ?? missing(`"${heading}"`);
  const rest = text.slice(text.indexOf(`${rank} ${heading}\n`) + rank.length + heading.length + 2);
  const end = rest.search(new RegExp(`^#{1,${rank.length}} `, 'm'));
  return (end < 0 ? rest : rest.slice(0, end)).trim();
}
const paragraphs = (text: string) => text.split('\n\n');
const starting = (text: string, start: string) => paragraphs(text).find((part) => part.startsWith(start)) ?? missing(`the paragraph "${start}…"`);
const rows = (text: string) => [...text.matchAll(/^\| (.+) \|$/gm)].map(([, row]) => row.split(' | ')).filter(([first], i) => i !== 0 && !/^-+$/.test(first));
const blocks = (text: string) => [...text.matchAll(/^```\w*\n([\s\S]*?)^```$/gm)].map(([, block]) => block.trimEnd());

/** The rules that the command checks: those whose gate in the manifesto names it as a tool. */
const checked = new Set(rows(under(manifesto, 'Gates')).filter((row) => row[3]?.includes('`sengu`')).flatMap(([, , rules]) => rules.split(', ').map(Number)));

const story = under(why, 'The shrine that is always new');
const attempt = under(readme, 'Try it on one folder');

/** The manifesto for a page other than its own: a link to one of its headings says whose heading it is. */
const quoted = manifesto.replaceAll('](#', '](MANIFESTO.md#');

/** The parts of the front page. */
export const front = {
  promise: starting(readme, '**Keep the spec').replaceAll('*', ''),
  lead: starting(readme, 'AI writes'),
  definition: starting(quoted, 'An app is defined').split(' The name comes from')[0],
  unit: starting(quoted, 'A unit is'),
  folder: blocks(under(readme, 'What it looks like'))[0].split('\n').slice(1).map((row) => /^\S+ (\S+)\s+(.+)$/.exec(row)?.slice(1) ?? missing(`the folder's line "${row}"`)),
  rules: [...under(quoted, 'The rules').matchAll(/^(\d+)\. \*\*(.+?)\*\* ?(.*)$/gm)].map(([, number, rule, more]) => ({ number: Number(number), rule, more, checked: checked.has(Number(number)) })),
  story: [starting(story, 'Ise,'), starting(story, 'Every 20 years')],
  alike: rows(story),
  respect: starting(story, 'Sengu is a living'),
  attempt: { intro: starting(attempt, 'You need Node'), writes: starting(attempt, 'This writes'), finds: starting(attempt, 'It finds'), then: starting(attempt, 'Once it finds'), blocks: blocks(attempt) },
  stands: under(readme, 'Where it stands'),
};
