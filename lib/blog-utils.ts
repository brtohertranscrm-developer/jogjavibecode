import { escapeHtml } from "@/lib/auth/html";

const SAFE_HREF_RE = /^(?:https?:\/\/|mailto:|\/(?!\/)|#)/iu;
const SAFE_IMAGE_SRC_RE = /^(?:https?:\/\/|\/(?!\/))/iu;

function stripControlAndWhitespace(value: string): string {
  let out = "";
  for (let i = 0; i < value.length; i += 1) {
    if (value.charCodeAt(i) > 0x20) {
      out += value[i];
    }
  }
  return out;
}

function sanitizeHref(raw: string): string {
  const normalized = stripControlAndWhitespace(raw);
  return SAFE_HREF_RE.test(normalized) ? raw.trim() : "";
}

function sanitizeImageSrc(raw: string): string {
  const normalized = stripControlAndWhitespace(raw);
  return SAFE_IMAGE_SRC_RE.test(normalized) ? raw.trim() : "";
}

export function contentToHtml(content: Record<string, unknown>): string {
  // Every tag comes from a closed allowlist below, every text node and
  // attribute is HTML-escaped, and URL schemes are strictly allowlisted, so
  // no jsdom/DOMPurify runtime is needed (avoids __dirname crash in ESM SSR).
  // biome-ignore lint/suspicious/noExplicitAny: TipTap node types are dynamic and recursive by design
  return contentToHtmlRecursive(content as any);
}

// biome-ignore lint/suspicious/noExplicitAny: TipTap node types are dynamic and recursive by design
// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: legacy recursive JSON-to-HTML serializer
export function contentToHtmlRecursive(node: any): string {
  if (typeof node === "string") {
    return escapeHtml(node);
  }
  if (!node?.type) {
    return "";
  }

  switch (node.type) {
    case "doc":
      return node.content?.map(contentToHtmlRecursive).join("") ?? "";

    case "paragraph": {
      // Check if this paragraph ONLY contains an image
      if (node.content?.length === 1 && node.content[0].type === "image") {
        return contentToHtmlRecursive(node.content[0]);
      }

      const children = node.content?.map(contentToHtmlRecursive).join("") ?? "";
      const content = children.trim() ? children : "&nbsp;";
      return `<p>${content}</p>`;
    }

    case "heading": {
      const rawLevel = Number(node.attrs?.level ?? 2);
      // The page title is the only h1. Post headings start at h2.
      const level = rawLevel <= 1 ? 2 : Math.min(rawLevel, 6);
      return `<h${level}>${node.content?.map(contentToHtmlRecursive).join("") ?? ""}</h${level}>`;
    }

    case "bulletList":
      return `<ul>${node.content?.map(contentToHtmlRecursive).join("") ?? ""}</ul>`;

    case "orderedList":
      return `<ol>${node.content?.map(contentToHtmlRecursive).join("") ?? ""}</ol>`;

    case "listItem":
      return `<li>${node.content?.map(contentToHtmlRecursive).join("") ?? ""}</li>`;

    case "codeBlock":
      return `<pre><code>${node.content?.map(contentToHtmlRecursive).join("") ?? ""}</code></pre>`;

    case "blockquote":
      return `<blockquote>${node.content?.map(contentToHtmlRecursive).join("") ?? ""}</blockquote>`;

    case "image": {
      const attrs = node.attrs || {};
      // Support multiple attribute names for the source URL
      const rawSrc = attrs.src || attrs.url || node.src || node.url || "";
      const src = sanitizeImageSrc(String(rawSrc));
      const alt = attrs.alt || node.alt || "";
      const title = attrs.title || node.title || "";
      const width = Number(attrs.width);
      const height = Number(attrs.height);
      const dimensions =
        Number.isFinite(width) &&
        width > 0 &&
        Number.isFinite(height) &&
        height > 0
          ? ` width="${width}" height="${height}"`
          : "";

      if (!src) {
        if (rawSrc) {
          console.warn(
            "[BlogUtils] Rejected unsafe image src:",
            String(rawSrc).slice(0, 80)
          );
        } else {
          console.warn(
            "[BlogUtils] Image node missing src. Node:",
            JSON.stringify(node)
          );
        }
        return "";
      }

      // Render as a figure-like block with consistent responsive styling
      return `
        <div class="not-prose my-10 flex flex-col items-center">
          <img
            src="${escapeHtml(String(src))}"
            alt="${escapeHtml(String(alt))}"
            title="${escapeHtml(String(title))}"${dimensions}
            class="rounded-2xl border border-border/40 shadow-xl max-w-full h-auto"
            loading="lazy"
          />
          ${alt ? `<p class="text-muted-foreground mt-4 text-center text-sm font-medium italic">${escapeHtml(String(alt))}</p>` : ""}
        </div>
      `;
    }

    case "horizontalRule":
      return "<hr />";

    case "hardBreak":
      return "<br />";

    case "text": {
      let html = escapeHtml(String(node.text ?? ""));
      if (node.marks) {
        for (const mark of node.marks) {
          switch (mark.type) {
            case "bold":
              html = `<strong>${html}</strong>`;
              break;
            case "italic":
              html = `<em>${html}</em>`;
              break;
            case "code":
              html = `<code>${html}</code>`;
              break;
            case "link": {
              const href = sanitizeHref(String(mark.attrs?.href ?? ""));
              if (href) {
                html = `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">${html}</a>`;
              }
              break;
            }
            case "strike":
              html = `<s>${html}</s>`;
              break;
            default:
              break;
          }
        }
      }
      return html;
    }

    default:
      // Recursively process nodes we don't explicitly handle if they have content
      return node.content?.map(contentToHtmlRecursive).join("") ?? "";
  }
}
