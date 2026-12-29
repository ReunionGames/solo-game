import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

for (const dir of ['epic-preview', 'epic-journey']) {
  test(dir + ': reset keeps the default fill-all map from returning after reload', () => {
    const code = fs.readFileSync(path.join(root, dir, 'series8.js'), 'utf8');
    const start = code.indexOf('  function hasSavedNormalProgress()');
    const end = code.indexOf('  const previewFillAll = previewFillAllRequested();');
    assert.ok(start >= 0 && end > start, 'fill-all decision code exists');
    const store = new Map();
    const ctx = {
      STATE_KEY: 'ckEpicSeries9PreviewV1',
      URLSearchParams,
      localStorage: { getItem: k => store.has(k) ? store.get(k) : null },
      window: { EPIC_PREVIEW_FILL_ALL: dir === 'epic-preview', location: { search: '?v=9-3e1' } }
    };
    vm.createContext(ctx);
    vm.runInContext(code.slice(start, end), ctx);
    const fill = search => {
      ctx.window.location.search = search;
      return vm.runInContext('previewFillAllRequested()', ctx);
    };

    assert.equal(fill('?v=9-3e1'), dir === 'epic-preview');
    assert.equal(fill('?all=1'), true);
    store.set(ctx.STATE_KEY, JSON.stringify({ placed: [], fillAllReset: true }));
    assert.equal(fill('?v=9-3e1'), false);
    store.set(ctx.STATE_KEY, JSON.stringify({ placed: [] })); // reset made before the fix
    assert.equal(fill('?v=9-3e1'), false);
    store.set(ctx.STATE_KEY, JSON.stringify({ placed: ['1-2'], fillAllReset: true }));
    assert.equal(fill('?v=9-3e1'), false);
    assert.equal(fill('?all=1'), true);
    assert.equal(fill('?all=1&empty=1'), false);

    const r0 = code.indexOf("$('resetBtn').addEventListener('click'");
    const r1 = code.indexOf('// ==================== RENDER PERIODS & JOURNAL', r0);
    assert.ok(r0 >= 0 && r1 > r0);
    const reset = code.slice(r0, r1);
    assert.match(reset, /fresh\.fillAllReset\s*=\s*true/);
    assert.match(reset, /localStorage\.removeItem\(STATE_KEY\)/);
    assert.match(reset, /searchParams\.delete\('all'\)/);
    assert.match(reset, /saveState\(\)/);
  });
}

