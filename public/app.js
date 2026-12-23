const app = document.querySelector('#app');
const dictionary = {
  pt: {
    site: 'Arthur Tosi', writing: 'Área de escrita',
    eyebrow: 'Ideias', hero: 'Reflexões minhas', introduction: 'Um lugar (que muitos chamam de blog) para guardar o que vou pensando e entendendo do mundo acelerado.',
    recent: 'Textos recentes', oneText: 'texto', manyTexts: 'textos', filterLabel: 'Filtrar por', filterAria: 'Filtrar textos por tag', all: 'Todos', empty: 'Ainda não publiquei nada por aqui.', emptyFilter: 'Nenhum texto com essa tag.',
    onlyPt: 'Só está disponível em português.', onlyEn: 'Só está disponível em inglês.', backPosts: '← Todos os textos', backBlog: '← Voltar ao blog', publishedAt: 'Publicado em', lastEdited: 'Última edição:', postTags: 'Tags deste texto',
    loginTitle: 'Área de escrita', createPassword: 'Crie sua senha', loginCloud: 'Entre com seu e-mail e senha para escrever e editar seus textos.', loginLocal: 'Entre para escrever e editar seus textos.', setupHelp: 'Esta senha protege a área de escrita neste computador. Use pelo menos 10 caracteres.', email: 'E-mail', password: 'Senha', confirmPassword: 'Confirme a senha', enter: 'Entrar', createAndEnter: 'Criar senha e entrar', passwordMismatch: 'As senhas não coincidem.', loginError: 'Não foi possível entrar. Confira seu e-mail e sua senha.', notAuthorized: 'Este acesso não está autorizado.',
    viewBlog: '← Ver blog', yourWriting: 'Seu espaço de escrita', yourPosts: 'Seus textos', logout: 'Sair', newPost: 'Novo texto', allPosts: 'Todos os textos', draft: 'Rascunho', published: 'Publicado', editedOn: 'Editado em', edit: 'Editar', emptyAdmin: 'Nenhum rascunho por aqui ainda.', backAdmin: '← Seus textos', editPost: 'Editar texto', publishedHelp: 'O texto já está no ar. É só salvar para atualizar.', draftHelp: 'O rascunho fica só pra você até publicar.', versionHelp: 'Pode escrever em um idioma só. Coloque título e texto em cada versão que usar.', portugueseVersion: 'Versão em português', englishVersion: 'Versão em inglês', optional: 'opcional', title: 'Título', titlePlaceholder: 'Dê um título ao seu texto', body: 'Texto', startWriting: 'Comece a escrever...',
    tags: 'Tags', tagsPlaceholder: 'Ex.: reflexões, tecnologia', tagsHelp: 'Separe as tags por vírgulas. Elas valem para os dois idiomas.', publicationDate: 'Data e hora de publicação', dateHelp: 'Horário de São Paulo. Em branco, usa o momento da publicação. Escolher uma data futura não agenda o post.', formatting: 'Formatação de texto', bold: 'Negrito', italic: 'Itálico', heading: 'Título', subheading: 'Subtítulo', paragraph: 'Parágrafo', link: 'Link', save: 'Salvar alterações', saveDraft: 'Salvar rascunho', publish: 'Publicar', delete: 'Excluir texto', confirmDelete: 'Excluir este texto? Esta ação não pode ser desfeita.', unsaved: 'Sair sem salvar as alterações?', selectLink: 'Selecione o texto que receberá o link.', linkPrompt: 'Cole o endereço do link (https://...)', invalidLink: 'Informe um link válido começando com https:// ou http://.', invalidVersion: 'Informe uma versão válida do texto.', incompleteVersion: 'Preencha título e texto em cada idioma utilizado.', oneVersionRequired: 'Escreva título e texto em pelo menos um idioma.', tooLong: 'O texto excede o tamanho permitido.', invalidDate: 'Informe uma data e hora válidas.', invalidTags: 'Use até 20 tags de texto por post.', invalidTag: 'Cada tag deve ter até 40 caracteres e não pode conter vírgulas.', signInRequired: 'Entre para continuar.', postNotFound: 'Post não encontrado.', genericError: 'Não foi possível concluir a operação.', missingPage: 'Página não encontrada.', oops: 'Ops.'
  },
  en: {
    site: 'Arthur Tosi', writing: 'Writing area',
    eyebrow: 'Ideas', hero: 'My reflections', introduction: 'A place (some call it a blog) to write down what I’m thinking as I try to make sense of a world that moves so fast.',
    recent: 'Recent posts', oneText: 'post', manyTexts: 'posts', filterLabel: 'Filter by', filterAria: 'Filter posts by tag', all: 'All', empty: 'I haven’t posted anything here yet.', emptyFilter: 'No posts with this tag.',
    onlyPt: 'Only available in Portuguese.', onlyEn: 'Only available in English.', backPosts: '← All posts', backBlog: '← Back to the blog', publishedAt: 'Published on', lastEdited: 'Last edited:', postTags: 'Post tags',
    loginTitle: 'Writing area', createPassword: 'Create your password', loginCloud: 'Sign in with your email and password to write and edit posts.', loginLocal: 'Sign in to write and edit posts.', setupHelp: 'This password protects the writing area on this computer. Use at least 10 characters.', email: 'Email', password: 'Password', confirmPassword: 'Confirm password', enter: 'Sign in', createAndEnter: 'Create password and sign in', passwordMismatch: 'The passwords do not match.', loginError: 'Could not sign in. Check your email and password.', notAuthorized: 'This account is not authorized.',
    viewBlog: '← View blog', yourWriting: 'Your writing space', yourPosts: 'Your posts', logout: 'Sign out', newPost: 'New post', allPosts: 'All posts', draft: 'Draft', published: 'Published', editedOn: 'Edited on', edit: 'Edit', emptyAdmin: 'No drafts here yet.', backAdmin: '← Your posts', editPost: 'Edit post', publishedHelp: 'This post is live. Save to update it.', draftHelp: 'Your draft stays private until you publish it.', versionHelp: 'One language is enough. Give each version a title and some text.', portugueseVersion: 'Portuguese version', englishVersion: 'English version', optional: 'optional', title: 'Title', titlePlaceholder: 'Give your post a title', body: 'Text', startWriting: 'Start writing...',
    tags: 'Tags', tagsPlaceholder: 'E.g. reflections, technology', tagsHelp: 'Separate tags with commas. The same tags are used in both languages.', publicationDate: 'Publication date and time', dateHelp: 'São Paulo time. Leave blank to use the publication time. A future date does not schedule the post.', formatting: 'Text formatting', bold: 'Bold', italic: 'Italic', heading: 'Heading', subheading: 'Subheading', paragraph: 'Paragraph', link: 'Link', save: 'Save changes', saveDraft: 'Save draft', publish: 'Publish', delete: 'Delete post', confirmDelete: 'Delete this post? This cannot be undone.', unsaved: 'You have unsaved changes. Leave anyway?', selectLink: 'Select the text that should become a link.', linkPrompt: 'Paste the link address (https://...)', invalidLink: 'Enter a valid link starting with https:// or http://.', invalidVersion: 'Enter a valid version of the post.', incompleteVersion: 'Enter a title and text for each language you use.', oneVersionRequired: 'Write a title and text in at least one language.', tooLong: 'The text exceeds the allowed size.', invalidDate: 'Enter a valid date and time.', invalidTags: 'Use up to 20 text tags per post.', invalidTag: 'Each tag must have at most 40 characters and no commas.', signInRequired: 'Sign in to continue.', postNotFound: 'Post not found.', genericError: 'Could not complete the action.', missingPage: 'Page not found.', oops: 'Something went wrong.'
  }
};
const languageKey = 'blog-language';
let language = localStorage.getItem(languageKey) === 'en' ? 'en' : 'pt';
let dirty = false;
let editorContext = null;
const t = key => dictionary[language][key] || key;
window.blogText = t;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const locale = () => language === 'pt' ? 'pt-BR' : 'en-US';
const date = value => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(new Date(value));
const dateTime = value => `${date(value)} · ${new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Sao_Paulo' }).format(new Date(value))}`;
function inputDate(value) {
  if (!value) return '';
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(value)).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}
const route = () => window.blogCloud ? new URL(location.hash.slice(1) || '/', location.origin) : new URL(location.href);
const tagKey = value => value.normalize('NFC').toLocaleLowerCase('pt-BR');
const tagUrl = tag => `/?tag=${encodeURIComponent(tag)}`;
const missingNotice = version => version.language === 'pt' ? t('onlyPt') : t('onlyEn');
function syncChrome() {
  document.documentElement.lang = language === 'pt' ? 'pt-BR' : 'en';
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('introduction'));
  document.querySelector('#site-name').textContent = t('site');
  document.querySelector('#admin-link').textContent = t('writing');
  document.querySelectorAll('[data-language]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
}
function snapshot() {
  const form = document.querySelector('#post-form');
  if (form && editorContext) return { type: 'editor', ...editorContext, tags: form.querySelector('#tags')?.value || '', publicationDate: form.querySelector('#publication-date').value, translations: Object.fromEntries(['pt', 'en'].map(lang => [lang, { title: form.querySelector(`#title-${lang}`).value, content: form.querySelector(`#content-${lang}`).innerHTML }])) };
  const login = document.querySelector('#login-form');
  if (login) return { type: 'login', email: login.querySelector('#email')?.value || '', password: login.querySelector('#password')?.value || '', confirm: login.querySelector('#confirm-password')?.value || '' };
  return null;
}
document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click', () => {
  if (language === button.dataset.language) return;
  const preserved = snapshot();
  language = button.dataset.language; localStorage.setItem(languageKey, language); syncChrome(); render(preserved);
}));
async function api(url, options = {}) {
  if (window.blogCloud) return window.blogCloud.request(url, options);
  const response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers } });
  const data = await response.json();
  if (!response.ok) throw new Error(language === 'pt' ? (data.error || t('genericError')) : t('genericError'));
  return data;
}
function go(path) {
  if (dirty && !confirm(t('unsaved'))) return;
  dirty = false; editorContext = null; history.pushState({}, '', window.blogCloud ? '#' + path : path); render(); window.scrollTo(0, 0);
}
window.addEventListener('beforeunload', event => { if (dirty) { event.preventDefault(); event.returnValue = ''; } });
window.addEventListener('popstate', () => { dirty = false; editorContext = null; render(); });
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-nav]');
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); const href = link.getAttribute('href'); go(window.blogCloud && href.startsWith('#') ? href.slice(1) : href); }
});
function fixCloudLinks() {
  if (!window.blogCloud) return;
  document.querySelectorAll('a[data-nav]').forEach(link => { const href = link.getAttribute('href'); if (href?.startsWith('/')) link.setAttribute('href', '#' + href); });
}
if (window.blogCloud) new MutationObserver(fixCloudLinks).observe(document.body, { childList: true, subtree: true });
fixCloudLinks();
function meta(post) {
  const updated = post.updated_at && post.created_at && new Date(post.updated_at) - new Date(post.created_at) > 1000;
  return `<span>${t('publishedAt')} ${dateTime(post.published_at)}</span>${updated ? `<span>${t('lastEdited')} ${dateTime(post.updated_at)}</span>` : ''}`;
}
async function home() {
  const posts = (await api('/api/posts')).map(post => ({ ...post, tags: post.tags || [] }));
  const tags = [...new Map(posts.flatMap(post => post.tags).map(tag => [tagKey(tag), tag])).values()].sort((a, b) => a.localeCompare(b, locale()));
  const requestedTag = route().searchParams.get('tag');
  const selectedTag = tags.find(tag => tagKey(tag) === tagKey(requestedTag || ''));
  const visiblePosts = (requestedTag ? posts.filter(post => post.tags.some(tag => tagKey(tag) === tagKey(requestedTag))) : posts).map(post => ({ ...post, version: window.BlogTranslations.resolve(post, language) })).filter(post => post.version);
  app.innerHTML = `<section class="intro"><span class="eyebrow">${t('eyebrow')}</span><h1>${t('hero')}</h1><p>${t('introduction')}</p></section>
    <section><div class="section-heading"><h2>${t('recent')}</h2><span class="muted">${visiblePosts.length} ${t(visiblePosts.length === 1 ? 'oneText' : 'manyTexts')}</span></div>
    ${tags.length || requestedTag ? `<nav class="filters" aria-label="${t('filterAria')}"><span class="filters-label">${t('filterLabel')}</span><a href="/" class="filter${requestedTag ? '' : ' selected'}" ${requestedTag ? '' : 'aria-current="page"'} data-nav>${t('all')}</a>${tags.map(tag => `<a class="filter${selectedTag === tag ? ' selected' : ''}" ${selectedTag === tag ? 'aria-current="page"' : ''} href="${esc(tagUrl(tag))}" data-nav>${esc(tag)}</a>`).join('')}</nav>` : ''}
    ${visiblePosts.length ? visiblePosts.map(post => `<a class="post-row" href="/post/${esc(post.id)}" data-nav><span class="post-date">${dateTime(post.published_at)}</span><span class="post-info"><span class="post-title" lang="${post.version.language}">${esc(post.version.title)}</span>${post.version.fallback ? `<span class="translation-fallback">${missingNotice(post.version)}</span>` : ''}${post.tags.length ? `<span class="post-tags">${post.tags.map(tag => `<span class="post-tag">${esc(tag)}</span>`).join('')}</span>` : ''}</span><span class="post-arrow" aria-hidden="true">↗</span></a>`).join('') : `<p class="empty">${t(requestedTag ? 'emptyFilter' : 'empty')}</p>`}</section>`;
}
async function post(id) {
  const p = await api(`/api/posts/${encodeURIComponent(id)}`); p.tags ||= [];
  const version = window.BlogTranslations.resolve(p, language);
  if (!version) throw new Error(t('missingPage'));
  document.title = `${version.title} — ${t('site')}`;
  app.innerHTML = `<article class="article"><a href="/" class="back" data-nav>${t('backPosts')}</a><h1 lang="${version.language}">${esc(version.title)}</h1><div class="article-meta">${meta(p)}</div>${version.fallback ? `<p class="translation-notice" role="note">${missingNotice(version)}</p>` : ''}${p.tags.length ? `<nav class="article-tags" aria-label="${t('postTags')}">${p.tags.map(tag => `<a class="filter" href="${esc(tagUrl(tag))}" data-nav>${esc(tag)}</a>`).join('')}</nav>` : ''}<div class="article-body" lang="${version.language}">${version.content}</div></article>`;
}
async function login(configured, preserved) {
  const cloud = Boolean(window.blogCloud);
  const loginInfo = cloud ? t('loginCloud') : t(configured ? 'loginLocal' : 'setupHelp');
  app.innerHTML = `<section class="admin"><a href="/" class="back" data-nav>${t('backBlog')}</a><h1 class="admin-title">${t(cloud || configured ? 'loginTitle' : 'createPassword')}</h1><p class="help">${loginInfo}</p><form class="form" id="login-form">${cloud ? `<label class="label" for="email">${t('email')}</label><input class="input" id="email" type="email" autocomplete="username" required>` : ''}<label class="label" for="password">${t('password')}</label><input class="input" id="password" type="password" ${cloud ? '' : 'minlength="10" maxlength="256"'} autocomplete="${cloud || configured ? 'current-password' : 'new-password'}" required>${!cloud && !configured ? `<label class="label" for="confirm-password">${t('confirmPassword')}</label><input class="input" id="confirm-password" type="password" minlength="10" maxlength="256" autocomplete="new-password" required>` : ''}<p class="error" id="error" role="alert"></p><button class="btn primary" type="submit">${t(cloud || configured ? 'enter' : 'createAndEnter')}</button></form></section>`;
  const form = document.querySelector('#login-form');
  if (preserved?.type === 'login') { if (form.querySelector('#email')) form.querySelector('#email').value = preserved.email; form.querySelector('#password').value = preserved.password; if (form.querySelector('#confirm-password')) form.querySelector('#confirm-password').value = preserved.confirm; }
  form.addEventListener('submit', async event => {
    event.preventDefault(); const error = form.querySelector('#error'); const password = form.querySelector('#password').value;
    if (!cloud && !configured && password !== form.querySelector('#confirm-password').value) { error.textContent = t('passwordMismatch'); return; }
    try { if (cloud) await window.blogCloud.login(form.querySelector('#email').value, password); else await api(configured ? '/api/login' : '/api/setup', { method: 'POST', body: JSON.stringify({ password }) }); render(); } catch (e) { error.textContent = cloud ? t('loginError') : e.message; }
  });
}
async function dashboard() {
  const posts = await api('/api/admin/posts');
  app.innerHTML = `<section class="admin"><a href="/" class="back" data-nav>${t('viewBlog')}</a><div class="admin-head"><div><span class="eyebrow">${t('yourWriting')}</span><h1 class="admin-title">${t('yourPosts')}</h1></div><div class="buttons"><button id="logout" class="btn">${t('logout')}</button><a href="/admin/novo" class="btn primary" data-nav>${t('newPost')}</a></div></div><div class="section-heading"><h2>${t('allPosts')}</h2><span class="muted">${posts.length} ${t(posts.length === 1 ? 'oneText' : 'manyTexts')}</span></div><div class="admin-list">${posts.length ? posts.map(p => { const version = window.BlogTranslations.resolve(p, language); return `<div class="admin-row"><div><a class="post-title" href="/admin/editar/${esc(p.id)}" lang="${version?.language || language}" data-nav>${esc(version?.title || '')}</a><div class="badge">${t(p.status === 'draft' ? 'draft' : 'published')} · ${t('editedOn')} ${date(p.updated_at)}</div></div><a class="btn" href="/admin/editar/${esc(p.id)}" data-nav>${t('edit')}</a></div>`; }).join('') : `<p class="empty">${t('emptyAdmin')}</p>`}</div></section>`;
  document.querySelector('#logout').addEventListener('click', async () => { await api('/api/logout', { method: 'POST' }); go('/'); });
}
function languageEditor(lang, version) {
  const title = lang === 'pt' ? t('portugueseVersion') : t('englishVersion');
  return `<fieldset class="language-fields" data-editor-lang="${lang}"><legend>${title} <span class="muted">(${t('optional')})</span></legend><label class="label" for="title-${lang}">${t('title')}</label><input class="input" id="title-${lang}" maxlength="200" placeholder="${t('titlePlaceholder')}" value="${esc(version?.title || '')}"><span class="label" id="content-label-${lang}">${t('body')}</span><div class="toolbar" role="toolbar" aria-label="${t('formatting')} — ${title}"><button type="button" data-command="bold" aria-label="${t('bold')}"><strong>${language === 'pt' ? 'N' : 'B'}</strong></button><button type="button" data-command="italic" aria-label="${t('italic')}"><em>I</em></button><button type="button" data-block="h2">${t('heading')}</button><button type="button" data-block="h3">${t('subheading')}</button><button type="button" data-block="p">${t('paragraph')}</button><button type="button" data-link>${t('link')}</button></div><div class="editor" id="content-${lang}" contenteditable="true" lang="${lang}" role="textbox" aria-multiline="true" aria-labelledby="content-label-${lang}" data-placeholder="${t('startWriting')}">${version?.content || ''}</div></fieldset>`;
}
async function editor(id, supportsTags, preserved) {
  const p = preserved?.type === 'editor' && preserved.id === id ? preserved.post : (id ? await api(`/api/admin/posts/${encodeURIComponent(id)}`) : null);
  const translations = preserved?.type === 'editor' ? preserved.translations : window.BlogTranslations.getTranslations(p);
  const dateValue = preserved?.type === 'editor' ? preserved.publicationDate : inputDate(p?.published_at || p?.planned_publication_at);
  const initialDate = preserved?.type === 'editor' ? preserved.initialDate : dateValue;
  const tagValue = preserved?.type === 'editor' ? preserved.tags : (p?.tags || []).join(', ');
  editorContext = { id, post: p, initialDate };
  app.innerHTML = `<section class="admin"><a href="/admin" class="back" data-nav>${t('backAdmin')}</a><h1 class="admin-title">${t(p ? 'editPost' : 'newPost')}</h1><p class="help">${t(p?.status === 'published' ? 'publishedHelp' : 'draftHelp')}</p><form id="post-form"><p class="help">${t('versionHelp')}</p>${languageEditor('pt', translations.pt)}${languageEditor('en', translations.en)}${supportsTags ? `<label class="label" for="tags">${t('tags')} <span class="muted">(${t('optional')})</span></label><input class="input" id="tags" value="${esc(tagValue)}" placeholder="${t('tagsPlaceholder')}" aria-describedby="tags-help"><p class="help" id="tags-help">${t('tagsHelp')}</p>` : ''}<label class="label" for="publication-date">${t('publicationDate')} <span class="muted">(${t('optional')})</span></label><input class="input" type="datetime-local" id="publication-date" value="${esc(dateValue)}" aria-describedby="publication-date-help"><p class="help" id="publication-date-help">${t('dateHelp')}</p><p class="error" role="alert" id="error"></p><div class="editor-actions"><div class="buttons"><button type="submit" class="btn primary">${t(p?.status === 'published' ? 'save' : 'saveDraft')}</button>${p?.status === 'published' ? '' : `<button type="button" class="btn" id="publish">${t('publish')}</button>`}</div>${p ? `<button type="button" class="btn danger" id="delete">${t('delete')}</button>` : ''}</div></form></section>`;
  const form = document.querySelector('#post-form');
  form.addEventListener('input', () => { dirty = true; });
  form.querySelectorAll('[data-command], [data-block], [data-link]').forEach(button => button.addEventListener('mousedown', event => event.preventDefault()));
  form.querySelectorAll('[data-command], [data-block]').forEach(button => button.addEventListener('click', () => { const content = button.closest('[data-editor-lang]').querySelector('.editor'); content.focus(); document.execCommand(button.dataset.command || 'formatBlock', false, button.dataset.block || null); dirty = true; }));
  form.querySelectorAll('[data-link]').forEach(button => button.addEventListener('click', () => { const selection = window.getSelection(); if (!selection || selection.isCollapsed || !button.closest('[data-editor-lang]').querySelector('.editor').contains(selection.anchorNode)) { alert(t('selectLink')); return; } const url = prompt(t('linkPrompt')); if (!url) return; try { const parsed = new URL(url); if (!['http:', 'https:', 'mailto:'].includes(parsed.protocol)) throw new Error(); document.execCommand('createLink', false, parsed.href); dirty = true; } catch { alert(t('invalidLink')); } }));
  async function save(status) {
    const error = document.querySelector('#error');
    const translations = Object.fromEntries(['pt', 'en'].map(lang => [lang, { title: form.querySelector(`#title-${lang}`).value, content: form.querySelector(`#content-${lang}`).innerHTML }]));
    try { await api('/api/admin/posts', { method: 'POST', body: JSON.stringify({ id: p?.id, translations, ...(supportsTags ? { tags: form.querySelector('#tags').value.split(',').map(tag => tag.trim()).filter(Boolean) } : {}), ...(form.querySelector('#publication-date').value !== initialDate ? { publicationDate: form.querySelector('#publication-date').value } : {}), status }) }); dirty = false; editorContext = null; go('/admin'); } catch (e) { error.textContent = e.message; }
  }
  form.addEventListener('submit', event => { event.preventDefault(); save(p?.status === 'published' ? 'published' : 'draft'); });
  form.querySelector('#publish')?.addEventListener('click', () => save('published'));
  form.querySelector('#delete')?.addEventListener('click', async () => { if (!confirm(t('confirmDelete'))) return; try { await api(`/api/admin/posts/${encodeURIComponent(p.id)}`, { method: 'DELETE' }); dirty = false; editorContext = null; go('/admin'); } catch (e) { form.querySelector('#error').textContent = e.message; } });
}
async function render(preserved = null) {
  document.title = t('site');
  const path = route().pathname;
  try {
    if (path === '/') return await home();
    if (path.startsWith('/post/')) return await post(path.slice('/post/'.length));
    if (path.startsWith('/admin')) {
      const session = await api('/api/session');
      if (!session.authenticated) return await login(session.configured, preserved);
      if (path === '/admin/novo') return await editor(undefined, session.supportsTags, preserved);
      if (path.startsWith('/admin/editar/')) return await editor(path.slice('/admin/editar/'.length), session.supportsTags, preserved);
      return await dashboard();
    }
    throw new Error(t('missingPage'));
  } catch (e) { app.innerHTML = `<section class="admin"><a class="back" href="/" data-nav>${t('backBlog')}</a><h1 class="admin-title">${t('oops')}</h1><p class="help">${esc(e.message)}</p></section>`; }
}
syncChrome(); render();
