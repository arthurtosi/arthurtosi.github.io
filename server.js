const express = require('express');
const session = require('express-session');
const sanitizeHtml = require('sanitize-html');
const { DateTime } = require('luxon');
const { getTranslations } = require('./public/translations');
const { DatabaseSync } = require('node:sqlite');
const { randomBytes, scryptSync, timingSafeEqual, randomUUID } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const app = express();
const port = Number(process.env.PORT || 4173);
const dataDir = path.resolve(process.env.BLOG_DATA_DIR || path.join(__dirname, 'data'));
fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });
const db = new DatabaseSync(path.join(dataDir, 'blog.sqlite'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
// Migrations are additive, and each version either finishes completely or rolls back.
const migrations = [
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
   CREATE TABLE IF NOT EXISTS posts (id TEXT PRIMARY KEY, title TEXT NOT NULL, content TEXT NOT NULL, status TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, published_at TEXT);`,
  `CREATE TABLE tags (id INTEGER PRIMARY KEY, name TEXT NOT NULL, normalized_name TEXT NOT NULL UNIQUE);
   CREATE TABLE post_tags (post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE, tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE, PRIMARY KEY (post_id, tag_id));
   CREATE INDEX post_tags_tag_id ON post_tags(tag_id);`,
  `ALTER TABLE posts ADD COLUMN planned_publication_at TEXT;`,
  `ALTER TABLE posts ADD COLUMN translations TEXT;`
];
let version = db.prepare('PRAGMA user_version').get().user_version;
if (version > migrations.length) throw new Error('O banco foi criado por uma versão mais recente do blog.');
for (; version < migrations.length; version++) {
  db.exec('BEGIN IMMEDIATE');
  try { db.exec(migrations[version]); db.exec(`PRAGMA user_version = ${version + 1}; COMMIT`); }
  catch (error) { db.exec('ROLLBACK'); throw error; }
}
const tagNames = db.prepare('SELECT tags.name FROM tags JOIN post_tags ON tags.id = post_tags.tag_id WHERE post_tags.post_id = ? ORDER BY tags.name COLLATE NOCASE');
const withTags = post => {
  let translations = null;
  if (post.translations) translations = JSON.parse(post.translations);
  return { ...post, translations: getTranslations({ ...post, translations }), tags: tagNames.all(post.id).map(tag => tag.name) };
};
const getSetting = db.prepare('SELECT value FROM settings WHERE key = ?');
const clean = html => sanitizeHtml(html, { allowedTags: ['p', 'br', 'strong', 'b', 'em', 'i', 'h2', 'h3', 'a', 'ul', 'ol', 'li', 'blockquote'], allowedAttributes: { a: ['href'] }, allowedSchemes: ['http', 'https', 'mailto'], transformTags: { a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' }, true) } });
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.get('origin');
    if ((origin && origin !== `http://127.0.0.1:${port}` && origin !== `http://localhost:${port}`) || req.get('sec-fetch-site') === 'cross-site') return res.status(403).json({ error: 'Origem não permitida.' });
  }
  next();
});
app.use(express.json({ limit: '1mb' }));
app.use(session({ secret: randomBytes(32).toString('hex'), resave: false, saveUninitialized: false, cookie: { httpOnly: true, sameSite: 'strict', maxAge: 8 * 60 * 60 * 1000 } }));
const admin = (req, res, next) => req.session.admin ? next() : res.status(401).json({ error: 'Entre para continuar.' });
const now = () => new Date().toISOString();
let attempts = [];
app.get('/api/session', (req, res) => res.json({ configured: Boolean(getSetting.get('password')), authenticated: Boolean(req.session.admin), supportsTags: true }));
app.post('/api/setup', (req, res) => {
  if (getSetting.get('password')) return res.status(403).json({ error: 'A senha já foi definida.' });
  const password = req.body.password;
  if (typeof password !== 'string' || password.length < 10 || password.length > 256) return res.status(400).json({ error: 'Use uma senha entre 10 e 256 caracteres.' });
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('password', `${salt}:${hash}`);
  req.session.regenerate(err => { if (err) return res.status(500).json({ error: 'Não foi possível iniciar a sessão.' }); req.session.admin = true; res.json({ ok: true }); });
});
app.post('/api/login', (req, res) => {
  attempts = attempts.filter(t => Date.now() - t < 15 * 60 * 1000);
  if (attempts.length >= 10) return res.status(429).json({ error: 'Muitas tentativas. Aguarde 15 minutos.' });
  const stored = getSetting.get('password');
  if (!stored || typeof req.body.password !== 'string' || req.body.password.length > 256) return res.status(400).json({ error: 'Senha inválida.' });
  const [salt, hash] = stored.value.split(':');
  if (!timingSafeEqual(scryptSync(req.body.password, salt, 64), Buffer.from(hash, 'hex'))) { attempts.push(Date.now()); return res.status(401).json({ error: 'Senha incorreta.' }); }
  attempts = [];
  req.session.regenerate(err => { if (err) return res.status(500).json({ error: 'Não foi possível iniciar a sessão.' }); req.session.admin = true; res.json({ ok: true }); });
});
app.post('/api/logout', admin, (req, res) => req.session.destroy(() => res.json({ ok: true })));
app.get('/api/posts', (req, res) => res.json(db.prepare("SELECT id,title,content,translations,published_at FROM posts WHERE status = 'published' ORDER BY published_at DESC").all().map(withTags)));
app.get('/api/posts/:id', (req, res) => { const p = db.prepare("SELECT id,title,content,translations,published_at FROM posts WHERE id = ? AND status = 'published'").get(req.params.id); p ? res.json(withTags(p)) : res.status(404).json({ error: 'Post não encontrado.' }); });
app.get('/api/admin/posts', admin, (req, res) => res.json(db.prepare('SELECT * FROM posts ORDER BY updated_at DESC').all().map(withTags)));
app.get('/api/admin/posts/:id', admin, (req, res) => { const p = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id); p ? res.json(withTags(p)) : res.status(404).json({ error: 'Post não encontrado.' }); });
app.post('/api/admin/posts', admin, (req, res) => {
  const status = req.body.status === 'published' ? 'published' : 'draft';
  const id = typeof req.body.id === 'string' ? req.body.id : randomUUID();
  const old = db.prepare('SELECT * FROM posts WHERE id = ?').get(id);
  if (req.body.id && !old) return res.status(404).json({ error: 'Post não encontrado.' });
  let inputTranslations = req.body.translations;
  if (inputTranslations === undefined) {
    inputTranslations = old ? withTags(old).translations : {};
    const primary = inputTranslations.en ? 'en' : (inputTranslations.pt ? 'pt' : 'en');
    inputTranslations[primary] = { title: req.body.title, content: req.body.content };
  }
  if (!inputTranslations || typeof inputTranslations !== 'object' || Array.isArray(inputTranslations)) return res.status(400).json({ error: 'Informe uma versão válida do texto.' });
  const translations = {};
  for (const lang of ['pt', 'en']) {
    const version = inputTranslations[lang];
    if (version == null) continue;
    if (typeof version.title !== 'string' || typeof version.content !== 'string') return res.status(400).json({ error: 'Informe título e texto para cada versão.' });
    const title = version.title.trim(), content = clean(version.content);
    const text = sanitizeHtml(content, { allowedTags: [], allowedAttributes: {} }).trim();
    if (!title && !text) continue;
    if (!title || title.length > 200 || !text) return res.status(400).json({ error: 'Preencha título e texto em cada idioma utilizado.' });
    translations[lang] = { title, content };
  }
  const primary = translations.en || translations.pt;
  if (!primary) return res.status(400).json({ error: 'Escreva título e texto em pelo menos um idioma.' });
  const { title, content } = primary;
  // Missing tags means an older client is saving: preserve existing associations.
  const inputTags = req.body.tags === undefined ? (old ? withTags(old).tags : []) : req.body.tags;
  if (!Array.isArray(inputTags) || inputTags.length > 20 || inputTags.some(tag => typeof tag !== 'string')) return res.status(400).json({ error: 'Use até 20 tags de texto por post.' });
  const tags = new Map();
  for (const input of inputTags) {
    const name = input.normalize('NFC').trim().replace(/\s+/g, ' ');
    if (!name) continue;
    if (name.length > 40 || /[,\u0000-\u001f\u007f]/.test(name)) return res.status(400).json({ error: 'Cada tag deve ter até 40 caracteres e não pode conter vírgulas.' });
    const key = name.toLocaleLowerCase('pt-BR');
    if (!tags.has(key)) tags.set(key, name);
  }
  const time = now();
  let selectedDate = old?.status === 'published' ? old.published_at : old?.planned_publication_at;
  if (req.body.publicationDate !== undefined) {
    if (req.body.publicationDate === '') selectedDate = null;
    else {
      const raw = req.body.publicationDate;
      const parsed = typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw) ? DateTime.fromISO(raw, { zone: 'America/Sao_Paulo' }) : null;
      if (!parsed?.isValid || parsed.toFormat("yyyy-MM-dd'T'HH:mm") !== raw) return res.status(400).json({ error: 'Informe uma data e hora válidas.' });
      selectedDate = parsed.toUTC().toISO();
    }
  }
  const publishedAt = status === 'published' ? (selectedDate || time) : null;
  const plannedAt = status === 'draft' ? (selectedDate || null) : null;
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`INSERT INTO posts (id, title, content, status, created_at, updated_at, published_at, planned_publication_at, translations) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET title=excluded.title, content=excluded.content, status=excluded.status, updated_at=excluded.updated_at, published_at=excluded.published_at, planned_publication_at=excluded.planned_publication_at, translations=excluded.translations`).run(id, title, content, status, old?.created_at || time, time, publishedAt, plannedAt, JSON.stringify(translations));
    db.prepare('DELETE FROM post_tags WHERE post_id = ?').run(id);
    const insertTag = db.prepare('INSERT INTO tags (name, normalized_name) VALUES (?, ?) ON CONFLICT(normalized_name) DO NOTHING');
    const getTag = db.prepare('SELECT id FROM tags WHERE normalized_name = ?');
    const linkTag = db.prepare('INSERT INTO post_tags (post_id, tag_id) VALUES (?, ?)');
    for (const [key, name] of tags) { insertTag.run(name, key); linkTag.run(id, getTag.get(key).id); }
    db.exec('COMMIT');
  } catch (error) { db.exec('ROLLBACK'); throw error; }
  res.json({ id });
});
app.delete('/api/admin/posts/:id', admin, (req, res) => { const result = db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id); res.status(result.changes ? 200 : 404).json(result.changes ? { ok: true } : { error: 'Post não encontrado.' }); });
app.use(express.static(path.join(__dirname, 'public')));
app.get('/{*path}', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(port, '127.0.0.1', () => console.log(`Blog disponível em http://127.0.0.1:${port}`));
