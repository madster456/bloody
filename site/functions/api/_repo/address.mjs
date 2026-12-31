// Which repository an address under /github.com names, and what of it.

/** The names that GitHub gives out. Nothing else goes into an address there. */
const OWNER = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const NAME = /^(?!\.{1,2}$)[A-Za-z0-9._-]{1,100}$/;
/** A branch, a tag or a commit, in the part of an address that follows the `@`. */
const REF = /^(?!.*\.\.)[A-Za-z0-9_][A-Za-z0-9._+-]{0,120}$/;

/**
 * Reads `pathname`, which starts with `/github.com`. Answers `{ start: true }` for the page where a repository is
 * asked for, `{ to }` for an address that belongs elsewhere, `null` for one that is none, and else the owner, the
 * name, the `ref` or an empty text, the `root` of its docs and the `rest` behind that.
 */
export function readPath(pathname) {
  const parts = pathname.split('/').slice(2);
  while (parts.length && parts[parts.length - 1] === '') parts.pop();
  if (parts.length < 2) return parts.length === 0 || OWNER.test(parts[0]) ? { start: true, owner: parts[0] ?? '' } : null;
  const [owner, second, ...more] = parts;
  const at = second.indexOf('@');
  let name = at < 0 ? second : second.slice(0, at);
  const ref = at < 0 ? '' : second.slice(at + 1);
  if (!OWNER.test(owner) || !NAME.test(name) || (at >= 0 && !REF.test(ref))) return null;
  const rest = more.length ? '/' + more.join('/') : '';
  if (/\.git$/i.test(name) && name.length > 4) {
    name = name.slice(0, -4);
    return { to: rootOf(owner, name, ref) + rest };
  }
  return { owner, name, ref, root: rootOf(owner, name, ref), rest };
}

export const rootOf = (owner, name, ref) => `/github.com/${owner}/${name}${ref ? '@' + ref : ''}`;

/** What `rest` is on GitHub itself, such as `/tree/main/docs`: the ref, and the path in the repository. */
export function onGitHub(rest) {
  const found = /^\/(?:tree|blob|raw)\/([^/]+)(?:\/(.*))?$/.exec(rest);
  if (found && REF.test(found[1])) return { ref: found[1], path: found[2] ?? '' };
  if (/^\/(?:issues|pulls?|discussions|releases|actions|wiki|commits?|tags|branches|settings|security|pulse|graphs)(?:\/|$)/.test(rest)) return { elsewhere: true };
  return null;
}

/** The repository that somebody typed: an address of GitHub, `owner/name`, or the address of its docs here. */
export function readTyped(text) {
  const plain = text.trim().replace(/^git@github\.com:/i, '').replace(/^(?:git\+)?(?:https?|ssh|git):\/\//i, '').replace(/^(?:www\.|git@)/i, '').replace(/^bloodydocs\.com\//i, '').replace(/^github\.com\//i, '').replace(/[?#].*$/, '');
  const found = readPath('/github.com/' + plain);
  if (!found || found.start) return null;
  return found.to ? readPath(found.to) : found;
}
