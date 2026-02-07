import { Readability } from '@mozilla/readability';

export default defineUnlistedScript(() => {
  const documentClone = document.cloneNode(true) as Document;
  const reader = new Readability(documentClone);
  const article = reader.parse();

  if (article) {
    return {
      title: article.title,
      content: article.content,
      textContent: article.textContent,
      excerpt: article.excerpt,
      byline: article.byline,
      siteName: article.siteName,
      url: window.location.href,
    };
  }
  return null;
});
