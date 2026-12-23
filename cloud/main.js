import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, collection, doc, getDoc, getDocs, query, where, writeBatch, deleteField, serverTimestamp, Timestamp, connectFirestoreEmulator } from 'firebase/firestore';
import DOMPurify from 'dompurify';
import { DateTime } from 'luxon';
import config from './firebase-config.json';
import '../public/style.css';
import '../public/translations.js';

// An explicit local-only mode keeps integration tests away from real posts.
const emulatorMode = import.meta.env.VITE_USE_EMULATORS === '1';
if (emulatorMode && !['localhost', '127.0.0.1'].includes(location.hostname)) throw new Error('Emulator mode is restricted to localhost.');
const firebase = initializeApp(emulatorMode ? { apiKey: 'demo-key', authDomain: 'localhost', projectId: 'demo-blog-idiomas', appId: 'demo-app' } : config.firebase);
const auth = getAuth(firebase);
const db = getFirestore(firebase);
if (emulatorMode) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9098', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8089);
}
const posts = collection(db, 'posts');
const editTimes = collection(db, 'postEdits');
const allowedTags = ['p', 'br', 'strong', 'b', 'em', 'i', 'h2', 'h3', 'a', 'ul', 'ol', 'li', 'blockquote'];
const clean = html => DOMPurify.sanitize(html, { ALLOWED_TAGS: allowedTags, ALLOWED_ATTR: ['href'], ALLOW_DATA_ATTR: false });
const owner = () => auth.currentUser?.uid === (emulatorMode ? 'demo-owner' : config.ownerUid);
const iso = value => value?.toDate ? value.toDate().toISOString() : value || null;
const display = snap => {
  const p = snap.data();
  const translations = Object.fromEntries(Object.entries(window.BlogTranslations.getTranslations(p)).map(([lang, version]) => [lang, { title: version.title, content: clean(version.content) }]));
  return { id: snap.id, ...p, content: clean(p.content || ''), translations, tags: p.tags || [], created_at: iso(p.created_at), updated_at: iso(p.updated_at), published_at: iso(p.published_at), planned_publication_at: iso(p.planned_publication_at) };
};
async function getPost(id, isAdmin) {
  const result = await getDoc(doc(posts, id));
  if (!result.exists() || (!isAdmin && result.data().status !== 'published')) throw new Error(window.blogText?.('postNotFound') || 'Post não encontrado.');
  return result;
}
function requireOwner() { if (!owner()) throw new Error(window.blogText?.('signInRequired') || 'Entre para continuar.'); }
function parseDate(value) {
  if (value === '') return null;
  const dt = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? DateTime.fromISO(value, { zone: 'America/Sao_Paulo' }) : null;
  if (!dt?.isValid || dt.toFormat("yyyy-MM-dd'T'HH:mm") !== value) throw new Error(window.blogText?.('invalidDate') || 'Informe uma data e hora válidas.');
  return Timestamp.fromDate(dt.toJSDate());
}
function validateTags(input) {
  if (!Array.isArray(input) || input.length > 20 || input.some(tag => typeof tag !== 'string')) throw new Error(window.blogText?.('invalidTags') || 'Use até 20 tags de texto por post.');
  const tags = new Map();
  for (const tag of input) {
    const name = tag.normalize('NFC').trim().replace(/\s+/g, ' ');
    if (!name) continue;
    if (name.length > 40 || /[,\u0000-\u001f\u007f]/.test(name)) throw new Error(window.blogText?.('invalidTag') || 'Cada tag deve ter até 40 caracteres e não pode conter vírgulas.');
    const key = name.toLocaleLowerCase('pt-BR');
    if (!tags.has(key)) tags.set(key, name);
  }
  return [...tags.values()];
}
async function savePost(input) {
  requireOwner();
  const id = input.id || crypto.randomUUID();
  const previous = input.id ? (await getPost(id, true)).data() : null;
  let requested = input.translations;
  if (requested === undefined) {
    requested = window.BlogTranslations.getTranslations(previous);
    const primary = requested.en ? 'en' : (requested.pt ? 'pt' : 'en');
    requested[primary] = { title: input.title, content: input.content };
  }
  if (!requested || typeof requested !== 'object' || Array.isArray(requested)) throw new Error(window.blogText?.('invalidVersion') || 'Informe uma versão válida do texto.');
  const translations = {};
  for (const lang of ['pt', 'en']) {
    const version = requested[lang];
    if (version == null) continue;
    if (typeof version.title !== 'string' || typeof version.content !== 'string') throw new Error(window.blogText?.('incompleteVersion') || 'Preencha título e texto em cada idioma utilizado.');
    const title = version.title.trim(), content = clean(version.content);
    const template = document.createElement('template'); template.innerHTML = content;
    const text = template.content.textContent.trim();
    if (!title && !text) continue;
    if (!title || title.length > 200 || !text) throw new Error(window.blogText?.('incompleteVersion') || 'Preencha título e texto em cada idioma utilizado.');
    if (content.length > 500000) throw new Error(window.blogText?.('tooLong') || 'O texto excede o tamanho permitido.');
    translations[lang] = { title, content };
  }
  const primary = translations.en || translations.pt;
  if (!primary) throw new Error(window.blogText?.('oneVersionRequired') || 'Escreva título e texto em pelo menos um idioma.');
  const status = input.status === 'published' ? 'published' : 'draft';
  let selected = previous?.status === 'published' ? previous.published_at : previous?.planned_publication_at;
  if (input.publicationDate !== undefined) selected = parseDate(input.publicationDate);
  const tags = validateTags(input.tags ?? previous?.tags ?? []);
  const data = { title: primary.title, content: primary.content, translations, tags, status, created_at: previous?.created_at || serverTimestamp(), updated_at: deleteField(), published_at: status === 'published' ? (selected || serverTimestamp()) : null, planned_publication_at: status === 'draft' ? (selected || null) : null };
  const batch = writeBatch(db);
  batch.set(doc(posts, id), data, { mergeFields: Object.keys(data) });
  batch.set(doc(editTimes, id), { updated_at: serverTimestamp() });
  await batch.commit();
  return { id };
}
window.blogCloud = {
  async login(email, password) {
    try { await signInWithEmailAndPassword(auth, email, password); }
    catch { throw new Error('Não foi possível entrar. Confira seu e-mail e sua senha.'); }
    if (!owner()) { await signOut(auth); throw new Error('Este acesso não está autorizado.'); }
  },
  async request(url, options = {}) {
    await auth.authStateReady();
    const method = options.method || 'GET';
    if (url === '/api/session') return { configured: true, authenticated: owner(), supportsTags: true };
    if (url === '/api/logout' && method === 'POST') { await signOut(auth); return { ok: true }; }
    if (url === '/api/posts') {
      const snaps = await getDocs(query(posts, where('status', '==', 'published')));
      return snaps.docs.map(display).sort((a, b) => b.published_at.localeCompare(a.published_at));
    }
    if (url.startsWith('/api/posts/')) return display(await getPost(decodeURIComponent(url.slice('/api/posts/'.length)), false));
    if (url === '/api/admin/posts' && method === 'GET') {
      requireOwner();
      const [snaps, edits] = await Promise.all([getDocs(posts), getDocs(editTimes)]);
      const times = new Map(edits.docs.map(snap => [snap.id, iso(snap.data().updated_at)]));
      return snaps.docs.map(display).map(post => ({
        ...post, updated_at: times.get(post.id) || post.updated_at || post.created_at
      })).sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''));
    }
    if (url === '/api/admin/posts' && method === 'POST') return savePost(JSON.parse(options.body));
    if (url.startsWith('/api/admin/posts/')) {
      requireOwner(); const id = decodeURIComponent(url.slice('/api/admin/posts/'.length));
      if (method === 'DELETE') {
        const batch = writeBatch(db);
        batch.delete(doc(posts, id));
        batch.delete(doc(editTimes, id));
        await batch.commit();
        return { ok: true };
      }
      return display(await getPost(id, true));
    }
    throw new Error('Operação não encontrada.');
  }
};
await import('../public/app.js');
