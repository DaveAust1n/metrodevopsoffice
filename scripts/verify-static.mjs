import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const origin = 'https://www.metrodevops.com.ng';
const pages = JSON.parse(await readFile('business-pages.json', 'utf8'));

test('the agency homepage keeps the original portfolio and customer contact', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  assert.match(html, /Grow your business/);
  assert.match(html, /index,follow/);
  assert.match(html, /wa.me\/2349163197774/);
  assert.doesNotMatch(html, /data-hub-site|metrodevopshub\.vercel\.app/);
  assert.equal((html.match(/class="project-card"/g) || []).length, 5);
  for (const name of ['August Products', 'Mobzenox', 'Genesis Autos', 'Gabs Furniture &amp; Interiors', 'M-DROP']) {
    assert.ok(html.includes(name));
  }
  assert.match(await readFile('dist/google4c96045a9eeb1116.html', 'utf8'), /google-site-verification/);
  assert.ok((await readFile('dist/robots.txt', 'utf8')).includes('Sitemap: ' + origin + '/sitemap.xml'));
});

test('every service and guide is linked, rendered and included in the sitemap', async () => {
  const home = await readFile('dist/index.html', 'utf8');
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  assert.equal((sitemap.match(/<loc>/g) || []).length, pages.length + 1);
  assert.ok(sitemap.includes('<loc>' + origin + '/</loc>'));
  for (const { slug, sections } of pages) {
    const path = '/' + slug + '/';
    const html = await readFile('dist' + path + 'index.html', 'utf8');
    assert.ok(home.includes('href="' + path + '"'));
    assert.ok(sitemap.includes('<loc>' + origin + path + '</loc>'));
    assert.ok(html.includes('<link rel="canonical" href="' + origin + path + '">'));
    assert.equal((html.match(/<h1>/g) || []).length, 1);
    assert.equal((html.match(/<h2>/g) || []).length, sections.length + 1);
    assert.match(html, /wa.me\/2349163197774/);
  }
});
