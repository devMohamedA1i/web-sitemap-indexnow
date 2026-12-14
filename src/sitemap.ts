export interface SitemapUrl {
  loc: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
}

function esc(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function buildSitemap(urls: SitemapUrl[]): string {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];
  for (const url of urls) {
    lines.push("  <url>");
    lines.push(`    <loc>${esc(url.loc)}</loc>`);
    if (url.lastmod) lines.push(`    <lastmod>${esc(url.lastmod)}</lastmod>`);
    if (url.changefreq) lines.push(`    <changefreq>${url.changefreq}</changefreq>`);
    if (url.priority !== undefined) lines.push(`    <priority>${Math.max(0, Math.min(1, url.priority)).toFixed(1)}</priority>`);
    lines.push("  </url>");
  }
  lines.push("</urlset>");
  return lines.join("\n") + "\n";
}

export function buildSitemapIndex(sitemaps: string[]): string {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];
  for (const loc of sitemaps) {
    lines.push("  <sitemap>");
    lines.push(`    <loc>${esc(loc)}</loc>`);
    lines.push("  </sitemap>");
  }
  lines.push("</sitemapindex>");
  return lines.join("\n") + "\n";
}

export function diffUrls(previous: SitemapUrl[], current: SitemapUrl[]): { added: string[]; removed: string[]; changed: string[] } {
  const prev = new Map(previous.map((u) => [u.loc, u]));
  const curr = new Map(current.map((u) => [u.loc, u]));
  const added = [...curr.keys()].filter((loc) => !prev.has(loc)).sort();
  const removed = [...prev.keys()].filter((loc) => !curr.has(loc)).sort();
  const changed = [...curr.keys()].filter((loc) => {
    const before = prev.get(loc);
    const now = curr.get(loc)!;
    return before && (before.lastmod !== now.lastmod || before.priority !== now.priority || before.changefreq !== now.changefreq);
  }).sort();
  return { added, removed, changed };
}

export interface IndexNowPayload {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
}

export function buildIndexNowPayload(host: string, key: string, urls: string[], keyLocation?: string): IndexNowPayload {
  const unique = [...new Set(urls)];
  return {
    host,
    key,
    keyLocation: keyLocation ?? `https://${host}/${key}.txt`,
    urlList: unique,
  };
}

export function chunkIndexNow(payload: IndexNowPayload, batchSize = 10000): IndexNowPayload[] {
  if (batchSize < 1) throw new Error("batchSize must be positive");
  const out: IndexNowPayload[] = [];
  for (let i = 0; i < payload.urlList.length; i += batchSize) {
    out.push({ ...payload, urlList: payload.urlList.slice(i, i + batchSize) });
  }
  return out.length ? out : [{ ...payload, urlList: [] }];
}
