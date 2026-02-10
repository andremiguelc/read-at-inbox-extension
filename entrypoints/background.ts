const API_BASE = import.meta.env.DEV
  ? 'http://localhost:3330'
  : 'https://read-at-inbox-api.daseinn.com';

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === 'PARSE_ARTICLE') {
      parseCurrentTab().then(sendResponse);
      return true;
    }

    if (message.type === 'SEND_ARTICLE') {
      sendArticle(message.article, message.token).then(sendResponse);
      return true;
    }

    if (message.type === 'SEND_CODE') {
      sendVerificationCode(message.email).then(sendResponse);
      return true;
    }

    if (message.type === 'VERIFY_CODE') {
      verifyCode(message.email, message.code).then(sendResponse);
      return true;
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

async function sendArticle(article: any, token: string) {
  try {
    const res = await fetch(`${API_BASE}/api/send-article`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(article),
    });
    if (!res.ok) {
      if (res.status === 401) {
        await browser.storage.local.remove(['token', 'email']);
        return { error: 'Session expired. Please sign in again.', authExpired: true };
      }
      const data = await res.json().catch(() => ({}));
      return { error: data.error || 'Failed to send article' };
    }
    return { success: true };
  } catch {
    return { error: 'Network error' };
  }
}

async function sendVerificationCode(email: string) {
  try {
    const res = await fetch(`${API_BASE}/api/auth/send-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { error: data.error || 'Failed to send code' };
    }
    return { success: true };
  } catch {
    return { error: 'Network error' };
  }
}

async function verifyCode(email: string, code: string) {
  try {
    const res = await fetch(`${API_BASE}/api/auth/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { error: data.error || 'Invalid code' };
    }
    const data = await res.json();
    await browser.storage.local.set({ token: data.token, email });
    return { success: true, token: data.token };
  } catch {
    return { error: 'Network error' };
  }
}
