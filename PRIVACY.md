# Privacy Policy — Read at Inbox

**Last updated:** February 12, 2026

## Single Purpose

Read at Inbox has one purpose: **send articles to your email for distraction-free reading.** This is a self-hosted extension — there is no backend server. All processing happens locally in your browser, and emails are sent directly via the Resend API using your own API key.

## What Data Is Processed

| Data | Why | Where |
|---|---|---|
| **Article content** (title, URL, text, author, site name) | To format and email the article | Processed locally in the extension, sent to Resend for email delivery, never stored |
| **Sent article URLs** | Duplicate-send prevention (shown as "Already sent") | Stored locally in the extension only |

## What Is NOT Collected

- No email addresses are collected by the extension developer — you configure your own
- No browsing history
- No analytics or tracking
- No cookies or persistent identifiers
- No user profiles or accounts
- No logs of which articles you send or when
- No device or browser fingerprinting

## How Your Data Is Used

1. You click the extension icon; the article content is parsed from the current page.
2. When you click "Send to my email," the article is formatted locally and sent directly to the Resend API using your own API key.
3. The article arrives in your inbox. No data is stored anywhere beyond your local browser and your email.

## Data Security

- Article HTML is sanitized locally to remove scripts, iframes, and other potentially harmful content before being sent as email.
- The Resend API key is baked into the extension at build time and stored only on your machine.
- All communication with the Resend API uses **HTTPS** (TLS encryption in transit).
- No passwords are collected or stored.

## Third-Party Services

| Service | Role | Data shared | Their privacy policy |
|---|---|---|---|
| [Resend](https://resend.com) | Email delivery | Your destination email address and the formatted article | [resend.com/legal/privacy-policy](https://resend.com/legal/privacy-policy) |

No other third-party services receive your data.

## Permissions Explained

| Permission | Why it's needed |
|---|---|
| `activeTab` | Read the current page's article content **only** when you click the extension icon. No background access. |
| `storage` | Save sent-article history locally in the browser. |
| `scripting` | Inject the article parser into the current tab on-demand when you click the extension icon. |

No broad host permissions (`<all_urls>`) are requested. The extension only accesses the active tab when you explicitly interact with it.

## Your Rights

- You can stop using the extension at any time.
- Uninstalling the extension removes all local data (sent history).
- No server-side data exists to delete — this extension has no backend.

## Children's Privacy

This extension is not directed at children under 13 and does not knowingly collect data from children.

## Open Source

This extension's source code is publicly available on GitHub. There is no obfuscated code. Third-party libraries (Mozilla's Readability.js) are bundled via standard build tools and are identifiable in the source.

## Changes to This Policy

If this policy changes, the updated version will be published here with a new "Last updated" date.

## Contact

If you have questions about this privacy policy, open an issue on the GitHub repository.
