import './style.css';

const $ = (id: string) => document.getElementById(id)!;

const loadingEl = $('loading');
const previewEl = $('preview');
const titleEl = $('article-title');
const excerptEl = $('article-excerpt');
const authEl = $('auth');
const emailInput = $('email-input') as HTMLInputElement;
const sendCodeBtn = $('send-code-btn') as HTMLButtonElement;
const codeStep = $('code-step');
const codeInput = $('code-input') as HTMLInputElement;
const verifyBtn = $('verify-btn') as HTMLButtonElement;
const backBtn = $('back-btn') as HTMLButtonElement;
const codeSentMsg = $('code-sent-msg');
const alreadySentEl = $('already-sent');
const sentEmailEl = $('sent-email');
const resendBtn = $('resend-btn') as HTMLButtonElement;
const readyEl = $('ready');
const userEmailEl = $('user-email');
const sendBtn = $('send-btn') as HTMLButtonElement;
const statusEl = $('status');
const errorEl = $('error');

let currentArticle: any = null;
let currentToken: string | null = null;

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

function showAuthFlow(pendingEmail?: string) {
  authEl.hidden = false;
  readyEl.hidden = true;
  if (pendingEmail) {
    emailInput.value = pendingEmail;
    emailInput.hidden = true;
    sendCodeBtn.hidden = true;
    codeStep.hidden = false;
    codeSentMsg.textContent = `Code sent to ${pendingEmail}`;
    codeInput.focus();
  } else {
    emailInput.hidden = false;
    sendCodeBtn.hidden = false;
    codeStep.hidden = true;
    emailInput.value = '';
    codeInput.value = '';
  }
}

function showReadyState(email: string) {
  authEl.hidden = true;
  readyEl.hidden = false;
  alreadySentEl.hidden = true;
  userEmailEl.textContent = email;
}

function showAlreadySent(email: string) {
  authEl.hidden = true;
  readyEl.hidden = true;
  alreadySentEl.hidden = false;
  sentEmailEl.textContent = email;
}

async function init() {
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

  // Check for existing auth
  const stored = await browser.storage.local.get(['token', 'email', 'pendingEmail', 'sentArticles']) as {
    token?: string;
    email?: string;
    pendingEmail?: string;
    sentArticles?: Record<string, string>;
  };

  // Check if this article was already sent
  const articleUrl = currentArticle.url;
  if (stored.token && stored.email && stored.sentArticles?.[articleUrl]) {
    currentToken = stored.token;
    showAlreadySent(stored.email);
    return;
  }

  if (stored.token && stored.email) {
    currentToken = stored.token;
    showReadyState(stored.email);
  } else if (stored.pendingEmail) {
    showAuthFlow(stored.pendingEmail);
  } else {
    showAuthFlow();
  }
}

sendCodeBtn.addEventListener('click', async () => {
  const email = emailInput.value.trim();
  if (!email) return;

  sendCodeBtn.disabled = true;
  sendCodeBtn.textContent = 'Sending...';
  errorEl.hidden = true;

  const result = await browser.runtime.sendMessage({ type: 'SEND_CODE', email });

  sendCodeBtn.disabled = false;
  sendCodeBtn.textContent = 'Send verification code';

  if (result.error) {
    showError(result.error);
    return;
  }

  await browser.storage.local.set({ pendingEmail: email });
  emailInput.hidden = true;
  sendCodeBtn.hidden = true;
  codeStep.hidden = false;
  codeSentMsg.textContent = `Code sent to ${email}`;
  codeInput.focus();
});

backBtn.addEventListener('click', async () => {
  await browser.storage.local.remove('pendingEmail');
  errorEl.hidden = true;
  showAuthFlow();
});

verifyBtn.addEventListener('click', async () => {
  const email = emailInput.value.trim();
  const code = codeInput.value.trim();
  if (!email || !code) return;

  verifyBtn.disabled = true;
  verifyBtn.textContent = 'Verifying...';
  errorEl.hidden = true;

  const result = await browser.runtime.sendMessage({ type: 'VERIFY_CODE', email, code });

  verifyBtn.disabled = false;
  verifyBtn.textContent = 'Verify';

  if (result.error) {
    showError(result.error);
    return;
  }

  currentToken = result.token;
  await browser.storage.local.remove('pendingEmail');
  showReadyState(email);
});

resendBtn.addEventListener('click', async () => {
  const stored = await browser.storage.local.get('email') as { email?: string };
  if (stored.email) {
    showReadyState(stored.email);
  }
});

sendBtn.addEventListener('click', async () => {
  if (!currentArticle || !currentToken) return;

  sendBtn.disabled = true;
  sendBtn.textContent = 'Sending...';
  errorEl.hidden = true;
  statusEl.hidden = true;

  const result = await browser.runtime.sendMessage({
    type: 'SEND_ARTICLE',
    article: currentArticle,
    token: currentToken,
  });

  sendBtn.disabled = false;
  sendBtn.textContent = 'Send to my email';

  if (result.error) {
    showError(result.error);
    if (result.authExpired) {
      currentToken = null;
      showAuthFlow();
    }
    return;
  }

  // Track this article as sent
  const { sentArticles = {} } = await browser.storage.local.get('sentArticles') as { sentArticles?: Record<string, string> };
  sentArticles[currentArticle.url] = new Date().toISOString();
  await browser.storage.local.set({ sentArticles });

  showStatus('Article sent! Check your inbox.');
  showAlreadySent((await browser.storage.local.get('email') as { email: string }).email);
});

init();
