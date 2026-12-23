import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, collection, doc, getDoc, getDocs, query, where, setDoc, deleteDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import DOMPurify from 'dompurify';
import { DateTime } from 'luxon';
import config from './firebase-config.json';
import '../public/style.css';

const firebase = initializeApp(config.firebase);
const auth = getAuth(firebase);
const db = getFirestore(firebase);
const posts = collection(db, 'posts');
const allowedTags = ['p', 'br', 'strong', 'b', 'em', 'i', 'h2', 'h3', 'a', 'ul', 'ol', 'li', 'blockquote'];
const clean = html => DOMPurify.sanitize(html, { ALLOWED_TAGS: allowedTags, ALLOWED_ATTR: ['href'], ALLOW_DATA_ATTR: false });
const owner = () => auth.currentUser?.uid === config.ownerUid;
const iso = value => value?.toDate ? value.toDate().toISOString() : value || null;
const display = snap => {
  const p = snap.data();
  return { id: snap.id, ...p, content: clean(p.content || ''), tags: p.tags || [], created_at: iso(p.created_at), updated_at: iso(p.updated_at), published_at: iso(p.published_at), planned_publication_at: iso(p.planned_publication_at) };
};
async function getPost(id, isAdmin) {
  const result = await getDoc(doc(posts, id));
  if (!result.exists() || (!isAdmin && result.data().status !== 'published')) throw new Error('Post não encontrado.');
  return result;
}
function requireOwner() { if (!owner()) throw new Error('Entre para continuar.'); }
function parseDate(value) {
  if (value === '') return null;
  const dt = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? DateTime.fromISO(value, { zone: 'America/Sao_Paulo' }) : null;
  if (!dt?.isValid || dt.toFormat("yyyy-MM-dd'T'HH:mm") !== value) throw new Error('Informe uma data e hora válidas.');
  return Timestamp.fromDate(dt.toJSDate());
}
function validateTags(input) {
  if (!Array.isArray(input) || input.length > 20 || input.some(tag => typeof tag !== 'string')) throw new Error('Use até 20 tags de texto por post.');
  const tags = new Map();
  for (const tag of input) {
    const name = tag.normalize('NFC').trim().replace(/\s+/g, ' ');
    if (!name) continue;
    if (name.length > 40 || /[,\u0000-\u001f\u007f]/.test(name)) throw new Error('Cada tag deve ter até 40 caracteres e não pode conter vírgulas.');
    const key = name.toLocaleLowerCase('pt-BR');
    if (!tags.has(key)) tags.set(key, name);
  }
  return [...tags.values()];
}
async function savePost(input) {
  requireOwner();
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const content = typeof input.content === 'string' ? clean(input.content) : '';
  if (!title || title.length > 200) throw new Error('Informe um título de até 200 caracteres.');
  const template = document.createElement('template'); template.innerHTML = content;
  if (!template.content.textContent.trim()) throw new Error('Escreva o conteúdo do post.');
  if (content.length > 500000) throw new Error('O texto excede o tamanho permitido.');
  const id = input.id || crypto.randomUUID();
  const previous = input.id ? (await getPost(id, true)).data() : null;
  const status = input.status === 'published' ? 'published' : 'draft';
  let selected = previous?.status === 'published' ? previous.published_at : previous?.planned_publication_at;
  if (input.publicationDate !== undefined) selected = parseDate(input.publicationDate);
  const tags = validateTags(input.tags ?? previous?.tags ?? []);
  await setDoc(doc(posts, id), { title, content, tags, status, created_at: previous?.created_at || serverTimestamp(), updated_at: serverTimestamp(), published_at: status === 'published' ? (selected || serverTimestamp()) : null, planned_publication_at: status === 'draft' ? (selected || null) : null });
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
      requireOwner(); const snaps = await getDocs(posts);
      return snaps.docs.map(display).sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''));
    }
    if (url === '/api/admin/posts' && method === 'POST') return savePost(JSON.parse(options.body));
    if (url.startsWith('/api/admin/posts/')) {
      requireOwner(); const id = decodeURIComponent(url.slice('/api/admin/posts/'.length));
      if (method === 'DELETE') { await deleteDoc(doc(posts, id)); return { ok: true }; }
      return display(await getPost(id, true));
    }
    throw new Error('Operação não encontrada.');
  }
};
await import('../public/app.js');
