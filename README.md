# web-sitemap-indexnow

Incremental `sitemap.xml` builder and IndexNow batch payload generator with URL diffing.
Written in TypeScript for browser-first web applications and edge runtimes, it runs locally and its test suite is fully testable offline.

## Problem

Sitemap regeneration should submit only changed URLs to search engines. This kit builds standards-shaped XML, diffs URL sets, and batches IndexNow payloads.

## Quickstart

1. Install:

```bash
npm install
```

2. Build and diff:

```ts
import { buildSitemap, diffUrls, buildIndexNowPayload } from 'web-sitemap-indexnow';

const xml = buildSitemap(urls);
const delta = diffUrls(previous, urls);
const payload = buildIndexNowPayload('example.com', key, delta.changed);
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Sitemap/index XML escapes text and clamps priority. Diffs compare loc/lastmod/priority/changefreq. IndexNow payloads dedupe URLs and chunk to the 10k-URL submission limit.

## Usage

```ts
const batches = chunkIndexNow(payload, 500);
for (const batch of batches) await fetch('https://api.indexnow.org/indexnow', { method: 'POST', body: JSON.stringify(batch) });
```

Exports are `buildSitemap`, `buildSitemapIndex`, `diffUrls`, `buildIndexNowPayload`, and `chunkIndexNow`.

## License

Apache-2.0. See [LICENSE](LICENSE).
