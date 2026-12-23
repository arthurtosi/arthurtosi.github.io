const app = document.querySelector('#app');
let dirty = false;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const date = value => new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(new Date(value));
const dateTime = value => `${date(value)} · ${new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }).format(new Date(value))}`;
function inputDate(value) {
  if (!value) return '';
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(value)).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}
const route = () => window.blogCloud ? new URL(location.hash.slice(1) || '/', location.origin) : new URL(location.href);
const tagKey = value => value.normalize('NFC').toLocaleLowerCase('pt-BR');
const tagUrl = tag => `/?tag=${encodeURIComponent(tag)}`;
async function api(url, options = {}) {
  if (window.blogCloud) return window.blogCloud.request(url, options);
  const response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers } });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Não foi possível concluir a operação.');
  return data;
}
function go(path) {
  if (dirty && !confirm('Você tem alterações não salvas. Deseja sair mesmo assim?')) return;
  dirty = false; history.pushState({}, '', window.blogCloud ? '#' + path : path); render(); window.scrollTo(0, 0);
}
window.addEventListener('beforeunload', event => { if (dirty) { event.preventDefault(); event.returnValue = ''; } });
window.addEventListener('popstate', () => { dirty = false; render(); });
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-nav]');
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); const href = link.getAttribute('href'); go(window.blogCloud && href.startsWith('#') ? href.slice(1) : href); }
});
function fixCloudLinks() {
  if (!window.blogCloud) return;
  document.querySelectorAll('a[data-nav]').forEach(link => {
    const href = link.getAttribute('href');
    if (href?.startsWith('/')) link.setAttribute('href', '#' + href);
  });
}
if (window.blogCloud) new MutationObserver(fixCloudLinks).observe(document.body, { childList: true, subtree: true });
fixCloudLinks();
function meta(post) {
  const updated = post.updated_at && post.created_at && new Date(post.updated_at) - new Date(post.created_at) > 1000;
  return `<span>Publicado em ${dateTime(post.published_at)}</span>${updated ? `<span>Última edição: ${dateTime(post.updated_at)}</span>` : ''}`;
}
async function home() {
  const posts = (await api('/api/posts')).map(post => ({ ...post, tags: post.tags || [] }));
  const tags = [...new Map(posts.flatMap(post => post.tags).map(tag => [tagKey(tag), tag])).values()].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const requestedTag = route().searchParams.get('tag');
  const selectedTag = tags.find(tag => tagKey(tag) === tagKey(requestedTag || ''));
  const visiblePosts = requestedTag ? posts.filter(post => post.tags.some(tag => tagKey(tag) === tagKey(requestedTag))) : posts;
  app.innerHTML = `<section class="intro"><span class="eyebrow">Um espaço pessoal</span><h1>Ideias, palavras<br>e reflexões.</h1><p>Um lugar para guardar pensamentos e compartilhar o que vale a pena escrever.</p></section>
    <section><div class="section-heading"><h2>Textos recentes</h2><span class="muted">${visiblePosts.length} ${visiblePosts.length === 1 ? 'texto' : 'textos'}</span></div>
    ${tags.length || requestedTag ? `<nav class="filters" aria-label="Filtrar textos por tag"><span class="filters-label">Filtrar por</span><a href="/" class="filter${requestedTag ? '' : ' selected'}" ${requestedTag ? '' : 'aria-current="page"'} data-nav>Todos</a>${tags.map(tag => `<a class="filter${selectedTag === tag ? ' selected' : ''}" ${selectedTag === tag ? 'aria-current="page"' : ''} href="${esc(tagUrl(tag))}" data-nav>${esc(tag)}</a>`).join('')}</nav>` : ''}
    ${visiblePosts.length ? visiblePosts.map(post => `<a class="post-row" href="/post/${esc(post.id)}" data-nav><span class="post-date">${dateTime(post.published_at)}</span><span class="post-info"><span class="post-title">${esc(post.title)}</span>${post.tags.length ? `<span class="post-tags">${post.tags.map(tag => `<span class="post-tag">${esc(tag)}</span>`).join('')}</span>` : ''}</span><span class="post-arrow" aria-hidden="true">↗</span></a>`).join('') : `<p class="empty">${requestedTag ? 'Nenhum texto publicado com esta tag.' : 'Ainda não há textos publicados.'}</p>`}</section>`;
}
async function post(id) {
  const p = await api(`/api/posts/${encodeURIComponent(id)}`);
  p.tags ||= [];
  document.title = `${p.title} — Blog do Arthur`;
  app.innerHTML = `<article class="article"><a href="/" class="back" data-nav>← Todos os textos</a><h1>${esc(p.title)}</h1><div class="article-meta">${meta(p)}</div>${p.tags.length ? `<nav class="article-tags" aria-label="Tags deste texto">${p.tags.map(tag => `<a class="filter" href="${esc(tagUrl(tag))}" data-nav>${esc(tag)}</a>`).join('')}</nav>` : ''}<div class="article-body">${p.content}</div></article>`;
}
async function login(configured) {
  if (window.blogCloud) {
    app.innerHTML = `<section class="admin"><a href="/" class="back" data-nav>← Voltar ao blog</a><h1 class="admin-title">Área de escrita</h1><p class="help">Entre com seu e-mail e senha para escrever e editar seus textos.</p><form class="form" id="login-form"><label class="label" for="email">E-mail</label><input class="input" id="email" type="email" autocomplete="username" required><label class="label" for="password">Senha</label><input class="input" id="password" type="password" autocomplete="current-password" required><p class="error" id="error" role="alert"></p><button class="btn primary" type="submit">Entrar</button></form></section>`;
    document.querySelector('#login-form').addEventListener('submit', async event => {
      event.preventDefault();
      try { await window.blogCloud.login(document.querySelector('#email').value, document.querySelector('#password').value); render(); }
      catch (error) { document.querySelector('#error').textContent = error.message; }
    });
    return;
  }
  app.innerHTML = `<section class="admin"><a href="/" class="back" data-nav>← Voltar ao blog</a><h1 class="admin-title">${configured ? 'Área de escrita' : 'Crie sua senha'}</h1><p class="help">${configured ? 'Entre para escrever e editar seus textos.' : 'Esta senha protege a área de escrita neste computador. Use pelo menos 10 caracteres.'}</p><form class="form" id="login-form"><label class="label" for="password">Senha</label><input class="input" id="password" name="password" type="password" minlength="10" maxlength="256" autocomplete="${configured ? 'current-password' : 'new-password'}" required>${configured ? '' : '<label class="label" for="confirm-password">Confirme a senha</label><input class="input" id="confirm-password" type="password" minlength="10" maxlength="256" autocomplete="new-password" required>'}<p class="error" id="error" role="alert"></p><button class="btn primary" type="submit">${configured ? 'Entrar' : 'Criar senha e entrar'}</button></form></section>`;
  document.querySelector('#login-form').addEventListener('submit', async event => {
    event.preventDefault(); const error = document.querySelector('#error'); const password = document.querySelector('#password').value;
    if (!configured && password !== document.querySelector('#confirm-password').value) { error.textContent = 'As senhas não coincidem.'; return; }
    try { await api(configured ? '/api/login' : '/api/setup', { method: 'POST', body: JSON.stringify({ password }) }); render(); } catch (e) { error.textContent = e.message; }
  });
}
async function dashboard() {
  const posts = await api('/api/admin/posts');
  app.innerHTML = `<section class="admin"><a href="/" class="back" data-nav>← Ver blog</a><div class="admin-head"><div><span class="eyebrow">Seu espaço de escrita</span><h1 class="admin-title">Seus textos</h1></div><div class="buttons"><button id="logout" class="btn">Sair</button><a href="/admin/novo" class="btn primary" data-nav>Novo texto</a></div></div><div class="section-heading"><h2>Todos os textos</h2><span class="muted">${posts.length} ${posts.length === 1 ? 'texto' : 'textos'}</span></div><div class="admin-list">${posts.length ? posts.map(p => `<div class="admin-row"><div><a class="post-title" href="/admin/editar/${esc(p.id)}" data-nav>${esc(p.title)}</a><div class="badge">${p.status === 'draft' ? 'Rascunho' : 'Publicado'} · Editado em ${date(p.updated_at)}</div></div><a class="btn" href="/admin/editar/${esc(p.id)}" data-nav>Editar</a></div>`).join('') : '<p class="empty">Seu primeiro texto começa aqui. Crie um rascunho quando quiser.</p>'}</div></section>`;
  document.querySelector('#logout').addEventListener('click', async () => { await api('/api/logout', { method: 'POST' }); go('/'); });
}
async function editor(id, supportsTags) {
  const p = id ? await api(`/api/admin/posts/${encodeURIComponent(id)}`) : null;
  app.innerHTML = `<section class="admin"><a href="/admin" class="back" data-nav>← Seus textos</a><h1 class="admin-title">${p ? 'Editar texto' : 'Novo texto'}</h1><p class="help">${p?.status === 'published' ? 'Este texto está publicado. As alterações aparecem no blog quando você salvar.' : 'Salve como rascunho para continuar depois ou publique quando estiver pronto.'}</p><form id="post-form"><label class="label" for="title">Título</label><input class="input" id="title" maxlength="200" required placeholder="Dê um título ao seu texto" value="${esc(p?.title || '')}">${supportsTags ? `<label class="label" for="tags">Tags <span class="muted">(opcional)</span></label><input class="input" id="tags" value="${esc((p?.tags || []).join(', '))}" placeholder="Ex.: reflexões, tecnologia" aria-describedby="tags-help"><p class="help" id="tags-help">Separe as tags por vírgulas. Você pode criar as suas.</p>` : ''}<label class="label" for="publication-date">Data e hora de publicação <span class="muted">(opcional)</span></label><input class="input" type="datetime-local" id="publication-date" value="${esc(inputDate(p?.published_at || p?.planned_publication_at))}" aria-describedby="publication-date-help"><p class="help" id="publication-date-help">Horário de São Paulo. Em branco, usa o momento da publicação. Escolher uma data futura não agenda o post.</p><span class="label" id="content-label">Texto</span><div class="toolbar" role="toolbar" aria-label="Formatação de texto"><button type="button" data-command="bold" aria-label="Negrito"><strong>N</strong></button><button type="button" data-command="italic" aria-label="Itálico"><em>I</em></button><button type="button" data-block="h2">Título</button><button type="button" data-block="h3">Subtítulo</button><button type="button" data-block="p">Parágrafo</button><button type="button" id="link">Link</button></div><div class="editor" id="content" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="content-label" data-placeholder="Comece a escrever...">${p?.content || ''}</div><p class="error" role="alert" id="error"></p><div class="editor-actions"><div class="buttons"><button type="submit" class="btn primary" data-status="${p?.status === 'published' ? 'published' : 'draft'}">${p?.status === 'published' ? 'Salvar alterações' : 'Salvar rascunho'}</button>${p?.status === 'published' ? '' : '<button type="button" class="btn" id="publish">Publicar</button>'}</div>${p ? '<button type="button" class="btn danger" id="delete">Excluir texto</button>' : ''}</div></form></section>`;
  const form = document.querySelector('#post-form'), content = document.querySelector('#content');
  const publicationDateInput = document.querySelector('#publication-date');
  const initialPublicationDate = publicationDateInput.value;
  form.addEventListener('input', () => { dirty = true; });
  document.querySelectorAll('[data-command], [data-block]').forEach(button => button.addEventListener('mousedown', event => event.preventDefault()));
  document.querySelectorAll('[data-command], [data-block]').forEach(button => button.addEventListener('click', () => { content.focus(); document.execCommand(button.dataset.command || 'formatBlock', false, button.dataset.block || null); dirty = true; }));
  document.querySelector('#link').addEventListener('mousedown', event => event.preventDefault());
  document.querySelector('#link').addEventListener('click', () => { const selection = window.getSelection(); if (!selection || selection.isCollapsed) { alert('Selecione o texto que receberá o link.'); return; } const url = prompt('Cole o endereço do link (https://...)'); if (!url) return; try { const parsed = new URL(url); if (!['http:', 'https:', 'mailto:'].includes(parsed.protocol)) throw new Error(); document.execCommand('createLink', false, parsed.href); dirty = true; } catch { alert('Informe um link válido começando com https:// ou http://.'); } });
  async function save(status) {
    const error = document.querySelector('#error');
    try { await api('/api/admin/posts', { method: 'POST', body: JSON.stringify({ id: p?.id, title: document.querySelector('#title').value, ...(supportsTags ? { tags: document.querySelector('#tags').value.split(',').map(tag => tag.trim()).filter(Boolean) } : {}), ...(publicationDateInput.value !== initialPublicationDate ? { publicationDate: publicationDateInput.value } : {}), content: content.innerHTML, status }) }); dirty = false; go('/admin'); } catch (e) { error.textContent = e.message; }
  }
  form.addEventListener('submit', event => { event.preventDefault(); save(p?.status === 'published' ? 'published' : 'draft'); });
  document.querySelector('#publish')?.addEventListener('click', () => save('published'));
  document.querySelector('#delete')?.addEventListener('click', async () => { if (!confirm('Excluir este texto? Esta ação não pode ser desfeita.')) return; try { await api(`/api/admin/posts/${encodeURIComponent(p.id)}`, { method: 'DELETE' }); dirty = false; go('/admin'); } catch (e) { document.querySelector('#error').textContent = e.message; } });
}
async function render() {
  document.title = 'Blog do Arthur';
  const path = route().pathname;
  try {
    if (path === '/') return await home();
    if (path.startsWith('/post/')) return await post(path.slice('/post/'.length));
    if (path.startsWith('/admin')) {
      const session = await api('/api/session');
      if (!session.authenticated) return await login(session.configured);
      if (path === '/admin/novo') return await editor(undefined, session.supportsTags);
      if (path.startsWith('/admin/editar/')) return await editor(path.slice('/admin/editar/'.length), session.supportsTags);
      return await dashboard();
    }
    throw new Error('Página não encontrada.');
  } catch (e) { app.innerHTML = `<section class="admin"><a class="back" href="/" data-nav>← Voltar ao blog</a><h1 class="admin-title">Ops.</h1><p class="help">${esc(e.message)}</p></section>`; }
}
render();
