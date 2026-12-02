# Search and preparation packages

Public origin: https://freepilottest.com. The visible brand is **Free Pilot Test**. The home page lists preparation packages; WAPA lives at `/wapa`, followed by `/wapa/stages/1` through `/wapa/stages/4`. Add future packages in `src/seo/content.ts`, with their own routes and content.

## Search coverage

The home page targets free pilot aptitude test practice. WAPA has its own overview, four stage pages, 17 exercise landing pages and nine guide-topic pages. Topics include mental arithmetic, cube rotation, hand-eye coordination, flight multitasking, group exercises and interview questions. Descriptions refer to the actual practice material. The WAPA overview links to official programme information and identifies this as independent preparation.

Every public page gets its own title, description, canonical URL, Open Graph/Twitter metadata, WebPage and breadcrumb structured data. No keyword stuffing, hidden bot-only copy, fabricated reviews or claims of official affiliation are used.

## HTML and routing

`npm run build` builds the browser bundle, then server-renders the same React public-page components into 33 HTML documents. This is build-time rendering, not a second application server. It serves the same content to people and crawlers, including all 48 interview questions on their dedicated page. Guide topics use real links instead of click-only tab controls.

`src/seo/catalogue.snapshot.json` is public catalogue metadata captured from the API for build-time menus only. It contains no question configurations, results or credentials. Client requests still use the real API and show the existing Retry error state on failure. When the catalogue changes, refresh the snapshot and update the page inventory; the SEO tests check that supported exercises and the snapshot agree. Future packages need their own metadata, routes and catalogue integration.

The build produces `sitemap.xml`, `robots.txt` and Nginx route/redirect includes. Only public content pages are in the sitemap. Intro/play/results shells are `noindex,follow`, and unknown URLs return an actual HTTP 404. Existing `/stages/...` URLs redirect permanently to `/wapa/stages/...`; old guide `?section=` links redirect to their topic page. `www` redirects to the apex domain, preserving paths and query strings. Cloudflare redirects HTTP to HTTPS.

`scripts/check-seo.mjs` verifies the built HTML, metadata, structured data, internal links, assets, home/package structure and complete interview question bank. Container smoke checks should also verify HTTP status codes and redirects because Vite's development/preview fallback does not implement Nginx routing.

## Google and Bing

Submit `https://freepilottest.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools after verifying site ownership. Search Console domain verification normally uses a DNS TXT record; never invent a verification token. Inspect the home page, WAPA overview and key guide pages to check crawl/index status. The public robots file advertises the sitemap even without an account submission.

Technical SEO makes pages discoverable; it does not guarantee indexing dates or positions for WAPA stages, pilot test or any other query. Track real queries and impressions in Search Console before expanding content. Update programme claims from the official Wizz Air source when the process changes.

References: [Google JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).
