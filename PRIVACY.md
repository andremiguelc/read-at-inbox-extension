# Privacy Policy — Read at Inbox

**Last updated:** February 11, 2026

## Single Purpose

Read at Inbox has one purpose: **send articles to your email for distraction-free reading.** All data collection, processing, and transmission exists solely to fulfill this purpose.

## What Data We Collect

| Data | Why | Retained |
|---|---|---|
| **Email address** | To send you verification codes and deliver articles you request | Held in server memory only during active sessions; lost on server restart |
| **Article content** (title, URL, text, author, site name) | To format and email the article to you | Processed in memory, sent via email, then immediately discarded — never stored |
| **Verification codes** | To authenticate you | Expire after 10 minutes and are deleted from memory |
| **Sent article URLs** | Duplicate-send prevention (shown as "Already sent") | Stored locally in the extension only — never sent to the server |
| **Authentication token (JWT)** | Secure session management | Stored locally in the extension; the server does not store tokens — they are verified by signature only |

## What We Do NOT Collect

- No browsing history
- No analytics or tracking
- No cookies or persistent identifiers
- No user profiles or accounts (beyond a temporary email verification)
- No logs of which articles you send or when
- No device or browser fingerprinting

## How Your Data Is Used

Your data is used for one purpose only: **sending the article you requested to your email address**.

1. You click the extension icon; the article content is parsed from the current page.
2. You enter your email and verify it with a one-time code.
3. When you click "Send to my email," article content is transmitted to our server over HTTPS.
4. Our server sanitizes the article HTML, formats it into an email, and delivers it via Resend.
5. Article content is immediately discarded — it is not stored, analyzed, aggregated, sold, or used for any other purpose.

Email addresses are used solely to deliver verification codes and articles. They are not stored in any database, shared with third parties, or used for marketing.

## Chrome Web Store Limited Use Policy Compliance

This extension accesses webpage content (article text) and transmits it to our server. In compliance with Chrome Web Store's Limited Use policy:

- Article content is used **only** for the single disclosed purpose: formatting and emailing it to you.
- Article content is **never** used for analytics, advertising, AI/ML training, profiling, or any secondary purpose.
- Article content is **never** sold, licensed, or shared with third parties beyond what is necessary for email delivery.
- Article content is **not retained** on our server after the email is sent.
- We do **not** aggregate, analyze, or mine article content across users.

## Data Retention

| Data | Retention |
|---|---|
| Article content | **Not retained.** Processed in memory and discarded immediately after email delivery. |
| Email addresses | Held in server memory only for rate-limiting purposes during active use. All in-memory data is lost on server restart. No database is used. |
| Verification codes | Automatically deleted after 10 minutes or upon successful verification, whichever comes first. |
| JWT tokens | Issued to your browser and valid for 90 days. The server does not store tokens — they are verified by signature only. |
| Sent article URLs | Stored locally in the extension only. Cleared on extension removal. |

## Data Security

- All data transmission between the extension and our server uses **HTTPS** (TLS encryption in transit).
- Authentication uses signed JWT tokens.
- Article HTML is sanitized to remove scripts, iframes, and other potentially harmful content.
- Email verification uses one-time codes that expire after 10 minutes.
- Rate limiting protects against abuse.
- CORS restrictions limit API access to the extension only.
- No passwords are collected or stored.

## Third-Party Services

| Service | Role | Data shared | Their privacy policy |
|---|---|---|---|
| [Resend](https://resend.com) | Email delivery | Your email address and the formatted article | [resend.com/legal/privacy-policy](https://resend.com/legal/privacy-policy) |

No other third-party services receive your data.

## Permissions Explained

| Permission | Why it's needed |
|---|---|
| `activeTab` | Read the current page's article content **only** when you click the extension icon. No background access. |
| `storage` | Save your login session and sent-article history locally in the browser. |
| `scripting` | Inject the article parser into the current tab on-demand when you click the extension icon. |

No broad host permissions (`<all_urls>`) are requested. The extension only accesses the active tab when you explicitly interact with it.

## Your Rights

- You can stop using the extension at any time; no account deletion is necessary because no persistent account exists.
- Uninstalling the extension removes all local data (token, email, sent history).
- We do not maintain user records to delete since all server-side data is ephemeral.

## Children's Privacy

This extension is not directed at children under 13 and does not knowingly collect data from children.

## Open Source

This extension's source code is publicly available on GitHub. There is no obfuscated code. Third-party libraries (Mozilla's Readability.js) are bundled via standard build tools and are identifiable in the source.

## Changes to This Policy

If this policy changes, the updated version will be published here with a new "Last updated" date.

## Contact

If you have questions about this privacy policy, open an issue at [github.com/andremiguelc/read-at-inbox-api](https://github.com/andremiguelc/read-at-inbox-api).
