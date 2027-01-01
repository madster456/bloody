// The made-up API behind /docs/openapi/shelter, so that its pages can be tried: /api/shelter/pets and so on.
// It answers from what is written here and from the request itself, and keeps nothing.

const MOST = 16 * 1024;
const KINDS = ['cat', 'dog', 'rabbit'];
const PETS = [
  { id: 'pet_7f3k', name: 'Miso', kind: 'cat', born: '2024-05-02', chip: '985112004567890', traits: { indoor: true, lives: 9 }, ready: true, arrived: '2026-11-03T09:30:00Z', place: 'Hall 2, box 14' },
  { id: 'pet_2b9x', name: 'Otto', kind: 'dog', born: '2021-08-19', chip: '985112001112223', traits: { walks: 3, off_leash: false }, ready: true, arrived: '2026-10-21T14:05:00Z', place: 'Yard 1' },
  { id: 'pet_5c0q', name: 'Clover', kind: 'rabbit', born: '2025-03-11', ready: false, arrived: '2026-10-02T11:45:00Z', place: 'Hall 1, hutch 3' },
];
const SHARED = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Expose-Headers': 'Location, X-Total',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
};

const answer = (status, value, more = {}) => new Response(value === undefined ? null : JSON.stringify(value), { status, headers: { ...SHARED, ...(value === undefined ? {} : { 'Content-Type': 'application/json' }), ...more } });
const problem = (status, title, detail) => answer(status, { title, status, detail }, { 'Content-Type': 'application/problem+json' });
const noPet = () => problem(404, 'Not found', `There is no such pet. Those here are ${PETS.map((pet) => pet.id).join(', ')}.`);

/** The body as an object, or an answer that says what is wrong with it. */
async function read(request) {
  let size = 0;
  const parts = [];
  for await (const part of request.body ?? []) {
    size += part.length;
    if (size > MOST) return problem(413, 'Too large', 'This API takes bodies of at most 16 kB.');
    parts.push(part);
  }
  try {
    const value = JSON.parse(Buffer.concat(parts).toString('utf8'));
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  } catch { /* said below */ }
  return problem(400, 'Not a JSON object', 'The body has to be an object in JSON.');
}

const text = (value, most) => typeof value === 'string' && value.length > 0 && value.length <= most;
/** What is wrong with the fields of a pet, or nothing. */
function wrongWith(pet) {
  if ('name' in pet && !text(pet.name, 60)) return 'The `name` is a text of 1 to 60 characters.';
  if ('kind' in pet && !KINDS.includes(pet.kind)) return `The \`kind\` is one of ${KINDS.join(', ')}.`;
  if ('chip' in pet && !/^[0-9]{15}$/.test(pet.chip)) return 'The `chip` has 15 digits.';
  if ('ready' in pet && typeof pet.ready !== 'boolean') return '`ready` is true or false.';
  return '';
}
const only = (from, names) => Object.fromEntries(names.filter((name) => from[name] !== undefined).map((name) => [name, from[name]]));

async function shelter(request) {
  const url = new URL(request.url), method = request.method;
  const path = (url.searchParams.get('at') ?? url.pathname.replace(/^\/api\/shelter\/?/, '')).split('/').filter(Boolean);
  if (method === 'OPTIONS') return answer(204, undefined, { 'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400' });
  const token = /^Bearer \S/.test(request.headers.get('authorization') ?? '');
  const noToken = () => problem(401, 'No token', 'This needs a token. The API is made up, so any word will do.');
  const pet = PETS.find((one) => one.id === path[1]);

  if (path[0] === 'pets' && path.length === 1 && method === 'GET') {
    const kinds = (url.searchParams.get('kind') ?? '').split(',').filter(Boolean), ready = url.searchParams.get('ready') === 'true';
    const found = PETS.filter((one) => (!kinds.length || kinds.includes(one.kind)) && (!ready || one.ready));
    const from = Math.max(0, found.findIndex((one) => one.id === url.searchParams.get('cursor'))), limit = Math.min(100, Math.max(1, Number.parseInt(url.searchParams.get('limit') ?? '20', 10) || 20));
    return answer(200, { items: found.slice(from, from + limit), next: found[from + limit]?.id ?? null }, { 'X-Total': String(found.length) });
  }
  if (path[0] === 'pets' && path.length === 1 && method === 'POST') {
    if (!token) return noToken();
    const body = await read(request);
    if (body instanceof Response) return body;
    if (!('name' in body) || !('kind' in body)) return problem(400, 'Something is missing', 'A pet needs a `name` and a `kind`.');
    const wrong = wrongWith(body);
    if (wrong) return problem(400, 'Something is wrong', wrong);
    if (body.chip && body.chip === PETS[0].chip) return problem(409, 'Known already', `${PETS[0].name} has this chip. See ${PETS[0].id}.`);
    return answer(201, { id: 'pet_new1', ...only(body, ['name', 'kind', 'born', 'chip', 'traits']), ready: false, arrived: new Date().toISOString().replace(/\.\d+/, '') }, { Location: '/api/shelter/pets/pet_new1' });
  }
  if (path[0] === 'pets' && path.length === 2 && method === 'GET') return pet ? answer(200, pet) : noPet();
  if (path[0] === 'pets' && path.length === 2 && method === 'PATCH') {
    if (!token) return noToken();
    if (!pet) return noPet();
    const body = await read(request);
    if (body instanceof Response) return body;
    const wrong = wrongWith(body);
    return wrong ? problem(400, 'Something is wrong', wrong) : answer(200, { ...pet, ...only(body, ['name', 'ready', 'notes']) });
  }
  if (path[0] === 'pets' && path.length === 2 && method === 'DELETE') return !token ? noToken() : pet ? answer(204) : noPet();
  if (path[0] === 'pets' && path.length === 3 && path[2] === 'photos' && method === 'POST') {
    if (!token) return noToken();
    if (!pet) return noPet();
    // The photo itself is not read: there is nowhere it would go.
    request.body?.cancel().catch(() => {});
    return answer(201, { url: `https://photos.example.com/${pet.id}/1.jpg` });
  }
  if (path[0] === 'visits' && path.length === 1 && method === 'POST') {
    if (!token) return noToken();
    const body = await read(request);
    if (body instanceof Response) return body;
    const when = Date.parse(body.at);
    if (!PETS.some((one) => one.id === body.pet)) return problem(422, 'No such pet', `Those here are ${PETS.map((one) => one.id).join(', ')}.`);
    if (!Number.isFinite(when)) return problem(422, 'No such time', '`at` is a time such as 2027-01-15T09:30:00Z.');
    if (!body.visitor || !text(body.visitor.name, 100) || !text(body.visitor.email, 200)) return problem(422, 'Who is coming?', 'A `visitor` has a `name` and an `email`.');
    return answer(201, { id: 'vis_20c1', pet: body.pet, at: body.at, visitor: only(body.visitor, ['name', 'email']), ...only(body, ['remind_at']), state: 'booked' });
  }
  return problem(404, 'Not found', 'This API has /pets, /pets/{petId}, /pets/{petId}/photos and /visits.');
}

export default { fetch: shelter };
