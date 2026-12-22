/* Chronicles of the Kingdom: Unified Discovery Card Collection & Staged Unlock Ladder (Luke t1119u-t1120u, 22 Dec 2026).
   Loaded right after progress-store.js on every game page and the Game Portal.
   Single source of truth: ckDiscoveryUnlocked ({v:1, ids:[...]}) + Discovery starter cards. */
(function () {
  'use strict';
  if (window.ckCollection) return;

  var ALL_IDS = ["1-1","1-2","1-3","1-4","1-5","1-6","1-7","1-8","1-9","1-10","2-1","2-2","2-3","2-4","2-5","2-6","3-1","3-2","3-3","3-4","3-5","4-1","4-2","4-3","4-4","4-5","4-6","4-7","5-1","5-2","5-3","5-4","5-5","5-6","5-7","5-8","6-1","6-2","6-3","6-4","6-5","6-6","6-7","6-8","7-1","7-2","7-3","7-4","7-5","7-6","7-7","7-8"];
  var STARTER_ALL = ['1-2','1-7','2-2','2-5','3-2','3-5','4-6','5-3','5-7','6-3','6-7','7-3','7-6'];
  var EASY_STARTERS = ['1-2','4-1'];

  var THRESHOLDS = {
    discovery: 0,
    beforeAfter: 6,
    timelineSort: 9,
    timelineSort3: 9,
    timelineSort4: 12,
    timelineRush: 13,
    timelineRush13: 13,
    periodCatchSlow: 15,
    timelineSort6: 18,
    periodCatchMedium: 24,
    timelineRush26: 26,
    timelineSort8: 32,
    periodCatchFast: 36,
    periodBlitz: 36,
    timelineRush52: 52,
    conquest: 52
  };

  var MILESTONES = [
    { cards: 6,  id: 'before-or-after',     title: 'Before or After',          desc: 'Quick-fire timeline showdown is now open!',        emblem: '../assets/emblems/before-or-after.png', icon: 'boa',      slug: 'before-or-after' },
    { cards: 9,  id: 'timeline-sort-3',     title: 'Timeline Sort',            desc: '3-card hand is now open!',                         icon: 'sort',     slug: 'tap-in-order' },
    { cards: 12, id: 'timeline-sort-4',     title: 'Timeline Sort (4 Cards)',  desc: '4-card hand unlocked in Timeline Sort!',           icon: 'sort',     slug: 'tap-in-order' },
    { cards: 13, id: 'timeline-rush-13',    title: 'Timeline Rush',            desc: '13-card Timeline Rush is now open!',               icon: 'rush',     slug: 'timeline-rush' },
    { cards: 15, id: 'period-catch-slow',   title: 'Period Catch',             desc: 'Slow speed is now open!',                          icon: 'catch',    slug: 'falling-cards' },
    { cards: 18, id: 'timeline-sort-6',     title: 'Timeline Sort (6 Cards)',  desc: '6-card hand unlocked in Timeline Sort!',           icon: 'sort',     slug: 'tap-in-order' },
    { cards: 24, id: 'period-catch-medium', title: 'Period Catch (Medium)',    desc: '24 cards reached — finish a flawless Slow run to play Medium!', icon: 'catch', slug: 'falling-cards' },
    { cards: 26, id: 'timeline-rush-26',    title: 'Timeline Rush (26 Cards)', desc: '26-card Timeline Rush is now open!',               icon: 'rush',     slug: 'timeline-rush' },
    { cards: 32, id: 'timeline-sort-8',     title: 'Timeline Sort (8 Cards)',  desc: '8-card hand unlocked in Timeline Sort!',           icon: 'sort',     slug: 'tap-in-order' },
    { cards: 36, id: 'period-catch-fast',   title: 'Period Catch (Fast)',      desc: '36 cards reached — finish a flawless Medium run to play Fast!', icon: 'catch', slug: 'falling-cards' },
    { cards: 52, id: 'conquest-52',         title: 'Conquest & 52-Card Rush',  desc: 'All 52 cards collected — The Ultimate 52-Card Challenge is open!', icon: 'conquest', slug: 'conquest' }
  ];

  var WIX_BASE = 'https://www.chroniclesofthekingdom.co.uk/';
  var WIX_SLUGS = {
    'discovery': 'discovery',
    'portal': 'game-portal',
    'before-or-after': 'before-or-after',
    'tap-in-order': 'tap-in-order',
    'timeline-rush': 'timeline-rush',
    'falling-cards': 'falling-cards',
    'period-blitz': 'period-blitz',
    'conquest': 'conquest'
  };

  function rd(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function num(k) { var n = +(rd(k) || 0); return Number.isFinite(n) && n > 0 ? n : 0; }
  function isTest() { return /[?&]test=1\b/.test(location.search); }
  function testCardsOverride() {
    if (!isTest()) return null;
    var m = location.search.match(/[?&]cards=(\d+)/);
    if (!m) return null;
    var n = parseInt(m[1], 10);
    return Number.isFinite(n) ? Math.max(0, Math.min(52, n)) : null;
  }

  function isEmbedded() {
    try { return window.parent !== window; } catch (e) { return true; }
  }

  function gameHref(slug) {
    if (isEmbedded()) return WIX_BASE + (WIX_SLUGS[slug] || slug);
    return '../' + slug + '/';
  }

  function linkAttrs(slug) {
    var href = gameHref(slug);
    return { href: href, target: isEmbedded() ? '_top' : '_self' };
  }

  function ownedSet() {
    var ov = testCardsOverride();
    var set = {};
    if (ov !== null) {
      for (var i = 0; i < ov && i < ALL_IDS.length; i++) set[ALL_IDS[i]] = 1;
      return set;
    }
    var starters = (rd('ckDiscoveryDifficulty') === 'normal') ? STARTER_ALL : EASY_STARTERS;
    for (var s = 0; s < starters.length; s++) set[starters[s]] = 1;
    try {
      var raw = JSON.parse(rd('ckDiscoveryUnlocked') || 'null');
      if (raw && raw.v === 1 && Array.isArray(raw.ids)) {
        for (var j = 0; j < raw.ids.length; j++) {
          if (typeof raw.ids[j] === 'string' && raw.ids[j]) set[raw.ids[j]] = 1;
        }
      }
    } catch (e) {}
    return set;
  }

  function ownedIds() {
    var set = ownedSet();
    return ALL_IDS.filter(function (id) { return !!set[id]; });
  }

  function ownedCount() {
    return ownedIds().length;
  }

  function fallingProgress() {
    var maxLevel = Math.max(1, Math.min(4, num('ckFallingCardsUnlocked') || 1));
    var perfectFast = maxLevel >= 4;
    try {
      var p = JSON.parse(rd('ckFallingCardsProgress') || 'null');
      if (p && typeof p === 'object') {
        if (p.maxLevel > maxLevel) maxLevel = Math.min(4, +p.maxLevel || 1);
        if (p.perfectFast) { perfectFast = true; maxLevel = 4; }
      }
    } catch (e) {}
    return { maxLevel: maxLevel, perfectFast: perfectFast };
  }

  /* Backward compatibility for existing testers who already played/unlocked a mode before collection gating */
  function hasLegacyAccess(game) {
    if (testCardsOverride() !== null) return false;
    if (game === 'beforeAfter') return num('ckBeforeAfterGames') > 0 || num('ckBeforeAfterHighScore') > 0 || num('ckBeforeAfterBestStreak') > 0;
    if (game === 'timelineSort') return num('ckTapInOrderGames') > 0 || num('ckTapInOrderHighScore') > 0 || num('ckTapInOrderBestStreak') > 0;
    if (game === 'timelineRush') return num('ckTimelineRushGames') > 0 || num('ckTimelineRushHighScore') > 0 || num('ckTimelineRushBestStreak') > 0;
    if (game === 'periodCatch') return num('ckFallingCardsGames') > 0 || num('ckFallingCardsHighScore') > 0 || num('ckFallingCardsUnlocked') > 1;
    if (game === 'periodBlitz') {
      var fp = fallingProgress();
      return fp.maxLevel >= 4 || fp.perfectFast || num('ckPeriodBlitzGames') > 0 || num('ckPeriodBlitzHighScore') > 0;
    }
    return false;
  }

  function isUnlocked(key) {
    var n = ownedCount();
    var fp = fallingProgress();
    switch (key) {
      case 'discovery': return true;
      case 'beforeAfter': return n >= THRESHOLDS.beforeAfter || hasLegacyAccess('beforeAfter');
      case 'timelineSort':
      case 'timelineSort3': return n >= THRESHOLDS.timelineSort3 || hasLegacyAccess('timelineSort');
      case 'timelineSort4': return n >= THRESHOLDS.timelineSort4 || hasLegacyAccess('timelineSort');
      case 'timelineSort6': return n >= THRESHOLDS.timelineSort6 || hasLegacyAccess('timelineSort');
      case 'timelineSort8': return n >= THRESHOLDS.timelineSort8 || hasLegacyAccess('timelineSort');
      case 'timelineRush':
      case 'timelineRush13': return n >= THRESHOLDS.timelineRush13 || hasLegacyAccess('timelineRush');
      case 'timelineRush26': return n >= THRESHOLDS.timelineRush26 || hasLegacyAccess('timelineRush');
      case 'timelineRush52': return n >= THRESHOLDS.timelineRush52 || hasLegacyAccess('timelineRush');
      case 'periodCatch':
      case 'periodCatchSlow': return n >= THRESHOLDS.periodCatchSlow || hasLegacyAccess('periodCatch');
      case 'periodCatchMedium': return (n >= THRESHOLDS.periodCatchMedium && fp.maxLevel >= 2) || (hasLegacyAccess('periodCatch') && fp.maxLevel >= 2);
      case 'periodCatchFast': return (n >= THRESHOLDS.periodCatchFast && fp.maxLevel >= 3) || (hasLegacyAccess('periodCatch') && fp.maxLevel >= 3);
      case 'periodBlitz': return fp.maxLevel >= 4 || fp.perfectFast || hasLegacyAccess('periodBlitz');
      case 'conquest': return n >= THRESHOLDS.conquest;
      default: return true;
    }
  }

  function filterDeck(fullDeck, minCards) {
    var set = ownedSet();
    var owned = fullDeck.filter(function (c) { return c && set[c.id]; });
    var min = Math.max(1, minCards || 1);
    var usingFallback = false;
    var deck = owned.slice();
    if (deck.length < min) {
      usingFallback = true;
      for (var i = 0; i < fullDeck.length && deck.length < min; i++) {
        if (!set[fullDeck[i].id]) deck.push(fullDeck[i]);
      }
    }
    return {
      deck: deck,
      ownedCount: owned.length,
      totalCount: fullDeck.length,
      isFull: owned.length >= fullDeck.length,
      usingFallback: usingFallback
    };
  }

  function milestonesCrossed(prevCount, nextCount) {
    if (nextCount <= prevCount) return [];
    return MILESTONES.filter(function (m) { return prevCount < m.cards && nextCount >= m.cards; });
  }

  function emblemSvg(icon) {
    var ring = '<circle cx="48" cy="48" r="44" fill="#3a1210" stroke="#e0b86b" stroke-width="4"/><circle cx="48" cy="48" r="37" fill="none" stroke="#c89b4b" stroke-width="1.5" stroke-dasharray="3 3"/>';
    if (icon === 'sort') return '<svg viewBox="0 0 96 96" aria-hidden="true">' + ring + '<rect x="20" y="34" width="16" height="28" rx="3" fill="#f3e5c3" stroke="#e0b86b" stroke-width="2"/><rect x="40" y="28" width="16" height="34" rx="3" fill="#f3e5c3" stroke="#e0b86b" stroke-width="2"/><rect x="60" y="22" width="16" height="40" rx="3" fill="#e0b86b" stroke="#f7e2a8" stroke-width="2"/><path d="M24 72h44m0 0-7-6m7 6-7 6" stroke="#f7e2a8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
    if (icon === 'rush') return '<svg viewBox="0 0 96 96" aria-hidden="true">' + ring + '<path d="M54 18 30 52h18l-6 26 24-34H48z" fill="#f3d285" stroke="#fff0c4" stroke-width="2" stroke-linejoin="round"/></svg>';
    if (icon === 'catch') return '<svg viewBox="0 0 96 96" aria-hidden="true">' + ring + '<rect x="33" y="20" width="30" height="42" rx="4" fill="#f3e5c3" stroke="#e0b86b" stroke-width="2.5"/><path d="M48 66v10m-14-4 14 8 14-8" stroke="#f3d285" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
    if (icon === 'conquest') return '<svg viewBox="0 0 96 96" aria-hidden="true">' + ring + '<path d="M22 64 28 32l20 14 20-14 6 32z" fill="#f3d285" stroke="#fff0c4" stroke-width="2.5" stroke-linejoin="round"/><rect x="24" y="66" width="48" height="7" rx="3" fill="#e0b86b"/></svg>';
    return '<svg viewBox="0 0 96 96" aria-hidden="true">' + ring + '<circle cx="48" cy="48" r="16" fill="#f3d285"/></svg>';
  }

  function brassPadlockSvg() {
    return '<svg viewBox="0 0 64 76" aria-hidden="true">' +
      '<defs><linearGradient id="ckBrass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff0bc"/><stop offset="45%" stop-color="#d8a84e"/><stop offset="100%" stop-color="#8b5d1e"/></linearGradient></defs>' +
      '<path d="M18 32V22a14 14 0 0 1 28 0v10" fill="none" stroke="url(#ckBrass)" stroke-width="7" stroke-linecap="round"/>' +
      '<rect x="10" y="30" width="44" height="38" rx="8" fill="url(#ckBrass)" stroke="#4c2d08" stroke-width="2.5"/>' +
      '<circle cx="32" cy="46" r="5" fill="#2d130e"/><path d="M30 49h4l1.5 9h-7z" fill="#2d130e"/>' +
      '</svg>';
  }

  function injectSharedCss() {
    if (document.getElementById('ckCollCss')) return;
    var st = document.createElement('style');
    st.id = 'ckCollCss';
    st.textContent =
      '#ckLockOv{position:fixed;inset:0;z-index:75;display:flex;align-items:center;justify-content:center;padding:16px;background:radial-gradient(ellipse at 50% 30%,#431715 0%,#260d0c 72%,#1a0807 100%);font-family:"Fredoka","Patrick Hand",system-ui,sans-serif}' +
      '#ckLockOv .ck-lp{width:min(360px,100%);background:linear-gradient(180deg,#3b1513,#280e0d);border:2px solid #e0b86b;border-radius:20px;padding:22px 20px 20px;text-align:center;color:#f6ebd2;box-shadow:0 18px 46px rgba(0,0,0,.65)}' +
      '#ckLockOv .ck-li{width:54px;height:54px;margin:0 auto 8px;color:#e0b86b}' +
      '#ckLockOv h2{margin:0 0 6px;font-size:26px;color:#f7dfa0;line-height:1.15}' +
      '#ckLockOv p{margin:0 0 12px;font-size:17px;line-height:1.3;color:#f3e5c3}' +
      '#ckLockOv .ck-bar{height:12px;border-radius:999px;background:rgba(0,0,0,.38);border:1px solid rgba(224,184,107,.45);overflow:hidden;margin:0 0 6px}' +
      '#ckLockOv .ck-bar i{display:block;height:100%;background:linear-gradient(90deg,#c89b4b,#f5d78c);border-radius:999px;transition:width .3s ease}' +
      '#ckLockOv .ck-cnt{font-size:14px;color:#e6cf9c;margin-bottom:14px;font-weight:600}' +
      '#ckLockOv .ck-btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:46px;border-radius:999px;font:inherit;font-weight:700;font-size:18px;text-decoration:none;cursor:pointer;box-sizing:border-box;margin-top:8px}' +
      '#ckLockOv .ck-btn.pri{background:linear-gradient(180deg,#f5d78c,#d8a84e);color:#2a0f0e;border:2px solid #fff0c4;box-shadow:0 4px 12px rgba(0,0,0,.35)}' +
      '#ckLockOv .ck-btn.sec{background:rgba(255,244,218,.1);color:#f5e6c8;border:1.5px solid rgba(224,184,107,.55)}' +
      '.ck-deck-note{margin:2px 0 4px;font-size:clamp(12px,3.1vw,14px);color:#e6cf9c;font-weight:600;line-height:1.2}' +
      '.ck-nudge{margin:8px 0 4px;padding:8px 12px;border-radius:12px;background:rgba(224,184,107,.13);border:1px solid rgba(224,184,107,.45);font-size:14px;line-height:1.25;color:#f5e6c8;text-align:center}' +
      '.ck-nudge a{color:#f7dfa0;font-weight:700;text-decoration:underline;text-underline-offset:2px}';
    document.head.appendChild(st);
  }

  function showLockScreen(opts) {
    injectSharedCss();
    var existing = document.getElementById('ckLockOv');
    if (existing) existing.remove();
    var have = opts.ownedCount != null ? opts.ownedCount : ownedCount();
    var need = Math.max(1, opts.needed || 6);
    var left = Math.max(0, need - have);
    var pct = Math.max(0, Math.min(100, Math.round((have / need) * 100)));
    var disc = linkAttrs('discovery');
    var port = linkAttrs('portal');
    var msg = opts.message || (left > 0
      ? (left + ' more card' + (left === 1 ? '' : 's') + ' in Discovery to unlock ' + opts.title + '.')
      : ('Unlock ' + opts.title + ' in Discovery.'));
    var ov = document.createElement('div');
    ov.id = 'ckLockOv';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-labelledby', 'ckLockTitle');
    ov.innerHTML =
      '<div class="ck-lp">' +
        '<div class="ck-li">' + brassPadlockSvg() + '</div>' +
        '<h2 id="ckLockTitle">' + opts.title + ' is locked</h2>' +
        '<p>' + msg + '</p>' +
        '<div class="ck-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div>' +
        '<div class="ck-cnt">' + Math.min(have, need) + ' / ' + need + ' cards discovered</div>' +
        '<a class="ck-btn pri" href="' + disc.href + '" target="' + disc.target + '">Play Discovery &rarr;</a>' +
        '<a class="ck-btn sec" href="' + port.href + '" target="' + port.target + '">Back to dashboard</a>' +
      '</div>';
    document.body.appendChild(ov);
    var app = document.getElementById('app');
    if (app) app.style.visibility = 'hidden';
    return ov;
  }

  function renderNudge(container, count) {
    injectSharedCss();
    if (!container) return;
    var n = count != null ? count : ownedCount();
    if (n >= 52) { container.hidden = true; container.innerHTML = ''; return; }
    var disc = linkAttrs('discovery');
    container.className = 'ck-nudge';
    container.hidden = false;
    container.innerHTML = n + ' / 52 cards in your deck &mdash; <a href="' + disc.href + '" target="' + disc.target + '">discover more cards to chase bigger scores &rarr;</a>';
  }

  window.ckCollection = {
    ALL_IDS: ALL_IDS,
    THRESHOLDS: THRESHOLDS,
    MILESTONES: MILESTONES,
    ownedSet: ownedSet,
    ownedIds: ownedIds,
    ownedCount: ownedCount,
    fallingProgress: fallingProgress,
    hasLegacyAccess: hasLegacyAccess,
    isUnlocked: isUnlocked,
    filterDeck: filterDeck,
    milestonesCrossed: milestonesCrossed,
    emblemSvg: emblemSvg,
    brassPadlockSvg: brassPadlockSvg,
    gameHref: gameHref,
    linkAttrs: linkAttrs,
    showLockScreen: showLockScreen,
    renderNudge: renderNudge,
    injectSharedCss: injectSharedCss
  };
})();
