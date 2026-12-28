#!/usr/bin/env node
/**
 * Epic Journey — Data Validator (Build Plan v5, Slice 1)
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const raw = fs.readFileSync(path.join(REPO_ROOT, 'epic-journey/data.js'), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(raw, sandbox);
const D = sandbox.window.CK_EPIC_JOURNEY_DATA;

const errors = [];
const assert = (cond, msg) => { if (!cond) errors.push(msg); };

assert(D && Array.isArray(D.ORDER_52) && D.ORDER_52.length === 52, 'ORDER_52 must have 52 entries');
assert(new Set(D.ORDER_52).size === 52, 'ORDER_52 must have 52 unique IDs');
assert(Array.isArray(D.CARDS) && D.CARDS.length === 52, 'CARDS must have 52 entries');

const cardById = Object.fromEntries(D.CARDS.map(c => [c.id, c]));

const c21 = cardById['2-1'];
assert(c21 && c21.popovers.some(p => p.term === 'Passover lamb'), '2-1 must have Passover lamb popover');
assert(c21 && c21.popovers.some(p => p.term === 'the Lord'), '2-1 must have the Lord popover');

const c23 = cardById['2-3'];
assert(c23 && c23.popovers.some(p => p.term === 'I am Yahweh, your God'), '2-3 must have I am Yahweh, your God popover');
const c23Cov = c23 && c23.popovers.find(p => p.term === 'covenant');
assert(c23Cov && c23Cov.quoteRef === 'Exodus 20:2 (LEB)' && /I am Yahweh, your God/.test(c23Cov.quote), '2-3 covenant popover must use Exodus 20:2 (LEB) supplement');

const c16 = cardById['1-6'];
const c16Sp = c16 && c16.popovers.find(p => p.term === 'spiritual rulers');
assert(c16Sp && c16Sp.body && c16Sp.body.length > 20 && c16Sp.quoteRef === 'Deuteronomy 4:19 (LEB)' && (c16Sp.quotes || []).some(q => q.ref === 'Deuteronomy 32:8–9 (LEB)' && q.footnote), '1-6 spiritual rulers must keep body and quote Deuteronomy 4:19 (LEB) and Deuteronomy 32:8–9 (LEB) with its footnote');

for (const c of D.CARDS) {
  const fullText = (c.paragraphs || []).join(' ');
  const markers = [...fullText.matchAll(/\[([^\]]+?)\s*ⓘ\]/g)].map(m => m[1].trim());
  const popTerms = (c.popovers || []).map(p => p.term);
  for (const m of markers) {
    assert(popTerms.includes(m), 'Card ' + c.id + ': marker [' + m + ' ⓘ] missing matching popover');
  }
  for (const pt of popTerms) {
    assert(markers.includes(pt), 'Card ' + c.id + ': popover "' + pt + '" missing [term ⓘ] marker in paragraphs');
  }
  if (c.id === '6-7') {
    assert(c.closingBeat === null && c.copy.closingBeat === null, '6-7 closingBeat must be null');
  } else {
    assert(c.closingBeat === null || (typeof c.closingBeat === 'string' && c.closingBeat.trim().length > 0), 'Card ' + c.id + ': closingBeat must be non-empty string or null');
  }
}

let grc = 0, arc = 0, he = 0;
for (const c of D.CARDS) {
  const s = c.script;
  assert(s && typeof s.locked === 'string' && s.locked.length > 0, 'Card ' + c.id + ': missing script.locked');
  assert(['he', 'arc', 'grc'].includes(s.lang), 'Card ' + c.id + ': invalid script.lang ' + s.lang);
  if (s.lang === 'grc') { grc++; assert(s.dir === 'ltr', 'Card ' + c.id + ': grc must be ltr'); }
  if (s.lang === 'arc') { arc++; assert(s.dir === 'rtl', 'Card ' + c.id + ': arc must be rtl'); }
  if (s.lang === 'he')  { he++;  assert(s.dir === 'rtl', 'Card ' + c.id + ': he must be rtl'); }
}
assert(grc === 17 && arc === 3 && he === 32, 'Script counts must be 17 grc / 3 arc / 32 he (got ' + grc + '/' + arc + '/' + he + ')');

const c57 = cardById['5-7'];
assert(c57.script.ref === 'Esther 2:17', '5-7 script.ref must be Esther 2:17 (got ' + c57.script.ref + ')');
assert(!c57.script.locked.includes('יהוה'), '5-7 script.locked must not contain יהוה');

for (const p of D.POPOVERS) {
  const bdis = [...(p.body || '').matchAll(/<bdi\b[^>]*>/g)];
  for (const b of bdis) {
    assert(/aria-hidden="true"/.test(b[0]), 'Popover ' + p.id + ': <bdi> missing aria-hidden="true": ' + b[0]);
  }
}

for (const c of D.CARDS) {
  for (const p of c.popovers || []) {
    const copy = D.POPOVERS.find(x => x.id === p.id);
    assert(copy && JSON.stringify(copy) === JSON.stringify(p), 'Popover ' + p.id + ': card copy and POPOVERS copy must match');
    assert(!(p.body || '').includes('*'), 'Popover ' + p.id + ': body contains Markdown asterisks');
    if (Array.isArray(p.quotes) && p.quotes.length) {
      assert(p.quotes[0].text === p.quote && p.quotes[0].ref === p.quoteRef, 'Popover ' + p.id + ': primary quote must match first quotes entry');
    }
  }
}

assert(!/[\u1D00-\u1D7F]/.test(raw), 'Found forbidden Unicode small-caps [\\u1D00-\\u1D7F]');
assert(!/Layer\s+\d+\s+of\s+\d+/i.test(raw), 'Found forbidden "Layer X of Y" string');
assert(!/\bEmmanuel\b/.test(raw), 'Found forbidden spelling "Emmanuel"');
for (const c of D.CARDS) {
  const txt = [c.title, c.opener, ...(c.paragraphs || []), c.closingBeat || '', ...(c.popovers || []).map(p => p.body + ' ' + p.quote)].join(' ');
  assert(!/\beras?\b/i.test(txt), 'Card ' + c.id + ': found forbidden word "era/eras"');
}

assert(Array.isArray(D.JOURNAL_THREADS) && D.JOURNAL_THREADS.length === 7, 'Must have 7 JOURNAL_THREADS');
for (const t of D.JOURNAL_THREADS) {
  assert(typeof t.fullThreadReflection === 'string' && t.fullThreadReflection.trim().length > 20, 'Thread ' + t.id + ': missing fullThreadReflection');
  assert(Array.isArray(t.allThreadCards) && t.allThreadCards.length >= 2, 'Thread ' + t.id + ': invalid allThreadCards');
  for (const [cid, line] of Object.entries(t.connectingLinesByCardId || {})) {
    const words = line.trim().split(/\s+/).filter(Boolean).length;
    assert(words <= 18, 'Thread ' + t.id + ' card ' + cid + ': connecting line has ' + words + ' words (>18): "' + line + '"');
  }
}

const report = [
  '=== Epic Journey Data Validation Report ===',
  'Cards: ' + D.CARDS.length + ' | Popovers: ' + D.POPOVERS.length + ' | Threads: ' + D.JOURNAL_THREADS.length,
  'Scripts: ' + grc + ' grc, ' + arc + ' arc, ' + he + ' he (0 fallbacks)',
  'Errors: ' + errors.length,
  ...errors.map(e => '  FAIL: ' + e)
].join('\n');

fs.writeFileSync(path.join(REPO_ROOT, 'scripts/validate-epic-data-report.txt'), report + '\n', 'utf8');
console.log(report);
if (errors.length > 0) process.exit(1);
