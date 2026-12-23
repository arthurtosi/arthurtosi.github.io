// Run only after Firestore rules have been verified. Existing documents are never overwritten.
const { DatabaseSync } = require('node:sqlite');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const config = require('../cloud/firebase-config.json');
const project = config.firebase.projectId;
const input = path.join(__dirname, '..', 'data', 'blog.sqlite');
if (!fs.existsSync(input)) throw new Error('Banco local não encontrado.');
const db = new DatabaseSync(input, { readOnly: true });
db.exec('BEGIN');
const columns = db.prepare('PRAGMA table_info(posts)').all().map(column => column.name);
const records = db.prepare('SELECT * FROM posts ORDER BY id').all();
const findTags = db.prepare('SELECT tags.name FROM tags JOIN post_tags ON tags.id = post_tags.tag_id WHERE post_tags.post_id = ? ORDER BY tags.name COLLATE NOCASE');
const converted = records.flatMap(post => {
  const stamp = value => value ? { timestampValue: new Date(value).toISOString() } : { nullValue: null };
  const text = value => ({ stringValue: value });
  const tags = findTags.all(post.id).map(tag => text(tag.name));
  return [{ update: { name: `projects/${project}/databases/(default)/documents/posts/${post.id}`, fields: {
    title: text(post.title), content: text(post.content), status: text(post.status), tags: { arrayValue: { values: tags } },
    created_at: stamp(post.created_at), published_at: stamp(post.published_at),
    planned_publication_at: stamp(columns.includes('planned_publication_at') ? post.planned_publication_at : null)
  } }, currentDocument: { exists: false } }, {
    update: { name: `projects/${project}/databases/(default)/documents/postEdits/${post.id}`, fields: { updated_at: stamp(post.updated_at) } },
    currentDocument: { exists: false }
  }];
});
db.exec('COMMIT'); db.close();
if (converted.length > 400) throw new Error('A migração precisa ser feita em lotes revisados.');
if (process.argv.includes('--dry-run')) { console.log(`Leitura pronta: ${records.length} textos, sem alterar dados.`); process.exit(0); }
if (config.ownerUid === 'PENDING') throw new Error('Configure o proprietário e as regras antes da migração.');
if (!converted.length) { console.log('Nenhum texto para migrar.'); process.exit(0); }
const env = { ...process.env, CLOUDSDK_CONFIG: path.join(__dirname, '..', '.gcloud') };
const accessToken = execFileSync('gcloud', ['auth', 'print-access-token'], { encoding: 'utf8', env }).trim();
(async () => {
  const url = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents:commit`;
  const response = await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json', 'x-goog-user-project': project }, body: JSON.stringify({ writes: converted }) });
  if (!response.ok) throw new Error(`Migração recusada (HTTP ${response.status}); nenhum texto existente foi substituído.`);
  console.log(`Migração concluída: ${records.length} textos.`);
})().catch(err => { console.error(err.message); process.exitCode = 1; });
