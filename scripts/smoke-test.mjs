import assert from "node:assert/strict";
import { clubDetails } from "../src/club-details-data.js";

const base = new URL(process.argv[2]);
async function get(path) {
  const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, 200, `${path}: HTTP ${response.status}`);
  return response;
}
assert.equal((await (await get('/healthz')).text()).trim(), 'ok');
const html = await (await get('/')).text();
assert.match(html, /id="app"/);
const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"#]+)"/g)].map(match => match[1]);
assert.ok(assets.some(path => path.endsWith('.js')), 'Built JavaScript must be linked');
assert.ok(assets.some(path => path.endsWith('.css')), 'Built CSS must be linked');
for (const path of assets) {
  const response = await get(path);
  assert.match(response.headers.get('content-type'), path.endsWith('.js') ? /javascript/ : /css/);
  assert.match(response.headers.get('cache-control'), /immutable/);
}
for (const club of Object.values(clubDetails)) {
  for (const photo of club.photos) {
    const response = await get(photo.src);
    assert.match(response.headers.get('content-type'), /image\/jpeg/);
    assert.ok((await response.arrayBuffer()).byteLength > 10000);
  }
}
const missing = await fetch(new URL('/assets/does-not-exist.js', base));
assert.equal(missing.status, 404, 'Missing JS must not return HTML with HTTP 200');
console.log(`HTTP smoke checks passed: health, HTML, ${assets.length} bundles and 24 photos.`);
