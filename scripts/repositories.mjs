// Writes the list that /repos searches: public repositories on GitHub about Blood, the most starred first.
//
//   node scripts/repositories.mjs          asks GitHub and writes the list. It takes a token from GITHUB_TOKEN, if
//                                          there is one, and about 20 seconds
//
// It goes to site/public/repos/list.json, as [name, stars, description] for each, and the first of them to
// site/repos_list.blood, so that the page has them before the list is loaded. Renew it with each release.
import { mkdir, writeFile } from 'node:fs/promises';

const TOPIC = 'topic:blood-lang fork:false archived:false';
/** GitHub answers a search with 1000 results at most, so it is asked in parts. */
const PARTS = ['stars:>=5', 'stars:2..4', 'stars:1'];
const FIRST = 10;
/** Those that belong here and have not named the topic: Blood itself, and the docs in the showcase. */
const BESIDES = ['anomalyco/blood', 'ardia-browser/ardia', 'Spartan-Game-Studios/ichor-framework'];

const headers = { accept: 'application/vnd.github+json', 'user-agent': 'bloody-docs' };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const { isLeftOut } = await import('../site/functions/api/_repo/left-out.mjs');
const all = new Map();
for (const part of PARTS) {
  for (let page = 1; page <= 10; page += 1) {
    const answer = await fetch(`https://api.github.com/search/repositories?${new URLSearchParams({ q: `${TOPIC} ${part}`, sort: 'stars', per_page: '100', page: String(page) })}`, { headers });
    if (!answer.ok) throw new Error(`GitHub answered ${answer.status} for ${part}, page ${page}. Wait a minute, and try again`);
    const { items, total_count: total } = await answer.json();
    for (const one of items) {
      if (one.private || one.disabled || one.size === 0 || isLeftOut(...one.full_name.split('/'))) continue;
      all.set(one.full_name, [one.full_name, one.stargazers_count, tidy(one.description ?? '')]);
    }
    if (page * 100 >= total || items.length === 0) break;
  }
}

for (const name of BESIDES) {
  const answer = await fetch(`https://api.github.com/repos/${name}`, { headers });
  if (!answer.ok) throw new Error(`GitHub answered ${answer.status} for ${name}`);
  const one = await answer.json();
  if (!one.private) all.set(one.full_name, [one.full_name, one.stargazers_count, tidy(one.description ?? '')]);
}

/** One line without marks that only look like something, short enough for a row. */
function tidy(text) {
  const line = text.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D|\p{Cc}/gu, ' ').replace(/:[a-z0-9_+-]+:/g, ' ').replace(/\s+/g, ' ').trim();
  return line.length > 160 ? line.slice(0, 157).replace(/\s+\S*$/, '') + '…' : line;
}

const list = [...all.values()].sort((a, b) => b[1] - a[1] || (a[0].toLowerCase() < b[0].toLowerCase() ? -1 : 1));
const day = new Date().toISOString().slice(0, 10);
await mkdir(new URL('../site/public/repos/', import.meta.url), { recursive: true });
await writeFile(new URL('../site/public/repos/list.json', import.meta.url), `{"day":"${day}","all":[\n${list.map((one) => JSON.stringify(one)).join(',\n')}\n]}\n`);

const quoted = (text) => `"${text.replace(/[\\"]/g, '\\$&').replace(/\$/g, '$$$$')}"`;
await writeFile(new URL('../site/repos_list.blood', import.meta.url), `/// The first repositories of the list that \`/repos\` searches. \`node scripts/repositories.mjs\` writes this file.
namespace site

/// How many the whole list has, and the day it is from.
priv const REPOS_COUNT: u64 = ${list.length}
priv const REPOS_DAY: str = "${day}"

/// Names, stars and descriptions, the most starred first.
priv const REPOS_FIRST: [(str, u64, str); ${FIRST}] = [
${list.slice(0, FIRST).map(([name, stars, about]) => `    (${quoted(name)}, ${stars}, ${quoted(about)}),`).join('\n')}
]
`);
console.log(`repositories: ${list.length}, from ${day}`);
