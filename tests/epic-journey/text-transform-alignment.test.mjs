import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

for (const dir of ['epic-preview', 'epic-journey']) {
  test(dir + ': English and Hebrew/Greek share aligned translation blocks', () => {
    const read = name => fs.readFileSync(path.join(root, dir, name), 'utf8');
    const css = read('series8.css');
    const reveal = read('lab-reveal.js');
    const game = read('series8.js');
    const html = read('index.html');

    assert.match(css, /\n\.tl \{\s*display:\s*grid;/);
    assert.match(css, /\.tl > \.en-line,\s*\.tl > \.hb-line \{\s*grid-area:\s*1 \/ 1;/);

    for (const name of ['tl-kicker', 'tl-title', 'tl-opener', 'tl-closing', 'tl-p']) {
      const marker = name === 'tl-p' ? '<div class="tl tl-p\'' : '<div class="tl ' + name + '">';
      assert.ok(game.includes(marker), name + ' uses a shared block');
    }
    assert.match(reveal, /Math\.max\(a\.height, b\.height\)/);
    assert.match(reveal, /new ResizeObserver/);
    assert.match(reveal, /loadingdone/);

    const version = file => {
      const m = html.match(new RegExp('<[^>]+' + file.replaceAll('.', '[.]') + '[?]v=([^"]+)'));
      return m && m[1];
    };
    assert.ok(version('lab-reveal.js'), 'reveal script has a cache version');
    assert.equal(version('lab-reveal.js'), version('series8.css'), 'reveal and stylesheet use the same cache version');
  });
}
