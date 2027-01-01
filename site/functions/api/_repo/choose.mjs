// Which files of a repository its docs are made of. The rest is known by name, for links that lead there.

export const LIMITS = {
  /** Files that are read, bytes of one, and of all together. */
  files: 1500, one: 600_000, all: 12_000_000,
  /** Files that are known by name. */
  names: 30_000,
};

const PAGE = /\.(?:md|mdx|mdoc|markdown|adoc)$/i;
/** What stands beside pages and is read with them: settings, sidebars, styles and drawings. */
const BESIDE = /\.(?:json|jsonc|ya?ml|toml|svg|css|html|jsx?|tsx?|mjs|cjs|mts)$/i;
/** Folders that hold the work of others, what a build leaves, or samples. */
const OTHERS = /(?:^|\/)(?:node_modules|bower_components|vendor|third[_-]party|\.git|\.blood|\.bloody|\.next|\.venv|venv|__pycache__|target|dist|out|coverage)\//i;
const SAMPLES = /(?:^|\/)(?:[^/]*[-_.])?(?:tests?|testdata|__tests__|fixtures|examples?|samples?|templates?|benchmarks?|e2e)\//i;
/** The settings of the tools that `bloody migrate` knows. */
const SETTINGS = /(?:^|\/)(?:bloody\.json|docusaurus\.config\.[cm]?[jt]s|mint\.json|docs\.json|mkdocs\.ya?ml|book\.toml|\.gitbook\.ya?ml|source\.config\.ts|astro\.config\.[cm]?[jt]s|next\.config\.[cm]?[jt]s|\.vitepress\/config(?:\/index)?\.[cm]?[jt]s)$/i;
const FOLDERS = /^(?:docs?|documentation|content|book|guide|website|site|src\/content)\//i;
const TOP = /^(?:readme|changelog|contributing|usage|install(?:ation)?|guide|faq|tutorial|architecture|security|roadmap|getting[-_ ]started|quick[-_ ]?start)[^/]*\.(?:md|markdown|adoc)$/i;

/** A version of the docs that Docusaurus keeps beside the current one: the folder it is in, and its name. */
const VERSION = /^(.*?)([^/]*versioned_(?:docs|sidebars))\/version-([^/]+?)(?:-sidebars\.json$|\/)/;
const newer = (a, b) => a.localeCompare(b, 'en', { numeric: true }) > 0;

const folderOf = (path) => path.slice(0, path.lastIndexOf('/') + 1);
const deep = (path) => path.split('/').length;

/**
 * Chooses among `files`, each `{ path, size }`. Answers the ones to `read`, the most needed first, the `names` of the
 * others, and `cut`: how many pages were too many or too large.
 */
export function choose(files, limits = LIMITS) {
  // Of versions, only the newest is read. An older one is in the repository's history: /github.com/owner/name@tag
  const newest = new Map();
  for (const { path } of files) {
    const [, home, folder, version] = VERSION.exec(path) ?? [];
    const key = home + folder?.replace(/(?:docs|sidebars)$/, '');
    if (version && (!newest.has(key) || newer(version, newest.get(key)))) newest.set(key, version);
  }
  const isOld = (path) => {
    const [, home, folder, version] = VERSION.exec(path) ?? [];
    return version !== undefined && newest.get(home + folder.replace(/(?:docs|sidebars)$/, '')) !== version;
  };
  const mine = files.filter((one) => !OTHERS.test(one.path) && !isOld(one.path));
  const settings = mine.filter((one) => SETTINGS.test(one.path) && !SAMPLES.test(one.path)).sort((a, b) => deep(a.path) - deep(b.path) || (a.path < b.path ? -1 : 1));
  const own = settings.find((one) => /(?:^|\/)bloody\.json$/.test(one.path));
  // Everything that Bloody's own settings name is in their folder. Other tools reach out of theirs.
  const homes = own ? [folderOf(own.path)] : settings.slice(0, 4).map((one) => folderOf(one.path.replace(/\.vitepress\/.*$/, '')));
  // These tools have their pages beside the settings, in folders with any name.
  const beside = !own && settings.concat(mine.filter((one) => one.path === 'SUMMARY.md')).some((one) => /^(?:mint\.json|docs\.json|\.gitbook\.ya?ml|book\.toml|SUMMARY\.md|\.vitepress\/.*)$/.test(one.path));
  const rank = (path) => {
    if (path.length > 400) return 0;
    const page = PAGE.test(path);
    // What the other tools have in AsciiDoc is not moved yet. Links to it lead to GitHub.
    if (!own && /\.adoc$/i.test(path)) return 0;
    if (own) {
      const home = homes[0];
      if (!path.startsWith(home)) return 0;
      const rest = path.slice(home.length);
      if (rest === 'bloody.json') return 9;
      if (/^public\//.test(rest)) return 0;
      if (page) return SAMPLES.test(home + rest.split('/')[0] + '/') && home === '' ? 0 : 5;
      if (/(?:^|\/)meta\.json$/.test(rest)) return 8;
      // The description of an API lies beside the settings, or in a folder that says what it is.
      if (/^(?:(?:openapi|api|specs?)\/)?[^/]+\.(?:json|ya?ml)$/i.test(rest)) return 7;
      return !rest.includes('/') && /\.(?:svg|css|html)$/i.test(rest) ? 7 : 0;
    }
    if (settings.some((one) => one.path === path)) return 9;
    if (!path.includes('/')) return /^(?:package\.json|summary\.md)$/i.test(path) ? 8 : /^readme\.(?:md|markdown)$/i.test(path) ? 8 : TOP.test(path) || PAGE.test(path) ? 3 : 0;
    const near = FOLDERS.test(path) || (/(?:^|\/)content\/docs\//.test(path) && !SAMPLES.test(path)) || homes.some((home) => home && path.startsWith(home)) || (beside && !SAMPLES.test(path));
    if (!near) return 0;
    if (/(?:^|\/)(?:meta\.json|_category_\.(?:json|ya?ml)|SUMMARY\.md|sidebars?\.[cm]?[jt]s|_meta\.[jt]sx?|_meta\.json)$/.test(path)) return 7;
    if (page) return /(?:^|\/)i18n\//.test(path) ? 4 : 5;
    return BESIDE.test(path) && !/(?:^|\/)(?:package-lock\.json|[^/]*\.min\.[a-z]+)$/.test(path) ? 1 : 0;
  };
  const ranked = [];
  const names = [];
  for (const one of mine) {
    const at = rank(one.path);
    if (at > 0) ranked.push({ ...one, at }); else names.push(one.path);
  }
  ranked.sort((a, b) => b.at - a.at || (a.path < b.path ? -1 : 1));
  const read = [];
  let bytes = 0;
  let cut = 0;
  for (const one of ranked) {
    if (read.length >= limits.files || one.size > limits.one || bytes + one.size > limits.all) {
      names.push(one.path);
      if (PAGE.test(one.path)) cut += 1;
      continue;
    }
    bytes += one.size;
    read.push(one.path);
  }
  return { read, names: names.filter((name) => !/[\n\r]/.test(name)).slice(0, limits.names), cut };
}
