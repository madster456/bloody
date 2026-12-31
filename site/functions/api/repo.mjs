// The docs of any public repository on GitHub: https://bloodydocs.com/github.com/owner/name.
// site/hosting/vercel.json sends the addresses here. See the README beside this folder.
import { makeHandler } from './_repo/handler.mjs';

const handle = makeHandler();

export const config = { maxDuration: 30 };

export default { fetch: handle };
