import { renderArticleEmail } from '@/lib/emailTemplate';

const RESEND_API_KEY = import.meta.env.WXT_RESEND_API_KEY ?? '';
const FROM_EMAIL = import.meta.env.WXT_FROM_EMAIL ?? '';

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === 'PARSE_ARTICLE') {
      parseCurrentTab().then(sendResponse);
      return true;
    }

    if (message.type === 'SEND_ARTICLE') {
      sendArticle(message.article, message.toEmail).then(sendResponse);
      return true;
    }

    if (message.type === 'GET_CONFIG') {
      sendResponse({
        configured: Boolean(RESEND_API_KEY && FROM_EMAIL),
      });
      return false;
    }
  });
});

async function parseCurrentTab() {
  try {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    if (!tab.id) return { error: 'No active tab' };

    const results = await browser.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['/parse-article.js'],
    });

    const article = results[0]?.result;
    if (!article) return { error: 'Could not parse article from this page' };
    return { article };
  } catch (err) {
    return { error: 'Failed to parse page' };
  }
}

async function sendArticle(article: any, toEmail: string) {
  if (!RESEND_API_KEY || !FROM_EMAIL) {
    return { error: 'Extension not configured. Set WXT_RESEND_API_KEY and WXT_FROM_EMAIL in your .env file and rebuild.' };
  }

  if (!toEmail) {
    return { error: 'No destination email provided' };
  }

  const title = typeof article.title === 'string' ? article.title.trim() : '';
  const content = typeof article.content === 'string' ? article.content.trim() : '';
  const url = typeof article.url === 'string' ? article.url.trim() : '';

  if (!title || !content || !url) {
    return { error: 'Missing article data' };
  }

  const MAX_CONTENT_LENGTH = 500_000;
  if (content.length > MAX_CONTENT_LENGTH) {
    return { error: 'Article content too large' };
  }

  const { text, html } = renderArticleEmail({
    title,
    content,
    url,
    author: article.byline || undefined,
    excerpt: article.excerpt || undefined,
    siteName: article.siteName || undefined,
  });

  const subject = `Your saved article: ${title}`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: toEmail,
        subject,
        html,
        text,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { error: data.message || `Resend API error (${res.status})` };
    }

    return { success: true };
  } catch {
    return { error: 'Network error — could not reach Resend API' };
  }
}
