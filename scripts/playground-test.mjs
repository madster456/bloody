#!/usr/bin/env node
// Checks that the playground writes the same code as the pages do. The pages get theirs from Blood, in
// packages/openapi/samples.blood, and the playground has its own in packages/openapi/playground.blood, since the
// request changes as the reader types. Before anybody types, both have to say the same, letter for letter.
//
//   scripts/playground-test.mjs FOLDER...     each is a built site with pages of an API
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'packages/openapi/playground.blood'), 'utf8');
const core = /const PLAY_REQUEST: str = r##"([^]*?)"##/.exec(source);
if (!core) throw new Error('packages/openapi/playground.blood has no PLAY_REQUEST');
globalThis.window = globalThis;
globalThis.File ??= class File {};
globalThis.location = { origin: 'https://site.example' };
new Function(core[1])();
const { parse, request, langs, isFile } = globalThis.bloodyPlay;

const plain = (html) => html.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
/** The codes of the example of a request, by the names on their tabs. */
function codesIn(html) {
  const names = [...html.matchAll(/<button[^>]*role="tab"[^>]*>([^]*?)<\/button>/g)].map((m) => plain(m[1]).trim());
  const codes = [...html.matchAll(/<pre[^>]*>([^]*?)<\/pre>/g)].map((m) => plain(m[1]).replace(/\n$/, ''));
  return new Map(names.map((name, i) => [name, codes[i]]));
}

let compared = 0, operations = 0;
const wrong = [];
for (const folder of process.argv.slice(2).map((one) => resolve(one))) {
  for (const path of readdirSync(folder, { recursive: true }).filter((one) => one.endsWith('.html'))) {
    const html = readFileSync(join(folder, path), 'utf8');
    for (const part of html.split('<div class="bd-oa"').slice(1)) {
      const data = /<script type="application\/json" class="bd-oa-data"[^>]*>([^]*?)<\/script>/.exec(part);
      if (!data) continue;
      operations++;
      const play = JSON.parse(data[1]), sample = (play.samples ?? [])[0];
      const held = { play, server: play.servers[0].url, way: 0, carries: !!play.sends, inputs: (play.inputs ?? []).map((one) => one.value ? parse(one.value) : undefined), secret: () => '' };
      if (play.sends === 'text') held.text = sample?.value ?? '';
      else if (sample) held.body = parse(sample.value);
      const from = part.indexOf('data-group="api-code"'), shown = from < 0 ? new Map() : codesIn(part.slice(from, part.indexOf('class="bd-oa-example"', from) > 0 ? part.indexOf('class="bd-oa-example"', from) : part.length));
      // A server without a host is on the site's own, which the file of a page does not say elsewhere.
      if (!held.server.includes('://')) location.origin = new RegExp(`(https?://[^/'"\\s]+)${held.server.replace(/[^\w/]/g, '\\$&')}`).exec([...shown.values()].join('\n'))?.[1] ?? location.origin;
      for (const name of play.langs ?? []) {
        const [label, write] = langs[name], ours = write(request(held), play.id);
        const theirs = shown.get(label);
        if (theirs === undefined) { if (ours) wrong.push(`${relative('.', join(folder, path))} ${play.id}: the page has no ${label}`); continue; }
        compared++;
        // Blood writes `<` so that it cannot end an element, in the pages too.
        const same = (text) => text.replace(/\\u003c/g, '<');
        if (same(ours) === same(theirs)) continue;
        const a = same(theirs).split('\n'), b = same(ours).split('\n'), at = a.findIndex((line, i) => line !== b[i]);
        wrong.push(`${relative('.', join(folder, path))} ${play.id}, ${label}, line ${at + 1}\n  page:       ${a[at]}\n  playground: ${b[at]}`);
      }
    }
  }
}
for (const one of wrong.slice(0, 40)) console.log(one);
console.log(`playground-test: ${compared} codes of ${operations} operations compared, ${wrong.length} differ`);
process.exit(wrong.length || !compared ? 1 : 0);
