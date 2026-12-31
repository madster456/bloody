// What is asked of GitHub. Only public repositories are answered, whatever the token may see.
import { choose, LIMITS } from './choose.mjs';

export class Sorry extends Error {
  constructor(status, code, about = {}) { super(code); this.status = status; this.code = code; this.about = about; }
}

const API = 'https://api.github.com';
const RAW = 'https://raw.githubusercontent.com';
const encoded = (path) => path.split('/').map(encodeURIComponent).join('/');

export class GitHub {
  /** `token` is optional, and GitHub allows few requests without one. `fetch` and `now` are for tests. */
  constructor({ token = '', fetch: ask = globalThis.fetch, now = Date.now, limits = LIMITS, time = 9000 } = {}) {
    Object.assign(this, { token, ask, now, limits, time, seen: new Map() });
  }

  headers(more = {}) {
    return { 'User-Agent': 'bloodydocs.com', ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}), ...more };
  }

  /**
   * Asks for `address` and gives the answer to `read`, all within `time`. The timer is ours: the one of
   * `AbortSignal.timeout` can be gone while the body is on its way, and then nothing ever comes back.
   */
  async asked(address, headers, time, read) {
    const stop = new AbortController();
    let timer;
    const late = new Promise((_, no) => { timer = setTimeout(() => { no(new Error('late')); stop.abort(); }, time); });
    const work = async () => {
      const reply = await this.ask(address, { headers, signal: stop.signal, redirect: 'follow' });
      if (reply.ok) return [reply, await read(reply)];
      await reply.body?.cancel();
      return [reply];
    };
    try {
      return await Promise.race([work(), late]);
    } finally {
      clearTimeout(timer);
    }
  }

  /** Asks the API, for `time` at the most. An answer is kept with its mark, since GitHub does not count a question whose answer is the same. */
  async api(path, accept = 'application/vnd.github+json', time = this.time) {
    const key = `${accept} ${path}`;
    const before = this.seen.get(key);
    let reply;
    let said;
    try {
      const headers = this.headers({ Accept: accept, 'X-GitHub-Api-Version': '2022-11-28', ...(before ? { 'If-None-Match': before.mark } : {}) });
      [reply, said] = await this.asked(API + path, headers, time, (one) => (accept.endsWith('.sha') ? one.text() : one.json()));
    } catch {
      throw new Sorry(504, 'slow');
    }
    if (reply.status === 304 && before) return before.said;
    if (reply.status === 404 || reply.status === 422 || reply.status === 451) throw new Sorry(404, 'missing');
    if (reply.status === 409) throw new Sorry(404, 'empty');
    if (reply.status === 401) throw new Sorry(503, 'token');
    if (reply.status === 403 || reply.status === 429) throw new Sorry(503, 'busy');
    if (!reply.ok) throw new Sorry(502, 'github');
    if (typeof said === 'string') said = said.trim();
    const mark = reply.headers.get('etag');
    if (mark && !path.includes('/git/trees/')) {
      this.seen.delete(key);
      this.seen.set(key, { mark, said });
      if (this.seen.size > 500) this.seen.delete(this.seen.keys().next().value);
    }
    return said;
  }

  /** What GitHub says about the repository, and the commit that `ref` is, or its main branch. */
  async about(owner, name, ref) {
    const said = await this.api(`/repos/${owner}/${name}`);
    if (said.private !== false || (said.visibility && said.visibility !== 'public')) throw new Sorry(404, 'missing');
    const commit = await this.api(`/repos/${said.full_name}/commits/${encodeURIComponent(ref || said.default_branch)}`, 'application/vnd.github.sha').catch((error) => {
      if (ref && error.code === 'missing') throw new Sorry(404, 'ref', { ref });
      throw error;
    });
    if (!/^[0-9a-f]{40,64}$/.test(commit)) throw new Sorry(502, 'github');
    const [realOwner, realName] = said.full_name.split('/');
    return { owner: realOwner, name: realName, main: said.default_branch, about: String(said.description ?? '').slice(0, 300), commit };
  }

  /** The files of the repository at `commit`: `{ path, size }` of each. */
  async files(owner, name, commit) {
    // The list of a very large repository takes GitHub too long, or is cut off.
    const whole = await this.api(`/repos/${owner}/${name}/git/trees/${commit}?recursive=1`, undefined, this.time / 2).catch((error) => {
      if (error.code !== 'slow') throw error;
      return { truncated: true };
    });
    const found = whole.tree ?? [];
    if (whole.truncated) {
      // Too many to be listed at once. The folders of the docs are asked for on their own.
      const top = await this.api(`/repos/${owner}/${name}/git/trees/${commit}`);
      const known = new Set(found.map((one) => one.path));
      const more = await Promise.all((top.tree ?? []).map(async (one) => {
        if (one.type !== 'tree') return [one];
        if (!/^(?:docs?|documentation|content|book|website|site)$/i.test(one.path)) return [];
        const inner = await this.api(`/repos/${owner}/${name}/git/trees/${one.sha}?recursive=1`);
        return (inner.tree ?? []).map((file) => ({ ...file, path: `${one.path}/${file.path}` }));
      }));
      for (const one of more.flat()) if (!known.has(one.path)) found.push(one);
    }
    return found.filter((one) => one.type === 'blob' && one.mode !== '120000').map((one) => ({ path: one.path, size: one.size ?? 0 }));
  }

  /**
   * The bytes of the files `paths`, as `[path, bytes]`, and the paths of the ones that are `lost`. After a while what is
   * there has to do: docs without some of their pages are better than none.
   */
  async texts(owner, name, commit, paths) {
    const out = [];
    const until = this.now() + this.time * 1.5;
    const lost = [];
    let at = 0;
    let bytes = 0;
    const work = async () => {
      while (at < paths.length) {
        const path = paths[at++];
        if (this.now() > until) { lost.push(path); continue; }
        for (let go = 0; go < 2; go += 1) {
          try {
            const [reply, held] = await this.asked(`${RAW}/${owner}/${name}/${commit}/${encoded(path)}`, this.headers(), this.time / 3, (one) => one.arrayBuffer());
            if (reply.status === 429 || reply.status === 403) throw new Sorry(503, 'busy');
            if (reply.ok) {
              const body = new Uint8Array(held);
              bytes += body.length;
              if (body.length <= this.limits.one * 2 && bytes <= this.limits.all * 2) out.push([path, body]); else lost.push(path);
              break;
            }
            if (reply.status === 404) { lost.push(path); break; }
          } catch (error) {
            if (error instanceof Sorry) throw error;
          }
          if (go > 0) lost.push(path);
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(24, paths.length) }, work));
    if (out.length === 0 && paths.length > 0 && this.now() > until) throw new Sorry(504, 'slow');
    return { files: out, lost };
  }

  /** All that the docs are made of: the texts, the names of the other files, and how many pages were too many. */
  async read(owner, name, commit) {
    const { read, names, cut } = choose(await this.files(owner, name, commit), this.limits);
    const { files, lost } = await this.texts(owner, name, commit, read);
    return { files, names: names.concat(lost), cut: cut + lost.length };
  }
}
