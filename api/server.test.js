const { test } = require('node:test');
const assert = require('node:assert/strict');
const app = require('./server');

test('Notes API supports CRUD, validation, searching and sorting', async (t) => {
  const server = app.listen(0);
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}/api/notes`;

  async function request(path = '', method = 'GET', body) {
    const response = await fetch(base + path, {
      method,
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, body: response.status === 204 ? null : await response.json() };
  }

  assert.equal((await request('', 'POST', {})).status, 400);
  assert.equal((await request('', 'POST', { title: '  ' })).status, 400);
  assert.equal((await request('', 'POST', { title: 'A', content: 'x'.repeat(1001) })).status, 400);
  const first = await request('', 'POST', { title: ' First ', content: 'Hello world' });
  assert.equal(first.status, 201);
  assert.equal(first.body.title, 'First');
  assert.equal(first.body.createdAt, first.body.updatedAt);
  const second = await request('', 'POST', { title: 'Second', content: 'x'.repeat(1000) });
  assert.equal(second.status, 201);
  assert.deepEqual((await request('?sort=newest')).body.map((note) => note.id), [second.body.id, first.body.id]);
  assert.deepEqual((await request('?sort=oldest&q=HELLO')).body.map((note) => note.id), [first.body.id]);
  assert.equal((await request('?sort=invalid')).status, 400);
  assert.equal((await request(`/${first.body.id}`)).body.content, 'Hello world');
  assert.equal((await request(`/${first.body.id}`, 'PUT', { title: '' })).status, 400);
  assert.equal((await request(`/${first.body.id}`, 'PUT', { content: 'x'.repeat(1001) })).status, 400);
  const updated = await request(`/${first.body.id}`, 'PUT', { content: 'Updated' });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.content, 'Updated');
  assert.equal(updated.body.createdAt, first.body.createdAt);
  assert.ok(Date.parse(updated.body.updatedAt) >= Date.parse(first.body.updatedAt));
  assert.equal((await request(`/${first.body.id}`, 'DELETE')).status, 204);
  assert.equal((await request(`/${first.body.id}`)).status, 404);
  assert.equal((await request(`/${first.body.id}`, 'PUT', { title: 'Missing' })).status, 404);
  assert.equal((await request(`/${first.body.id}`, 'DELETE')).status, 404);

  assert.equal((await request('', 'POST', [])).status, 400);
  assert.equal((await request('', 'POST', [{ title: 'Valid' }, { title: '' }])).status, 400);
  assert.deepEqual((await request('')).body.map((note) => note.id), [second.body.id]);
  const batch = await request('', 'POST', [
    { title: 'Batch 1', content: 'First' },
    { title: 'Batch 2', content: 'Second' },
  ]);
  assert.equal(batch.status, 201);
  assert.deepEqual(batch.body.map((note) => note.title), ['Batch 1', 'Batch 2']);
  assert.deepEqual((await request('?sort=newest')).body.map((note) => note.id),
    [batch.body[1].id, batch.body[0].id, second.body.id]);
});
