function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return char;
    }
  });
}

/**
 * Strips dangerous HTML elements while preserving article formatting.
 * Removes: script, style, iframe, object (with content); embed, form, link,
 * meta, base (tag only); event-handler attributes; javascript: URLs.
 */
function sanitizeContentHtml(html: string): string {
  let clean = html;

  // Strip tags together with their content
  clean = clean.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  clean = clean.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");
  clean = clean.replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "");
  clean = clean.replace(/<object\b[^>]*>[\s\S]*?<\/object>/gi, "");

  // Strip remaining dangerous tags (keep inner content if any)
  clean = clean.replace(
    /<\/?(embed|form|link|meta|base)\b[^>]*>/gi,
    "",
  );

  // Strip event-handler attributes (on*)
  clean = clean.replace(
    /\s+on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
    "",
  );

  // Neutralize javascript: URLs in href and src
  clean = clean.replace(
    /(href|src)\s*=\s*"javascript:[^"]*"/gi,
    '$1=""',
  );
  clean = clean.replace(
    /(href|src)\s*=\s*'javascript:[^']*'/gi,
    "$1=''",
  );

  return clean;
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Replaces inline <a> links with footnote-style references.
 * Only processes http/https URLs; skips anchors, mailto, etc.
 * Deduplicates: the same URL reuses the same footnote number.
 */
function convertLinksToFootnotes(html: string): {
  html: string;
  footnotes: string[];
} {
  const urlToIndex = new Map<string, number>();
  const footnotes: string[] = [];

  const converted = html.replace(
    /<a\s[^>]*href\s*=\s*"([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi,
    (_match, href: string, innerHtml: string) => {
      const trimmed = href.trim();
      if (!/^https?:\/\//i.test(trimmed)) return innerHtml;

      // Skip if the link text is already the URL itself
      const innerText = innerHtml.replace(/<[^>]*>/g, "").trim();
      if (innerText === trimmed) return _match;

      let index = urlToIndex.get(trimmed);
      if (index === undefined) {
        index = footnotes.length + 1;
        urlToIndex.set(trimmed, index);
        footnotes.push(trimmed);
      }

      return `${innerHtml}<sup style="font-size: 11px; color: #78716C; text-decoration: none;">[${index}]</sup>`;
    },
  );

  return { html: converted, footnotes };
}

const CONTENT_MAX_LENGTH = 200_000;

/**
 * Truncates HTML at a block-level tag boundary if it exceeds maxLen.
 * Returns the (possibly shortened) HTML and whether truncation occurred.
 */
function truncateHtml(
  html: string,
  maxLen: number = CONTENT_MAX_LENGTH,
): { html: string; truncated: boolean } {
  if (html.length <= maxLen) return { html, truncated: false };

  const region = html.substring(0, maxLen);
  const blockCloseRe = /<\/(p|div|blockquote|li|h[1-6]|ul|ol|table|tr)>/gi;
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = blockCloseRe.exec(region)) !== null) {
    lastIndex = m.index + m[0].length;
  }

  // If no block boundary found, fall back to cutting at maxLen
  const cutPoint = lastIndex > 0 ? lastIndex : maxLen;
  return { html: html.substring(0, cutPoint), truncated: true };
}

export function renderArticleEmail({
  title,
  content,
  url,
  author,
  excerpt,
  siteName,
}: {
  title: string;
  content: string;
  url: string;
  author?: string | null;
  excerpt?: string | null;
  siteName?: string | null;
}): { text: string; html: string } {
  const safeTitle = escapeHtml(title);
  const safeUrl = escapeHtml(url);
  const safeAuthor = author ? escapeHtml(author) : "";
  const safeSiteName = siteName ? escapeHtml(siteName) : "";
  const safeExcerpt = excerpt ? escapeHtml(excerpt) : "";

  const metaPieces = [safeAuthor, safeSiteName].filter(Boolean);
  const metaLine = metaPieces.length > 0 ? metaPieces.join(" | ") : "";

  // --- Processing pipeline ---
  const sanitized = sanitizeContentHtml(content);
  const { html: footnotedHtml, footnotes } = convertLinksToFootnotes(sanitized);
  const { html: finalContent, truncated } = truncateHtml(footnotedHtml);

  // Build optional sections
  const continueReadingHtml = truncated
    ? `<tr>
        <td style="padding: 0 36px 24px 36px;">
          <p style="margin: 0; font-family: 'Inter', system-ui, -apple-system, sans-serif; font-size: 14px; text-align: center;">
            <a href="${safeUrl}" style="color: #44403C; font-weight: 600; text-decoration: underline; text-decoration-color: #CFB284; text-underline-offset: 2px;">Continue reading on the web &rarr;</a>
          </p>
        </td>
      </tr>`
    : "";

  const footnotesHtml =
    footnotes.length > 0
      ? `<tr>
        <td style="padding: 0 36px 36px 36px;">
          <div class="email-divider" style="border-top: 1px solid #E7E0D5; margin-bottom: 16px;"></div>
          <p class="email-meta" style="margin: 0 0 8px; font-family: 'Inter', system-ui, -apple-system, sans-serif; font-size: 12px; font-weight: 600; color: #57534E; text-transform: uppercase; letter-spacing: 0.05em;">References</p>
          ${footnotes.map((u, i) => `<p style="margin: 0 0 4px; font-family: 'Inter', system-ui, -apple-system, sans-serif; font-size: 12px; line-height: 1.5; color: #78716C; word-break: break-all;">[${i + 1}] <a href="${escapeHtml(u)}" style="color: #78716C;">${escapeHtml(u)}</a></p>`).join("\n          ")}
        </td>
      </tr>`
      : "";

  const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <meta name="supported-color-schemes" content="light dark" />
    <style>
      :root { color-scheme: light dark; }
      @media (prefers-color-scheme: dark) {
        .email-body { background-color: #1C1917 !important; }
        .email-card { background-color: #292524 !important; border-color: #44403C !important; }
        .email-title { color: #F5F0E8 !important; }
        .email-meta { color: #A8A29E !important; }
        .email-link { color: #D6D3D1 !important; }
        .email-divider { border-color: #44403C !important; }
        .email-excerpt { color: #D6D3D1 !important; border-color: #78716C !important; }
        .email-content { color: #E7E5E4 !important; }
        .email-footer { color: #A8A29E !important; }
      }
    </style>
  </head>
  <body class="email-body" style="margin: 0; padding: 0; background-color: #F5EFE5; -webkit-font-smoothing: antialiased;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="email-body" style="background-color: #F5EFE5;">
      <tr>
        <td align="center" style="padding: 32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 640px;">
            <!-- Main card -->
            <tr>
              <td class="email-card" style="background-color: #FFFDF7; border-radius: 16px; border: 1px solid #E7E0D5; overflow: hidden;">
                <!-- Title block -->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding: 36px 36px 0 36px;">
                      <h1 class="email-title" style="margin: 0 0 8px; font-family: 'Inter', system-ui, -apple-system, sans-serif; font-size: 26px; font-weight: 600; line-height: 1.25; color: #1C1917; letter-spacing: -0.01em;">${safeTitle}</h1>
                      ${metaLine ? `<p class="email-meta" style="margin: 0 0 4px; font-family: 'Inter', system-ui, -apple-system, sans-serif; font-size: 14px; color: #57534E;">${metaLine}</p>` : ""}
                      <p style="margin: 0; font-family: 'Inter', system-ui, -apple-system, sans-serif; font-size: 13px;">
                        <a href="${safeUrl}" class="email-link" style="color: #44403C; text-decoration: underline; text-decoration-color: #CFB284; text-underline-offset: 2px;">${safeSiteName || safeUrl}</a>
                      </p>
                    </td>
                  </tr>
                  <!-- Divider -->
                  <tr>
                    <td style="padding: 24px 36px 0 36px;">
                      <div class="email-divider" style="border-top: 1px solid #E7E0D5;"></div>
                    </td>
                  </tr>
                  ${safeExcerpt ? `
                  <!-- Excerpt -->
                  <tr>
                    <td style="padding: 20px 36px 0 36px;">
                      <p class="email-excerpt" style="margin: 0; font-family: Georgia, 'Times New Roman', serif; font-size: 17px; line-height: 1.6; color: #44403C; font-style: italic; border-left: 3px solid #CFB284; padding-left: 16px;">${safeExcerpt}</p>
                    </td>
                  </tr>` : ""}
                  <!-- Content -->
                  <tr>
                    <td class="email-content" style="padding: 24px 36px ${truncated || footnotes.length > 0 ? "12px" : "36px"} 36px; font-family: Georgia, 'Times New Roman', serif; font-size: 16px; line-height: 1.75; color: #1C1917;">
                      ${finalContent}
                    </td>
                  </tr>
                  ${continueReadingHtml}
                  ${footnotesHtml}
                </table>
              </td>
            </tr>
            <!-- Footer -->
            <tr>
              <td style="padding: 20px 0 0 0;" align="center">
                <p class="email-footer" style="margin: 0; font-family: 'Inter', system-ui, -apple-system, sans-serif; font-size: 12px; color: #57534E;">
                  Sent via <span style="font-weight: 600;">Read at Inbox</span>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  // --- Plain text version ---
  const textFootnotes =
    footnotes.length > 0
      ? "\n\nReferences\n" +
        footnotes.map((u, i) => `[${i + 1}] ${u}`).join("\n")
      : "";

  const textContinue = truncated ? `\n\nContinue reading: ${url}` : "";

  const text = [
    title,
    metaLine ? metaLine : undefined,
    url,
    "",
    excerpt ? excerpt : undefined,
    "",
    stripHtml(finalContent),
  ]
    .filter((line): line is string => Boolean(line && line.length > 0))
    .join("\n") + textContinue + textFootnotes + "\n\nSent via Read at Inbox";

  return { text, html };
}
