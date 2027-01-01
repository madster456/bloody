import assert from 'node:assert/strict';
import { test } from 'node:test';
import shelter from '../api/shelter.mjs';

const ask = async (method, path, { token = 'x', body } = {}) => {
  const headers = { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(typeof body === 'string' ? { 'Content-Type': 'application/json' } : {}) };
  const answer = await shelter.fetch(new Request(`https://bloodydocs.com/api/shelter${path}`, { method, headers, body }));
  const text = await answer.text();
  return { status: answer.status, headers: answer.headers, value: text ? JSON.parse(text) : undefined };
};

test('pets are listed, filtered and paged', async () => {
  const all = await ask('GET', '/pets', { token: '' });
  assert.equal(all.status, 200);
  assert.equal(all.headers.get('x-total'), '3');
  assert.equal((await ask('GET', '/pets?kind=cat,dog')).value.items.length, 2);
  const first = await ask('GET', '/pets?limit=2');
  assert.equal(first.value.items.length, 2);
  const rest = await ask('GET', `/pets?limit=2&cursor=${first.value.next}`);
  assert.deepEqual([rest.value.items.length, rest.value.next], [1, null]);
});

test('a pet that is added comes back, with what the API knows of it', async () => {
  const added = await ask('POST', '/pets', { body: JSON.stringify({ name: '<b>Miso</b>', kind: 'cat', admin: true }) });
  assert.equal(added.status, 201);
  assert.equal(added.value.name, '<b>Miso</b>');
  assert.equal(added.value.admin, undefined);
  assert.match(added.headers.get('content-type'), /^application\/json/);
  assert.equal(added.headers.get('x-content-type-options'), 'nosniff');
});

test('what is wrong with a request is said with its status', async () => {
  const pet = JSON.stringify({ name: 'Miso', kind: 'cat' });
  assert.equal((await ask('POST', '/pets', { token: '', body: pet })).status, 401);
  assert.equal((await ask('POST', '/pets', { body: '{' })).status, 400);
  assert.equal((await ask('POST', '/pets', { body: '[]' })).status, 400);
  assert.equal((await ask('POST', '/pets', { body: JSON.stringify({ name: 'Miso', kind: 'cow' }) })).status, 400);
  assert.equal((await ask('POST', '/pets', { body: JSON.stringify({ name: 'Miso', kind: 'cat', chip: '985112004567890' }) })).status, 409);
  assert.equal((await ask('POST', '/pets', { body: JSON.stringify({ name: 'x'.repeat(20000), kind: 'cat' }) })).status, 413);
  assert.equal((await ask('GET', '/pets/pet_nope')).status, 404);
  assert.equal((await ask('GET', '/__proto__')).status, 404);
  assert.equal((await ask('POST', '/visits', { body: '{}' })).status, 422);
});

test('a pet changes, goes and has its photo taken', async () => {
  assert.equal((await ask('PATCH', '/pets/pet_7f3k', { body: '{"ready":false}' })).value.ready, false);
  assert.equal((await ask('GET', '/pets/pet_7f3k')).value.ready, true);
  const gone = await ask('DELETE', '/pets/pet_7f3k');
  assert.deepEqual([gone.status, gone.value], [204, undefined]);
  const form = new FormData();
  form.append('photo', new Blob(['x']), 'a.jpg');
  assert.equal((await ask('POST', '/pets/pet_7f3k/photos', { body: form })).status, 201);
  assert.equal((await ask('POST', '/visits', { body: JSON.stringify({ pet: 'pet_7f3k', at: '2027-01-15T09:30:00Z', visitor: { name: 'Ada', email: 'ada@example.com' } }) })).value.state, 'booked');
});

test('a browser on any site may ask', async () => {
  const may = await ask('OPTIONS', '/pets');
  assert.equal(may.status, 204);
  assert.equal(may.headers.get('access-control-allow-origin'), '*');
  assert.match(may.headers.get('access-control-allow-headers'), /Authorization/);
});
