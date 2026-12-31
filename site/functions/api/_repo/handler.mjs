// Answers /github.com/owner/name with the docs of that repository, made of its files when somebody asks.
import { onGitHub, readPath, rootOf } from './address.mjs';
import { Docs, scripts } from './engine.mjs';
import { GitHub, Sorry } from './github.mjs';
import { isLeftOut } from './left-out.mjs';
import { sorryPage } from './words.mjs';

/** What the engine may answer with. Anything else would be a file of a stranger, and those stay on GitHub. */
const KINDS = /^(?:text\/(?:html|css|javascript|markdown|plain)|application\/(?:json|xml)|image\/png)\b/;

/** How long a repository is taken to be as it was, and how many are kept. */
const FRESH = 60_000;
const KEPT = 12;
const MEMORY = 600_000_000;

const SAFE = { 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'strict-origin-when-cross-origin' };

/** The host keeps an answer for `fresh` seconds, and then shows it for a day while it asks for a new one. */
const kept = (fresh) => ({ 'Cache-Control': 'public, max-age=0, must-revalidate', 'Vercel-CDN-Cache-Control': `max-age=${fresh}, stale-while-revalidate=86400` });

export function policy(hashes) {
  return [
    "default-src 'none'", `script-src 'self' ${hashes.join(' ')}`.trim(), "style-src 'self' 'unsafe-inline'", "img-src 'self' https: data:", 'media-src https:',
    "font-src 'self' https://raw.githubusercontent.com", "connect-src 'self'", 'frame-src https://www.youtube-nocookie.com https://player.vimeo.com', "form-action 'none'", "base-uri 'none'", "frame-ancestors 'none'",
  ].join('; ');
}

/** Makes the function. `github`, `now`, `log` and `leftOut` are for its tests. */
export function makeHandler({ github = new GitHub({ token: process.env.GITHUB_TOKEN ?? '' }), now = Date.now, log = console.error, leftOut = isLeftOut } = {}) {
  /** The docs by the address that was asked for, the latest used last, and what is being made. */
  const shelf = new Map();
  const making = new Map();

  async function made(asked) {
    if (leftOut(asked.owner, asked.name)) throw new Sorry(404, 'unwanted');
    const about = await github.about(asked.owner, asked.name, asked.ref);
    // An old name of it leads here too.
    if (leftOut(about.owner, about.name)) throw new Sorry(404, 'unwanted');
    const root = rootOf(about.owner, about.name, asked.ref);
    const before = shelf.get(root);
    if (before?.docs && before.about.commit === about.commit) return { ...before, about, at: now() };
    const { files, names, cut } = await github.read(about.owner, about.name, about.commit);
    let docs;
    try {
      docs = await Docs.open({ ...about, root }, files, names);
      for (let go = 0; go < 3 && docs.said.wants.length > 0; go += 1) {
        const known = new Set(names);
        const more = await github.texts(about.owner, about.name, about.commit, docs.said.wants.filter((path) => known.has(path)).slice(0, 200));
        if (more.files.length === 0) break;
        docs.add(more.files);
      }
    } catch (error) {
      if (error instanceof Sorry) throw error;
      log(`repo: ${root}@${about.commit.slice(0, 7)} ${error?.stack ?? error}`);
      throw new Sorry(500, 'broke');
    }
    if (docs.said.pages === 0) throw new Sorry(404, 'none');
    return { docs, about, root, cut, at: now() };
  }

  function keep(key, one) {
    shelf.delete(key);
    shelf.set(key, one);
    let memory = 0;
    for (const other of new Set([...shelf.values()].map((entry) => entry.docs))) memory += other?.memory ?? 0;
    while (shelf.size > KEPT || (memory > MEMORY && shelf.size > 1)) {
      const [oldest, gone] = shelf.entries().next().value;
      memory -= gone.docs?.memory ?? 0;
      shelf.delete(oldest);
    }
  }

  /** The docs that `asked` names, from the shelf when they are fresh. */
  async function find(asked) {
    const key = asked.root.toLowerCase();
    const before = shelf.get(key);
    if (before && now() - before.at < FRESH) {
      keep(key, before);
      if (before.sorry) throw before.sorry;
      return before;
    }
    if (!making.has(key)) making.set(key, made(asked).finally(() => making.delete(key)));
    try {
      const one = await making.get(key);
      keep(key, one);
      shelf.set(one.root, one);
      return one;
    } catch (error) {
      const sorry = error instanceof Sorry ? error : new Sorry(500, 'broke');
      if (sorry !== error) log(`repo: ${asked.root} ${error?.stack ?? error}`);
      // What was there before is better than nothing, while GitHub does not answer.
      if (before?.docs && sorry.status >= 500) { keep(key, { ...before, at: now() - FRESH / 2 }); return before; }
      if (sorry.status === 404) keep(key, { sorry, at: now() });
      throw sorry;
    }
  }

  const page = (status, html, more = {}) => new Response(html, { status, headers: { ...SAFE, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; font-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'", ...more } });
  const go = (to, status = 302, fresh = 300) => new Response(null, { status, headers: { ...SAFE, Location: to, ...kept(fresh) } });

  return async function handle(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Only GET is answered here.\n', { status: 405, headers: { ...SAFE, Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' } });
    const url = new URL(request.url);
    // A host can tell the address that was asked for in `at`, and the function's own in the URL. `path` is what
    // Vercel calls the same. Neither is part of an address here.
    const at = url.searchParams.get('at');
    if (!/^\/github\.com(?:\/|$)/i.test(url.pathname)) url.pathname = '/github.com' + (at ? '/' + at.replace(/^\/+/, '') : '');
    for (const name of ['at', 'path']) url.searchParams.delete(name);
    const asked = readPath(url.pathname);
    if (!asked) return page(404, sorryPage('address'), kept(300));
    if (asked.start) return go('/repos');
    if (asked.to) return go(asked.to + url.search);
    try {
      const { docs, about, root, cut } = await find(asked);
      if (asked.root !== root) return go(root + asked.rest + url.search);
      const answer = docs.answer(url.pathname);
      if (answer.status === 404) {
        const there = onGitHub(asked.rest);
        if (there?.elsewhere) return go(`https://github.com/${about.owner}/${about.name}${asked.rest}`);
        if (there) {
          const base = rootOf(about.owner, about.name, there.ref === about.main ? '' : there.ref);
          const near = there.path.replace(/^(?:docs?|content(?:\/docs)?|documentation|src\/content\/docs)\//, '').replace(/\.(?:md|mdx|markdown|adoc)$/i, '').replace(/(?:^|\/)(?:index|readme)$/i, '');
          return go(near && base === root && docs.answer(`${root}/${near}`).status === 200 ? `${root}/${near}` : base);
        }
      }
      const fresh = answer.status === 404 ? 60 : /^[0-9a-f]{40}$/.test(asked.ref) ? 86_400 : 300;
      if (answer.location) return go(answer.location, answer.status, fresh);
      if (!KINDS.test(answer.kind)) return page(404, sorryPage('address'), kept(60));
      const headers = { ...SAFE, ...kept(fresh), 'Content-Type': answer.kind, 'X-Bloody-Commit': about.commit, ...(cut ? { 'X-Bloody-Left-Out': String(cut) } : {}) };
      if (answer.kind.startsWith('text/html')) headers['Content-Security-Policy'] = policy(await scripts());
      if (answer.status === 200) {
        headers.ETag = `W/"${about.commit.slice(0, 16)}-${docs.mark}"`;
        if ((request.headers.get('if-none-match') ?? '').split(/\s*,\s*/).includes(headers.ETag)) return new Response(null, { status: 304, headers });
      }
      return new Response(request.method === 'HEAD' ? null : answer.body, { status: answer.status, headers });
    } catch (error) {
      const sorry = error instanceof Sorry ? error : new Sorry(500, 'broke');
      if (sorry !== error) {
        log(`repo: ${url.pathname} ${error?.stack ?? error}`);
        // A memory that broke off in the middle of something is not used again.
        for (const [key, one] of shelf) if (key.toLowerCase() === asked.root.toLowerCase()) shelf.delete(key);
      }
      if (sorry.code === 'token') log('repo: GitHub refuses the token in GITHUB_TOKEN');
      return page(sorry.status, sorryPage(sorry.code, { ...asked, ...sorry.about }), sorry.status === 404 ? kept(60) : { 'Cache-Control': 'no-store', ...(sorry.status === 503 ? { 'Retry-After': '120' } : {}) });
    }
  };
}
