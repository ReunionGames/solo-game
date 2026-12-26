/* ==========================================================================
   Chronicles of the Kingdom — Single-Source-of-Truth UNLOCK TREE (collection.js)
   Luke Tubbs (t1119u, t1155u-t1159u, 22 Dec 2026)

   HOW TO UPDATE UNLOCKS / ADD GAMES OR EXPANSIONS:
   Edit ONLY the UNLOCK_TREE array below. Every game page, lock screen, mode
   pill, Discovery padlock celebration, Game Portal tile, and end-of-game
   Next Milestone bar reads directly from UNLOCK_TREE automatically.
   ========================================================================== */
(function () {
  'use strict';
  if (window.ckCollection) return;

  var UNLOCK_TREE = [
    /* --- Core Collection Game --- */
    { id: 'discovery',         game: 'discovery',    expansion: 'base', kind: 'game', cards: 0,  slug: 'discovery',       title: 'Discovery',       desc: 'Unlock Bible Event Cards into your collection to grow your deck across every game.', gate: null },

    /* --- Before or After --- */
    { id: 'beforeAfter',       game: 'beforeAfter',  expansion: 'base', kind: 'game', cards: 6,  slug: 'before-or-after', title: 'Before or After', desc: 'Quick-fire timeline showdown is now open!', emblem: '../assets/emblems/before-or-after.png', icon: 'boa', gate: null },
    { id: 'beforeAfterTimed',  game: 'beforeAfter',  expansion: 'base', kind: 'mode', cards: 6,  slug: 'before-or-after', title: 'Timed mode', shortLabel: 'Timed',
      gate: { type: 'streak', target: 8, key: 'ckBoaTimedUnlocked', mapKey: 'ckBeforeAfterBestStreakByMode', mapFlag: '_timedUnlocked', mapProgress: '_freeBestStreak',
              label: 'Hit a streak of 8 in Free Play to unlock Timed', gapWord: 'more in a row', cta: 'Try Timed' } },
    { id: 'beforeAfterHard',   game: 'beforeAfter',  expansion: 'base', kind: 'mode', cards: 6,  slug: 'before-or-after', title: 'Hard mode', shortLabel: 'Hard',
      gate: { type: 'streak', target: 10, mapKey: 'ckBeforeAfterBestStreakByMode', mapFlag: '_hardUnlocked', mapProgress: '_easyBestStreak',
              label: 'Reach a streak of 10 on Easy to unlock Hard mode', gapWord: 'more in a row on Easy', cta: 'Try Hard' } },

    /* --- Period Catch -> Period Blitz (fixed, deck-size-independent streaks!) --- */
    { id: 'periodCatch',       game: 'periodCatch',  expansion: 'base', kind: 'game', cards: 10,  slug: 'falling-cards',   title: 'Period Catch',    desc: 'Slow speed is now open!', icon: 'catch', gate: null },
    { id: 'periodCatchMedium', game: 'periodCatch',  expansion: 'base', kind: 'mode', cards: 10,  slug: 'falling-cards',   title: 'Medium', shortLabel: 'Medium',
      gate: { type: 'fcLevel', diff: 1, target: 15, level: 2, label: 'Hit a streak of 15 on Slow to unlock Medium', gapWord: 'more in a row', cta: 'Play Medium' } },
    { id: 'periodCatchFast',   game: 'periodCatch',  expansion: 'base', kind: 'mode', cards: 10,  slug: 'falling-cards',   title: 'Fast', shortLabel: 'Fast',
      gate: { type: 'fcLevel', diff: 2, target: 20, level: 3, requires: 'periodCatchMedium', label: 'Hit a streak of 20 on Medium to unlock Fast', gapWord: 'more in a row', cta: 'Play Fast' } },
    { id: 'periodCatchHard',   game: 'periodCatch',  expansion: 'base', kind: 'mode', cards: 10,  slug: 'falling-cards',   title: 'Hard mode', shortLabel: 'Hard',
      gate: { type: 'streak', target: 10, mapKey: 'ckFallingCardsBestStreakByMode', mapFlag: '_hardUnlocked', mapProgress: '_easyBestStreak',
              label: 'Hit a streak of 10 on Easy to unlock Hard mode', gapWord: 'more in a row on Easy', cta: 'Try Hard' } },
    { id: 'periodBlitz',       game: 'periodBlitz',  expansion: 'base', kind: 'game', cards: 10,  slug: 'period-blitz',    title: 'Period Blitz',    desc: 'Three-column falling card blitz!', icon: 'catch',
      gate: { type: 'fcLevel', diff: 3, target: 15, level: 4, requires: 'periodCatchFast', label: 'Hit a streak of 15 on Fast in Period Catch to unlock Period Blitz', gapWord: 'more in a row', cta: 'Play Period Blitz' } },

    /* --- Timeline Sort (Tap-in-Order) --- */
    { id: 'timelineSort',      game: 'timelineSort', expansion: 'base', kind: 'game', cards: 18, slug: 'tap-in-order',    title: 'Timeline Sort',   desc: '3-card hand is now open!', emblem: '../assets/emblems/timeline-sort.png', icon: 'sort', gate: null },
    { id: 'timelineSort4',     game: 'timelineSort', expansion: 'base', kind: 'tier', cards: 22, slug: 'tap-in-order',    title: '4-card hands', shortLabel: '4 cards', desc: '4-card hand unlocked in Timeline Sort!', icon: 'sort', gate: null },
    { id: 'timelineSort6',     game: 'timelineSort', expansion: 'base', kind: 'tier', cards: 26, slug: 'tap-in-order',    title: '6-card hands', shortLabel: '6 cards', desc: '6-card hand unlocked in Timeline Sort!', icon: 'sort', gate: null },
    { id: 'timelineSort8',     game: 'timelineSort', expansion: 'base', kind: 'tier', cards: 36, slug: 'tap-in-order',    title: '8-card hands', shortLabel: '8 cards', desc: '8-card hand unlocked in Timeline Sort!', icon: 'sort', gate: null },
    { id: 'timelineSortTimed', game: 'timelineSort', expansion: 'base', kind: 'mode', cards: 18, slug: 'tap-in-order',    title: 'Timed mode', shortLabel: 'Timed',
      gate: { type: 'streak', target: 3, key: 'ckTioTimedUnlocked', mapKey: 'ckTapInOrderBestStreakByMode', mapFlag: '_timedUnlocked', mapProgress: '_freeBestStreak',   /* 23 Dec 2026: real consecutive streak (best clean hands in a row in Free Play), not the clean-hands total */
              label: 'Hit a streak of 3 in Free Play to unlock Timed', gapWord: 'more in a row', pluralWord: 'more in a row', cta: 'Try Timed' } },
    { id: 'timelineSortHard',  game: 'timelineSort', expansion: 'base', kind: 'mode', cards: 18, slug: 'tap-in-order',    title: 'Hard mode', shortLabel: 'Hard',
      gate: { type: 'streak', target: 5, mapKey: 'ckTapInOrderBestStreakByMode', mapFlag: '_hardUnlocked', mapProgress: '_easyBestStreak',   /* 23 Dec 2026: real consecutive streak (best clean hands in a row on Easy) */
              label: 'Hit a streak of 5 on Easy to unlock Hard mode', gapWord: 'more in a row on Easy', pluralWord: 'more in a row on Easy', cta: 'Try Hard' } },

    /* --- Timeline Rush --- */
    { id: 'timelineRush',      game: 'timelineRush', expansion: 'base', kind: 'game', cards: 30, slug: 'timeline-rush',   title: 'Timeline Rush',   desc: '13-card Timeline Rush is now open!', icon: 'rush', gate: null },
    { id: 'timelineRush26',    game: 'timelineRush', expansion: 'base', kind: 'tier', cards: 40, slug: 'timeline-rush',   title: '26-card Rush', shortLabel: '26 cards', desc: '26-card Timeline Rush is now open!', icon: 'rush', gate: null },
    { id: 'timelineRush52',    game: 'timelineRush', expansion: 'base', kind: 'tier', cards: 52, slug: 'timeline-rush',   title: '52-card Rush', shortLabel: '52 cards', desc: '52-card Timeline Rush is now open!', icon: 'rush', gate: null },
    { id: 'timelineRushTimed', game: 'timelineRush', expansion: 'base', kind: 'mode', cards: 30, slug: 'timeline-rush',   title: 'Timed mode', shortLabel: 'Timed',
      gate: { type: 'count', target: 1, key: 'ckTrTimedUnlocked', countKey: 'ckTrFreeClears', mapKey: 'ckTimelineRushBestStreakByMode', mapFlag: '_timedUnlocked', mapProgress: '_freeClears',
              label: 'Finish 1 Free Play run to unlock Timed', gapWord: 'Free Play run', pluralWord: 'Free Play runs', cta: 'Try Timed' } },
    { id: 'timelineRushTrial', game: 'timelineRush', expansion: 'base', kind: 'mode', cards: 30, slug: 'timeline-rush',   title: 'Time Trial', shortLabel: 'Time Trial',
      gate: { type: 'count', target: 1, key: 'ckTrTimeTrialUnlocked', countKey: 'ckTrTimedClears', mapKey: 'ckTimelineRushBestStreakByMode', mapFlag: '_trialUnlocked', mapProgress: '_timedClears',
              requires: 'timelineRushTimed', label: 'Finish 1 Timed run to unlock Time Trial', gapWord: 'Timed run', pluralWord: 'Timed runs', cta: 'Try Time Trial' } },
    { id: 'timelineRushHard',  game: 'timelineRush', expansion: 'base', kind: 'mode', cards: 30, slug: 'timeline-rush',   title: 'Hard mode', shortLabel: 'Hard',
      gate: { type: 'streak', target: 10, mapKey: 'ckTimelineRushBestStreakByMode', mapFlag: '_hardUnlocked', mapProgress: '_easyBestPlaced',
              label: 'Place 10 events right in one Easy run to unlock Hard mode', gapWord: 'more right in one Easy run', cta: 'Try Hard' } },

    /* --- Ultimate Endgame --- */
    { id: 'conquest',          game: 'conquest',     expansion: 'base', kind: 'game', cards: 52, slug: 'conquest',        title: 'Conquest',        desc: 'All 52 cards collected — The Ultimate 52-Card Challenge is open!', icon: 'conquest', gate: null }
  ];

  var ALL_IDS = ["1-1","1-2","1-3","1-4","1-5","1-6","1-7","1-8","1-9","1-10","2-1","2-2","2-3","2-4","2-5","2-6","3-1","3-2","3-3","3-4","3-5","4-1","4-2","4-3","4-4","4-5","4-6","4-7","5-1","5-2","5-3","5-4","5-5","5-6","5-7","5-8","6-1","6-2","6-3","6-4","6-5","6-6","6-7","6-8","7-1","7-2","7-3","7-4","7-5","7-6","7-7","7-8"];
  var STARTER_ALL = ['1-2','1-7','2-2','2-5','3-2','3-5','4-6','5-3','5-7','6-3','6-7','7-3','7-6'];
  var EASY_STARTERS = ['1-2','4-1'];

  var NODE_MAP = {};
  var THRESHOLDS = {};
  UNLOCK_TREE.forEach(function (n) { NODE_MAP[n.id] = n; THRESHOLDS[n.id] = n.cards || 0; });
  /* Aliases for backward compatibility */
  THRESHOLDS.timelineSort3 = THRESHOLDS.timelineSort;
  THRESHOLDS.timelineRush13 = THRESHOLDS.timelineRush;
  THRESHOLDS.periodCatchSlow = THRESHOLDS.periodCatch;

  /* Discovery card milestones derived automatically from UNLOCK_TREE (no duplicate list!) */
  var MILESTONES = UNLOCK_TREE.filter(function (n) { return n.cards > 0 && !n.gate; })
    .slice().sort(function (a, b) { return (a.cards - b.cards) || ((a.kind === 'game' ? 0 : 1) - (b.kind === 'game' ? 0 : 1)); });

  var WIX_BASE = 'https://www.chroniclesofthekingdom.co.uk/';
  var WIX_SLUGS = {
    'discovery': 'discovery', 'portal': 'game-portal', 'before-or-after': 'before-or-after',
    'tap-in-order': 'tap-in-order', 'timeline-rush': 'timeline-rush',
    'falling-cards': 'falling-cards', 'period-blitz': 'period-blitz', 'conquest': 'conquest'
  };

  function rd(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function wr(k, v) { try { window.localStorage.setItem(k, String(v)); } catch (e) {} }
  function num(k) { var n = +(rd(k) || 0); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; }
  function rdMap(k) { try { var o = JSON.parse(rd(k) || '{}'); return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {}; } catch (e) { return {}; } }
  function wrMapMax(k, field, val) {
    if (!k || !field) return;
    var m = rdMap(k);
    var cur = Math.max(0, Math.floor(+m[field] || 0));
    if (val > cur) { m[field] = val; wr(k, JSON.stringify(m)); }
  }

  function isTest() { return /[?&]test=1\b/.test(location.search); }
  function testCardsOverride() {
    if (!isTest()) return null;
    var m = location.search.match(/[?&]cards=(\d+)/);
    if (!m) return null;
    var n = parseInt(m[1], 10);
    return Number.isFinite(n) ? Math.max(0, Math.min(52, n)) : null;
  }
  function isEmbedded() { try { return window.parent !== window; } catch (e) { return true; } }
  function gameHref(slug) { return isEmbedded() ? (WIX_BASE + (WIX_SLUGS[slug] || slug)) : ('../' + slug + '/'); }
  function linkAttrs(slug) { return { href: gameHref(slug), target: isEmbedded() ? '_top' : '_self' }; }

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
        for (var j = 0; j < raw.ids.length; j++) if (typeof raw.ids[j] === 'string' && raw.ids[j]) set[raw.ids[j]] = 1;
      }
    } catch (e) {}
    return set;
  }
  function ownedIds() { var set = ownedSet(); return ALL_IDS.filter(function (id) { return !!set[id]; }); }
  function ownedCount() { return ownedIds().length; }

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

  function hasLegacyAccess(game) {
    if (testCardsOverride() !== null) return false;
    if (game === 'beforeAfter') return num('ckBeforeAfterGames') > 0 || num('ckBeforeAfterHighScore') > 0 || num('ckBeforeAfterBestStreak') > 0;
    if (game === 'beforeAfterTimed') {
      var m = rdMap('ckBeforeAfterBestStreakByMode');
      return (+m.easy_timed > 0 || +m.hard_timed > 0 || +m.hs_easy_timed > 0 || +m.hs_hard_timed > 0);
    }
    if (game === 'timelineSort') return num('ckTapInOrderGames') > 0 || num('ckTapInOrderHighScore') > 0 || num('ckTapInOrderBestStreak') > 0;
    if (game === 'timelineSortTimed') return num('ckTapInOrderGames') > 0 || num('ckTapInOrderHighScore') > 0;
    if (game === 'timelineRush') return num('ckTimelineRushGames') > 0 || num('ckTimelineRushHighScore') > 0 || num('ckTimelineRushBestStreak') > 0;
    if (game === 'timelineRushTimed') return num('ckTimelineRushGames') > 0 || num('ckTimelineRushHighScore') > 0;
    if (game === 'timelineRushTrial') return num('ckTimelineRushTTBestEasy') > 0 || num('ckTimelineRushTTBestHard') > 0;
    if (game === 'periodCatch') return num('ckFallingCardsGames') > 0 || num('ckFallingCardsHighScore') > 0 || num('ckFallingCardsUnlocked') > 1;
    function hasHardStat(mapKey) {
      var mp = rdMap(mapKey);
      var ks = Object.keys(mp);
      for (var i = 0; i < ks.length; i++) {
        if ((ks[i] === 'hard' || ks[i].indexOf('hard_') === 0 || ks[i].indexOf('hs_hard') === 0) && Math.floor(+mp[ks[i]] || 0) > 0) return true;
      }
      return false;
    }
    if (game === 'beforeAfterHard') return hasHardStat('ckBeforeAfterBestStreakByMode');
    if (game === 'timelineSortHard') return hasHardStat('ckTapInOrderBestStreakByMode');
    if (game === 'timelineRushHard') return hasHardStat('ckTimelineRushBestStreakByMode') || num('ckTimelineRushTTBestHard') > 0;
    if (game === 'periodCatchHard') return hasHardStat('ckFallingCardsBestStreakByMode');
    if (game === 'periodBlitz') {
      var fp = fallingProgress();
      return fp.maxLevel >= 4 || fp.perfectFast || num('ckPeriodBlitzGames') > 0 || num('ckPeriodBlitzHighScore') > 0;
    }
    return false;
  }

  /* Legacy access lets a returning player keep the Timeline Sort game itself, but the later
     4-, 6- and 8-card hands (kind 'tier') still need their own 15, 20 and 32 unlocked cards.
     Finishing a Timeline Sort game sets ckTapInOrderGames, which must not open those hands (Luke t1437u, 23 Dec 2026). */
  function legacyCardsOk(node) {
    if (node && node.game === 'timelineSort' && node.kind === 'tier') return false;
    return hasLegacyAccess(node.game);
  }

  function getNode(id) {
    if (id === 'timelineSort3') return NODE_MAP.timelineSort;
    if (id === 'timelineRush13') return NODE_MAP.timelineRush;
    if (id === 'periodCatchSlow') return NODE_MAP.periodCatch;
    return NODE_MAP[id] || null;
  }

  function getSkillProgress(id) {
    var node = getNode(id);
    if (!node || !node.gate) return { current: 0, target: 0, unlocked: true };
    var g = node.gate;
    if (g.type === 'fcLevel') {
      var fp = fallingProgress();
      var bsm = rdMap('ckFallingCardsBestStreakByMode');
      var diffName = g.diff === 1 ? 'slow' : (g.diff === 2 ? 'medium' : 'fast');
      var best = Math.max(0, Math.floor(+bsm['easy_' + diffName] || 0), Math.floor(+bsm['hard_' + diffName] || 0));
      var unlocked = fp.maxLevel >= g.level || (g.level === 4 && (fp.perfectFast || hasLegacyAccess('periodBlitz')));
      return { current: unlocked ? g.target : Math.min(g.target, best), target: g.target, unlocked: unlocked };
    }
    var m = g.mapKey ? rdMap(g.mapKey) : {};
    var flag = (g.key && num(g.key) >= 1) || (g.mapFlag && Math.floor(+m[g.mapFlag] || 0) >= 1) || hasLegacyAccess(id);
    var cur = 0;
    if (g.countKey) cur = Math.max(cur, num(g.countKey));
    if (g.mapProgress) cur = Math.max(cur, Math.floor(+m[g.mapProgress] || 0));
    if (id === 'beforeAfterTimed') {
      cur = Math.max(cur, Math.floor(+m.easy_free || 0), Math.floor(+m.hard_free || 0), Math.floor(+m.easy || 0), Math.floor(+m.hard || 0));
    }
    /* 23 Dec 2026: Timeline Sort streaks. Free Play buckets (easy_free / hard_free) count clean hands in a row. */
    if (id === 'timelineSortTimed') {
      cur = Math.max(cur, Math.floor(+m.easy_free || 0), Math.floor(+m.hard_free || 0));
    }
    if (id === 'timelineSortHard') {
      cur = Math.max(cur, Math.floor(+m.easy_free || 0));
    }
    if (cur >= g.target) flag = true;
    return { current: flag ? g.target : Math.min(g.target, cur), target: g.target, unlocked: !!flag };
  }

  function recordSkillProgress(id, value, isIncrement) {
    var node = getNode(id);
    if (!node || !node.gate) return { newlyUnlocked: false, current: 0, target: 0 };
    var g = node.gate;
    var wasOpen = getSkillProgress(id).unlocked;
    if (g.type === 'fcLevel') {
      if (value >= g.target) {
        var curLv = Math.max(1, num('ckFallingCardsUnlocked') || 1);
        if (g.level > curLv) wr('ckFallingCardsUnlocked', g.level);
        try {
          var p = JSON.parse(rd('ckFallingCardsProgress') || '{}') || {};
          p.maxLevel = Math.max(g.level, +p.maxLevel || 1);
          if (g.level >= 4) p.perfectFast = true;
          wr('ckFallingCardsProgress', JSON.stringify(p));
        } catch (e) {}
      }
      var after = getSkillProgress(id);
      return { newlyUnlocked: !wasOpen && after.unlocked, current: after.current, target: g.target };
    }
    var prev = getSkillProgress(id).current;
    var nextVal = isIncrement ? (prev + (value || 1)) : Math.max(prev, value || 0);
    if (g.countKey && nextVal > num(g.countKey)) wr(g.countKey, nextVal);
    if (g.mapKey && g.mapProgress) wrMapMax(g.mapKey, g.mapProgress, nextVal);
    if (nextVal >= g.target) {
      if (g.key) wr(g.key, 1);
      if (g.mapKey && g.mapFlag) wrMapMax(g.mapKey, g.mapFlag, 1);
    }
    var nowOpen = getSkillProgress(id).unlocked;
    return { newlyUnlocked: !wasOpen && nowOpen, current: nextVal, target: g.target };
  }

  function isUnlocked(id) {
    var node = getNode(id);
    if (!node) return true;
    if (node.id === 'discovery') return true;
    if (node.id === 'conquest') return ownedCount() >= node.cards;
    /* Check card collection requirement (honouring legacy access for returning testers) */
    var cardsOk = ownedCount() >= (node.cards || 0) || legacyCardsOk(node);
    if (!cardsOk) return false;
    if (!node.gate) return true;
    if (node.gate.requires && !isUnlocked(node.gate.requires)) return false;
    return getSkillProgress(node.id).unlocked;
  }

  function gateHint(id) {
    var node = getNode(id);
    if (!node) return '';
    if (node.gate && node.gate.label) return node.gate.label;
    if (node.cards > 0) return 'Unlock ' + node.cards + ' cards in Discovery to unlock';
    return '';
  }

  function unmetGates(id) {
    var node = getNode(id);
    if (!node || node.id === 'discovery') return [];
    var out = [];
    var have = ownedCount();
    var cardsNeed = node.cards || 0;
    var cardsOk = cardsNeed <= 0 || have >= cardsNeed || (node.id !== 'conquest' && legacyCardsOk(node));
    if (!cardsOk) {
      var left = Math.max(0, cardsNeed - have);
      out.push({
        type: 'cards',
        current: have,
        target: cardsNeed,
        text: 'Unlock ' + cardsNeed + ' cards in Discovery (' + have + '/' + cardsNeed + ')'
      });
    }
    if (node.gate) {
      var sk = getSkillProgress(node.id);
      if (!sk.unlocked) {
        out.push({
          type: 'skill',
          current: sk.current,
          target: sk.target,
          text: (node.gate.label || gateHint(node.id)) + ' (' + Math.min(sk.current, sk.target) + '/' + sk.target + ')'
        });
      }
    }
    return out;
  }

  function lockTooltipText(id) {
    var node = getNode(id);
    if (!node) return '';
    if (node.gate) {
      if (node.gate.requires && !isUnlocked(node.gate.requires)) {
        var req = getNode(node.gate.requires);
        var reqSk = getSkillProgress(node.gate.requires);
        if (req && req.gate && !reqSk.unlocked) {
          return (req.gate.label || gateHint(req.id)) + ' (' + Math.min(reqSk.current, reqSk.target) + '/' + reqSk.target + ')';
        }
      }
      var sk = getSkillProgress(node.id);
      var lbl = node.gate.label || gateHint(node.id);
      return lbl + ' (' + Math.min(sk.current, sk.target) + '/' + sk.target + ')';
    }
    if (node.cards > 0) {
      var have = ownedCount();
      if (node.kind === 'tier') {
        return 'Unlock ' + node.title + ' with ' + node.cards + ' unlocked cards in Discovery (' + have + '/' + node.cards + ')';
      }
      return 'Unlock ' + node.cards + ' cards in Discovery to unlock ' + node.title + ' (' + have + '/' + node.cards + ')';
    }
    return gateHint(id);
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
    return { deck: deck, ownedCount: owned.length, totalCount: fullDeck.length, isFull: owned.length >= fullDeck.length, usingFallback: usingFallback };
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

  var _ckPadSeq = 0;
  function brassPadlockSvg(cls) {
    var gid = 'ckBr' + (++_ckPadSeq);
    var cAttr = cls ? (' class="' + cls + '"') : '';
    return '<svg' + cAttr + ' viewBox="0 0 64 76" aria-hidden="true">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff0bc"/><stop offset="45%" stop-color="#d8a84e"/><stop offset="100%" stop-color="#8b5d1e"/></linearGradient></defs>' +
      '<path d="M18 32V22a14 14 0 0 1 28 0v10" fill="none" stroke="url(#' + gid + ')" stroke-width="7" stroke-linecap="round"/>' +
      '<rect x="10" y="30" width="44" height="38" rx="8" fill="url(#' + gid + ')" stroke="#4c2d08" stroke-width="2.5"/>' +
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
      /* Compact End-of-Game Next Milestone Bar (Lydia + Solomon + Luke t1155u, 22 Dec 2026) */
      '.ck-msbar{margin:8px 0 6px;padding:8px 11px 7px;border-radius:12px;background:rgba(42,14,12,.72);border:1.5px solid rgba(224,184,107,.5);color:#f6ebd2;text-align:left;font-family:"Fredoka","Patrick Hand",system-ui,sans-serif;box-sizing:border-box}' +
      '.ck-msbar.light{background:rgba(85,19,9,.08);border-color:rgba(85,19,9,.28);color:#3b1410}' +
      '.ck-msbar.hit{background:linear-gradient(180deg,rgba(245,215,140,.22),rgba(200,155,75,.14));border-color:#f5d78c}' +
      '.ck-msbar .ms-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13.5px;line-height:1.25;font-weight:700}' +
      '.ck-msbar .ms-txt{flex:1;min-width:0}' +
      '.ck-msbar .ms-txt a{color:#f7dfa0;text-decoration:underline;text-underline-offset:2px}' +
      '.ck-msbar.light .ms-txt a{color:#6a1810}' +
      '.ck-msbar .ms-frac{flex:none;font-size:12px;opacity:.85;font-variant-numeric:tabular-nums}' +
      '.ck-msbar .ms-track{height:6px;border-radius:999px;background:rgba(0,0,0,.32);margin-top:5px;overflow:hidden}' +
      '.ck-msbar.light .ms-track{background:rgba(85,19,9,.16)}' +
      '.ck-msbar .ms-track i{display:block;height:100%;background:linear-gradient(90deg,#c89b4b,#f7dfa0);border-radius:999px;transition:width .3s ease}' +
      '.ck-msbar.light .ms-track i{background:linear-gradient(90deg,#b8832c,#7a1c14)}' +
      '.ck-msbar .ms-cta{display:inline-flex;align-items:center;justify-content:center;padding:4px 11px;border-radius:999px;background:linear-gradient(180deg,#f5d78c,#d8a84e);color:#2a0f0e;border:1.5px solid #fff0c4;font:inherit;font-size:13px;font-weight:700;text-decoration:none;cursor:pointer;white-space:nowrap;flex:none}' +
      '.ck-lock-pill{opacity:.68;position:relative}' +
      '.ck-lock-ico{display:inline-flex;align-items:center;justify-content:center;width:12px;height:12px;flex:none;flex-shrink:0;vertical-align:-1px;margin-right:4px;line-height:1}' +
      '.ck-lock-ico svg{display:inline-block;width:12px!important;height:12px!important;max-width:12px;max-height:12px;flex-shrink:0;vertical-align:-1px}' +
      '.ck-lock-pill{white-space:nowrap}' +
      '.ck-lock-tile{position:relative}' +
      '.ck-lock-tile .ck-tile-pad{position:absolute;top:7px;right:7px;z-index:4;width:22px;height:26px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 2px 4px rgba(0,0,0,.65));pointer-events:none}' +
      '.ck-lock-tile .ck-tile-pad svg{width:100%;height:100%;display:block}' +
      '.ck-lock-tip{position:fixed;z-index:9999;max-width:min(280px,calc(100vw - 16px));padding:9px 13px;border-radius:11px;background:linear-gradient(180deg,#3d1613,#240b09);border:1.5px solid #e2b862;color:#faf0d7;font-family:"EB Garamond",Georgia,serif;font-size:15px;font-weight:600;line-height:1.28;text-align:center;box-shadow:0 10px 26px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,240,188,.25);pointer-events:auto;box-sizing:border-box;opacity:0;transform:translateY(4px);transition:opacity .16s ease,transform .16s ease}' +
      '.ck-lock-tip.on{opacity:1;transform:translateY(0)}' +
      '.ck-lock-tip .ck-tip-arr{position:absolute;width:10px;height:10px;background:#240b09;border-right:1.5px solid #e2b862;border-bottom:1.5px solid #e2b862;transform:rotate(45deg);bottom:-6px;left:50%;margin-left:-5px}' +
      '.ck-lock-tip.below .ck-tip-arr{background:#3d1613;border-right:0;border-bottom:0;border-left:1.5px solid #e2b862;border-top:1.5px solid #e2b862;bottom:auto;top:-6px}';
    document.head.appendChild(st);
  }

  function showLockScreen(opts) {
    injectSharedCss();
    var existing = document.getElementById('ckLockOv');
    if (existing) existing.remove();
    var node = opts.id ? getNode(opts.id) : null;
    var have = opts.ownedCount != null ? opts.ownedCount : ownedCount();
    var need = Math.max(1, opts.needed || (node && node.cards) || 6);
    var title = opts.title || (node && node.title) || 'This game';
    var left = Math.max(0, need - have);
    var pct = Math.max(0, Math.min(100, Math.round((have / need) * 100)));
    var disc = linkAttrs('discovery');
    var port = linkAttrs('portal');
    var msg = opts.message || (left > 0
      ? (left + ' more card' + (left === 1 ? '' : 's') + ' in Discovery to unlock ' + title + '.')
      : ('Unlock ' + title + ' in Discovery.'));
    var ov = document.createElement('div');
    ov.id = 'ckLockOv';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-labelledby', 'ckLockTitle');
    ov.innerHTML =
      '<div class="ck-lp">' +
        '<div class="ck-li">' + brassPadlockSvg() + '</div>' +
        '<h2 id="ckLockTitle">' + title + ' is locked</h2>' +
        '<p>' + msg + '</p>' +
        '<div class="ck-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div>' +
        '<div class="ck-cnt">' + Math.min(have, need) + ' / ' + need + ' cards unlocked</div>' +
        '<a class="ck-btn pri" href="' + disc.href + '" target="' + disc.target + '">Play Discovery &rarr;</a>' +
        '<a class="ck-btn sec" href="' + port.href + '" target="' + port.target + '">Back to dashboard</a>' +
      '</div>';
    document.body.appendChild(ov);
    var app = document.getElementById('app');
    if (app) app.style.visibility = 'hidden';
    return ov;
  }

  /* Single compact Next Milestone bar for EVERY game end screen (reads dynamically from UNLOCK_TREE).
     opts: { game, unlockedId, onCta, ctaHref, runValue, bestScore, score, isNewBest, theme: 'dark'|'light' } */
  function renderNextMilestone(container, opts) {
    injectSharedCss();
    if (!container) return;
    opts = opts || {};
    var themeCls = opts.theme === 'light' ? ' light' : '';
    var have = ownedCount();
    var disc = linkAttrs('discovery');

    function paint(html, pct, frac, hit) {
      container.className = 'ck-msbar' + themeCls + (hit ? ' hit' : '');
      container.hidden = false;
      var bar = pct != null ? ('<div class="ms-track" aria-hidden="true"><i style="width:' + Math.max(0, Math.min(100, Math.round(pct))) + '%"></i></div>') : '';
      container.innerHTML = '<div class="ms-top"><span class="ms-txt">' + html + '</span>' + (frac ? '<span class="ms-frac">' + frac + '</span>' : '') + '</div>' + bar;
    }

    /* Priority 1: Unlocked this run! */
    if (opts.unlockedId) {
      var uNode = getNode(opts.unlockedId);
      if (uNode) {
        var ctaTxt = (uNode.gate && uNode.gate.cta) ? (uNode.gate.cta + ' →') : ('Play ' + uNode.title + ' →');
        var ctaEl = opts.onCta
          ? '<button type="button" class="ms-cta" id="ckMsCta">' + ctaTxt + '</button>'
          : (function () { var la = linkAttrs(uNode.slug); return '<a class="ms-cta" href="' + (opts.ctaHref || la.href) + '" target="' + la.target + '">' + ctaTxt + '</a>'; })();
        container.className = 'ck-msbar' + themeCls + ' hit';
        container.hidden = false;
        container.innerHTML = '<div class="ms-top"><span class="ms-txt">&#127881; ' + uNode.title + ' unlocked!</span>' + ctaEl + '</div><div class="ms-track" aria-hidden="true"><i style="width:100%"></i></div>';
        if (opts.onCta) {
          var btn = container.querySelector('#ckMsCta');
          if (btn) btn.onclick = opts.onCta;
        }
        return;
      }
    }

    /* Priority 2: Next locked in-game skill unlock for this game (including Period Blitz from Period Catch) */
    var skillNodes = UNLOCK_TREE.filter(function (n) {
      if (!n.gate) return false;
      if (opts.game === 'periodCatch') return n.game === 'periodCatch' || n.id === 'periodBlitz';
      return n.game === opts.game;
    });
    for (var i = 0; i < skillNodes.length; i++) {
      var sn = skillNodes[i];
      if (sn.gate.requires && !isUnlocked(sn.gate.requires)) continue;
      if (!isUnlocked(sn.id)) {
        var prog = getSkillProgress(sn.id);
        var bestSoFar = Math.max(prog.current, opts.runValue || 0);
        var left = Math.max(1, prog.target - bestSoFar);
        var pct = Math.round((bestSoFar / prog.target) * 100);
        var word = left === 1 ? (sn.gate.gapWord || 'more') : (sn.gate.pluralWord || sn.gate.gapWord || 'more');
        var msg = (sn.gate.type === 'count' && prog.target === 1)
          ? (sn.gate.label)
          : (left + ' ' + word + ' to unlock ' + sn.title);
        paint(msg, pct, bestSoFar + ' / ' + prog.target, false);
        return;
      }
    }

    /* Priority 3: Next locked collection tier in this game */
    var tierNodes = UNLOCK_TREE.filter(function (n) { return n.game === opts.game && n.kind === 'tier' && !n.gate && n.cards > have; })
      .sort(function (a, b) { return a.cards - b.cards; });
    if (tierNodes.length) {
      var tn = tierNodes[0];
      var tLeft = Math.max(1, tn.cards - have);
      var tPct = Math.round((have / tn.cards) * 100);
      paint('<a href="' + disc.href + '" target="' + disc.target + '">' + tLeft + ' more card' + (tLeft === 1 ? '' : 's') + ' in Discovery to unlock ' + tn.title + ' &rarr;</a>', tPct, have + ' / ' + tn.cards, false);
      return;
    }

    /* Priority 4a: Next locked Portal game in UNLOCK_TREE */
    var nextGames = UNLOCK_TREE.filter(function (n) { return n.kind === 'game' && !n.gate && n.cards > have; })
      .sort(function (a, b) { return a.cards - b.cards; });
    if (nextGames.length) {
      var ng = nextGames[0];
      var gLeft = Math.max(1, ng.cards - have);
      var gPct = Math.round((have / ng.cards) * 100);
      var linkHtml = (opts.game === 'discovery')
        ? (gLeft + ' more card' + (gLeft === 1 ? '' : 's') + ' to unlock ' + ng.title)
        : ('<a href="' + disc.href + '" target="' + disc.target + '">' + gLeft + ' more card' + (gLeft === 1 ? '' : 's') + ' in Discovery to unlock ' + ng.title + ' &rarr;</a>');
      paint(linkHtml, gPct, have + ' / ' + ng.cards, false);
      return;
    }

    /* Priority 4b: Everything unlocked -> Personal Best chase */
    if (opts.isNewBest) {
      paint('&#11088; New personal best!', 100, null, true);
      return;
    }
    if (opts.bestScore > 0 && opts.score != null && opts.bestScore > opts.score) {
      var gap = opts.bestScore - opts.score;
      paint(gap + ' more to beat your best!', Math.round((opts.score / opts.bestScore) * 100), opts.score + ' / ' + opts.bestScore, false);
      return;
    }
    if (have < 52) {
      paint('<a href="' + disc.href + '" target="' + disc.target + '">' + have + ' / 52 unlocked cards &mdash; unlock more cards in Discovery to push your score higher &rarr;</a>', Math.round((have / 52) * 100), have + ' / 52', false);
      return;
    }
    paint('All 52 cards unlocked &mdash; chase a new personal best!', 100, '52 / 52', false);
  }

  function renderNudge(container) {
    renderNextMilestone(container, { game: '' });
  }

  var _ckTipEl = null, _ckTipTimer = 0, _ckTipBound = false, _ckTipAnchor = null;
  function hideLockTooltip() {
    clearTimeout(_ckTipTimer);
    _ckTipAnchor = null;
    if (_ckTipEl && _ckTipEl.parentNode) _ckTipEl.parentNode.removeChild(_ckTipEl);
    _ckTipEl = null;
  }
  function showLockTooltip(anchorEl, text) {
    injectSharedCss();
    if (!anchorEl || !text) return;
    if (_ckTipEl && _ckTipAnchor === anchorEl && _ckTipEl.getAttribute('data-txt') === text) {
      hideLockTooltip();
      return;
    }
    hideLockTooltip();
    var tip = document.createElement('div');
    tip.className = 'ck-lock-tip';
    tip.setAttribute('role', 'tooltip');
    tip.setAttribute('data-txt', text);
    tip.textContent = text;
    var arr = document.createElement('span');
    arr.className = 'ck-tip-arr';
    arr.setAttribute('aria-hidden', 'true');
    tip.appendChild(arr);
    document.body.appendChild(tip);
    var r = anchorEl.getBoundingClientRect();
    var tw = tip.offsetWidth;
    var th = tip.offsetHeight;
    var vw = window.innerWidth || document.documentElement.clientWidth || 360;
    var vh = window.innerHeight || document.documentElement.clientHeight || 640;
    var cx = r.left + r.width / 2;
    var left = Math.max(8, Math.min(vw - tw - 8, cx - tw / 2));
    var below = false;
    var top = r.top - th - 10;
    if (top < 8) {
      below = true;
      top = Math.min(vh - th - 8, r.bottom + 10);
    }
    tip.classList.toggle('below', below);
    tip.style.left = Math.round(left) + 'px';
    tip.style.top = Math.round(top) + 'px';
    var arrX = Math.max(14, Math.min(tw - 14, cx - left));
    arr.style.left = Math.round(arrX) + 'px';
    _ckTipEl = tip;
    _ckTipAnchor = anchorEl;
    requestAnimationFrame(function () { if (_ckTipEl === tip) tip.classList.add('on'); });
    _ckTipTimer = setTimeout(hideLockTooltip, 4500);
    if (!_ckTipBound) {
      _ckTipBound = true;
      document.addEventListener('pointerdown', function (ev) {
        if (!_ckTipEl) return;
        if (_ckTipEl.contains(ev.target)) { hideLockTooltip(); return; }
        if (_ckTipAnchor && (_ckTipAnchor === ev.target || _ckTipAnchor.contains(ev.target))) return;
        hideLockTooltip();
      }, true);
      document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') hideLockTooltip(); });
      window.addEventListener('resize', hideLockTooltip);
      window.addEventListener('scroll', hideLockTooltip, true);
    }
  }

  window.ckCollection = {
    UNLOCK_TREE: UNLOCK_TREE,
    ALL_IDS: ALL_IDS,
    THRESHOLDS: THRESHOLDS,
    MILESTONES: MILESTONES,
    getNode: getNode,
    gateHint: gateHint,
    unmetGates: unmetGates,
    lockTooltipText: lockTooltipText,
    showLockTooltip: showLockTooltip,
    hideLockTooltip: hideLockTooltip,
    ownedSet: ownedSet,
    ownedIds: ownedIds,
    ownedCount: ownedCount,
    fallingProgress: fallingProgress,
    hasLegacyAccess: hasLegacyAccess,
    getSkillProgress: getSkillProgress,
    recordSkillProgress: recordSkillProgress,
    isUnlocked: isUnlocked,
    filterDeck: filterDeck,
    milestonesCrossed: milestonesCrossed,
    emblemSvg: emblemSvg,
    brassPadlockSvg: brassPadlockSvg,
    gameHref: gameHref,
    linkAttrs: linkAttrs,
    showLockScreen: showLockScreen,
    renderNextMilestone: renderNextMilestone,
    renderNudge: renderNudge,
    injectSharedCss: injectSharedCss
  };
  /* 22 Dec 2026: the shared CSS (incl. the compact 12px padlock in locked mode pills) must be present from page load,
     not only once a lock screen / milestone bar has been drawn, otherwise pill padlock SVGs render at full size. */
  if (document.head) injectSharedCss(); else document.addEventListener('DOMContentLoaded', injectSharedCss);
})();
