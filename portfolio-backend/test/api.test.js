const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path');
const createApp = require('../server');

test('API: contact, projects and admin protection', async t => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-'));
  const server = createApp({ dataDir, adminKey: 'k' }).listen(0);
  t.after(() => server.close());
  const base = `http://localhost:${server.address().port}/api`;
  const post = (url, body, headers = {}) => fetch(base + url, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body)
  });
  assert.equal((await post('/contact', { name: 'a' })).status, 400);
  assert.equal((await post('/contact', { name: 'Ali', email: 'a@b.co', message: 'Hello there, friend' })).status, 201);
  assert.equal((await fetch(base + '/messages')).status, 401);
  const saved = await (await fetch(base + '/messages', { headers: { 'x-api-key': 'k' } })).json();
  assert.equal(saved.length, 1);
  assert.equal((await post('/projects', { title: 'T', summary: 'S' })).status, 401);
  assert.equal((await post('/projects', { title: 'T', summary: 'S' }, { 'x-api-key': 'k' })).status, 201);
  assert.equal((await (await fetch(base + '/projects')).json()).length, 1);
});
