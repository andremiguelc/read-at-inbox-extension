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
