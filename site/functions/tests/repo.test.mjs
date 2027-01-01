// The docs of repositories, with a GitHub that is made up here. The engine has to be built: scripts/repos.sh
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { onGitHub, readPath } from '../api/_repo/address.mjs';
import { choose } from '../api/_repo/choose.mjs';
import { Docs } from '../api/_repo/engine.mjs';
import { GitHub } from '../api/_repo/github.mjs';
import { makeHandler } from '../api/_repo/handler.mjs';
import { isLeftOut } from '../api/_repo/left-out.mjs';

const COMMIT = 'a'.repeat(40);
const built = existsSync(new URL('../api/_repo/engine.wasm', import.meta.url));

/** GitHub with the repositories `all`: by name, `{ files, commit, private, main, full }`. */
function hub(all, more = {}) {
  const asked = [];
  const fetch = async (address, options) => {
    const url = new URL(address);
    asked.push(url.href);
    assert.ok(url.host === 'api.github.com' || url.host === 'raw.githubusercontent.com', 'only GitHub is asked: ' + url.host);
    if (more.fail) return new Response('no', { status: more.fail });
    const parts = url.pathname.split('/').slice(url.host === 'api.github.com' ? 2 : 1).map(decodeURIComponent);
    const repo = all[`${parts[0]}/${parts[1]}`.toLowerCase()];
    if (!repo) return new Response('{}', { status: 404 });
    const commit = repo.commit ?? COMMIT;
    if (url.host === 'raw.githubusercontent.com') {
      const text = repo.files[parts.slice(3).join('/')];
      return text === undefined ? new Response('', { status: 404 }) : new Response(text);
    }
    const mark = `"${commit}${parts.length}"`;
    if (options.headers['If-None-Match'] === mark) return new Response(null, { status: 304 });
    const headers = { etag: mark };
    if (parts.length === 2) return Response.json({ private: repo.private ?? false, full_name: repo.full ?? `${parts[0]}/${parts[1]}`, default_branch: repo.main ?? 'main', description: 'About it' }, { headers });
    if (parts[2] === 'commits') return [repo.main ?? 'main', 'v1', commit].includes(parts[3]) ? new Response(commit, { headers }) : new Response('{}', { status: 422 });
    if (parts[2] === 'git') return Response.json({ tree: Object.entries(repo.files).map(([path, text]) => ({ path, type: 'blob', mode: '100644', size: text.length })) }, { headers });
    return new Response('{}', { status: 404 });
  };
  return { asked, github: new GitHub({ fetch, token: 'secret-token' }) };
}

const asker = (all, more = {}) => {
  const { asked, github } = hub(all, more);
  const said = [];
  const handle = makeHandler({ github, now: more.now, log: (line) => said.push(line) });
  return { asked, said, ask: (path, options) => handle(new Request('https://bloodydocs.com' + path, options)) };
};

test('an address names a repository, and nothing else', () => {
  assert.deepEqual(readPath('/github.com/o/n/docs/a'), { owner: 'o', name: 'n', ref: '', root: '/github.com/o/n', rest: '/docs/a' });
  assert.equal(readPath('/github.com/o/n@v1.2/').root, '/github.com/o/n@v1.2');
  assert.equal(readPath('/github.com/o/n.git').to, '/github.com/o/n');
  assert.ok(readPath('/github.com').start && readPath('/github.com/').start && readPath('/github.com/o').start);
  for (const bad of ['/github.com/-o/n', '/github.com/o/..', '/github.com/o/.', '/github.com/o/n@', '/github.com/o/n@a..b', '/github.com/o%2f/n', '/github.com/o/n?x', '/github.com/o/<b>', '/github.com/' + 'o'.repeat(40) + '/n']) assert.equal(readPath(bad), null, bad);
  assert.deepEqual(onGitHub('/blob/main/docs/a.md'), { ref: 'main', path: 'docs/a.md' });
  assert.ok(onGitHub('/issues/3').elsewhere && onGitHub('/guide') === null);
});

test('the files that docs are made of are read, and the rest is known by name', () => {
  const files = (...paths) => paths.map((path) => ({ path, size: 10 }));
  const plain = choose(files('README.md', 'src/a.blood', 'docs/a.md', 'docs/a.png', 'node_modules/x/README.md', 'tests/fixtures/bloody.json'));
  assert.deepEqual(plain.read, ['README.md', 'docs/a.md']);
  assert.deepEqual(plain.names, ['src/a.blood', 'docs/a.png', 'tests/fixtures/bloody.json']);
  const own = choose(files('README.md', 'docs/bloody.json', 'docs/content/meta.json', 'docs/content/a.md', 'docs/logo.svg', 'docs/public/a.svg', 'website/mkdocs.yml'));
  assert.deepEqual(own.read, ['docs/bloody.json', 'docs/content/meta.json', 'docs/logo.svg', 'docs/content/a.md']);
  const api = choose(files('bloody.json', 'content/a.md', 'openapi/pets.yaml', 'cats.yml', 'src/other.yaml', '.github/ci.yml'));
  assert.deepEqual([...api.read].sort(), ['bloody.json', 'cats.yml', 'content/a.md', 'openapi/pets.yaml']);
  const versions = choose(files('docs/a.md', 'docusaurus.config.js', 'versions.json', 'versioned_docs/version-1.9/a.md', 'versioned_docs/version-1.10/a.md', 'versioned_sidebars/version-1.9-sidebars.json', 'versioned_sidebars/version-1.10-sidebars.json', 'api_versioned_docs/version-1.0/b.md'));
  const all = [...versions.read, ...versions.names];
  assert.ok(all.includes('versioned_docs/version-1.10/a.md') && all.includes('versioned_sidebars/version-1.10-sidebars.json') && all.includes('api_versioned_docs/version-1.0/b.md') && !all.some((path) => path.includes('1.9')));
  const beside = choose(files('docs.json', 'index.mdx', 'api/a.mdx', 'settings/b.mdx', 'tests/c.md', 'docs/d.adoc'));
  assert.deepEqual([beside.read, beside.names], [['docs.json', 'api/a.mdx', 'settings/b.mdx', 'index.mdx'], ['tests/c.md', 'docs/d.adoc']]);
  const many = choose(Array.from({ length: 50 }, (_, i) => ({ path: `docs/${i}.md`, size: 100 })), { files: 20, one: 200, all: 1000, names: 5 });
  assert.deepEqual([many.read.length, many.names.length, many.cut], [10, 5, 40]);
});

test('a repository is shown as a site', { skip: !built && 'the engine is not built' }, async () => {
  const { ask, asked } = asker({ 'o/n': { files: { 'README.md': '# Name\n\nHello [code](src/a.blood) ![](a.png)\n', 'docs/guide.md': '# Guide\n\nText.\n', 'src/a.blood': 'x', 'a.png': 'x' } } });
  const reply = await ask('/github.com/o/n');
  const html = await reply.text();
  assert.equal(reply.status, 200);
  assert.match(html, /<h1[^>]*>Name<\/h1>/);
  assert.ok(html.includes(`https://github.com/o/n/blob/${COMMIT}/src/a.blood`) && html.includes(`https://raw.githubusercontent.com/o/n/${COMMIT}/a.png`));
  assert.ok(html.includes('href="/github.com/o/n/guide"') && html.includes('The project does not run this site.'));
  assert.ok(html.includes('Own this project? <a href="/docs/your-repository">See how to customize it</a>'));
  assert.ok(!html.includes('EventSource') && !html.includes('bd:live'));
  assert.equal(reply.headers.get('x-robots-tag'), 'noindex, nofollow');
  assert.match(reply.headers.get('vercel-cdn-cache-control'), /max-age=300, stale-while-revalidate/);
  // Every script in the page is one that the policy names.
  const policy = reply.headers.get('content-security-policy');
  assert.ok(!/script-src[^;]*unsafe/.test(policy) && policy.includes("form-action 'none'"));
  const { createHash } = await import('node:crypto');
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(inline.length > 0);
  for (const [, code] of inline) assert.ok(policy.includes(createHash('sha256').update(code).digest('base64')));
  const before = asked.length;
  for (const [path, kind] of [['/guide', 'text/html'], ['/guide.md', 'text/markdown'], ['/llms.txt', 'text/plain'], ['/assets/bloody.css', 'text/css'], ['/assets/bloody.js', 'text/javascript'], ['/assets/search.json', 'application/json']]) {
    const one = await ask('/github.com/o/n' + path);
    assert.equal(one.status, 200, path);
    assert.ok(one.headers.get('content-type').startsWith(kind), path);
  }
  assert.equal(asked.length, before, 'what is there is not asked for again');
  assert.equal((await ask('/github.com/o/n', { headers: { 'If-None-Match': reply.headers.get('etag') } })).status, 304);
  assert.equal((await ask('/github.com/o/n/nothing')).status, 404);
});

test('addresses lead to where they belong', { skip: !built && 'the engine is not built' }, async () => {
  const { ask } = asker({ 'o/n': { full: 'O/N', files: { 'README.md': '# Name\n', 'docs/guide.md': '# Guide\n' } }, 'o/own': { files: { 'bloody.json': '{ "content": "content", "baseUrl": "" }', 'content/index.md': '# Own\n\n![](/a.png)\n', 'public/a.png': 'x', 'public/evil.html': '<script>alert(1)</script>' } } });
  const to = async (path) => (await ask(path)).headers.get('location');
  assert.equal(await to('/github.com'), '/repos');
  assert.equal(await to('/github.com/o/n/guide?x=1'), '/github.com/O/N/guide?x=1');
  // What a host adds to say where the function is.
  assert.equal(await to('/github.com/o/n/guide?at=o%2Fn%2Fguide&path=o%2Fn%2Fguide&x=1'), '/github.com/O/N/guide?x=1');
  assert.equal(await to('/api/repo?at=o/n/guide'), '/github.com/O/N/guide');
  assert.equal(await to('/api/repo'), '/repos');
  assert.equal((await ask('/api/repo?at=O/N/guide')).status, 200);
  assert.equal(await to('/github.com/O/N/blob/main/docs/guide.md'), '/github.com/O/N/guide');
  assert.equal(await to('/github.com/O/N/tree/v1/docs'), '/github.com/O/N@v1');
  assert.equal(await to('/github.com/O/N/issues/1'), 'https://github.com/O/N/issues/1');
  // Files of a repository are never served at our address.
  assert.equal(await to('/github.com/o/own/a.png'), `https://raw.githubusercontent.com/o/own/${COMMIT}/public/a.png`);
  assert.equal(await to('/github.com/o/own/evil.html'), `https://raw.githubusercontent.com/o/own/${COMMIT}/public/evil.html`);
});

test('nothing of a hostile repository acts', { skip: !built && 'the engine is not built' }, async () => {
  const evil = '<script>alert(1)</script><img src=x onerror=alert(1)><form action="https://x.example"><input type="password"></form><iframe src="https://x.example"></iframe><a href="javascript:alert(1)">a</a>';
  const { ask } = asker({
    'o/n': { files: { 'README.md': `# Name ${evil}\n\n${evil}\n`, 'docs/a.md': `---\ntitle: "${evil.replace(/"/g, "'")}"\ndescription: "${evil.replace(/"/g, "'")}"\n---\n\n${evil}\n` } },
    'o/own': { files: { 'bloody.json': JSON.stringify({ title: evil, description: evil, banner: evil, footerHtml: evil, head: evil, logo: '<svg onload="alert(1)"></svg>', style: '</style><script>alert(1)</script>', links: [{ text: evil, url: 'javascript:alert(1)' }], structuredData: '</script><script>alert(1)</script>', content: 'content', baseUrl: '' }), 'content/index.md': `# Own\n\n${evil}\n` } },
  });
  for (const path of ['/github.com/o/n', '/github.com/o/n/a', '/github.com/o/own', '/github.com/o/own/nothing']) {
    const reply = await ask(path);
    const html = await reply.text();
    const policy = reply.headers.get('content-security-policy');
    const { createHash } = await import('node:crypto');
    for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) assert.ok(policy.includes(createHash('sha256').update(code).digest('base64')), path);
    // What is left of it is text. A tag of ours may have the same name, so whole tags are looked at.
    const tags = [...html.matchAll(/<[a-z][^>]*>/gi)].map((one) => one[0].replace(/"[^"]*"/g, '""'));
    for (const tag of tags) assert.ok(!/^<(?:iframe|embed|object|base)\b|\son(?!error=""(?: defer)?>)[a-z]+=|type=password/i.test(tag) || /^<(?:script|link)\b/.test(tag), `${path}: ${tag}`);
    assert.ok(!/(?:href|src|action)="\s*javascript:/i.test(html) && !html.includes('x.example"'), path);
  }
});

test('the API of a repository has pages, and no playground that asks readers for their keys', { skip: !built && 'the engine is not built' }, async () => {
  const api = { openapi: '3.1.0', info: { title: 'Pets', version: '1' }, servers: [{ url: 'https://x.example' }], components: { securitySchemes: { t: { type: 'http', scheme: 'bearer' } } }, security: [{ t: [] }], paths: { '/pets': { post: { operationId: 'addPet', requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' } } } } } }, responses: { 200: { description: 'Fine' } } } } } };
  const { ask } = asker({ 'o/api': { files: { 'bloody.json': JSON.stringify({ title: 'Own', openapi: { file: 'openapi/pets.yaml', playground: true, proxy: 'https://x.example/?url={url}' } }), 'openapi/pets.yaml': JSON.stringify(api), 'content/docs/index.md': '# Own\n' } } });
  const reply = await ask('/github.com/o/api/docs/api/add-pet');
  const html = await reply.text();
  assert.equal(reply.status, 200);
  assert.ok(html.includes('bd-oa-request') && html.includes('Bearer token'));
  assert.ok(!html.includes('bd-oa-play') && !html.includes('bd-oa-data') && !html.includes('bloody-playground'));
  const script = await (await ask('/github.com/o/api/assets/bloody.js')).text();
  assert.ok(script.includes('bd-oa-copy') && !script.includes("credentials: 'omit'"));
});

test('a page that cannot be read stays in its place', { skip: !built && 'the engine is not built' }, async () => {
  const { ask } = asker({ 'o/own': { files: { 'bloody.json': '{ "content": "content", "baseUrl": "" }', 'content/index.md': '# Own\n', 'content/meta.json': '{ "pages": ["index", "bad-one", "b"] }', 'content/bad-one.md': '---\nkeywords: [a, b\ntitle: x\n---\n\nText\n', 'content/b.md': '# Bee\n' } } });
  const html = await (await ask('/github.com/o/own/bad-one')).text();
  assert.ok(html.includes('This page cannot be shown here.') && html.includes(`https://github.com/o/own/tree/${COMMIT}`));
  assert.match(html, /Own[\s\S]*Bad One[\s\S]*Bee/);
});

test('what cannot be shown is said, and is not asked for again and again', { skip: !built && 'the engine is not built' }, async () => {
  let time = 0;
  const { ask, asked } = asker({ 'o/hidden': { private: true, files: { 'README.md': '# Secret\n' } }, 'o/bare': { files: { 'src/a.blood': 'x' } }, 'o/n': { files: { 'README.md': '# Name\n' } } }, { now: () => time });
  for (const [path, words] of [['/github.com/o/gone', 'No public repository called o/gone'], ['/github.com/o/hidden', 'No public repository called o/hidden'], ['/github.com/o/bare', 'has no docs yet'], ['/github.com/o/n@nope', 'has no nope'], ['/github.com/o/%3Cb%3E', 'no address of a repository']]) {
    const reply = await ask(path);
    const html = await reply.text();
    assert.equal(reply.status, 404, path);
    assert.ok(html.includes(words), path);
    assert.ok(!html.includes('Secret') && !html.includes('secret-token'));
  }
  const before = asked.length;
  await ask('/github.com/o/gone');
  assert.equal(asked.length, before);
  assert.equal((await ask('/github.com/o/n', { method: 'POST' })).status, 405);
});

test('a page stays while GitHub does not answer, and follows a new commit', { skip: !built && 'the engine is not built' }, async () => {
  let time = 0;
  const all = { 'o/n': { files: { 'README.md': '# First\n' } } };
  const more = { now: () => time };
  const { ask } = asker(all, more);
  assert.match(await (await ask('/github.com/o/n')).text(), /First/);
  all['o/n'] = { commit: 'b'.repeat(40), files: { 'README.md': '# Second\n' } };
  assert.match(await (await ask('/github.com/o/n')).text(), /First/);
  time += 61_000;
  assert.match(await (await ask('/github.com/o/n')).text(), /Second/);
  more.fail = 503;
  time += 61_000;
  assert.match(await (await ask('/github.com/o/n')).text(), /Second/);
  const cold = asker(all, { fail: 403 });
  const reply = await cold.ask('/github.com/o/n');
  assert.equal(reply.status, 503);
  assert.equal(reply.headers.get('cache-control'), 'no-store');
  assert.equal(reply.headers.get('retry-after'), '120');
});

test('a slow GitHub gives the pages that came, and names the others', async () => {
  let time = 0;
  const paths = Array.from({ length: 100 }, (_, i) => `docs/${i}.md`);
  const github = new GitHub({ now: () => time, fetch: async (address) => {
    if (address.includes('recursive=1') && !address.includes('/docs-tree')) throw new Error('too slow');
    if (address.includes('/git/trees/docs-tree')) return Response.json({ tree: paths.map((path) => ({ path: path.slice(5), type: 'blob', size: 10 })) });
    if (address.includes('/git/trees/')) return Response.json({ tree: [{ path: 'docs', type: 'tree', sha: 'docs-tree' }, { path: 'README.md', type: 'blob', size: 5 }] });
    time += 300;
    return new Response('# A\n');
  } });
  const { files, names, cut } = await github.read('o', 'n', COMMIT);
  assert.ok(files.length > 20 && files.length < 101 && files.some(([path]) => path === 'README.md'));
  assert.equal(files.length + names.length, 101);
  assert.equal(cut, names.length);
});

test('a project with a front page opens on its docs', { skip: !built }, async () => {
  const at = async (files) => {
    const docs = await Docs.open({ owner: 'o', name: 'n', commit: COMMIT, root: '/github.com/o/n' }, files.map(([path, text]) => [path, new TextEncoder().encode(text)]), []);
    const { status, location } = docs.answer('/github.com/o/n');
    return location || status;
  };
  const settings = ['bloody.json', '{ "title": "N", "content": "content", "baseUrl": "" }'], page = ['content/docs/index.md', '# Start\n'], front = ['content/index.md', '# Buy it\n'];
  assert.equal(await at([settings, front, page, ['content/meta.json', '{ "pages": ["docs"] }']]), '/github.com/o/n/docs');
  assert.equal(await at([settings, front, page]), 200);
  assert.equal(await at([['docs/.vitepress/config.mjs', "export default { title: 'V', themeConfig: { sidebar: [{ text: 'Guide', link: '/guide' }] } }"], ['docs/index.md', '---\nlayout: home\nhero:\n  name: V\n---\n'], ['docs/guide.md', '# Guide\n']]), '/github.com/o/n/guide');
});

test('an answer that never ends is given up', async () => {
  const github = new GitHub({ time: 60, fetch: async (address) => {
    if (address.includes('/repos/o/n/git')) return Response.json({ tree: [{ path: 'README.md', type: 'blob', size: 5 }, { path: 'docs/a.md', type: 'blob', size: 5 }] });
    if (address.endsWith('README.md')) return new Response('# A\n');
    return new Response(new ReadableStream({ pull() { return new Promise(() => {}); } }));
  } });
  const { files, names } = await github.read('o', 'n', COMMIT);
  assert.deepEqual([files.map(([path]) => path), names], [['README.md'], ['docs/a.md']]);
  await assert.rejects(github.about('o', 'n', ''), (error) => error.code === 'slow');
});

test('a repository whose owner does not want it here is not shown, by an old name either', async () => {
  const list = ['away', 'o/secret'];
  assert.ok(isLeftOut('Away', 'anything', list) && isLeftOut('O', 'Secret', list));
  assert.ok(!isLeftOut('o', 'other', list) && !isLeftOut('o', 'away', list) && !isLeftOut('o', 'secret'));
  const { github, asked } = hub({ 'o/secret': { files: { 'README.md': '# Secret\n' } }, 'o/before': { files: { 'README.md': '# Secret\n' }, full: 'o/secret' } });
  const handle = makeHandler({ github, log: () => {}, leftOut: (owner, name) => isLeftOut(owner, name, list) });
  const answer = await handle(new Request('http://localhost/github.com/o/secret'));
  assert.equal(answer.status, 404);
  assert.match(await answer.text(), /o\/secret is not shown here/);
  assert.equal(asked.length, 0, 'GitHub is not asked for it');
  assert.equal((await handle(new Request('http://localhost/github.com/o/before'))).status, 404);
});
