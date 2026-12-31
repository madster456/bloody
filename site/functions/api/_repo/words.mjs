// The pages for a repository that has no docs here, and why.

const escaped = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** What to say for each `code` of `Sorry`: a title and lines, which are HTML. */
const WORDS = {
  address: () => ['This is no address of a repository', ['An address here is that of a repository on GitHub, with <code>bloodydocs.com/</code> before it: <code>bloodydocs.com/github.com/owner/name</code>.']],
  missing: ({ repo }) => [`No public repository called ${repo}`, ['GitHub has none by this name. Check the spelling. Private repositories are never shown here.']],
  ref: ({ repo, ref }) => [`${repo} has no ${escaped(ref)}`, ['There is no branch, tag or commit by this name.']],
  empty: ({ repo }) => [`${repo} is empty`, ['Its docs are here once it has a README or a folder of docs.']],
  none: ({ repo }) => [`${repo} has no docs yet`, ['They are made of its README and of the Markdown in a folder such as <code>docs</code>. It has neither.']],
  unwanted: ({ repo }) => [`${repo} is not shown here`, ['Its owner asked us to leave it out. You can read it on GitHub.']],
  busy: () => ['GitHub is not answering right now', ['Too much was asked of it in a short time. Try again in a few minutes.']],
  slow: () => ['GitHub took too long', ['Try again in a moment.']],
  github: () => ['GitHub is not answering right now', ['Try again in a few minutes.']],
  broke: ({ repo }) => [`The docs of ${repo} could not be made`, ['Something in the repository is more than Bloody can read. It is our mistake, and we would like to know about it.']],
};
WORDS.token = WORDS.busy;

const STYLE = `
@font-face { font-family: Geist; src: url(/fonts/Geist.woff2) format("woff2"); font-weight: 100 900; font-display: swap }
:root { color-scheme: light dark; --ground: light-dark(#fff, #0b0a0a); --ink: light-dark(#171515, #ededed); --muted: light-dark(#66605f, #a19b9a); --line: light-dark(#e8e4e3, #2a2726) }
* { box-sizing: border-box }
body { margin: 0; min-height: 100vh; display: grid; grid-template-rows: auto 1fr; background: var(--ground); color: var(--ink); font: 400 1rem/1.6 Geist, system-ui, sans-serif }
header { padding: 1.25rem 1.5rem }
header a { color: inherit; font-weight: 500; text-decoration: none }
main { width: 100%; max-width: 38rem; margin: 0 auto; padding: 12vh 1.5rem 4rem }
h1 { margin: 0 0 .75rem; font-size: 1.75rem; line-height: 1.2; font-weight: 600; letter-spacing: -.02em; text-wrap: balance; overflow-wrap: anywhere }
p { margin: 0 0 1rem; color: var(--muted) }
code { font: .875em ui-monospace, Consolas, monospace; color: var(--ink); overflow-wrap: anywhere }
nav { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: 1.75rem }
nav a { padding: .4rem .85rem; border: 1px solid var(--line); border-radius: .5rem; color: var(--ink); font-size: .875rem; font-weight: 500; text-decoration: none }
nav a:hover { background: light-dark(#f6f4f3, #191717) }
a:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px }`;

export function sorryPage(code, { owner = '', name = '', ref = '' } = {}) {
  const repo = owner && name ? escaped(`${owner}/${name}`) : 'this name';
  const [title, lines] = (WORDS[code] ?? WORDS.github)({ repo, ref });
  const links = ['<a href="/repos">Try another repository</a>'];
  if (owner && name && code !== 'missing' && code !== 'address') links.push(`<a href="https://github.com/${escaped(owner)}/${escaped(name)}">Open it on GitHub</a>`);
  if (code === 'broke') links.push(`<a href="https://github.com/madster456/bloody/issues/new?title=${encodeURIComponent(`Docs of ${owner}/${name} could not be made`)}">Report it</a>`);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title} | Bloody</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><style>${STYLE}</style></head>
<body><header><a href="/">Bloody</a></header><main><h1>${title}</h1>${lines.map((line) => `<p>${line}</p>`).join('')}<nav>${links.join('')}</nav></main></body></html>
`;
}
