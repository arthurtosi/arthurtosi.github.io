const { spawn } = require('node:child_process');
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'blog-local-test-'));
const base = 'http://127.0.0.1:4197';
let child, cookie = '';
const old = new DatabaseSync(path.join(dir, 'blog.sqlite'));
old.exec(`CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE posts (id TEXT PRIMARY KEY, title TEXT NOT NULL, content TEXT NOT NULL, status TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, published_at TEXT);
CREATE TABLE tags (id INTEGER PRIMARY KEY, name TEXT NOT NULL, normalized_name TEXT NOT NULL UNIQUE);
CREATE TABLE post_tags (post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE, tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE, PRIMARY KEY (post_id, tag_id));
CREATE INDEX post_tags_tag_id ON post_tags(tag_id); PRAGMA user_version=2;
INSERT INTO posts VALUES ('old-post', 'Existente', '<p>Conteúdo anterior</p>', 'published', '2026-12-08T12:00:00.000Z', '2026-12-08T12:00:00.000Z', '2026-12-08T12:00:00.000Z');`);
old.close();
async function req(url, method = 'GET', body, useCookie = true) {
  const headers = { 'content-type': 'application/json' }; if (useCookie && cookie) headers.cookie = cookie;
  const res = await fetch(base + url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  if (res.headers.get('set-cookie')) cookie = res.headers.get('set-cookie').split(';')[0];
  return { status: res.status, body: await res.json() };
}
async function stop() { if (child) { const c = child; await new Promise(r => { c.once('exit', r); c.kill(); }); child = null; } }
(async () => {
  child = spawn(process.execPath, ['server.js'], { cwd: process.cwd(), env: { ...process.env, PORT: '4197', BLOG_DATA_DIR: dir }, stdio: 'ignore' });
  let ready = false;
  for (let i = 0; i < 80; i++) { try { await req('/api/session'); ready = true; break; } catch { await new Promise(r => setTimeout(r, 50)); } }
  assert.ok(ready, 'servidor de teste iniciou');
  const prior = (await req('/api/posts/old-post')).body;
  assert.equal(prior.title, 'Existente'); assert.equal(prior.published_at, '2026-12-08T12:00:00.000Z');
  assert.equal((await req('/api/admin/posts')).status, 401);
  assert.equal((await req('/api/setup', 'POST', { password: 'senha-de-teste-123' })).status, 200);
  let result = await req('/api/admin/posts', 'POST', { title: 'Rascunho', content: '<p>Texto</p>', status: 'draft', tags: ['Pessoal'], publicationDate: '2020-01-02T13:45' });
  assert.equal(result.status, 200); const id = result.body.id;
  assert.equal((await req('/api/posts/' + id, 'GET', undefined, false)).status, 404);
  let p = (await req('/api/admin/posts/' + id)).body;
  assert.equal(p.planned_publication_at, '2020-01-02T16:45:00.000Z');
  await req('/api/admin/posts', 'POST', { id, title: p.title, content: p.content, status: 'published', tags: p.tags });
  p = (await req('/api/posts/' + id)).body;
  assert.equal(p.published_at, '2020-01-02T16:45:00.000Z'); assert.deepEqual(p.tags, ['Pessoal']);
  await req('/api/admin/posts', 'POST', { id, title: p.title, content: p.content, status: 'published', tags: p.tags, publicationDate: '2022-06-05T09:30' });
  p = (await req('/api/posts/' + id)).body; assert.equal(p.published_at, '2022-06-05T12:30:00.000Z');
  assert.equal((await req('/api/admin/posts', 'POST', { id, title: p.title, content: p.content, status: 'published', publicationDate: '2022-02-30T09:30' })).status, 400);
  assert.equal((await req('/api/posts/' + id)).body.published_at, '2022-06-05T12:30:00.000Z');
  await stop(); const check = new DatabaseSync(path.join(dir, 'blog.sqlite'), { readOnly: true });
  assert.equal(check.prepare('PRAGMA user_version').get().user_version, 3); assert.equal(check.prepare('PRAGMA integrity_check').get().integrity_check, 'ok'); check.close();
  console.log('OK: migração, rascunho privado e preservação das datas e tags.');
})().catch(err => { console.error(err); process.exitCode = 1; }).finally(async () => { await stop(); fs.rmSync(dir, { recursive: true, force: true }); });
