# Read at Inbox

Chrome extension that parses the current page's article content using Readability.js and sends it to your email via the Read at Inbox API.

## Setup

```bash
npm install
```

## Development

```bash
npm run dev
```

WXT opens a Chrome window with the extension loaded and watches for file changes.

Requires the backend API running at `http://localhost:3330`.

## Build

```bash
npm run build    # Output: .output/chrome-mv3/
npm run zip      # Zipped for Chrome Web Store upload
```

## How it works

1. User clicks the extension icon on any article page
2. Readability.js parses the page content (injected on-demand, not on every page)
3. User authenticates via email verification code
4. Article is sent to the user's email via the backend API

## Stack

- [WXT](https://wxt.dev) 0.20.13 — extension framework (Vite-based, file-based entrypoints)
- [@mozilla/readability](https://github.com/mozilla/readability) — article parser (same as Firefox Reader View)

## Chrome Web Store Disclosure

**Single purpose:** Send articles to your email for distraction-free reading.

**Data handling:**
- Article content is read from the active tab only when you click the extension icon
- Article content is transmitted to our server over HTTPS solely for email delivery
- Article content is not stored, logged, or analyzed on our server after delivery
- Email addresses are collected for authentication and article delivery only
- No data is sold, shared, or used for secondary purposes (analytics, advertising, AI training, etc.)

**Permissions:**
- `activeTab` — read the current page's content on-demand (no background access)
- `storage` — persist login session and sent-article history locally
- `scripting` — inject the article parser into the active tab when clicked

**Third-party services:** [Resend](https://resend.com) for email delivery only.

See [PRIVACY.md](PRIVACY.md) for the full privacy policy.

## Project structure

```
entrypoints/
  parse-article.ts    — Readability parser, injected on-demand via scripting API
  background.ts       — Service worker, handles API calls and script injection
  popup/
    index.html        — Popup UI
    main.ts           — Popup logic (parse, auth, send state machine)
    style.css         — Popup styles
public/icon/          — Extension icons (16, 32, 48, 96, 128)
wxt.config.ts         — WXT config and manifest permissions
```
