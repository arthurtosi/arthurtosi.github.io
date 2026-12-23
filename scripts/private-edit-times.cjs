// Preview by default. Each pair of writes commits atomically and checks for concurrent edits.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const config = require('../cloud/firebase-config.json');
const emulator = process.argv.includes('--emulator');
const apply = process.argv.includes('--apply');
const project = emulator ? 'demo-blog-idiomas' : config.firebase.projectId;
const origin = emulator ? 'http://127.0.0.1:8089' : 'https://firestore.googleapis.com';
const database = `projects/${project}/databases/(default)/documents`;
const token = emulator ? 'owner' : execFileSync('gcloud', ['auth', 'print-access-token'], {
  encoding: 'utf8', env: { ...process.env, CLOUDSDK_CONFIG: path.resolve(__dirname, '../.gcloud') }
}).trim();
async function call(url, body) {
  const response = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: 'Bearer ' + token, 'x-goog-user-project': project, 'content-type': 'application/json' },
    body: body && JSON.stringify(body)
  });
  if (!response.ok) throw Error('Firestore HTTP ' + response.status);
  return response.json();
}
async function main() {
  let pageToken = '', count = 0;
  do {
    const url = new URL(origin + '/v1/' + database + '/posts');
    url.searchParams.set('mask.fieldPaths', 'updated_at');
    if (pageToken) url.searchParams.set('pageToken', pageToken);
    const page = await call(url);
    for (const post of page.documents || []) {
      const edit = post.fields?.updated_at;
      if (!edit) continue;
      if (apply) {
        const id = post.name.split('/').pop();
        await call(origin + '/v1/' + database + ':commit', { writes: [
          { update: { name: database + '/postEdits/' + id, fields: { updated_at: edit } }, currentDocument: { exists: false } },
          { update: { name: post.name }, updateMask: { fieldPaths: ['updated_at'] }, currentDocument: { updateTime: post.updateTime } }
        ] });
      }
      count++;
    }
    pageToken = page.nextPageToken;
  } while (pageToken);
  console.log(project, apply ? 'Datas movidas:' : 'Datas a mover:', count);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
