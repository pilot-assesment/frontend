import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { render, searchPages, SITE, structuredData, exercisePages, guideTopics } from '../.prerender/entry-server.js';

const template = await readFile('dist/index.html', 'utf8');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
function document(html, page) {
  const head = `<title>${escape(page.title)}</title><meta name="description" content="${escape(page.description)}"/><meta name="robots" content="${page.index ? 'index,follow' : 'noindex,follow'}"/>` + (page.index ? `<link rel="canonical" href="${SITE}${page.path}"/><meta property="og:type" content="website"/><meta property="og:site_name" content="Free Pilot Test"/><meta property="og:title" content="${escape(page.title)}"/><meta property="og:description" content="${escape(page.description)}"/><meta property="og:url" content="${SITE}${page.path}"/><meta name="twitter:card" content="summary"/><meta name="twitter:title" content="${escape(page.title)}"/><meta name="twitter:description" content="${escape(page.description)}"/><script type="application/ld+json" id="search-structured-data">${JSON.stringify(structuredData(page)).replaceAll('<','\\u003c')}</script>` : '');
  return template.replace(/<title>.*?<\/title>/s,'').replace(/<meta name="description"[^>]*\/>/,'').replace('<!--seo-head-->',head).replace('<div id="root"></div>',`<div id="root">${html}</div>`);
}

// Every visitor gets the same complete HTML; no user-agent based rendering.
await mkdir('dist/_pages', { recursive: true });
const locations = [];
for (const [index, page] of searchPages.entries()) {
  const html = await render(page.path);
  if (!html.includes('<h1') || html.includes('··· Loading') || html.includes('BAILOUT_TO_CLIENT_SIDE_RENDERING')) throw new Error(`Incomplete prerender: ${page.path}`);
  const filename = page.path === '/' ? 'index.html' : `_pages/${index}.html`;
  await writeFile(`dist/${filename}`, document(html, { ...page, index: true }));
  locations.push(`location = ${page.path} { try_files /${filename} =404; }`);
}
await writeFile('dist/app-shell.html', document('', { title: 'Practice | Free Pilot Test', description: 'Independent pilot aptitude practice.', index: false }));
await writeFile('dist/404.html', document(await render('/not-found'), { title: 'Page not found | Free Pilot Test', description: 'This page could not be found.', index: false }));
// Only known exercise/mode combinations may use the interactive SPA shell.
for (const page of exercisePages) {
  const modes = page.path.endsWith('/hand-eye') ? '(normal|concentration|reversed|mixed|full-practice)' : 'standard';
  locations.push(`location ~ ^${page.path}/${modes}/(intro|play|results)$ { try_files /app-shell.html =404; }`);
}
await writeFile('dist/seo-locations.conf', locations.join('\n')+'\n');
const redirects = Object.entries(guideTopics).flatMap(([stage, topics]) => topics.flatMap(topic => ['/stages', '/wapa/stages'].map(prefix => `  "${prefix}/${stage}:${topic.id}" /wapa/stages/${stage}${topic.slug ? '/'+topic.slug : ''};`)));
await writeFile('dist/seo-redirects.conf', `map "$uri:$arg_section" $guide_redirect {\n  default "";\n${redirects.join('\n')}\n}\n`);
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${searchPages.map(page=>`\n  <url><loc>${SITE}${page.path}</loc></url>`).join('')}\n</urlset>\n`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /healthz\nDisallow: /deployment.json\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Prerendered ${searchPages.length} indexable pages, sitemap and Nginx routes.`);
