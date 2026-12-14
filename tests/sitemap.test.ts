import { describe, expect, it } from "vitest";
import { buildIndexNowPayload, buildSitemap, buildSitemapIndex, chunkIndexNow, diffUrls } from "../src/sitemap";

describe("sitemap + IndexNow", () => {
  it("builds sitemap and index XML", () => {
    const xml = buildSitemap([{ loc: "https://example.com/a?x=1&y=2", priority: 0.8 }]);
    expect(xml).toContain("<loc>https://example.com/a?x=1&amp;y=2</loc>");
    expect(xml).toContain("<priority>0.8</priority>");
    expect(buildSitemapIndex(["https://example.com/s1.xml"])).toContain("<sitemapindex");
  });

  it("diffs urls incrementally", () => {
    const diff = diffUrls(
      [{ loc: "https://x.test/a", lastmod: "2026-01-01" }, { loc: "https://x.test/gone" }],
      [{ loc: "https://x.test/a", lastmod: "2026-02-01" }, { loc: "https://x.test/new" }],
    );
    expect(diff).toEqual({ added: ["https://x.test/new"], removed: ["https://x.test/gone"], changed: ["https://x.test/a"] });
  });

  it("builds and chunks IndexNow payloads", () => {
    const payload = buildIndexNowPayload("example.com", "key123", ["https://example.com/a", "https://example.com/a", "https://example.com/b"]);
    expect(payload.urlList).toEqual(["https://example.com/a", "https://example.com/b"]);
    expect(payload.keyLocation).toBe("https://example.com/key123.txt");
    expect(chunkIndexNow(payload, 1)).toHaveLength(2);
  });
});
