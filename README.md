# Read at Inbox

Chrome extension that parses the current page's article content using Readability.js and sends it to your email via the Resend API. No backend needed — everything runs in the extension.

## Setup

### 1. Get a Resend API key

1. Create an account at [resend.com](https://resend.com)
2. Verify a sender domain or email address in your Resend dashboard
3. Create an API key at [resend.com/api-keys](https://resend.com/api-keys)

### 2. Configure the extension

```bash
npm install
cp .env.example .env
```

Edit `.env` with your values:

```
WXT_RESEND_API_KEY=re_xxxxxxxx
WXT_FROM_EMAIL=Read at Inbox <noreply@yourdomain.com>
```

### 3. Build and load

```bash
npm run build    # Output: .output/chrome-mv3/
```

1. Open Chrome → `chrome://extensions`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked** → select the `.output/chrome-mv3` folder

## Development

```bash
npm run dev
```

WXT opens a Chrome window with the extension loaded and watches for file changes.

## How it works

1. Click the extension icon on any article page
2. Readability.js parses the page content (injected on-demand, not on every page)
3. Enter your email (saved for next time) and click "Send to my email"
4. A formatted, readable version arrives in your inbox

## Stack

- [WXT](https://wxt.dev) 0.20.13 — extension framework (Vite-based, file-based entrypoints)
- [@mozilla/readability](https://github.com/mozilla/readability) — article parser (same as Firefox Reader View)
- [Resend](https://resend.com) — email delivery (called directly, no backend)

## Project structure

```
entrypoints/
  parse-article.ts    — Readability parser, injected on-demand via scripting API
  background.ts       — Service worker, handles Resend API calls and script injection
  popup/
    index.html        — Popup UI
    main.ts           — Popup logic (parse → send state machine)
    style.css         — Popup styles
lib/
  emailTemplate.ts    — Article email HTML/text rendering (sanitization, footnotes, truncation)
public/icon/          — Extension icons (16, 32, 48, 96, 128)
wxt.config.ts         — WXT config and manifest permissions
```

## License

MIT
