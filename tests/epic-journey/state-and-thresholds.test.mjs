import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');

function loadCollection() {
  const code = fs.readFileSync(path.join(REPO_ROOT, 'collection.js'), 'utf8');
  const storage = {};
  const sandbox = {
    window: { localStorage: { getItem: k => storage[k] ?? null, setItem: (k, v) => { storage[k] = String(v); }, removeItem: k => { delete storage[k]; } } },
    location: { search: '' },
    document: { addEventListener: () => {} },
    console
  };
  vm.runInNewContext(code, sandbox);
  return sandbox.window.ckCollection;
}

function loadProgressStore() {
  const code = fs.readFileSync(path.join(REPO_ROOT, 'progress-store.js'), 'utf8');
  const store = {};
  class MockStorage {
    get length() { return Object.keys(store).length; }
    key(i) { return Object.keys(store)[i] ?? null; }
    getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; }
    setItem(k, v) { store[k] = String(v); }
    removeItem(k) { delete store[k]; }
  }
  const ls = new MockStorage();
  const sandbox = {
    Storage: MockStorage,
    window: {
      localStorage: ls,
      addEventListener: () => {},
      fetch: () => Promise.resolve({ ok: true })
    },
    location: { hostname: 'localhost', origin: 'http://127.0.0.1:8811', search: '' },
    document: { referrer: '', addEventListener: () => {}, hidden: false },
    navigator: { onLine: false },
    setTimeout, clearTimeout, Date, JSON, Math, Number, String, Object, Array, RegExp, Promise, console
  };
  sandbox.window.window = sandbox.window;
  vm.runInNewContext(code, sandbox);
  return { ckStore: sandbox.window.ckStore, ls, store };
}

test('Q27: UNLOCK_TREE thresholds match Build Plan v5 / v6 ladder', () => {
  const col = loadCollection();
  assert.equal(col.THRESHOLDS.beforeAfter, 6);
  assert.equal(col.THRESHOLDS.beforeAfterTimed, 6);
  assert.equal(col.THRESHOLDS.beforeAfterHard, 6);
  assert.equal(col.THRESHOLDS.periodCatch, 10);
  assert.equal(col.THRESHOLDS.periodCatchMedium, 10);
  assert.equal(col.THRESHOLDS.periodCatchFast, 10);
  assert.equal(col.THRESHOLDS.periodCatchHard, 10);
  assert.equal(col.THRESHOLDS.periodBlitz, 10);
  assert.equal(col.THRESHOLDS.timelineSort, 18);
  assert.equal(col.THRESHOLDS.timelineSortTimed, 18);
  assert.equal(col.THRESHOLDS.timelineSortHard, 18);
  assert.equal(col.THRESHOLDS.timelineSort4, 22);
  assert.equal(col.THRESHOLDS.timelineSort6, 26);
  assert.equal(col.THRESHOLDS.timelineSort8, 36);
  assert.equal(col.THRESHOLDS.timelineRush, 30);
  assert.equal(col.THRESHOLDS.timelineRushTimed, 30);
  assert.equal(col.THRESHOLDS.timelineRushTrial, 30);
  assert.equal(col.THRESHOLDS.timelineRushHard, 30);
  assert.equal(col.THRESHOLDS.timelineRush26, 40);
  assert.equal(col.THRESHOLDS.timelineRush52, 52);
  assert.equal(col.THRESHOLDS.conquest, 52);
  const at52 = col.MILESTONES.filter(m => m.cards === 52);
  assert.equal(at52[0].id, 'conquest', 'Conquest (kind: game) must sort before timelineRush52 (kind: tier) at 52');
});

test('Q21: mergeJourney union/OR/epoch rules and mute exclusion', () => {
  const { ckStore } = loadProgressStore();
  assert.equal(typeof ckStore.mergeJourney, 'function');

  // Same epoch: monotonic union on IDs, OR on booleans, muted stripped
  const m1 = JSON.parse(JSON.stringify(ckStore.mergeJourney(
    { v: 3, replayEpoch: 0, placedIds: ['1-2'], journalIds: ['1-2-yahweh'], journalShown: false, journalTutSeen: true, celebratedMilestones: ['beforeAfter'], muted: true },
    { v: 3, replayEpoch: 0, placedIds: ['1-2', '4-3'], journalIds: ['4-3-son-of-god'], journalShown: true, journalTutSeen: false, celebratedMilestones: ['periodCatch'], muted: false }
  )));
  assert.deepEqual(m1.placedIds, ['1-2', '4-3']);
  assert.deepEqual(m1.journalIds, ['1-2-yahweh', '4-3-son-of-god']);
  assert.equal(m1.journalShown, true);
  assert.equal(m1.journalTutSeen, true);
  assert.deepEqual(m1.celebratedMilestones, ['beforeAfter', 'periodCatch']);
  assert.equal('muted' in m1, false, 'muted must NEVER be present in merged ckEpicJourneyState');

  // Higher replayEpoch wins
  const m2 = JSON.parse(JSON.stringify(ckStore.mergeJourney(
    { v: 3, replayEpoch: 0, placedIds: ['1-2', '4-3', '2-1'], celebratedMilestones: ['beforeAfter'], journalIds: ['1-2-yahweh'], journalTutSeen: true },
    { v: 3, replayEpoch: 1, placedIds: [], celebratedMilestones: ['beforeAfter'], journalIds: ['1-2-yahweh'], journalTutSeen: true }
  )));
  assert.equal(m2.replayEpoch, 1);
  assert.deepEqual(m2.placedIds, []);
  assert.deepEqual(m2.celebratedMilestones, ['beforeAfter']);
  assert.equal(m2.journalTutSeen, true);
});
