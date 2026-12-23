// Shared interpretation of older single-language posts and bilingual posts.
(function (root) {
  function getTranslations(post) {
    const result = {};
    const stored = post?.translations;
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
      for (const lang of ['pt', 'en']) {
        const item = stored[lang];
        if (item && typeof item.title === 'string' && typeof item.content === 'string' && item.title.trim() && item.content.trim()) {
          result[lang] = { title: item.title, content: item.content };
        }
      }
    }
    // Posts written before language support are in English, as specified by the author.
    if (!Object.keys(result).length && typeof post?.title === 'string' && typeof post?.content === 'string' && post.title.trim() && post.content.trim()) {
      result[post.original_language === 'pt' ? 'pt' : 'en'] = { title: post.title, content: post.content };
    }
    return result;
  }
  function resolve(post, preferred) {
    const translations = getTranslations(post);
    const language = translations[preferred] ? preferred : (translations[preferred === 'pt' ? 'en' : 'pt'] ? (preferred === 'pt' ? 'en' : 'pt') : null);
    return language ? { ...translations[language], language, fallback: language !== preferred } : null;
  }
  const api = { getTranslations, resolve };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.BlogTranslations = api;
})(typeof globalThis !== 'undefined' ? globalThis : null);
