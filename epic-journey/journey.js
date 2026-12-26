/* Chronicles of the Kingdom — Standalone Epic Journey of Discovery (Build Plan v5)
   Strict adherence to epic-journey-v6-master-spec.md & build-plan-v5.md. */
(function () {
  'use strict';

  var D = window.CK_EPIC_JOURNEY_DATA;
  var S = window.ckEpicStorage;
  if (!D || !S) return;

  var STATE_KEY = 'ckEpicJourneyState';
  var UNLOCK_KEY = 'ckDiscoveryUnlocked';
  var ORDER_52 = D.ORDER_52;
  var CARD_BY_ID = {};
  D.CARDS.forEach(function (c) { CARD_BY_ID[c.id] = c; });
  var POPOVER_BY_ID = {};
  D.POPOVERS.forEach(function (p) { POPOVER_BY_ID[p.id] = p; });
  var PERIOD_BY_NUM = {};
  D.PERIODS.forEach(function (p) { PERIOD_BY_NUM[p.num] = p; });
  var SEAL_BY_PERIOD = {};
  D.PERIOD_SEALS.forEach(function (s) { SEAL_BY_PERIOD[s.period] = s; });
  var MILESTONE_BY_ID = {};
  D.MILESTONES.forEach(function (m) { MILESTONE_BY_ID[m.id] = m; });

  var reduceMotion = function () {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  /* ---------------- State & Migration (Build Plan v5 §2.1) ---------------- */
  function uniq(arr) {
    var out = [], seen = {};
    (Array.isArray(arr) ? arr : []).forEach(function (v) {
      var k = String(v);
      if (!seen[k]) { seen[k] = 1; out.push(v); }
    });
    return out;
  }

  function readOwnedIds() {
    var raw = S.getJSON(UNLOCK_KEY, null);
    var ids = [];
    if (Array.isArray(raw)) ids = raw;
    else if (raw && Array.isArray(raw.ids)) ids = raw.ids;
    ids = ids.filter(function (id) { return !!CARD_BY_ID[id]; });
    if (ids.length === 0) {
      ids = D.STARTER_IDS.slice();
      writeOwnedIds(ids);
    }
    return uniq(ids);
  }

  function writeOwnedIds(ids) {
    var clean = uniq(ids).filter(function (id) { return !!CARD_BY_ID[id]; });
    S.setJSON(UNLOCK_KEY, clean);
    return clean;
  }

  function completedPeriodsFor(placedSet) {
    var out = [];
    for (var p = 1; p <= 7; p++) {
      var pCards = D.CARDS.filter(function (c) { return c.period === p; });
      if (pCards.length && pCards.every(function (c) { return placedSet[c.id]; })) out.push(p);
    }
    return out;
  }

  function thresholdsAtOrBelow(count) {
    return D.MILESTONES
      .filter(function (m) { return m.mandatory && m.cards <= count; })
      .map(function (m) { return m.id; });
  }

  function defaultState() {
    return {
      v: 3,
      replayEpoch: 0,
      placedIds: [],
      lastPlacedId: null,
      journalIds: [],
      journalShown: false,
      journalTutSeen: false,
      termHandDismissed: false,
      discIntroSeen: false,
      celebratedMilestones: [],
      celebratedSeals: [],
      seenConstellations: [],
      pendingMilestone: null
    };
  }

  function maybeResetForPreviewOrQuery() {
    var qs = '';
    try { qs = window.location.search || ''; } catch (e) {}
    var hasResetParam = /[?&](fresh|reset)=1(?:&|$)/i.test(qs);
    var isPreviewHost = false;
    try { isPreviewHost = window.location.hostname.indexOf('cotk-epic-preview') >= 0; } catch (e) {}
    var PREVIEW_RESET_TAG = 'v5-clean-start-20261226';
    var needsOneTimePreviewReset = false;
    if (isPreviewHost) {
      try { needsOneTimePreviewReset = window.localStorage.getItem('ckEpicPreviewReset') !== PREVIEW_RESET_TAG; } catch (e) {}
    }
    if (!hasResetParam && !needsOneTimePreviewReset) return false;
    var prev = S.getJSON(STATE_KEY, null);
    var prevEpoch = (prev && typeof prev === 'object') ? Math.max(0, Math.floor(+prev.replayEpoch || 0)) : 0;
    var fresh = defaultState();
    fresh.replayEpoch = prevEpoch + 1;
    S.setJSON(STATE_KEY, fresh);
    writeOwnedIds(D.STARTER_IDS.slice());
    if (isPreviewHost) {
      try { window.localStorage.setItem('ckEpicPreviewReset', PREVIEW_RESET_TAG); } catch (e) {}
    }
    if (hasResetParam && window.history && window.history.replaceState) {
      try {
        var cleanUrl = window.location.pathname + qs.replace(/[?&](fresh|reset)=1/gi, '').replace(/^&/, '?') + (window.location.hash || '');
        window.history.replaceState(null, '', cleanUrl || window.location.pathname);
      } catch (e) {}
    }
    return true;
  }

  function loadAndMigrateState() {
    maybeResetForPreviewOrQuery();
    var owned = readOwnedIds();
    var raw = S.getJSON(STATE_KEY, null);
    var st = defaultState();

    if (raw && typeof raw === 'object') {
      // Drop legacy muted from ckEpicJourneyState and migrate to device-only ckEpicJourneyMuted if absent
      if (Object.prototype.hasOwnProperty.call(raw, 'muted')) {
        if (!S.hasMutedSetting()) S.setMuted(!!raw.muted);
      }
      if (!raw.v || raw.v < 3) {
        st.placedIds = uniq(raw.placedIds || raw.revealedIds || []).filter(function (id) { return !!CARD_BY_ID[id]; });
        st.lastPlacedId = raw.lastPlacedId || st.placedIds[st.placedIds.length - 1] || null;
        st.journalIds = uniq(raw.journalIds || []);
        st.journalShown = !!raw.journalShown;
        st.journalTutSeen = !!(raw.journalTutSeen || raw.journalIntroShown);
        st.termHandDismissed = !!raw.termHandDismissed;
        st.discIntroSeen = !!raw.discIntroSeen;
        var pSet = {};
        st.placedIds.forEach(function (id) { pSet[id] = true; });
        st.celebratedSeals = uniq((raw.celebratedSeals || []).concat(completedPeriodsFor(pSet)));
        st.celebratedMilestones = uniq((raw.celebratedMilestones || []).concat(thresholdsAtOrBelow(owned.length)));
        st.seenConstellations = uniq(raw.seenConstellations || []);
        st.pendingMilestone = raw.pendingMilestone || null;
        st.replayEpoch = Math.max(0, Math.floor(+raw.replayEpoch || 0));
      } else {
        st.replayEpoch = Math.max(0, Math.floor(+raw.replayEpoch || 0));
        st.placedIds = uniq(raw.placedIds || []).filter(function (id) { return !!CARD_BY_ID[id]; });
        st.lastPlacedId = raw.lastPlacedId || null;
        st.journalIds = uniq(raw.journalIds || []);
        st.journalShown = !!raw.journalShown;
        st.journalTutSeen = !!(raw.journalTutSeen || raw.journalIntroShown);
        st.termHandDismissed = !!raw.termHandDismissed;
        st.discIntroSeen = !!raw.discIntroSeen;
        st.celebratedMilestones = uniq(raw.celebratedMilestones || []);
        st.celebratedSeals = uniq(raw.celebratedSeals || []);
        st.seenConstellations = uniq(raw.seenConstellations || []);
        st.pendingMilestone = raw.pendingMilestone && raw.pendingMilestone.id ? raw.pendingMilestone : null;
      }
    } else {
      // Discovery-first player: raw === null & owned.length > 0 -> placedIds: [], pre-seed milestones <= owned.length
      st.celebratedMilestones = thresholdsAtOrBelow(owned.length);
    }

    // Never store muted inside ckEpicJourneyState
    delete st.muted;
    saveState(st);
    if (st.journalIds && st.journalIds.length > 0) st.journalShown = true;
    return st;
  }

  function saveState(st) {
    delete st.muted;
    S.setJSON(STATE_KEY, st);
  }

  var state = loadAndMigrateState();
  var ownedIds = readOwnedIds();

  function getPlacedSet() {
    var m = {};
    state.placedIds.forEach(function (id) { m[id] = true; });
    return m;
  }

  function getOwnedSet() {
    var m = {};
    ownedIds.forEach(function (id) { m[id] = true; });
    return m;
  }

  function getInHandIds() {
    var oSet = getOwnedSet();
    var pSet = getPlacedSet();
    return ORDER_52.filter(function (id) { return oSet[id] && !pSet[id]; });
  }

  function getNextUnownedId() {
    var oSet = getOwnedSet();
    for (var i = 0; i < ORDER_52.length; i++) {
      if (!oSet[ORDER_52[i]]) return ORDER_52[i];
    }
    return null;
  }

  /* ---------------- Runtime Guards (A.4 Deferred Sync, Drag, Reveal) ---------------- */
  var activeDrag = null;
  var activeReveal = null;
  var pendingSyncRender = false;
  var card2CallbackTimer = 0;
  var playerScrolledOrDragged = false;
  var savedScrollBeforeJournal = null;
  var activeRippleTimer = 0;
  var activeCaptionTimers = [];
  var milestoneFallbackTimer = 0;
  var activeMilestoneHost = null;
  var currentZoomCardId = null;


  function isOverlayOpen() {
    var els = [discPopover, journalDrawer, gamesDrawer, discIntroOv, gameTransOv, gameHost, discHost, completion52Ov, zoomOv];
    for (var i = 0; i < els.length; i++) {
      if (els[i] && !els[i].hidden) return true;
    }
    return false;
  }

  function syncOverlayChrome() {
    var drawerOpen = (journalDrawer && !journalDrawer.hidden) || (gamesDrawer && !gamesDrawer.hidden);
    if (drawerBackdrop) drawerBackdrop.hidden = !drawerOpen;
    var overlayOpen = isOverlayOpen();
    var allPlaced = state.placedIds.length >= 52;
    if (handTray) {
      handTray.hidden = overlayOpen || allPlaced;
    }
    if (unlockNextBtn && (overlayOpen || allPlaced || ownedIds.length >= 52)) {
      unlockNextBtn.hidden = true;
    }
  }

  function flushPendingSyncIfIdle() {
    if (activeDrag === null && activeReveal === null && pendingSyncRender) {
      pendingSyncRender = false;
      renderAll();
    }
  }

  function cancelCard2Callback() {
    playerScrolledOrDragged = true;
    if (card2CallbackTimer) {
      clearTimeout(card2CallbackTimer);
      card2CallbackTimer = 0;
    }
  }

  window.addEventListener('scroll', function () {
    cancelCard2Callback();
    // Under reduced motion, caption dismisses on next scroll
    if (reduceMotion()) clearActiveCaptions();
  }, { passive: true });

  /* ---------------- DOM References ---------------- */
  var stretchesEl = document.getElementById('stretches');
  var minimapEl = document.getElementById('ejMinimap');
  var collectionPill = document.getElementById('collectionPill');
  var handTray = document.getElementById('ejHandTray');
  var handWhisper = document.getElementById('ejHandWhisper');
  var topbarWrap = document.getElementById('topbarWrap');
  var handTrayRail = document.getElementById('ejHandTrayRail');
  var handStack = document.getElementById('ejHandStack');
  var handPeek1 = document.getElementById('ejHandPeek1');
  var handPeek2 = document.getElementById('ejHandPeek2');
  var handCard = document.getElementById('ejHandCard');
  var handImg = document.getElementById('ejHandImg');
  var handCount = document.getElementById('ejHandCount');
  var unlockNextBtn = document.getElementById('ejUnlockNextBtn');

  var journalBtn = document.getElementById('journalBtn');
  var journalCount = document.getElementById('journalCount');
  var journalDrawer = document.getElementById('journalDrawer');
  var journalList = document.getElementById('journalList');
  var drawerBackdrop = document.getElementById('drawerBackdrop');
  var journalClose = document.getElementById('journalClose');
  var journalTut = document.getElementById('journalTut');
  var journalTutHand = document.getElementById('journalTutHand');
  var journalTutOk = document.getElementById('journalTutOk');

  var gamesBtn = document.getElementById('gamesBtn');
  var gamesCount = document.getElementById('gamesCount');
  var gamesDrawer = document.getElementById('gamesDrawer');
  var gamesList = document.getElementById('gamesList');
  var gamesClose = document.getElementById('gamesClose');
  var gamesLockTip = document.getElementById('gamesLockTip');

  var discPopover = document.getElementById('discPopover');
  var discPopThread = document.getElementById('discPopThread');
  var discPopTitle = document.getElementById('discPopTitle');
  var discPopBody = document.getElementById('discPopBody');
  var discPopClose = document.getElementById('discPopClose');

  var zoomOv = document.getElementById('zoomOv');
  var zoomClose = document.getElementById('zoomClose');
  var zoomImg = document.getElementById('zoomImg');
  var zoomGoToSlotBtn = document.getElementById('zoomGoToSlotBtn');
  var zoomOpenedAt = 0;
  var zoomCap = document.getElementById('zoomCap');

  var discIntroOv = document.getElementById('discIntroOv');
  var startDiscBtn = document.getElementById('startDiscBtn');
  var discHost = document.getElementById('discHost');
  var discIframe = document.getElementById('discIframe');
  var discBackScroll = document.getElementById('discBackScroll');

  var gameTransOv = document.getElementById('gameTransOv');
  var gameTransTitle = document.getElementById('gameTransTitle');
  var gameTransCopy = document.getElementById('gameTransCopy');
  var gameTransGoBtn = document.getElementById('gameTransGoBtn');
  var gameHost = document.getElementById('gameHost');
  var gameHostLabel = document.getElementById('gameHostLabel');
  var gameIframe = document.getElementById('gameIframe');
  var stopFirstPlayBtn = document.getElementById('stopFirstPlayBtn');

  var completion52Ov = document.getElementById('completion52Ov');
  var compPlayConquestBtn = document.getElementById('compPlayConquestBtn');
  var compRush52Btn = document.getElementById('compRush52Btn');
  var compReadBeginningBtn = document.getElementById('compReadBeginningBtn');
  var compReplayBtn = document.getElementById('compReplayBtn');

  /* ---------------- Helpers ---------------- */
  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isElementInViewport(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    return r.top < vh * 0.92 && r.bottom > vh * 0.08;
  }

  function getScroller() {
    var sh = document.getElementById('scrollShell');
    if (sh && sh.scrollHeight > sh.clientHeight + 2) return sh;
    return null;
  }

  function glideToSlot(cardId, opts) {
    opts = opts || {};
    var el = stretchesEl && stretchesEl.querySelector('[data-card-id="' + cardId + '"]');
    if (!el) return;
    var scroller = getScroller();
    var instant = reduceMotion() || opts.instant;
    if (scroller) {
      var sRect = scroller.getBoundingClientRect();
      var eRect = el.getBoundingClientRect();
      var targetTop = Math.max(0, scroller.scrollTop + (eRect.top - sRect.top) - scroller.clientHeight * (opts.anchorRatio || 0.36));
      try {
        scroller.scrollTo({ top: targetTop, behavior: instant ? 'auto' : 'smooth' });
      } catch (e) {
        scroller.scrollTop = targetTop;
      }
      return;
    }
    var rect = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var targetY = Math.max(0, window.scrollY + rect.top - vh * (opts.anchorRatio || 0.36));
    try {
      window.scrollTo({ top: targetY, behavior: instant ? 'auto' : 'smooth' });
    } catch (e) {
      window.scrollTo(0, targetY);
    }
  }

  function formatParagraphWithPopovers(text, card) {
    // Allow genuine CSS small-caps <span class="lord-sc">Lord</span> and <bdi> tags already in canonical text
    var parts = String(text || '').split(/(\[[^\]]+?ⓘ\])/g);
    return parts.map(function (part) {
      var m = part.match(/^\[([^\]]+?)\s*ⓘ\]$/);
      if (!m) return part;
      var term = m[1].trim();
      var pop = (card.popovers || []).find(function (p) { return p.term === term; });
      if (!pop) return term;
      return '<button type="button" class="term-btn ej-term-btn" data-popover-id="' + escHtml(pop.id) + '" data-card-id="' + escHtml(card.id) + '">' +
        term + ' <span class="term-ico" aria-hidden="true">ⓘ</span></button>';
    }).join('');
  }

  /* ---------------- Build Timeline DOM ---------------- */
  function buildScrollDom() {
    if (!stretchesEl) return;
    stretchesEl.innerHTML = '';

    D.PERIODS.forEach(function (period, pIdx) {
      if (pIdx > 0) {
        var divImg = document.createElement('img');
        divImg.className = 'ej-standin-divider';
        divImg.src = './assets/period-divider.webp';
        divImg.width = 640;
        divImg.height = 48;
        divImg.decoding = 'async';
        divImg.alt = '';
        divImg.setAttribute('aria-hidden', 'true');
        stretchesEl.appendChild(divImg);
      }

      var sec = document.createElement('section');
      sec.className = 'stretch';
      sec.dataset.period = String(period.num);

      var sealInfo = SEAL_BY_PERIOD[period.num];
      var header = document.createElement('header');
      header.className = 'stretch-head period-header';
      header.dataset.period = String(period.num);
      header.innerHTML =
        '<div class="period-header-row">' +
          '<div class="period-title-wrap">' +
            '<p class="stretch-kicker">Period ' + period.num + '</p>' +
            '<h2 class="stretch-title">' + escHtml(period.name) + '</h2>' +
          '</div>' +
          '<div class="period-seal-wrap" data-seal-period="' + period.num + '">' +
            '<img src="./assets/period-seal.webp" width="72" height="72" decoding="async" alt="" aria-hidden="true">' +
          '</div>' +
        '</div>' +
        '<p class="stretch-intro">' + escHtml(period.introLead || period.intro) + '</p>' +
        '<p class="period-seal-line" data-seal-line="' + period.num + '" hidden>' + escHtml(sealInfo ? sealInfo.line : '') + '</p>';
      sec.appendChild(header);

      var list = document.createElement('div');
      list.className = 'stretch-cards';
      var pCards = D.CARDS.filter(function (c) { return c.period === period.num; });
      pCards.forEach(function (card) {
        var art = document.createElement('article');
        art.className = 'entry ej-slot is-locked';
        art.dataset.cardId = card.id;
        art.dataset.period = String(card.period);
        art.dataset.slotNum = String(card.slotNum);
        list.appendChild(art);
      });

      sec.appendChild(list);
      stretchesEl.appendChild(sec);
    });
  }


  /* ---------------- Card 1 Lab v8 reveal compartments (SPI-214) ----------------
     Placed slots (and the slot while its dropped card reveals) are mounted as Lab v8 compartments:
     .fx golden glow canvas behind the card, the 3D flip card, and fuse-line text that the light wave
     translates from Hebrew / Greek (Aramaic passages use Hebrew letters) into English at 0.325x with the
     0.57 glow floor. Mounted compartments are kept across renderAll() so the living settled glow and an
     active reveal are never torn down. */
  var revealCompartments = {};

  function scriptKind(card) {
    var lang = card && card.script && card.script.lang;
    return lang === 'grc' || lang === 'el' ? 'greek' : 'hebrew';
  }

  function destroyCompartment(cardId) {
    var c = revealCompartments[cardId];
    if (c && typeof c.destroy === 'function') { try { c.destroy(); } catch (e) {} }
    delete revealCompartments[cardId];
  }

  function translationFor(card) {
    var T = window.CK_EPIC_TRANSLATIONS;
    var t = T && T[card.id];
    return t && t.title && t.headline && Array.isArray(t.paragraphs) ? t : null;
  }

  // Lab Panel 2 layout: each English line sits in a .tl box with its real Hebrew/Greek translation
  // overlaid as an .hb-line (RTL for Hebrew, LTR for Greek); the light wave swaps one for the other.
  function tlPair(englishHtml, tag, cls, ancient, tr) {
    if (!tr || !ancient) return englishHtml;
    var greek = tr.script === 'greek';
    return '<div class="tl">' + englishHtml +
      '<' + tag + ' class="hb-line ' + cls + '" dir="' + (greek ? 'ltr' : 'rtl') + '" lang="' + (greek ? 'grc' : 'he') + '" aria-hidden="true">' + escHtml(ancient) + '</' + tag + '>' +
      '</div>';
  }

  function compartmentHtml(card, settled) {
    var tr = translationFor(card);
    var paras = card.paragraphs || [];
    var parasHtml = paras.map(function (p, i) {
      var line = '<p class="entry-para fuse-line" data-kind="body">' + formatParagraphWithPopovers(p, card) + '</p>';
      return tlPair(line, 'p', 'entry-para', tr && tr.paragraphs[i], tr);
    }).join('');
    var closingHtml = card.closingBeat
      ? '<hr class="ej-closing-rule">' + tlPair('<p class="ej-closing-beat fuse-line" data-kind="body">' + card.closingBeat + '</p>', 'p', 'ej-closing-beat', tr && tr.closingBeat, tr)
      : '';
    var zoomAttr = settled ? ' data-zoom-card="' + escHtml(card.id) + '"' : '';
    return '<canvas class="entry-veil" aria-hidden="true"></canvas>' +
      '<canvas class="fx" aria-hidden="true"></canvas>' +
      '<div class="entry-inner ej-slot-inner is-placed-inner ej-reveal-inner">' +
        '<div class="card-slot">' +
          '<div class="card-frame">' +
            '<div class="under-glow" aria-hidden="true"></div>' +
            '<div class="edge-rays" aria-hidden="true"><canvas></canvas></div>' +
            '<div class="edge-bead" aria-hidden="true"></div>' +
            '<div class="card-flip-wrap' + (settled ? ' ej-settled-card' : ' face-down') + '" role="button" tabindex="0"' + zoomAttr +
              ' aria-label="' + (settled ? 'Enlarge ' + escHtml(card.title) : escHtml(card.title) + ', red description side') + '">' +
              '<div class="card-lift">' +
                '<div class="card-flipper' + (settled ? ' front' : '') + '">' +
                  '<div class="card-face front-face face-front"><div class="rim-flash" aria-hidden="true"></div><img src="' + escHtml(card.front) + '" alt="' + escHtml(card.title) + '" decoding="async">' + '</div>' +
                  '<div class="card-face back-face face-back"><div class="rim-flash" aria-hidden="true"></div><img src="' + escHtml(card.back || card.reveal) + '" alt="' + escHtml(card.title) + ', red description side" decoding="async">' + '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="entry-head">' +
          '<p class="entry-kicker fuse-line" data-kind="verse">Event #' + card.slotNum + '</p>' +
          tlPair('<h3 class="entry-title fuse-line" data-kind="title">' + escHtml(card.title) + '</h3>', 'h3', 'entry-title', tr && tr.title, tr) +
          '<span class="entry-verse fuse-line" data-kind="verse">' + escHtml(card.verse) + '</span>' +
        '</div>' +
        '<div class="entry-copy entry-body">' +
          tlPair('<p class="entry-opener entry-opening fuse-line" data-kind="opening">' + card.opener + '</p>', 'p', 'entry-opener entry-opening', tr && tr.headline, tr) +
          parasHtml +
          closingHtml +
          '<div class="ej-caption-row" data-caption-for="' + escHtml(card.id) + '"></div>' +
        '</div>' +
      '</div>';
  }

  function mountCompartment(el, card, settled) {
    destroyCompartment(card.id);
    el.dataset.revealMounted = settled ? 'settled' : 'revealing';
    var tr = translationFor(card);
    el.dataset.mode = tr ? 'translation' : 'translit';
    el.dataset.speed = '0.325';
    el.dataset.glowFloor = '0.57';
    el.dataset.script = tr ? (tr.script === 'greek' ? 'greek' : 'hebrew') : scriptKind(card);
    el.classList.add('ej-reveal-slot');
    el.classList.toggle('revealed', !!settled);
    el.innerHTML = compartmentHtml(card, settled);
    if (!window.CKRevealEngine || typeof window.CKRevealEngine.attach !== 'function') return null;
    var comp = null;
    try {
      comp = window.CKRevealEngine.attach(el, {
        onLitDone: function () {
          if (typeof el.__ejLitDone === 'function') el.__ejLitDone();
        }
      });
    } catch (e) {
      comp = null;
      if (window.console && console.warn) console.warn('Epic Journey reveal could not start', e);
    }
    if (comp) revealCompartments[card.id] = comp;
    if (settled && comp && typeof comp.settle === 'function') comp.settle();
    return comp;
  }

  function renderSlot(card, placedSet, targetId) {
    var el = stretchesEl.querySelector('[data-card-id="' + card.id + '"]');
    if (!el) return;
    var isPlaced = !!placedSet[card.id];
    var isTarget = !isPlaced && card.id === targetId;

    el.classList.toggle('is-locked', !isPlaced);
    el.classList.toggle('is-placed', isPlaced);
    el.classList.toggle('is-lit', isPlaced);
    el.classList.toggle('is-target-slot', isTarget);

    // Keep a mounted Lab v8 compartment (settled placed card, or a reveal in progress) instead of rebuilding it.
    if (el.dataset.revealMounted && (isPlaced || activeReveal === card.id) && el.querySelector('canvas.fx')) {
      if (isPlaced && el.dataset.revealMounted === 'settled') {
        var wrap = el.querySelector('.card-flip-wrap');
        if (wrap && !wrap.hasAttribute('data-zoom-card')) {
          wrap.setAttribute('data-zoom-card', card.id);
          wrap.classList.add('ej-settled-card');
          wrap.setAttribute('aria-label', 'Enlarge ' + card.title);
        }
      }
      return;
    }
    if (el.dataset.revealMounted) {
      destroyCompartment(card.id);
      delete el.dataset.revealMounted;
      el.classList.remove('ej-reveal-slot', 'revealed', 'flipping', 'flipped', 'lit-done');
    }

    if (!isPlaced) {
      var teaserHtml = card.id === '1-1'
        ? '<p class="ej-slot-teaser">' + escHtml(D.GODS_PLAN_TEASER) + '</p>'
        : '';
      var s = card.script;
      el.innerHTML =
        '<div class="entry-inner ej-slot-inner is-locked-inner">' +
          '<div class="card-slot" data-drop-slot="' + escHtml(card.id) + '">' +
            '<div class="ej-slot-frame" aria-hidden="true">' +
              '<span class="ej-slot-num">#' + card.slotNum + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="entry-copy ej-locked-copy">' +
            '<p class="ej-locked-script" lang="' + escHtml(s.lang) + '" dir="' + escHtml(s.dir) + '" aria-hidden="true">' + escHtml(s.locked) + '</p>' +
            teaserHtml +
          '</div>' +
        '</div>';
    } else {
      mountCompartment(el, card, true);
    }
  }

  function renderMinimap(placedSet, targetId) {
    if (!minimapEl) return;
    var sealedPeriods = {};
    state.celebratedSeals.forEach(function (p) { sealedPeriods[p] = true; });
    if (minimapEl.children.length !== D.CARDS.length) {
      minimapEl.innerHTML = '';
      D.CARDS.forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ej-mm-dot';
        b.dataset.mmCard = c.id;
        b.dataset.mmPeriod = String(c.period);
        b.setAttribute('aria-label', 'Jump to slot ' + c.slotNum);
        b.addEventListener('click', function () {
          cancelCard2Callback();
          glideToSlot(c.id);
        });
        minimapEl.appendChild(b);
      });
    }
    Array.prototype.forEach.call(minimapEl.children, function (dot) {
      var id = dot.dataset.mmCard;
      var p = Number(dot.dataset.mmPeriod);
      dot.classList.toggle('is-placed', !!placedSet[id]);
      dot.classList.toggle('is-target', id === targetId);
      dot.classList.toggle('is-period-sealed', !!sealedPeriods[p]);
    });
  }

  /* ---------------- Mini-map rail finger-drag scrubbing (Luke t1798u) ----------------
     Drag a finger (or mouse) down the dots rail to scroll the timeline with it. The finger's
     height between the first and last dot is mapped onto the dots, and the scroll position is
     interpolated between the neighbouring dots' own slot scroll offsets, so the dot under the
     finger lines up with its card even across period headers. A plain tap still glides. */
  function setupMinimapScrub() {
    if (!minimapEl) return;
    var SCRUB_THRESHOLD = 6;
    var st = null;
    var suppressClick = false;

    function dotCenterY(d) {
      var r = d.getBoundingClientRect();
      return r.top + r.height / 2;
    }

    function scrubTo(clientY) {
      var dots = minimapEl.children;
      var n = dots.length;
      if (n < 2) return;
      var topC = dotCenterY(dots[0]);
      var botC = dotCenterY(dots[n - 1]);
      var t = botC > topC ? (clientY - topC) / (botC - topC) : 0;
      t = Math.max(0, Math.min(1, t));
      var pos = t * (n - 1);
      var i = Math.min(n - 2, Math.floor(pos));
      var f = pos - i;
      var a = scrollPosFor(dots[i].dataset.mmCard, 0.36);
      var b = scrollPosFor(dots[i + 1].dataset.mmCard, 0.36);
      var y = a + (b - a) * f;
      var scroller = getScroller();
      if (scroller) {
        var max = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        scroller.scrollTop = Math.max(0, Math.min(max, y));
      } else {
        window.scrollTo(0, Math.max(0, y));
      }
    }

    function endScrub(e, cancelled) {
      if (!st || (e && e.pointerId !== st.pointerId)) return;
      var was = st;
      st = null;
      if (was.touchMoveHandler) window.removeEventListener('touchmove', was.touchMoveHandler, { passive: false });
      try { if (minimapEl.hasPointerCapture && minimapEl.hasPointerCapture(was.pointerId)) minimapEl.releasePointerCapture(was.pointerId); } catch (err) {}
      if (was.scrubbing) {
        // Swallow the click that follows a drag so the lifted-on dot does not glide away.
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 400);
        if (!cancelled) scrubTo(was.lastY);
      }
    }

    minimapEl.addEventListener('pointerdown', function (e) {
      suppressClick = false;
      if (st) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (activeDrag || document.body.classList.contains('is-dragging')) return;
      // Capture only once a drag starts: capturing on pointerdown makes WebKit retarget the
      // click to the rail, which would stop a plain tap on a dot from jumping to its card.
      st = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, lastY: e.clientY, scrubbing: false, touchMoveHandler: null };
    });

    minimapEl.addEventListener('pointermove', function (e) {
      if (!st || e.pointerId !== st.pointerId) return;
      st.lastY = e.clientY;
      if (!st.scrubbing) {
        var dist = Math.hypot(e.clientX - st.startX, e.clientY - st.startY);
        if (dist < SCRUB_THRESHOLD) return;
        st.scrubbing = true;
        try { minimapEl.setPointerCapture(e.pointerId); } catch (err) {}
        cancelCard2Callback();
        st.touchMoveHandler = function (te) { if (te.cancelable) te.preventDefault(); };
        window.addEventListener('touchmove', st.touchMoveHandler, { passive: false });
      }
      if (e.cancelable) e.preventDefault();
      scrubTo(e.clientY);
    });

    // On window too, so a mouse released off the rail before capture starts cannot leave a stuck state.
    minimapEl.addEventListener('pointerup', function (e) { endScrub(e, false); });
    minimapEl.addEventListener('pointercancel', function (e) { endScrub(e, true); });
    window.addEventListener('pointerup', function (e) { endScrub(e, false); });
    window.addEventListener('pointercancel', function (e) { endScrub(e, true); });

    minimapEl.addEventListener('click', function (e) {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);

    // Older iOS WebKit: stop the page treating a vertical drag on the rail as a scroll gesture.
    minimapEl.addEventListener('touchmove', function (e) { if (st && e.cancelable) e.preventDefault(); }, { passive: false });
  }

  function renderPeriodSeals() {
    var sealedMap = {};
    state.celebratedSeals.forEach(function (p) { sealedMap[p] = true; });
    for (var p = 1; p <= 7; p++) {
      var wrap = stretchesEl.querySelector('[data-seal-period="' + p + '"]');
      var line = stretchesEl.querySelector('[data-seal-line="' + p + '"]');
      if (wrap) wrap.classList.toggle('is-sealed', !!sealedMap[p]);
      if (line) line.hidden = !sealedMap[p];
    }
  }

  function renderHand(inHand, shimmerTop) {
    if (!handTray) return;
    if (inHand.length === 0) {
      handStack.hidden = true;
      if (handTrayRail) handTrayRail.hidden = true;
      handWhisper.hidden = true;
      if (ownedIds.length < 52 && state.placedIds.length < 52 && !isOverlayOpen()) {
        unlockNextBtn.hidden = false;
        unlockNextBtn.textContent = D.UI_COPY.unlockNextCardCta;
      } else {
        unlockNextBtn.hidden = true;
      }
      syncOverlayChrome();
      return;
    }

    unlockNextBtn.hidden = true;
    handStack.hidden = false;
    if (handTrayRail) handTrayRail.hidden = false;
    var topId = inHand[0];
    var topCard = CARD_BY_ID[topId];
    handImg.src = topCard.back || topCard.reveal;
    handImg.alt = topCard.title + ' (card back)';

    if (inHand.length === 1) {
      handPeek1.hidden = true;
      handPeek2.hidden = true;
      handCount.hidden = true;
    } else {
      handPeek1.hidden = false;
      handPeek2.hidden = inHand.length < 3;
      handCount.hidden = false;
      handCount.textContent = String(inHand.length);
    }

    handCard.classList.toggle('is-shimmer', !!shimmerTop);

    // Whisper copy
    if (state.placedIds.length === 0 && ownedIds.length <= 2) {
      handWhisper.textContent = D.UI_COPY.firstCardWhisper;
      handWhisper.hidden = false;
    } else if (inHand.length >= 3) {
      handWhisper.textContent = D.UI_COPY.stockedHandPlural.replace('{N}', String(inHand.length));
      handWhisper.hidden = false;
    } else {
      handWhisper.hidden = true;
    }
    syncOverlayChrome();
  }

  function renderTopbar() {
    if (collectionPill) collectionPill.textContent = state.placedIds.length + ' / 52';
    if (journalBtn) journalBtn.hidden = !state.journalShown;
    if (topbarWrap) topbarWrap.classList.toggle('has-journal', !!state.journalShown);
    if (journalCount) {
      var placedSet = getPlacedSet();
      var activeThreads = D.JOURNAL_THREADS.filter(function (t) {
        return (t.allThreadCards || []).some(function (id) { return !!placedSet[id]; });
      }).length;
      journalCount.textContent = activeThreads > 0 ? '(' + activeThreads + ')' : '';
    }
    var unlockedGames = D.MINI_GAMES.filter(function (g) { return ownedIds.length >= g.cards; }).length;
    if (gamesCount) gamesCount.textContent = unlockedGames + '/' + D.MINI_GAMES.length;
  }

  function renderGamesDrawer() {
    if (!gamesList) return;
    gamesList.innerHTML = '';
    D.MINI_GAMES.forEach(function (g) {
      var locked = ownedIds.length < g.cards;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'game-tile' + (locked ? ' is-locked' : '');
      btn.innerHTML =
        '<span class="game-tile-title">' + escHtml(g.title) + '</span>' +
        '<span class="game-tile-meta">' + (locked ? ('Unlocks at ' + g.cards + ' cards') : 'Open') + '</span>';
      btn.addEventListener('click', function () {
        if (locked) {
          if (gamesLockTip) {
            gamesLockTip.textContent = 'Unlock ' + g.cards + ' cards on the Epic Journey to open ' + g.title + '.';
            gamesLockTip.hidden = false;
          }
          return;
        }
        gamesDrawer.hidden = true;
        if (g.id === 'discovery') openDiscovery();
        else window.location.href = g.url;
      });
      gamesList.appendChild(btn);
    });
  }

  function renderJournalDrawer(focusThreadId) {
    if (!journalList) return;
    var placedSet = getPlacedSet();
    journalList.innerHTML = '';
    var focusEl = null;

    var activeList = D.JOURNAL_THREADS.filter(function (thread) {
      var cards = thread.allThreadCards || [];
      return cards.some(function (id) { return !!placedSet[id]; });
    });

    if (activeList.length === 0) {
      var emptyMsg = document.createElement('p');
      emptyMsg.className = 'ej-journal-empty';
      emptyMsg.textContent = 'Place cards and open ⓘ notes to trace recurring threads through the story.';
      journalList.appendChild(emptyMsg);
      return;
    }

    activeList.forEach(function (thread) {
      var cards = thread.allThreadCards || [];
      var placedCount = cards.filter(function (id) { return !!placedSet[id]; }).length;
      var isComplete = placedCount === cards.length && cards.length > 0;
      var expanded = !focusThreadId || focusThreadId === thread.id;

      var sec = document.createElement('section');
      sec.className = 'ej-thread-card' + (focusThreadId === thread.id ? ' is-focused' : '');
      sec.dataset.threadId = thread.id;

      var head = document.createElement('button');
      head.type = 'button';
      head.className = 'ej-thread-head';
      head.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      head.innerHTML =
        '<span>' + escHtml(thread.name) + '</span>' +
        '<span class="ej-thread-count">' + placedCount + ' of ' + cards.length + ' placed</span>';

      var body = document.createElement('div');
      body.className = 'ej-thread-body';
      body.hidden = !expanded;

      var ul = document.createElement('ul');
      ul.className = 'ej-thread-rows';

      var unplacedCount = 0;
      cards.forEach(function (cid) {
        if (placedSet[cid]) {
          var li = document.createElement('li');
          var c = CARD_BY_ID[cid];
          li.className = 'ej-thread-row-placed';
          li.dataset.threadCardId = cid;
          li.innerHTML =
            '<span class="ej-thread-row-title">' + escHtml(c ? c.title : cid) + '</span>' +
            '<span class="ej-thread-row-line">' + escHtml((thread.connectingLinesByCardId && thread.connectingLinesByCardId[cid]) || '') + '</span>';
          li.addEventListener('click', function () {
            closeJournalDrawer(false);
            glideToSlot(cid);
          });
          ul.appendChild(li);
        } else {
          unplacedCount++;
        }
      });
      body.appendChild(ul);

      if (unplacedCount > 0) {
        var dotRow = document.createElement('div');
        dotRow.className = 'ej-thread-unlit-row';
        dotRow.setAttribute('aria-label', unplacedCount + ' unplaced events in this thread');
        for (var u = 0; u < unplacedCount; u++) {
          var dotSpan = document.createElement('span');
          dotSpan.className = 'ej-thread-row-unlit';
          dotSpan.setAttribute('aria-hidden', 'true');
          dotSpan.textContent = '';
          dotRow.appendChild(dotSpan);
        }
        body.appendChild(dotRow);
      }

      if (placedCount > 0) {
        var mapBtn = document.createElement('button');
        mapBtn.type = 'button';
        mapBtn.className = 'ej-thread-map-btn';
        mapBtn.textContent = 'See on mini-map';
        mapBtn.addEventListener('click', function () {
          closeJournalDrawer(true);
          highlightThreadOnMinimap(cards.filter(function (id) { return !!placedSet[id]; }), 4000);
        });
        body.appendChild(mapBtn);
      }

      if (isComplete && thread.fullThreadReflection) {
        var refl = document.createElement('p');
        refl.className = 'ej-thread-reflection';
        refl.textContent = thread.fullThreadReflection;
        body.appendChild(refl);
      }

      head.addEventListener('click', function () {
        body.hidden = !body.hidden;
        head.setAttribute('aria-expanded', body.hidden ? 'false' : 'true');
      });

      sec.appendChild(head);
      sec.appendChild(body);
      journalList.appendChild(sec);
      if (focusThreadId === thread.id) focusEl = sec;
    });

    if (focusEl && typeof focusEl.scrollIntoView === 'function') {
      setTimeout(function () {
        try { focusEl.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' }); } catch (e) {}
      }, 20);
    }
  }

  function renderAll(opts) {
    opts = opts || {};
    ownedIds = readOwnedIds();
    var placedSet = getPlacedSet();
    var inHand = getInHandIds();
    var targetId = inHand.length ? inHand[0] : null;

    D.CARDS.forEach(function (c) { renderSlot(c, placedSet, targetId); });
    renderPeriodSeals();
    renderMinimap(placedSet, targetId);
    renderHand(inHand, opts.shimmerTop);
    renderTopbar();
    renderGamesDrawer();
    if (journalDrawer && !journalDrawer.hidden) renderJournalDrawer();
  }

  /* ---------------- Popovers & One-Time Journal Intro ---------------- */
  function openPopover(popId, anchorEl) {
    var pop = POPOVER_BY_ID[popId];
    if (!pop || !discPopover) return;
    if (state.journalIds.indexOf(popId) < 0) {
      state.journalIds.push(popId);
      saveState(state);
    }
    discPopThread.textContent = pop.threadName || 'Discovery Note';
    discPopTitle.textContent = pop.term;
    var quotesHtml = (pop.quotes || []).map(function (q) {
      return '<blockquote class="disc-pop-quote">“' + q.text + '”<footer>— ' + escHtml(q.ref) + '</footer></blockquote>';
    }).join('');
    discPopBody.innerHTML = '<p>' + pop.body + '</p>' + quotesHtml;
    discPopover.hidden = false;
    syncOverlayChrome();

    if (anchorEl) {
      var sheet = document.getElementById('scrollSheet');
      if (sheet) {
        var ar = anchorEl.getBoundingClientRect();
        var sr = sheet.getBoundingClientRect();
        discPopover.style.top = Math.max(12, ar.bottom - sr.top + 8) + 'px';
      }
    }
  }

  function maybeShowJournalIntroOnce() {
    if (state.journalTutSeen || !journalTut || !journalBtn) return;
    state.journalTutSeen = true;
    state.journalShown = true;
    saveState(state);
    journalTut.hidden = false;
    // Point tutorial hand fingertip at centre of #journalBtn
    var br = journalBtn.getBoundingClientRect();
    var wr = document.getElementById('topbarWrap').getBoundingClientRect();
    if (journalTutHand && br.width) {
      journalTutHand.style.left = (br.left - wr.left + br.width / 2) + 'px';
      journalTutHand.style.top = (br.top - wr.top + br.height / 2) + 'px';
    }
  }

  function closePopover() {
    if (!discPopover || discPopover.hidden) return;
    discPopover.hidden = true;
    if (!state.journalShown) {
      state.journalShown = true;
      saveState(state);
      renderTopbar();
    }
    syncOverlayChrome();
    maybeShowJournalIntroOnce();
  }

  function openJournalDrawer(focusThreadId) {
    var _sc = getScroller(); savedScrollBeforeJournal = _sc ? _sc.scrollTop : window.scrollY;
    renderJournalDrawer(focusThreadId || null);
    if (gamesDrawer) { gamesDrawer.hidden = true; if (gamesBtn) gamesBtn.setAttribute('aria-expanded', 'false'); }
    journalDrawer.hidden = false;
    if (journalBtn) journalBtn.setAttribute('aria-expanded', 'true');
    syncOverlayChrome();
  }

  function closeJournalDrawer(restoreScroll) {
    if (!journalDrawer) return;
    journalDrawer.hidden = true;
    if (journalBtn) journalBtn.setAttribute('aria-expanded', 'false');
    syncOverlayChrome();
    if (restoreScroll !== false && savedScrollBeforeJournal !== null) {
      var _sc = getScroller(); if (_sc) _sc.scrollTop = savedScrollBeforeJournal; else window.scrollTo(0, savedScrollBeforeJournal);
      savedScrollBeforeJournal = null;
    }
  }

  /* ---------------- Constellation Ripple & 3.2s Caption (B.5 / Q3) ---------------- */
  function clearActiveCaptions() {
    activeCaptionTimers.forEach(function (t) { clearTimeout(t); });
    activeCaptionTimers = [];
    document.querySelectorAll('.ej-thread-caption').forEach(function (el) { el.remove(); });
  }

  function highlightThreadOnMinimap(cardIds, durationMs) {
    if (activeRippleTimer) clearTimeout(activeRippleTimer);
    document.querySelectorAll('.ej-mm-dot.is-thread-lit, .ej-mm-dot.is-rippling').forEach(function (d) {
      d.classList.remove('is-thread-lit', 'is-rippling');
    });
    cardIds.forEach(function (id) {
      var dot = minimapEl.querySelector('[data-mm-card="' + id + '"]');
      if (dot) dot.classList.add('is-thread-lit');
    });
    activeRippleTimer = setTimeout(function () {
      document.querySelectorAll('.ej-mm-dot.is-thread-lit').forEach(function (d) { d.classList.remove('is-thread-lit'); });
    }, durationMs || 4000);
  }

  function findPrimaryConstellation(cardId) {
    var pri = D.PRIMARY_CONSTELLATION_BY_CARD[cardId];
    if (pri) {
      var found = D.CONSTELLATIONS.find(function (c) { return c.id === pri; });
      if (found) return found;
    }
    return D.CONSTELLATIONS.find(function (c) { return c.pulseCards.indexOf(cardId) >= 0; }) || null;
  }

  function triggerConstellationRipple(cardId) {
    var con = findPrimaryConstellation(cardId);
    if (!con) return;
    var placedSet = getPlacedSet();
    var placedPulse = con.pulseCards
      .filter(function (id) { return !!placedSet[id]; })
      .sort(function (a, b) { return (CARD_BY_ID[a].slotNum || 0) - (CARD_BY_ID[b].slotNum || 0); })
      .slice(0, 4);
    if (placedPulse.length < 2) return;
    if (!state.journalShown) {
      state.journalShown = true;
      saveState(state);
      renderTopbar();
    }

    var isFirstEver = state.seenConstellations.length === 0;
    if (state.seenConstellations.indexOf(con.id) < 0) {
      state.seenConstellations.push(con.id);
      saveState(state);
    }

    if (window.ckEpicAudio) window.ckEpicAudio.play('ripple');

    // Clear previous ripple
    document.querySelectorAll('.ej-mm-dot.is-rippling').forEach(function (d) { d.classList.remove('is-rippling'); });
    var red = reduceMotion();
    placedPulse.forEach(function (id, idx) {
      var dot = minimapEl.querySelector('[data-mm-card="' + id + '"]');
      if (!dot) return;
      var delay = red ? 0 : idx * 80;
      setTimeout(function () { dot.classList.add('is-rippling'); }, delay);
    });
    activeRippleTimer = setTimeout(function () {
      document.querySelectorAll('.ej-mm-dot.is-rippling').forEach(function (d) { d.classList.remove('is-rippling'); });
    }, red ? 2000 : (placedPulse.length * 80 + 1400));

    // Whisper-quiet caption in fixed min-height: 28px row (3.2s full opacity + 400ms fade, pointer-events: none at fade start)
    clearActiveCaptions();
    var row = stretchesEl.querySelector('[data-caption-for="' + cardId + '"]');
    if (row) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ej-thread-caption';
      btn.dataset.threadId = con.journalThreadId;
      btn.textContent = D.UI_COPY.threadCaptionPrefix + con.captionLabel;
      btn.addEventListener('click', function () {
        clearActiveCaptions();
        openJournalDrawer(con.journalThreadId);
      });
      row.appendChild(btn);

      if (!red) {
        var t1 = setTimeout(function () {
          btn.classList.add('is-fading');
        }, 3200);
        var t2 = setTimeout(function () {
          btn.remove();
        }, 3600);
        activeCaptionTimers.push(t1, t2);
      }
    }

    // First ripple ever: 1.5s gold halo on Journal button + one-time Journal intro if not yet seen
    if (isFirstEver && journalBtn) {
      journalBtn.classList.remove('is-halo');
      void journalBtn.offsetWidth;
      journalBtn.classList.add('is-halo');
      setTimeout(function () { journalBtn.classList.remove('is-halo'); }, 1550);
      maybeShowJournalIntroOnce();
    }
  }

  /* ---------------- Period Seal Bloom (Q26) ---------------- */
  function checkAndTriggerPeriodSeal(cardId) {
    var card = CARD_BY_ID[cardId];
    if (!card) return false;
    var p = card.period;
    if (state.celebratedSeals.indexOf(p) >= 0) return false;
    var placedSet = getPlacedSet();
    var pCards = D.CARDS.filter(function (c) { return c.period === p; });
    if (!pCards.every(function (c) { return !!placedSet[c.id]; })) return false;

    state.celebratedSeals.push(p);
    saveState(state);

    var wrap = stretchesEl.querySelector('[data-seal-period="' + p + '"]');
    var line = stretchesEl.querySelector('[data-seal-line="' + p + '"]');
    if (wrap) {
      wrap.classList.add('is-sealed', 'is-blooming');
      setTimeout(function () { wrap.classList.remove('is-blooming'); }, 1250);
    }
    if (line) line.hidden = false;
    if (window.ckEpicAudio) window.ckEpicAudio.play('seal');
    return true;
  }

  /* ---------------- Drop, ~280ms Settle & Auto-Flip (Q7) ---------------- */
  function handleCardDrop(cardId) {
    hidePlaceTutorial();
    // Re-check set union in case another tab already placed this card mid-drag (Q30)
    var placedSet = getPlacedSet();
    if (placedSet[cardId]) {
      flushPendingSyncIfIdle();
      return;
    }

    var slotEl = stretchesEl.querySelector('[data-card-id="' + cardId + '"]');
    if (!slotEl) return;
    var card = CARD_BY_ID[cardId];

    // Snap red-side-up into slot: mount the Lab v8 compartment face down, with its waiting golden glow.
    slotEl.dataset.dropPhase = 'settling';
    slotEl.dataset.dropAt = String(Date.now());
    activeReveal = cardId;
    slotEl.classList.remove('is-locked', 'is-target-slot');
    slotEl.classList.add('is-placed', 'is-lit');
    var comp = mountCompartment(slotEl, card, false);
    if (window.ckEpicAudio) window.ckEpicAudio.play('settle');

    var holdMs = reduceMotion() ? 0 : 280;
    var finished = false;

    setTimeout(function () {
      slotEl.dataset.dropPhase = 'flipping';
      slotEl.dataset.flipStartAt = String(Date.now());
      if (window.ckEpicAudio) window.ckEpicAudio.play('flip');

      var done = function () {
        if (finished) return;
        finished = true;
        slotEl.__ejLitDone = null;
        slotEl.dataset.revealMounted = 'settled';
        slotEl.classList.add('revealed');
        onRevealFinished();
      };

      if (reduceMotion() || !comp || typeof comp.startFlip !== 'function') {
        if (comp && typeof comp.settle === 'function') comp.settle();
        setTimeout(done, reduceMotion() ? 180 : 620);
      } else {
        // Finish only when the slow 0.325x light wave has fully translated the text (lit-done).
        slotEl.__ejLitDone = done;
        try { comp.startFlip(); } catch (e) { done(); }
        // Safety net only (full wave is ~11.6s): never leave the Journey locked if the engine stalls.
        setTimeout(done, 20000);
      }
    }, holdMs);

    function onRevealFinished() {
      (function () {
        if (state.placedIds.indexOf(cardId) < 0) {
          state.placedIds.push(cardId);
        }
        state.lastPlacedId = cardId;
        saveState(state);

        activeReveal = null;
        delete slotEl.dataset.dropPhase;

        renderAll();

        // Check Period Seal + 2-beat Constellation Ripple guard (Seal t=0, Ripple +900ms; else +200ms)
        var sealFired = checkAndTriggerPeriodSeal(cardId);
        setTimeout(function () {
          triggerConstellationRipple(cardId);
        }, sealFired ? 900 : 200);

        // Finale auto-glide on #51 (1-1) & #52 (7-8) + #52 Completion Modal
        var nextInHand = getInHandIds();
        if (nextInHand.length && (nextInHand[0] === '1-1' || nextInHand[0] === '7-8')) {
          setTimeout(function () { glideToSlot(nextInHand[0]); }, reduceMotion() ? 0 : 250);
        }
        if (state.placedIds.length === 52 && completion52Ov) {
          setTimeout(function () { completion52Ov.hidden = false; syncOverlayChrome(); }, reduceMotion() ? 80 : 900);
        }

        // Card 2 callback auto-glide ONLY if player hasn't scrolled or dragged
        if (state.placedIds.length === 1 && !playerScrolledOrDragged && nextInHand.length === 1 && nextInHand[0] === '4-3') {
          card2CallbackTimer = setTimeout(function () {
            if (!playerScrolledOrDragged) glideToSlot('4-3');
          }, 3200);
        }

        flushPendingSyncIfIdle();
      })();
    }
  }

  /* ---------------- Pointer Drag & pointercancel Recovery (Q5, Q6, Q31) ---------------- */
  function setupHandDrag() {
    if (!handStack) return;

    function cleanupDrag() {
      if (!activeDrag) return;
      if (activeDrag.ghostEl && activeDrag.ghostEl.parentNode) {
        activeDrag.ghostEl.parentNode.removeChild(activeDrag.ghostEl);
      }
      if (activeDrag.touchMoveHandler) {
        window.removeEventListener('touchmove', activeDrag.touchMoveHandler, { passive: false });
      }
      document.body.classList.remove('is-dragging');
      document.querySelectorAll('.is-drop-hover').forEach(function (el) { el.classList.remove('is-drop-hover'); });
      activeDrag = null;
    }

    function isOverTargetSlot(cardId, clientX, clientY) {
      var slotEl = stretchesEl.querySelector('[data-card-id="' + cardId + '"]');
      if (!slotEl) return false;
      var r = slotEl.getBoundingClientRect();
      var pad = 36;
      return clientX >= r.left - pad && clientX <= r.right + pad && clientY >= r.top - pad && clientY <= r.bottom + pad;
    }

    var downState = null;

    handStack.addEventListener('pointerdown', function (e) {
      var inHand = getInHandIds();
      if (!inHand.length) return;
      var cardId = inHand[0];
      downState = {
        pointerId: e.pointerId,
        cardId: cardId,
        startX: e.clientX,
        startY: e.clientY,
        dragging: false
      };
      try { handStack.setPointerCapture(e.pointerId); } catch (err) {}
    });

    handStack.addEventListener('pointermove', function (e) {
      if (!downState || e.pointerId !== downState.pointerId) return;
      var dist = Math.hypot(e.clientX - downState.startX, e.clientY - downState.startY);
      if (!downState.dragging && dist >= 10) {
        downState.dragging = true;
        hidePlaceTutorial();
        cancelCard2Callback();
        if (window.ckEpicAudio) window.ckEpicAudio.play('pickup');
        document.body.classList.add('is-dragging');

        var touchMoveHandler = function (te) { te.preventDefault(); };
        window.addEventListener('touchmove', touchMoveHandler, { passive: false });

        var card = CARD_BY_ID[downState.cardId];
        var ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.innerHTML = '<img src="' + escHtml(card.back || card.reveal) + '" alt="">';
        ghost.style.left = e.clientX + 'px';
        ghost.style.top = e.clientY + 'px';
        document.body.appendChild(ghost);

        activeDrag = {
          cardId: downState.cardId,
          ghostEl: ghost,
          touchMoveHandler: touchMoveHandler
        };
      }
      if (downState.dragging && activeDrag && activeDrag.ghostEl) {
        activeDrag.ghostEl.style.left = e.clientX + 'px';
        activeDrag.ghostEl.style.top = e.clientY + 'px';
        var over = isOverTargetSlot(downState.cardId, e.clientX, e.clientY);
        var slotEl = stretchesEl.querySelector('[data-card-id="' + downState.cardId + '"]');
        if (slotEl) slotEl.classList.toggle('is-drop-hover', over);
      }
    });

    handStack.addEventListener('pointerup', function (e) {
      if (!downState || e.pointerId !== downState.pointerId) return;
      var st = downState;
      downState = null;

      if (!st.dragging) {
        // Strictly <10px tap -> open red-back zoom overlay (NEVER tap-to-place!)
        openZoom(st.cardId, { isRedBack: true });
        return;
      }

      var over = isOverTargetSlot(st.cardId, e.clientX, e.clientY);
      if (over) {
        cleanupDrag();
        handleCardDrop(st.cardId);
      } else {
        // Off-target drop: spring back ~220ms
        var ghost = activeDrag && activeDrag.ghostEl;
        var tmh = activeDrag && activeDrag.touchMoveHandler;
        if (tmh) window.removeEventListener('touchmove', tmh, { passive: false });
        document.body.classList.remove('is-dragging');
        document.querySelectorAll('.is-drop-hover').forEach(function (el) { el.classList.remove('is-drop-hover'); });
        if (ghost) {
          var hr = handStack.getBoundingClientRect();
          ghost.classList.add('is-spring-back');
          ghost.style.left = (hr.left + hr.width / 2) + 'px';
          ghost.style.top = (hr.top + hr.height / 2) + 'px';
          setTimeout(function () {
            if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
            activeDrag = null;
            flushPendingSyncIfIdle();
          }, reduceMotion() ? 0 : 220);
        } else {
          activeDrag = null;
          flushPendingSyncIfIdle();
        }
      }
    });

    handStack.addEventListener('pointercancel', function () {
      downState = null;
      cleanupDrag();
      flushPendingSyncIfIdle();
    });

    // Keyboard accessibility: Enter/Space opens red-back zoom
    handStack.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        var inHand = getInHandIds();
        if (inHand.length) openZoom(inHand[0], { isRedBack: true });
      }
    });
  }

  /* ---------------- Zoom Overlay (B.6 / Q8) ---------------- */
  function openZoom(cardId, opts) {
    opts = opts || {};
    var card = CARD_BY_ID[cardId];
    if (!card || !zoomOv) return;
    currentZoomCardId = cardId;
    zoomImg.src = opts.isRedBack ? (card.back || card.reveal) : card.front;
    zoomImg.alt = opts.isRedBack ? (card.title + ' (card back)') : card.title;

    var slotEl = stretchesEl.querySelector('[data-card-id="' + cardId + '"]');
    var offScreen = opts.isRedBack && slotEl && !isElementInViewport(slotEl);
    if (zoomGoToSlotBtn) zoomGoToSlotBtn.hidden = !offScreen;
    if (zoomCap) {
      zoomCap.textContent = opts.isRedBack ? '' : (card.title + ' · ' + card.verse);
      zoomCap.hidden = !!opts.isRedBack;
    }
    zoomOv.hidden = false;
    zoomOpenedAt = performance.now();
    syncOverlayChrome();
  }

  function closeZoom() {
    if (!zoomOv) return;
    zoomOv.hidden = true;
    currentZoomCardId = null;
    syncOverlayChrome();
  }

  /* ---------------- Discovery & Milestone Launches + Returns (Q11–Q20) ---------------- */
  function openDiscovery() {
    var targetId = getNextUnownedId();
    if (!targetId) return;
    if (!state.discIntroSeen && discIntroOv) {
      state.discIntroSeen = true;
      saveState(state);
      discIntroOv.hidden = false;
      return;
    }
    launchDiscoveryIframe(targetId);
  }

  function launchDiscoveryIframe(targetId) {
    if (!discHost || !discIframe) return;
    if (discBackScroll) {
      discBackScroll.textContent = D.UI_COPY.discoveryReturnCta;
      discBackScroll.hidden = false;
    }
    discIframe.src = '../discovery/?journey=1&target=' + encodeURIComponent(targetId);
    discHost.hidden = false;
  }

  function checkMilestoneForCollectionChange(prevCount, nextCount, newCardId) {
    var triggered = D.MILESTONES.find(function (m) {
      return m.mandatory && prevCount < m.cards && nextCount >= m.cards && state.celebratedMilestones.indexOf(m.id) < 0;
    });
    if (!triggered) return false;
    state.pendingMilestone = { id: triggered.id, cardId: newCardId || triggered.cardId, completed: false };
    saveState(state);
    openMilestoneTransition(triggered);
    return true;
  }

  function openMilestoneTransition(m) {
    if (!gameTransOv) return;
    gameTransTitle.textContent = m.title;
    gameTransCopy.textContent = m.bridgeCopy || m.howTo;
    gameTransOv.dataset.milestoneId = m.id;
    gameTransOv.hidden = false;
  }

  function launchMilestoneHost(m) {
    if (!gameHost || !gameIframe) return;
    activeMilestoneHost = m;
    gameHostLabel.textContent = m.title + ' · Free Play';
    if (stopFirstPlayBtn) {
      stopFirstPlayBtn.hidden = true;
      stopFirstPlayBtn.textContent = 'Skip for now';
    }
    var cardId = (state.pendingMilestone && state.pendingMilestone.cardId) || m.cardId;
    gameIframe.src = m.url + '?journey=1&milestone=' + encodeURIComponent(m.id) + '&card=' + encodeURIComponent(cardId);
    gameHost.hidden = false;

    clearTimeout(milestoneFallbackTimer);
    milestoneFallbackTimer = setTimeout(function () {
      if (activeMilestoneHost && stopFirstPlayBtn) stopFirstPlayBtn.hidden = false;
    }, 8000);
  }

  function handleJourneyReturn(rec) {
    if (!rec || typeof rec !== 'object') return;
    clearTimeout(milestoneFallbackTimer);
    activeMilestoneHost = null;
    if (discHost) { discHost.hidden = true; discIframe.src = 'about:blank'; }
    if (gameHost) { gameHost.hidden = true; gameIframe.src = 'about:blank'; }
    if (gameTransOv) gameTransOv.hidden = true;

    var prevCount = ownedIds.length;
    var cardId = rec.cardId;
    if (cardId && CARD_BY_ID[cardId] && ownedIds.indexOf(cardId) < 0) {
      ownedIds = writeOwnedIds(ownedIds.concat([cardId]));
    } else {
      ownedIds = readOwnedIds();
    }
    var nextCount = ownedIds.length;

    if (rec.kind === 'milestone') {
      var mid = rec.id || (state.pendingMilestone && state.pendingMilestone.id);
      if (mid && state.celebratedMilestones.indexOf(mid) < 0) {
        state.celebratedMilestones.push(mid);
      }
      state.pendingMilestone = null;
      saveState(state);
      renderAll({ shimmerTop: true });
      var inHand = getInHandIds();
      if (inHand.length) glideToSlot(inHand[0], { anchorRatio: 0.42 });
      return;
    }

    // Discovery return: check if this unlock crosses a mandatory milestone threshold
    if (checkMilestoneForCollectionChange(prevCount, nextCount, cardId)) {
      renderAll();
      return;
    }

    renderAll({ shimmerTop: true });
    var topHand = getInHandIds();
    if (topHand.length) glideToSlot(topHand[0], { anchorRatio: 0.42 });
  }

  function processPendingReturnRecord() {
    var rec = S.consumeReturn();
    if (rec) handleJourneyReturn(rec);
  }

  /* ---------------- Same-Origin postMessage & Cross-Tab Sync (Q13, Q30) ---------------- */
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin) return;
    var data = e.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'cotk-journey-cta-shown') {
      if (discBackScroll) discBackScroll.hidden = true;
      return;
    }
    if (data.type === 'cotk-milestone-ready') {
      clearTimeout(milestoneFallbackTimer);
      if (stopFirstPlayBtn) stopFirstPlayBtn.hidden = true;
      return;
    }
    if (data.type === 'cotk-journey-return') {
      // Deduplicate against storage record so both channels together produce exactly 1 transition
      var rec = S.consumeReturn() || data.payload || data;
      handleJourneyReturn(rec);
    }
  });

  function mergeIncomingState(incomingRaw) {
    if (!incomingRaw) return;
    var parsed = typeof incomingRaw === 'string' ? (function () { try { return JSON.parse(incomingRaw); } catch (e) { return null; } })() : incomingRaw;
    if (!parsed || typeof parsed !== 'object') return;
    if (window.ckStore && typeof window.ckStore.mergeJourney === 'function') {
      state = window.ckStore.mergeJourney(state, parsed);
    } else {
      state.placedIds = uniq(state.placedIds.concat(parsed.placedIds || []));
    }
    ownedIds = readOwnedIds();
    saveState(state);
    if (activeDrag !== null || activeReveal !== null) {
      pendingSyncRender = true;
      return;
    }
    renderAll();
  }

  window.addEventListener('storage', function (e) {
    if (!e) return;
    if (e.key === S.MUTE_KEY) {
      if (window.ckEpicAudio) window.ckEpicAudio.syncButton();
      return;
    }
    if (e.key === STATE_KEY && e.newValue) {
      mergeIncomingState(e.newValue);
    }
    if (e.key === UNLOCK_KEY) {
      ownedIds = readOwnedIds();
      if (activeDrag !== null || activeReveal !== null) {
        pendingSyncRender = true;
      } else {
        renderAll();
      }
    }
  });

  window.addEventListener('pageshow', function (e) {
    processPendingReturnRecord();
    if (e && e.persisted) {
      var latest = S.getJSON(STATE_KEY, null);
      if (latest) mergeIncomingState(latest);
    }
  });

  /* ---------------- Replay Journey (A.2 / Q21) ---------------- */
  function replayJourney() {
    state.replayEpoch = (state.replayEpoch || 0) + 1;
    state.placedIds = [];
    state.lastPlacedId = null;
    state.celebratedSeals = [];
    state.pendingMilestone = null;
    // Explicitly PRESERVE: celebratedMilestones, journalIds, journalShown, journalTutSeen, seenConstellations, termHandDismissed, discIntroSeen
    saveState(state);
    if (completion52Ov) completion52Ov.hidden = true;
    renderAll();
    var _sc = getScroller(); if (_sc) _sc.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); else window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
  }

  /* ---------------- Wire UI Events ---------------- */
  function wireEvents() {
    if (stretchesEl) {
      stretchesEl.addEventListener('click', function (e) {
        var termBtn = e.target.closest('[data-popover-id]');
        if (termBtn) {
          openPopover(termBtn.dataset.popoverId, termBtn);
          return;
        }
        var zBtn = e.target.closest('[data-zoom-card]');
        if (zBtn) {
          openZoom(zBtn.dataset.zoomCard, { isRedBack: false });
        }
      });
    }

    if (discPopClose) discPopClose.addEventListener('click', closePopover);
    if (journalTutOk) journalTutOk.addEventListener('click', function () { journalTut.hidden = true; });
    if (journalBtn) journalBtn.addEventListener('click', function () {
      if (journalDrawer.hidden) openJournalDrawer();
      else closeJournalDrawer(true);
    });
    if (journalClose) journalClose.addEventListener('click', function () { closeJournalDrawer(true); });

    if (gamesBtn) gamesBtn.addEventListener('click', function () {
      if (journalDrawer && !journalDrawer.hidden) closeJournalDrawer(false);
      gamesDrawer.hidden = !gamesDrawer.hidden;
      gamesBtn.setAttribute('aria-expanded', gamesDrawer.hidden ? 'false' : 'true');
      if (gamesLockTip) gamesLockTip.hidden = true;
      syncOverlayChrome();
    });
    if (gamesClose) gamesClose.addEventListener('click', function () {
      gamesDrawer.hidden = true;
      gamesBtn.setAttribute('aria-expanded', 'false');
      syncOverlayChrome();
    });
    if (drawerBackdrop) drawerBackdrop.addEventListener('click', function () {
      if (journalDrawer && !journalDrawer.hidden) closeJournalDrawer(true);
      if (gamesDrawer && !gamesDrawer.hidden) {
        gamesDrawer.hidden = true;
        if (gamesBtn) gamesBtn.setAttribute('aria-expanded', 'false');
      }
      syncOverlayChrome();
    });

    if (unlockNextBtn) unlockNextBtn.addEventListener('click', openDiscovery);
    if (startDiscBtn) startDiscBtn.addEventListener('click', function () {
      discIntroOv.hidden = true;
      var t = getNextUnownedId();
      if (t) launchDiscoveryIframe(t);
    });
    if (discBackScroll) discBackScroll.addEventListener('click', function () {
      discHost.hidden = true;
      discIframe.src = 'about:blank';
      processPendingReturnRecord();
      renderAll();
    });

    if (gameTransGoBtn) gameTransGoBtn.addEventListener('click', function () {
      var mid = gameTransOv.dataset.milestoneId;
      var m = MILESTONE_BY_ID[mid];
      gameTransOv.hidden = true;
      if (m) launchMilestoneHost(m);
    });
    if (stopFirstPlayBtn) stopFirstPlayBtn.addEventListener('click', function () {
      var mid = activeMilestoneHost ? activeMilestoneHost.id : (state.pendingMilestone && state.pendingMilestone.id);
      var cid = state.pendingMilestone && state.pendingMilestone.cardId;
      handleJourneyReturn({ kind: 'milestone', id: mid, cardId: cid, completed: false, escaped: true, at: Date.now() });
    });

    if (zoomClose) zoomClose.addEventListener('click', closeZoom);
    // Luke t1799u: tap anywhere (the zoomed card, the dark backdrop or the x) closes the preview.
    // The "Go to slot" button keeps its own action.
    if (zoomOv) zoomOv.addEventListener('click', function (e) {
      // The tap that opened the preview also sends a click, which can land on the overlay
      // once it appears under the finger; ignore clicks in the first moments after opening.
      if (performance.now() - zoomOpenedAt < 350) return;
      if (zoomGoToSlotBtn && !zoomGoToSlotBtn.hidden && (e.target === zoomGoToSlotBtn || zoomGoToSlotBtn.contains(e.target))) return;
      closeZoom();
    });
    if (zoomGoToSlotBtn) zoomGoToSlotBtn.addEventListener('click', function () {
      var cid = currentZoomCardId;
      closeZoom();
      if (cid) glideToSlot(cid);
    });

    if (compPlayConquestBtn) compPlayConquestBtn.addEventListener('click', function () { window.location.href = '../conquest/'; });
    if (compRush52Btn) compRush52Btn.addEventListener('click', function () { window.location.href = '../timeline-rush/?size=52'; });
    if (compReadBeginningBtn) compReadBeginningBtn.addEventListener('click', function () {
      completion52Ov.hidden = true;
      glideToSlot('1-1', { anchorRatio: 0.15 });
    });
    if (compReplayBtn) compReplayBtn.addEventListener('click', replayJourney);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (zoomOv && !zoomOv.hidden) closeZoom();
        else if (discPopover && !discPopover.hidden) closePopover();
        else if (journalDrawer && !journalDrawer.hidden) closeJournalDrawer(true);
        else if (gamesDrawer && !gamesDrawer.hidden) gamesDrawer.hidden = true;
      }
    });

    // Under reduced motion, tap anywhere dismisses active caption
    document.addEventListener('pointerdown', function (e) {
      if (reduceMotion() && !e.target.closest('.ej-thread-caption')) {
        clearActiveCaptions();
      }
    }, { passive: true });
  }

  /* ---------------- Boot ---------------- */
  buildScrollDom();
  wireEvents();
  setupHandDrag();
  setupMinimapScrub();
  processPendingReturnRecord();
  renderAll();

  /* Opening hero + ~3.5s flyover (fresh players only): hand stays faded out until the
     scroll has settled with pulsing #2 (1-2) at ~svh*0.42 and #1's teaser clear above. */
  // 0.54 keeps the whole Period 1 header below the top bar (0.42 slices 'THE BEGINNING' under it on 390x844)
  var OPENING_ANCHOR = 0.54;
  function revealHandAfterOpening() {
    if (handTray) handTray.classList.remove('is-opening-wait');
    document.body.setAttribute('data-ej-opening', 'settled');
  }

  function scrollPosFor(cardId, anchorRatio) {
    var el = stretchesEl && stretchesEl.querySelector('[data-card-id="' + cardId + '"]');
    if (!el) return 0;
    var scroller = getScroller();
    if (scroller) {
      var sRect = scroller.getBoundingClientRect();
      var eRect = el.getBoundingClientRect();
      return Math.max(0, scroller.scrollTop + (eRect.top - sRect.top) - scroller.clientHeight * anchorRatio);
    }
    var vh = window.innerHeight || document.documentElement.clientHeight;
    return Math.max(0, window.scrollY + el.getBoundingClientRect().top - vh * anchorRatio);
  }

  function getScrollPos() {
    var scroller = getScroller();
    return scroller ? scroller.scrollTop : window.scrollY;
  }

  function setScrollPos(y) {
    var scroller = getScroller();
    if (scroller) scroller.scrollTop = y; else window.scrollTo(0, y);
  }

  function runOpeningFlyover(targetId) {
    document.body.setAttribute('data-ej-opening', 'flying');
    if (handTray) handTray.classList.remove('is-opening-wait');
    var finalTop = scrollPosFor(targetId, OPENING_ANCHOR);
    var done = false;
    var raf = 0;
    var interruptEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

    function finish() {
      if (done) return;
      done = true;
      if (raf) cancelAnimationFrame(raf);
      interruptEvents.forEach(function (t) { window.removeEventListener(t, onInterrupt, true); });
      glideToSlot(targetId, { anchorRatio: OPENING_ANCHOR, instant: true });
      // Fade the hand in only after the settled frame has painted
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          revealHandAfterOpening();
          showPlaceTutorial();
        });
      });
    }

    function onInterrupt() { finish(); }

    if (reduceMotion()) {
      setScrollPos(finalTop);
      finish();
      return;
    }

    setScrollPos(0);
    interruptEvents.forEach(function (t) { window.addEventListener(t, onInterrupt, { capture: true, passive: true }); });

    // Keyframes: hold on the welcome hero, fly down past the periods (scale of the scroll),
    // brief deceleration beat near 4-3, then glide back up and settle on #2.
    var farTop = scrollPosFor('4-3', 0.42);
    var frames = [
      { t: 0,    y: 0 },
      { t: 200,  y: 0 },
      { t: 2000, y: Math.max(farTop, finalTop) },
      { t: 2450, y: Math.max(farTop, finalTop) },
      { t: 3450, y: finalTop }
    ];
    function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
    var start = performance.now();
    function step(now) {
      if (done) return;
      var el = now - start;
      if (el >= 3500) { finish(); return; }
      for (var i = 0; i < frames.length - 1; i++) {
        var a = frames[i], b = frames[i + 1];
        if (el >= a.t && el <= b.t) {
          var k = b.t === a.t ? 1 : (el - a.t) / (b.t - a.t);
          setScrollPos(a.y + (b.y - a.y) * ease(k));
          break;
        }
      }
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
  }


  /* Luke t1788u: show how to navigate to, then place, the first card. Hand stays visible throughout. */
  var navCue = document.getElementById('ejNavCue');
  var placeCue = document.getElementById('ejPlaceCue');
  var guideHand = document.getElementById('ejGuideHand');
  var guideStep = null; // 'nav' | 'place' | null
  var guideRaf = 0;
  var TIP_X = 16 / 128;
  var TIP_Y = 114 / 128;

  function sheetPoint(clientX, clientY) {
    return { x: clientX, y: clientY };
  }

  function placeGuideHandAt(clientX, clientY) {
    if (!guideHand) return;
    var p = sheetPoint(clientX, clientY);
    var w = guideHand.offsetWidth || 54;
    var h = guideHand.offsetHeight || 54;
    guideHand.style.left = (p.x - TIP_X * w) + 'px';
    guideHand.style.top = (p.y - TIP_Y * h) + 'px';
  }

  function pulseMinimapForFirstSlot(on) {
    if (!minimapEl) return;
    Array.prototype.forEach.call(minimapEl.children, function (dot) {
      dot.classList.toggle('is-nav-pulse', !!on && dot.dataset.mmCard === '1-2');
    });
  }

  function positionNavHand() {
    if (guideStep !== 'nav' || !introBeginBtn || introBeginBtn.hidden) return;
    var br = introBeginBtn.getBoundingClientRect();
    if (!br.width) return;
    guideHand.hidden = false;
    guideHand.classList.remove('is-tap');
    guideHand.classList.remove('is-drag-demo');
    placeGuideHandAt(br.left + br.width / 2, br.top + br.height / 2 + 8);
  }

  function slotElFor(id) {
    return stretchesEl && stretchesEl.querySelector('[data-card-id="' + id + '"] .card-slot, [data-card-id="' + id + '"]');
  }

  function positionPlaceCue() {
    if (guideStep !== 'place' || !placeCue) return;
    var slot = stretchesEl.querySelector('[data-card-id="1-2"]');
    if (!slot) return;
    var sheet = document.getElementById('scrollSheet');
    var sr = sheet.getBoundingClientRect();
    var card = slot.querySelector('.card-slot') || slot;
    var r = slot.getBoundingClientRect();
    var cr = card.getBoundingClientRect();
    placeCue.hidden = false;
    var left = (cr.right - sr.left) + 8;
    var top = (r.top - sr.top) + Math.max(8, (r.height - placeCue.offsetHeight) / 2);
    var maxLeft = (sr.width - placeCue.offsetWidth - 36);
    if (left > maxLeft) left = Math.max(12, maxLeft);
    placeCue.style.left = left + 'px';
    placeCue.style.top = top + 'px';
  }

  function animatePlaceHand(now) {
    if (guideStep !== 'place' || !guideHand) return;
    var card = handCard || handStack;
    var slot = stretchesEl.querySelector('[data-card-id="1-2"] .card-slot') || stretchesEl.querySelector('[data-card-id="1-2"]');
    if (!card || !slot || card.hidden) {
      guideRaf = requestAnimationFrame(animatePlaceHand);
      return;
    }
    var cr = card.getBoundingClientRect();
    var sr = slot.getBoundingClientRect();
    var from = { x: cr.left + cr.width / 2, y: cr.top + cr.height / 2 };
    var to = { x: sr.left + sr.width / 2, y: sr.top + sr.height / 2 };
    // If the player scrolls slot #2 off screen, keep the guide hand resting on the card
    // in hand instead of letting it follow the slot off the top or bottom of the screen.
    var slotOnScreen = sr.bottom > 60 && sr.top < (window.innerHeight || document.documentElement.clientHeight) - 20;
    if (!slotOnScreen) to = from;
    guideHand.hidden = false;
    if (reduceMotion()) {
      guideHand.classList.remove('is-tap');
      placeGuideHandAt(from.x, from.y);
      return;
    }
    guideHand.classList.remove('is-tap');
    var cycle = 2800;
    var t = (now % cycle) / cycle;
    var k;
    if (t < 0.18) k = 0;
    else if (t < 0.72) {
      var u = (t - 0.18) / 0.54;
      k = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    } else if (t < 0.86) k = 1;
    else k = 1 - (t - 0.86) / 0.14;
    placeGuideHandAt(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k);
    guideRaf = requestAnimationFrame(animatePlaceHand);
  }

  function showNavTutorial() {
    if (state.placedIds.length >= 1) return;
    guideStep = 'nav';
    if (navCue) navCue.hidden = false;
    document.body.classList.add('ej-guide-active');
    if (placeCue) placeCue.hidden = true;
    pulseMinimapForFirstSlot(true);
    positionNavHand();
    requestAnimationFrame(positionNavHand);
  }

  function hideNavTutorial() {
    if (navCue) navCue.hidden = true;
    pulseMinimapForFirstSlot(false);
    if (guideStep === 'nav') {
      guideStep = null;
      if (guideHand) guideHand.hidden = true;
    }
  }

  function showPlaceTutorial() {
    if (state.placedIds.length >= 1) return;
    hideNavTutorial();
    guideStep = 'place';
    if (placeCue) placeCue.hidden = false;
    document.body.classList.add('ej-guide-active');
    positionPlaceCue();
    if (guideRaf) cancelAnimationFrame(guideRaf);
    guideRaf = requestAnimationFrame(animatePlaceHand);
  }

  function hidePlaceTutorial() {
    if (guideStep === 'place') guideStep = null;
    document.body.classList.remove('ej-guide-active');
    if (placeCue) placeCue.hidden = true;
    if (guideHand && guideStep !== 'nav') guideHand.hidden = true;
    if (guideRaf) { cancelAnimationFrame(guideRaf); guideRaf = 0; }
  }

  function syncGuideOnScroll() {
    if (guideStep === 'nav') positionNavHand();
    if (guideStep === 'place') positionPlaceCue();
  }
  var guideScroller = getScroller();
  if (guideScroller) guideScroller.addEventListener('scroll', syncGuideOnScroll, { passive: true });
  window.addEventListener('resize', syncGuideOnScroll);

  // Returning-player resume vs fresh player landing
  var introBeginBtn = document.getElementById('introBeginBtn');
  var introBeginWrap = document.getElementById('introBeginWrap');
  function hideIntroBegin() {
    if (introBeginWrap) introBeginWrap.hidden = true;
    if (introBeginBtn) introBeginBtn.hidden = true;
  }
  var bootHand = getInHandIds();
  if (state.placedIds.length >= 1) {
    hideIntroBegin();
    revealHandAfterOpening();

    var resumeId = bootHand.length ? bootHand[0] : state.lastPlacedId;
    if (resumeId) setTimeout(function () { glideToSlot(resumeId, { anchorRatio: 0.42, instant: true }); }, 40);
  } else if (bootHand.length) {
    // Hold cleanly on the opening parchment welcome hero until the player taps Begin (or scrolls manually).
    // Luke t1788u: the hand stays visible from this first screen.
    document.body.setAttribute('data-ej-opening', 'waiting');
    if (handTray) handTray.classList.remove('is-opening-wait');
    setScrollPos(0);
    showNavTutorial();
    var introStarted = false;
    // The timeline scrolls inside #scrollShell (body itself never scrolls), so watch that
    // scroller as well as the window; otherwise a manual scroll never ends the Begin step.
    var waitShell = document.getElementById('scrollShell');
    function onManualScrollWait() {
      if (introStarted) return;
      var sy = getScrollPos();
      if (sy > 80) {
        introStarted = true;
        window.removeEventListener('scroll', onManualScrollWait);
        if (waitShell) waitShell.removeEventListener('scroll', onManualScrollWait);
        hideIntroBegin();
        hideNavTutorial();
        revealHandAfterOpening();
        showPlaceTutorial();
      }
    }
    window.addEventListener('scroll', onManualScrollWait, { passive: true });
    if (waitShell) waitShell.addEventListener('scroll', onManualScrollWait, { passive: true });
    if (introBeginBtn) {
      introBeginBtn.addEventListener('click', function () {
        if (introStarted) return;
        introStarted = true;
        window.removeEventListener('scroll', onManualScrollWait);
        if (waitShell) waitShell.removeEventListener('scroll', onManualScrollWait);
        hideIntroBegin();
        hideNavTutorial();
        if (window.ckEpicAudio && window.ckEpicAudio.playTap) window.ckEpicAudio.playTap();
        runOpeningFlyover(bootHand[0]);
      });
    } else {
      runOpeningFlyover(bootHand[0]);
    }
  } else {
    hideIntroBegin();
    revealHandAfterOpening();
  }


  if (typeof MutationObserver !== 'undefined') {
    var ovObs = new MutationObserver(syncOverlayChrome);
    [discPopover, journalDrawer, gamesDrawer, discIntroOv, gameTransOv, gameHost, discHost, completion52Ov, zoomOv].forEach(function (el) {
      if (el) ovObs.observe(el, { attributes: true, attributeFilter: ['hidden'] });
    });
  }

  // Expose API for QA & debugging
  window.ckEpicJourney = {
    getState: function () { return state; },
    getOwnedIds: function () { return ownedIds.slice(); },
    getInHandIds: getInHandIds,
    isDragging: function () { return activeDrag !== null; },
    isRevealing: function () { return activeReveal !== null; },
    hasPendingSyncRender: function () { return pendingSyncRender; },
    dropCard: handleCardDrop,
    openZoom: openZoom,
    closeZoom: closeZoom,
    openJournal: openJournalDrawer,
    replayJourney: replayJourney,
    glideToSlot: glideToSlot,
    triggerRipple: triggerConstellationRipple,
    triggerSeal: checkAndTriggerPeriodSeal,
    openMilestoneForTest: function (id) {
      var m = MILESTONE_BY_ID[id];
      if (m) launchMilestoneHost(m);
    }
  };
})();
