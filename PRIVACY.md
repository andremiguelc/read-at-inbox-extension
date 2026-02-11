# Privacy Policy — Read at Inbox Chrome Extension

**Last updated:** February 2026

## What data we collect

- **Email address** — provided by you during sign-up to receive articles.

## Why we collect it

Your email address is used solely to send you the articles you request via the extension. We do not use it for marketing, newsletters, or any other purpose.

## How it works

1. You enter your email and verify it with a one-time code.
2. When you click "Send to my email," the article content is sent from our server to your verified email address.
3. Article content is processed on our server only for the purpose of formatting and delivering the email. We do not store article content after delivery.

## What we store

- Your email address and an authentication token (stored locally in the extension via `chrome.storage.local` and on our server for authentication).
- A record of which article URLs you've sent (stored locally in the extension only, not on our server).

## What we do NOT do

- We do not sell, share, or rent your data to third parties.
- We do not track your browsing history.
- We do not run any code on pages you visit unless you explicitly click the extension icon.
- We do not use analytics or tracking pixels in the emails we send.

## Permissions explained

| Permission | Why it's needed |
|---|---|
| `activeTab` | Read the current page's article content when you click the extension icon |
| `storage` | Save your login session and sent-article history locally in the browser |
| `scripting` | Inject the article parser into the current tab on-demand |

## Data deletion

To delete your data:

- **Local data:** Right-click the extension icon → "Remove from Chrome." This deletes all locally stored data (token, email, sent history).
- **Server data:** Contact us and we will delete your account and email from our system.

## Contact

If you have questions about this privacy policy, open an issue on the project's GitHub repository.
