import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = 'deploy/public/book/nothingness';
execFileSync('bun', ['../solo.engineer/packages/publication/shell/reader.mjs', '.', out],
  { cwd: root, stdio: 'inherit' });
const page = readFileSync(root + out + '/index.html', 'utf8');
const { editions, plates, washes } = JSON.parse(page.match(/<script id="book-data" type="application\/json">(.+?)<\/script>/s)[1]);
assert.equal(editions.en.chapters.length, 23);
for (const [i, chapter] of editions.en.chapters.entries()) {
  const vi = editions.vi.chapters[i];
  assert.equal(vi.id, chapter.id);
  assert.deepEqual(vi.text.match(/\d+/g), chapter.text.match(/\d+/g), chapter.id);
  assert(plates[chapter.id]?.vi && plates[chapter.id]?.en && washes.includes(chapter.id), chapter.id);
}
writeFileSync(root + 'index.html', page.replace('<head>', '<head><base href="' + out + '/">'));
