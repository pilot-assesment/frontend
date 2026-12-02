import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { searchPages, SITE } from '../.prerender/entry-server.js';
const sitemap = new JSDOM(await readFile('dist/sitemap.xml','utf8'), { contentType: 'application/xml' }).window.document;
assert.deepEqual([...sitemap.querySelectorAll('loc')].map(node=>node.textContent), searchPages.map(page=>SITE+page.path));
for (const [index, page] of searchPages.entries()) {
  const html = await readFile(index ? `dist/_pages/${index}.html` : 'dist/index.html','utf8');
  const doc = new JSDOM(html).window.document;
  assert.equal(doc.querySelectorAll('title').length,1,page.path);
  assert.equal(doc.title,page.title,page.path);
  assert.equal(doc.querySelector('meta[name=description]')?.content,page.description,page.path);
  assert.equal(doc.querySelector('meta[name=robots]')?.content,'index,follow',page.path);
  assert.equal(doc.querySelectorAll('link[rel=canonical]').length,1,page.path);
  assert.equal(doc.querySelector('link[rel=canonical]')?.href,SITE+page.path,page.path);
  assert.equal(doc.querySelectorAll('h1').length,1,page.path);
  assert.doesNotMatch(doc.body.textContent,/Flightline|Loading…/,page.path);
  assert.equal(JSON.parse(doc.querySelector('#search-structured-data').textContent)['@graph'][1].url,SITE+page.path);
  for (const node of doc.querySelectorAll('script[src],link[rel=stylesheet]')) await access('dist'+(node.getAttribute('src')??node.getAttribute('href')));
  for (const node of doc.querySelectorAll('a[href^="/"]')) {
    const href=node.getAttribute('href');
    assert.ok(searchPages.some(item=>item.path===href)||/^\/wapa\/stages\/[12]\/[^/]+\/[^/]+\/intro$/.test(href),`Unmapped link ${href} on ${page.path}`);
  }
  if(page.path==='/') { assert.equal(doc.querySelector('.package-buttons a')?.getAttribute('href'),'/wapa'); assert.equal(doc.querySelectorAll('.stage-buttons a').length,0); }
  if(page.path==='/wapa') assert.equal(doc.querySelectorAll('.stage-buttons a').length,4);
  if(page.path.endsWith('/interview-questions')) assert.equal(doc.querySelectorAll('.prep-question-group details').length,48);
}
for(const file of ['app-shell.html','404.html']) {
  const doc=new JSDOM(await readFile(`dist/${file}`,'utf8')).window.document;
  assert.equal(doc.querySelector('meta[name=robots]')?.content,'noindex,follow');
  assert.equal(doc.querySelector('link[rel=canonical]'),null);
}
console.log(`Verified metadata, canonical URLs, crawlable links and complete HTML for ${searchPages.length} pages.`);
