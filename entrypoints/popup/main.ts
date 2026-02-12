import './style.css';

const $ = (id: string) => document.getElementById(id)!;

const loadingEl = $('loading');
const previewEl = $('preview');
const titleEl = $('article-title');
const excerptEl = $('article-excerpt');
const emailStepEl = $('email-step');
const emailInput = $('email-input') as HTMLInputElement;
const sendBtn = $('send-btn') as HTMLButtonElement;
const alreadySentEl = $('already-sent');
const sentEmailEl = $('sent-email');
const resendBtn = $('resend-btn') as HTMLButtonElement;
const changeEmailBtn = $('change-email-btn') as HTMLButtonElement;
const readyEl = $('ready');
const userEmailEl = $('user-email');
const readySendBtn = $('ready-send-btn') as HTMLButtonElement;
const readyChangeBtn = $('ready-change-btn') as HTMLButtonElement;
const statusEl = $('status');
const errorEl = $('error');

let currentArticle: any = null;

function showError(msg: string) {
  errorEl.textContent = msg;
  errorEl.hidden = false;
  statusEl.hidden = true;
}

function showStatus(msg: string) {
  statusEl.textContent = msg;
  statusEl.hidden = false;
  errorEl.hidden = true;
}

function showEmailInput() {
  emailStepEl.hidden = false;
  readyEl.hidden = true;
  alreadySentEl.hidden = true;
  emailInput.focus();
}

function showReadyState(email: string) {
  emailStepEl.hidden = true;
  readyEl.hidden = false;
  alreadySentEl.hidden = true;
  userEmailEl.textContent = email;
}

function showAlreadySent(email: string) {
  emailStepEl.hidden = true;
  readyEl.hidden = true;
  alreadySentEl.hidden = false;
  sentEmailEl.textContent = email;
}

async function doSend(email: string, btn: HTMLButtonElement) {
  if (!currentArticle || !email) return;

  btn.disabled = true;
  btn.textContent = 'Sending...';
  errorEl.hidden = true;
  statusEl.hidden = true;

  const result = await browser.runtime.sendMessage({
    type: 'SEND_ARTICLE',
    article: currentArticle,
    toEmail: email,
  });

  btn.disabled = false;
  btn.textContent = 'Send to my email';

  if (result.error) {
    showError(result.error);
    return;
  }

  // Save email for next time
  await browser.storage.local.set({ email });

  // Track this article as sent
  const { sentArticles = {} } = await browser.storage.local.get('sentArticles') as {
    sentArticles?: Record<string, string>;
  };
  sentArticles[currentArticle.url] = new Date().toISOString();
  await browser.storage.local.set({ sentArticles });

  showStatus('Article sent! Check your inbox.');
  showAlreadySent(email);
}

async function init() {
  // Check config first
  const config = await browser.runtime.sendMessage({ type: 'GET_CONFIG' });

  if (!config.configured) {
    loadingEl.hidden = true;
    showError('Extension not configured. Set WXT_RESEND_API_KEY and WXT_FROM_EMAIL in your .env file and rebuild.');
    return;
  }

  // Parse the current page's article
  const parseResult = await browser.runtime.sendMessage({ type: 'PARSE_ARTICLE' });

  loadingEl.hidden = true;

  if (parseResult.error) {
    showError(parseResult.error);
    return;
  }

  currentArticle = parseResult.article;
  titleEl.textContent = currentArticle.title || 'Untitled';
  excerptEl.textContent = currentArticle.excerpt || '';
  previewEl.hidden = false;

  // Check for saved email
  const stored = await browser.storage.local.get(['email', 'sentArticles']) as {
    email?: string;
    sentArticles?: Record<string, string>;
  };

  if (stored.email) {
    // Check if this article was already sent
    if (stored.sentArticles?.[currentArticle.url]) {
      showAlreadySent(stored.email);
      return;
    }
    showReadyState(stored.email);
  } else {
    showEmailInput();
  }
}

// Email input → send
sendBtn.addEventListener('click', () => {
  const email = emailInput.value.trim();
  if (!email) return;
  doSend(email, sendBtn);
});

// Ready state → send
readySendBtn.addEventListener('click', async () => {
  const { email } = await browser.storage.local.get('email') as { email?: string };
  if (!email) return;
  doSend(email, readySendBtn);
});

// Resend from "already sent" state
resendBtn.addEventListener('click', async () => {
  const { email } = await browser.storage.local.get('email') as { email?: string };
  if (email) showReadyState(email);
});

// "Use a different email" from already-sent or ready state
changeEmailBtn.addEventListener('click', () => {
  errorEl.hidden = true;
  statusEl.hidden = true;
  showEmailInput();
});

readyChangeBtn.addEventListener('click', () => {
  errorEl.hidden = true;
  statusEl.hidden = true;
  showEmailInput();
});

init();
