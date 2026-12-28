import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');

test('validate-epic-data.mjs passes with 0 errors and 0 fallbacks', () => {
  const out = execFileSync(process.execPath, [path.join(REPO_ROOT, 'scripts/validate-epic-data.mjs')], { encoding: 'utf8' });
  assert.match(out, /Errors: 0/);
  assert.match(out, /17 grc, 3 arc, 32 he \(0 fallbacks\)/);
});

test('Popover upsert-by-term fixtures (2-1, 2-3, 1-6)', () => {
  const raw = fs.readFileSync(path.join(REPO_ROOT, 'epic-journey/data.js'), 'utf8');
  const sb = { window: {} };
  vm.runInNewContext(raw, sb);
  const byId = Object.fromEntries(sb.window.CK_EPIC_JOURNEY_DATA.CARDS.map(c => [c.id, c]));

  const p21 = byId['2-1'].popovers.map(p => p.term);
  assert.ok(p21.includes('Passover lamb') && p21.includes('the Lord'));

  const cov23 = byId['2-3'].popovers.find(p => p.term === 'covenant');
  assert.ok(byId['2-3'].popovers.some(p => p.term === 'I am Yahweh, your God'));
  assert.equal(cov23.quoteRef, 'Exodus 20:2 (LEB)');

  const sp16 = byId['1-6'].popovers.find(p => p.term === 'spiritual rulers');
  assert.ok(sp16.body.length > 20);
  assert.equal(sp16.quoteRef, 'Deuteronomy 4:19 (LEB)');
  assert.equal(sp16.quotes[1].ref, 'Deuteronomy 32:8–9 (LEB)');
});
