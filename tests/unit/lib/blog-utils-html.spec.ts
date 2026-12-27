import { describe, expect, it, vi } from "vite-plus/test";
import { contentToHtml, contentToHtmlRecursive } from "@/lib/blog-utils";

describe("contentToHtmlRecursive", () => {
  it("renders a post heading as h2 so the page title stays the only h1", () => {
    const html = contentToHtmlRecursive({
      type: "heading",
      attrs: { level: 1 },
      content: [{ type: "text", text: "Judul bagian" }],
    });

    expect(html).toBe("<h2>Judul bagian</h2>");
  });

  it("keeps width and height when the image node has them", () => {
    const html = contentToHtmlRecursive({
      type: "image",
      attrs: {
        src: "https://img.example.com/a.webp",
        alt: "Diagram arsitektur",
        width: 800,
        height: 450,
      },
    });

    expect(html).toContain('alt="Diagram arsitektur"');
    expect(html).toContain('width="800"');
    expect(html).toContain('height="450"');
  });

  it("escapes text so literal markup in a code block is shown, not parsed", () => {
    const html = contentToHtmlRecursive({
      type: "codeBlock",
      content: [{ type: "text", text: '<div class="x">a & b</div>' }],
    });

    expect(html).toBe(
      "<pre><code>&lt;div class=&quot;x&quot;&gt;a &amp; b&lt;/div&gt;</code></pre>"
    );
  });

  it("escapes attribute values so they cannot break out of the attribute", () => {
    const image = contentToHtmlRecursive({
      type: "image",
      attrs: {
        src: 'https://img.example.com/a.webp" onerror="x',
        alt: '"><b>',
      },
    });
    const link = contentToHtmlRecursive({
      type: "text",
      text: "tautan",
      marks: [{ type: "link", attrs: { href: 'https://a.example/"><b>' } }],
    });

    expect(image).toContain(
      'src="https://img.example.com/a.webp&quot; onerror=&quot;x"'
    );
    expect(image).toContain('alt="&quot;&gt;&lt;b&gt;"');
    expect(image).not.toContain("<b>");
    expect(link).toContain('href="https://a.example/&quot;&gt;&lt;b&gt;"');
  });

  it("contentToHtml renders valid TipTap doc JSON without DOMPurify", () => {
    const html = contentToHtml({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "Sugeng rawuh" }],
        },
      ],
    });
    expect(html).toBe("<p>Sugeng rawuh</p>");
  });

  it("strips unsafe link href schemes while keeping escaped label text", () => {
    const html = contentToHtml({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "klik sini",
              marks: [
                { type: "link", attrs: { href: "  java\nscript:alert(1)" } },
              ],
            },
            {
              type: "text",
              text: "data link",
              marks: [
                {
                  type: "link",
                  attrs: { href: "data:text/html,<script>alert(1)</script>" },
                },
              ],
            },
          ],
        },
      ],
    });
    expect(html).toBe("<p>klik sinidata link</p>");
    expect(html).not.toContain("<a ");
  });

  it("omits image nodes with unsafe src schemes", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const html = contentToHtml({
      type: "doc",
      content: [
        { type: "image", attrs: { src: "javascript:alert(1)", alt: "x" } },
        {
          type: "image",
          attrs: { src: "data:image/svg+xml;base64,PHN2Zz4=", alt: "y" },
        },
      ],
    });
    expect(html).toBe("");
    warn.mockRestore();
  });
});
