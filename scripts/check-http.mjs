import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { searchPages, SITE } from '../.prerender/entry-server.js';
const base = process.argv[2];
if (!base) throw new Error('Usage: node scripts/check-http.mjs http://127.0.0.1:18089');
for (const page of searchPages) {
  const response = await fetch(base+page.path);
  assert.equal(response.status,200,page.path);
  const doc = new JSDOM(await response.text()).window.document;
  assert.equal(doc.title,page.title,page.path);
  assert.equal(doc.querySelector('link[rel=canonical]')?.href,SITE+page.path,page.path);
}
for (const [path, destination] of [
  ['/stages/1','/wapa/stages/1'],
  ['/stages/1/hand-eye/normal/intro','/wapa/stages/1/hand-eye/normal/intro'],
  ['/stages/4?section=questions','/wapa/stages/4/interview-questions'],
  ['/wapa/stages/3?section=practice','/wapa/stages/3/group-exercises'],
  ['/wapa/','/wapa'],
]) {
  const response=await fetch(base+path,{redirect:'manual'});
  assert.equal(response.status,301,path);
  assert.equal(response.headers.get('location'),SITE+destination,path);
}
for (const path of ['/unknown-seo-check','/wapa/stages/99','/wapa/stages/1/not-a-test','/wapa/stages/1/hand-eye/not-a-mode/play','/_pages/1.html']) {
  const response=await fetch(base+path);
  assert.equal(response.status,404,path);
  assert.match(await response.text(),/noindex,follow/,path);
}
for (const path of ['/wapa/stages/1/hand-eye/normal/play','/wapa/stages/2/flight-multitasking/standard/intro']) {
  const response=await fetch(base+path);
  assert.equal(response.status,200,path);
  assert.match(await response.text(),/noindex,follow/,path);
}
const sitemap=await fetch(base+'/sitemap.xml'); assert.equal(sitemap.status,200); assert.match(sitemap.headers.get('content-type'),/xml/);
assert.match(await (await fetch(base+'/robots.txt')).text(),/Sitemap: https:\/\/freepilottest.com\/sitemap.xml/);
assert.equal((await (await fetch(base+'/api/v1/stages')).json()).length,4);
console.log(`HTTP checks passed: ${searchPages.length} pages, redirects, 404s, sessions, sitemap and API.`);
