// The engine that makes docs of the files of a repository: site/repos, compiled by scripts/repos.sh.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const encoder = new TextEncoder();
const decoder = new TextDecoder();
let compiled;
let mark = '';

/** Compiles the engine once for all repositories. `file` is another one, for tests. */
async function load(file = new URL('./engine.wasm', import.meta.url)) {
  compiled ??= readFile(file).then((bytes) => {
    mark = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    return WebAssembly.compile(bytes);
  });
  try {
    return await compiled;
  } catch (error) {
    compiled = undefined;
    throw error;
  }
}

/** The docs of one repository at one commit. Each has a memory of its own, so none can reach into another. */
export class Docs {
  static async open(repo, files, names) {
    const { exports } = await WebAssembly.instantiate(await load(), {});
    const docs = new Docs(exports);
    for (const key of ['owner', 'name', 'about', 'commit', 'root']) docs.call('repos_about', key, repo[key] ?? '');
    for (const [path, bytes] of files) docs.call('repos_text', path, bytes);
    docs.call('repos_names', names.join('\n'));
    docs.said = docs.make();
    return docs;
  }

  constructor(exports) {
    this.exports = exports;
    this.handle = exports.repos_open();
    this.mark = mark;
  }

  get memory() { return this.exports.memory.buffer.byteLength; }

  call(name, ...given) {
    const { blood_alloc: alloc, blood_free: free, memory } = this.exports;
    const at = given.map((one) => {
      const bytes = typeof one === 'string' ? encoder.encode(one) : one;
      const from = alloc(Math.max(bytes.length, 1), 16) >>> 0;
      new Uint8Array(memory.buffer, from, bytes.length).set(bytes);
      return [from, bytes.length];
    });
    const answer = this.exports[name](this.handle, ...at.flat());
    for (const [from, length] of at) free(from, Math.max(length, 1));
    return answer === undefined ? 0 : Number(answer) >>> 0;
  }

  /** Copies `length` bytes of the last answer from the byte `from` on. */
  read(from, length) {
    const { blood_alloc: alloc, blood_free: free, memory, repos_read: read } = this.exports;
    const at = alloc(Math.max(length, 1), 16) >>> 0;
    const n = read(this.handle, from, at, length) >>> 0;
    const out = new Uint8Array(memory.buffer, at, n).slice();
    free(at, Math.max(length, 1));
    return out;
  }

  make() { return JSON.parse(decoder.decode(this.read(0, this.call('repos_make')))); }

  /** Adds the text of files that were only known by name, and makes the docs again. */
  add(files) {
    for (const [path, bytes] of files) this.call('repos_text', path, bytes);
    this.said = this.make();
  }

  answer(target) {
    const length = this.call('repos_answer', target);
    const head = JSON.parse(decoder.decode(this.read(0, length)));
    return { status: head.status, kind: head.kind, location: head.location, body: this.read(length, head.length) };
  }
}

let hashes;
/**
 * The scripts that the engine writes into a page, as a policy names them. They are taken from a page with nothing of
 * anybody in it: one that got into the page of a repository is not among them, and no browser runs it.
 */
export async function scripts() {
  hashes ??= Docs.open({ owner: 'a', name: 'a', commit: '0'.repeat(40), root: '/a' }, [['README.md', encoder.encode('# A\n\n## B\n\nC\n')]], []).then((docs) => {
    const page = decoder.decode(docs.answer('/a').body);
    return [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((one) => `'sha256-${createHash('sha256').update(one[1]).digest('base64')}'`);
  });
  return hashes;
}
