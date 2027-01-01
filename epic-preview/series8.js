/* Chronicles of the Kingdom — Epic Journey Series 8 Playable Prototype
   8-2 Wide Panoramic Scroll + 8-7 Inverted Dark-Pocket Luminous Ivory Text Reveal
   Preview-only build for cotk-epic-preview */
(function () {
  // TESTING CONTROLS (Luke t1998u/t1999u): Settings -> Testing Controls (Deal random card + Reset progress)
  // is shown ONLY to signed-in tester accounts in this allowlist. Add/remove tester Wix member IDs here.
  const TESTER_MEMBER_IDS = [
    'a08c2cf1-3323-414a-8830-35b11188c80a', // Luke
    'bf4a5064-3f3a-4a82-8e74-81f8d40aec16', // Emily
    '6872ab51-89d7-4422-9cd7-90c2fbf3e130'  // Emma
  ];
  const CK_GAME_API = 'https://cotk-game-api.chronicles-kingdom.workers.dev';
  let testerControlsAllowed = false;

  'use strict';

  const V2_QUERY = new URLSearchParams(window.location.search);
  const V2 = V2_QUERY.get('v2') === '1';
  const V2_LABELS = V2 && V2_QUERY.get('labels') === '1';
  const V2_CELLS = V2 && V2_QUERY.get('cells') === '1';
  const V2_PAINT = V2 && V2_QUERY.get('paint') === '1';
  // v2 defaults to Luke's chosen A marks when no paint option is given.
  const V2_AB = !V2 ? '' : (!V2_QUERY.has('paint') ? 'a' :
    ((V2_QUERY.get('paint') === 'a' || V2_QUERY.get('paint') === 'b') ? V2_QUERY.get('paint') : ''));
  const V2_AB_READY = { a: true, b: true }; // Oholiab A cutouts and B cluster masks
  const DATA = window.CK_EPIC_JOURNEY_DATA;
  const TRANS = window.CK_EPIC_TRANSLATIONS || {};
  if (!DATA || !DATA.CARDS) {
    console.error('Missing CK_EPIC_JOURNEY_DATA');
    return;
  }

  // ==================== WORLD GEOMETRY (8-2 WIDE PANORAMIC SCROLL) ====================
  let WORLD_W = 22800; // v9-2m: recomputed by the Card Spacing toggle
  const WORLD_H = 5800;

  // Series 14: 1-line swappable asset base (Workers Static Assets / R2 / GitHub Pages)
  const ASSET_BASE = './art';
  const BEAT_PLATES = [
    {
      id: 'beat-01-02',
      x: 540,
      y: 640,
      w: 3060,
      h: 3260,
      files: {
        hybrid: 'beat-01-02-hybrid-10-4.webp?v=9-3y',
        sepia: 'beat-01-02-sepia-10-2.webp?v=9-3y',
        dark: 'beat-01-02-nocturnal-option-b.webp?v=9-3y'
      }
    }
  ];
  const OVERVIEW_MOSAICS = {
    hybrid: 'overview-hybrid-10-4.v1.webp',
    sepia: 'overview-sepia-10-2.v1.webp',
    dark: 'overview-dark-option-b.v1.webp'
  };
  const SCROLL_LEFT = 540;
  let SCROLL_RIGHT = 22260; // v9-2m: recomputed by the Card Spacing toggle
  const SCROLL_TOP = 340;
  const SCROLL_BOTTOM = 5460;
  const SLOT_X0 = 1200;
  let SLOT_DX = 400; // 51 * 400 = 20400 -> slot 52 at x = 21600 (v9-2m: Card Spacing toggle)
  const CENTER_Y = 2780;
  const AMP_Y = 1480;

  const MILESTONE_SLOTS = new Set([6, 10, 18, 30, 52]);
  const MILESTONE_NAMES = {
    6: 'Before or After',
    10: 'Period Catch',
    18: 'Timeline Sort',
    30: 'Timeline Rush',
    52: 'Conquest'
  };

  // Qohelet's 14 Narrative Beats emotional curve (-1 trough to +1 summit)
  const Y_NORMS = [
    0.72, 0.76,                          // Beat 1: Creation & Eden (#1-2)
    0.50, 0.18, -0.14, -0.38,            // Beat 2: Rebellion (#3-6)
    -0.30, -0.08, 0.14, 0.34,            // Beat 3: Patriarchs (#7-10)
    0.46, 0.60, 0.68, 0.62,              // Beat 4: Rescue & Sinai (#11-14)
    0.34, 0.38,                          // Beat 5: Wilderness & Jordan (#15-16)
    0.22, 0.06, 0.00, 0.18, 0.34,        // Beat 6: Judges/Ruth/Samuel (#17-21)
    0.50, 0.70, 0.84, 0.84,              // Beat 7: Kingdom & Temple (#22-25)
    0.56, 0.20, -0.18,                   // Beat 8: Fracture & Assyria (#26-28)
    -0.54, -0.80, -0.92, -0.86,          // Beat 9: Fall & Babylon Exile (#29-32)
    -0.60, -0.30, -0.02, 0.20,           // Beat 10: Return & Rebuilding (#33-36)
    0.38, 0.54, 0.68, 0.80,              // Beat 11: The King Arrives (#37-40)
    0.88, 0.96, 1.00, 0.92,              // Beat 12: Cross, Res., Asc. (#41-44)
    0.72, 0.54, 0.46, 0.50, 0.58,        // Beat 13: Spirit & Nations (#45-49)
    0.66, 0.72, 0.76                     // Beat 14: New Creation (#50-52)
  ];

  // Organic per-card vertical wiggle (never a ruler-straight diagonal)
  const STAGGER = [
    48, -42, 54, -46, 42, -52, 46, -40, 52, -46,
    40, -52, 46, -40, 52, -46,
    40, -52, 46, -40, 52,
    -46, 40, -52, 46, -40, 52, -40,
    46, -52, 40, -46, 52, -40, 46, -40,
    52, -46, 40, -52, 46, -40, 52, -46,
    40, -52, 46, -40, 52, -40, 46, -52
  ];

  function smoothVals(vals, passes) {
    let v = vals.slice();
    for (let p = 0; p < passes; p++) {
      const n = v.slice();
      for (let i = 1; i < v.length - 1; i++) {
        n[i] = 0.22 * v[i - 1] + 0.56 * v[i] + 0.22 * v[i + 1];
      }
      v = n;
    }
    return v;
  }

  const Y_BEAT = smoothVals(Y_NORMS, 3);

  // v9-1h: Workshop 1 signed-off 52-card elevation curve (Ezra, Qohelet, Oholiab; Luke t1978u/t1982u).
  // 0..100, higher = nearer the top of the scroll. #52 = 100 summit, #1/#2 = 92, #5 = 10 deepest trough.
  const ELEVATIONS = [
    92, 92, 58, 30, 10, 17, 34, 42, 35, 44,
    48, 58, 52, 65, 36, 56, 60, 44, 34, 46,
    52, 50, 62, 70, 72, 46, 42, 26, 20, 15,
    24, 28, 42, 50, 46, 54, 76, 78, 73, 79,
    81, 72, 82, 84, 84, 74, 80, 82, 83, 81,
    86, 100
  ];
  const SPLINE_DIPS = [
    { betweenSlots: [10, 11], troughElevation: 29, dxMultiplier: 1.0 },
    { betweenSlots: [42, 43], troughElevation: 53, dxMultiplier: 1.45 }
  ];
  // Map 0..100 onto the existing vertical band (CENTER_Y +/- AMP_Y = 1300..4260), no per-card stagger.
  function elevationToY(e) {
    return Math.round((CENTER_Y + AMP_Y) - (e / 100) * (2 * AMP_Y));
  }
  const CARDS_BY_ID = new Map();
  const CARDS_BY_SLOT = new Map();
  const SLOTS = [];

  const sortedCards = DATA.CARDS.slice().sort((a, b) => a.slotNum - b.slotNum);
  sortedCards.forEach((card, idx) => {
    const x = SLOT_X0 + idx * SLOT_DX;
    const y = elevationToY(ELEVATIONS[card.slotNum - 1]);
    const slot = { idx, slotNum: card.slotNum, x, y, card };
    SLOTS.push(slot);
    CARDS_BY_ID.set(card.id, slot);
    CARDS_BY_SLOT.set(card.slotNum, slot);
  });

  const PERIODS = DATA.PERIODS || [];
  const PERIOD_BY_NUM = new Map(PERIODS.map(p => [p.num, p]));

  // ==================== v9-2m MAP RETHINK LIVE TOGGLES (SPI-231, Luke t2038u) ====================
  // Card Spacing / Connecting Path / Old Floating Stickers. Defaults: breath, caravan, off.
  // URL params (?spacing=breath|uniform|wide, ?path=caravan|ribbon|straight, ?stickers=off|on) win
  // over localStorage (epic_spacing, epic_path_style, epic_old_stickers) and are saved to it.
  const MAP_TOGGLE_DEFAULTS = { spacing: 'breath', path: 'caravan', stickers: 'off', map: 'new', seal: 'on' };
  const MAP_TOGGLE_ALLOWED = { spacing: ['breath', 'uniform', 'wide'], path: ['caravan', 'ribbon', 'straight'], stickers: ['off', 'on'], map: ['new', 'heroes', 'current'], seal: ['on', 'off'] };
  const MAP_TOGGLE_KEYS = { spacing: 'epic_spacing', path: 'epic_path_style', stickers: 'epic_old_stickers', map: 'epic_map', seal: 'epic_four_winds_seal' };
  const MAP_TOGGLE_URL = { spacing: 'spacing', path: 'path', stickers: 'stickers', map: 'map', seal: 'seal' };
  const mapToggles = { spacing: 'breath', path: 'caravan', stickers: 'off', map: 'new', seal: 'on' };
  (function readMapToggles() {
    let q = null;
    try { q = new URLSearchParams(window.location.search); } catch (e) {}
    ['spacing', 'path', 'stickers', 'map', 'seal'].forEach(function (k) {
      let v = null;
      try { v = localStorage.getItem(MAP_TOGGLE_KEYS[k]); } catch (e) {}
      // v9-2p: the old Period 1 Map choice (epic_p1_map / ?p1map=) carries over to the global Map toggle.
      if (k === 'map' && !(v && MAP_TOGGLE_ALLOWED[k].indexOf(v) >= 0)) {
        try { v = localStorage.getItem('epic_p1_map'); } catch (e) {}
      }
      if (v && MAP_TOGGLE_ALLOWED[k].indexOf(v) >= 0) mapToggles[k] = v;
      let u = q ? q.get(MAP_TOGGLE_URL[k]) : null;
      if (k === 'map' && !(u && MAP_TOGGLE_ALLOWED[k].indexOf(u) >= 0) && q) u = q.get('p1map');
      if (u && MAP_TOGGLE_ALLOWED[k].indexOf(u) >= 0) {
        mapToggles[k] = u;
        if (!V2) { try { localStorage.setItem(MAP_TOGGLE_KEYS[k], u); } catch (e) {} }
      }
    });
    if (V2) {
      // Opt-in mode is isolated from the saved default map preferences.
      mapToggles.spacing = 'uniform';
      mapToggles.map = 'new';
      mapToggles.stickers = 'off';
      return;
    }
    // v9-2p: the New Two-Layer strips are painted for Tight + Period Breath (315/+70) only.
    if (mapToggles.spacing !== 'breath' && (mapToggles.map === 'new' || mapToggles.map === 'heroes')) mapToggles.map = 'current';
  })();

  const BASE_SLOT_DX = 400;          // the locked 52-card layout the current map art was painted for
  const PERIOD_BREATH_PX = 70;
  const PERIOD_BOUNDARY_AFTER = [10, 16, 21, 28, 36, 44]; // left slot of each Period crossing
  const SCROLL_RIGHT_MARGIN = 22260 - (SLOT_X0 + 51 * BASE_SLOT_DX); // 660
  const WORLD_RIGHT_MARGIN = 22800 - 22260;                          // 540
  let lightRadiusWorld = 580;        // placed-card light pool radius (world px); 460 in the 315 modes

  function oldSlotX(slotNum) { return SLOT_X0 + (slotNum - 1) * BASE_SLOT_DX; }
  function slotXFor(mode, idx) {
    if (V2) return SLOT_X0 + idx * 315;
    if (mode === 'wide') return SLOT_X0 + idx * BASE_SLOT_DX;
    let x = SLOT_X0 + idx * 315;
    if (mode === 'breath') {
      for (let b = 0; b < PERIOD_BOUNDARY_AFTER.length; b++) if (idx + 1 > PERIOD_BOUNDARY_AFTER[b]) x += PERIOD_BREATH_PX;
    }
    return x;
  }
  // Map an x painted for the 400 grid onto the current spacing: piecewise-linear between slot
  // centres (so every landmark stays beside its own card), identity left of #1, rigid shift right of #52.
  function mapArtX(x) {
    if (SLOT_DX === BASE_SLOT_DX && mapToggles.spacing !== 'breath') return x;
    const x1 = oldSlotX(1), x52 = oldSlotX(52);
    if (x <= x1) return x;
    if (x >= x52) return SLOTS[51].x + (x - x52);
    let i = Math.floor((x - x1) / BASE_SLOT_DX);
    if (i > 50) i = 50;
    const f = (x - (x1 + i * BASE_SLOT_DX)) / BASE_SLOT_DX;
    return SLOTS[i].x + f * (SLOTS[i + 1].x - SLOTS[i].x);
  }
  function unmapArtX(x) {
    if (SLOT_DX === BASE_SLOT_DX && mapToggles.spacing !== 'breath') return x;
    const x1 = oldSlotX(1);
    if (x <= x1) return x;
    if (x >= SLOTS[51].x) return oldSlotX(52) + (x - SLOTS[51].x);
    let i = 0;
    while (i < 50 && SLOTS[i + 1].x < x) i++;
    const span = SLOTS[i + 1].x - SLOTS[i].x;
    const f = span > 0 ? (x - SLOTS[i].x) / span : 0;
    return oldSlotX(i + 1) + f * BASE_SLOT_DX;
  }
  function applySpacingLayout(mode) {
    if (V2) mode = 'uniform';
    SLOT_DX = mode === 'wide' ? BASE_SLOT_DX : 315;
    SLOTS.forEach(function (slot) { slot.x = slotXFor(mode, slot.idx); });
    const lastX = SLOTS[SLOTS.length - 1].x;
    SCROLL_RIGHT = Math.round(lastX + SCROLL_RIGHT_MARGIN);
    WORLD_W = Math.round(SCROLL_RIGHT + WORLD_RIGHT_MARGIN);
    lightRadiusWorld = mode === 'wide' ? 580 : 460;
  }
  applySpacingLayout(mapToggles.spacing);

  // Living-map art: keep the painted (400-grid) box and derive the drawn box from the current spacing.
  function refreshLivingArtLayout() {
    function upd(it) {
      if (it.ox == null) { it.ox = it.x; it.ow = it.w; }
      const a = mapArtX(it.ox), b = mapArtX(it.ox + it.ow);
      it.x = a; it.w = Math.max(1, b - a);
    }
    livingMap.tiles.forEach(upd);
    livingMap.stamps.forEach(upd);
    livingMap.tiles.sort(function (a, b) { return a.x - b.x; });
  }
  // Draw an image whose box was painted on the 400 grid, slicing at slot centres so each slice
  // follows the local spacing (uniform 315/400 inside Periods, wider across a Period breath).
  function drawArtMapped(ctx, img, x, y, w, h, sx, sy, sw, sh) {
    const hasSrc = sx !== undefined;
    if (mapToggles.spacing === 'wide' || !img) {
      if (hasSrc) ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h); else ctx.drawImage(img, x, y, w, h);
      return;
    }
    const cuts = [x];
    for (let n = 1; n <= 52; n++) {
      const cx = oldSlotX(n);
      if (cx > x + 0.5 && cx < x + w - 0.5) cuts.push(cx);
    }
    cuts.push(x + w);
    const iw = hasSrc ? sw : (img.naturalWidth || img.width);
    const ix = hasSrc ? sx : 0;
    for (let i = 0; i < cuts.length - 1; i++) {
      const a = cuts[i], b = cuts[i + 1];
      const da = mapArtX(a), db = mapArtX(b);
      const srcX = ix + (a - x) / w * iw;
      const srcW = (b - a) / w * iw;
      // tiny overlap hides hairline seams between slices
      if (hasSrc) ctx.drawImage(img, srcX, sy, srcW, sh, da, y, (db - da) + 0.6, h);
      else ctx.drawImage(img, srcX, 0, srcW, img.naturalHeight || img.height, da, y, (db - da) + 0.6, h);
    }
  }

  // ==================== PERSISTENT PREVIEW STATE (v9-1: 4-STATE LAB + LIVING MAP) ====================
  const STATE_KEY = V2 ? 'ckEpicSeries9PreviewV2' : 'ckEpicSeries9PreviewV1';
  const PILOT_EARNED_IDS = ['1-2', '1-3', '1-5', '1-6']; // #2 Creation, #3 The Fall, #5 Noah's Ark, #6 Tower of Babel
  const LAB_PILOT_SLOTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; // Period 1 (#1-#10)
  const defaultState = () => ({
    earned: PILOT_EARNED_IDS.slice(),
    flipped: [],
    placed: [],
    dockCardId: null,
    hand: [], // Legacy alias kept synced with [dockCardId] for compatibility
    handQueue: null, // v9-1i Workshop 3: persisted fanned-hand order (front card first)
    discoveredPopovers: [],
    journalUnlocked: true,
    pocketAlpha: 0.86,
    activeSlotNum: 2,
    revealCamera: 'cinematic',
    mapStyle: 'hybrid',
    twilightVeil: 62,
    polarity: 'light'
  });

  function getCardState(cardId) {
    if (state.placed.includes(cardId)) return 'placed';
    if (state.flipped.includes(cardId)) return 'flipped_unplaced';
    if (state.earned.includes(cardId)) return 'earned_unflipped';
    return 'locked';
  }

  function getReadyCards() {
    return state.earned.filter(id => !state.placed.includes(id));
  }

  function isDesktopLayout() {
    return (window.innerWidth || 1280) >= 1024;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return defaultState();
      const s = JSON.parse(raw);
      return Object.assign(defaultState(), s);
    } catch (e) {
      return defaultState();
    }
  }

  let state = loadState();
  // v9-1f: Appearance mode ('light' | 'dark' | 'device') lives in its own key so legacy
  // state.polarity values (always written as 'light'/'dark') never count as a saved choice.
  const APPEARANCE_KEY = 'ckEpicAppearanceModeV1';
  const deviceDarkQuery = (typeof window.matchMedia === 'function') ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function readSavedAppearance() {
    try {
      const v = localStorage.getItem(APPEARANCE_KEY);
      return (v === 'light' || v === 'dark' || v === 'device') ? v : null;
    } catch (e) { return null; }
  }
  function resolveInitialAppearance() {
    let urlPol = null;
    try { urlPol = new URLSearchParams(window.location.search).get('polarity'); } catch (e) {}
    if (urlPol === 'light' || urlPol === 'dark') return urlPol; // explicit URL wins for the initial view only
    return readSavedAppearance() || 'device';
  }
  let appearanceMode = resolveInitialAppearance();
  function devicePrefersDark() { return !!(deviceDarkQuery && deviceDarkQuery.matches); }
  function effectivePolarityFor(mode) {
    if (mode === 'dark') return 'dark';
    if (mode === 'light') return 'light';
    return devicePrefersDark() ? 'dark' : 'light';
  }
  state.polarity = effectivePolarityFor(appearanceMode);
  function normaliseSeries10Settings() {
    state.mapStyle = state.mapStyle === 'sepia' ? 'sepia' : 'hybrid';
    state.polarity = state.polarity === 'dark' ? 'dark' : 'light';
    let tv = Math.round(Number(state.twilightVeil));
    if (!Number.isFinite(tv)) tv = 62;
    state.twilightVeil = Math.max(35, Math.min(90, tv));
  }
  normaliseSeries10Settings();
  // v9-2j (Luke t2028u): preview fill-all stays in memory; saved progress is not written while it is active.
  let previewFillAllActive = false;
  function saveState() {
    if (previewFillAllActive) return;
    try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  // ==================== DOM REFS ====================
  const $ = id => document.getElementById(id);
  const viewport = $('viewport');
  const world = $('world');
  const mapCanvas = $('mapCanvas');
  const mapCtx = mapCanvas.getContext('2d', { alpha: false });
  const shroudCanvas = document.createElement('canvas');
  const shroudCtx = shroudCanvas.getContext('2d');
  let canvasDpr = Math.min(window.devicePixelRatio || 1, 2);
  let mapDirty = true;
  let mapRenderRafId = 0;
  const zonesLayer = $('zonesLayer');
  const fxCanvas = $('fxCanvas');
  const fxCtx = fxCanvas.getContext('2d');
  const mapBtn = $('mapBtn');
  const mapBtnLabel = $('mapBtnLabel');
  const periodBtn = $('periodBtn');
  const periodDot = $('periodDot');
  const periodLabel = $('periodLabel');
  const periodPopover = $('periodPopover');
  const periodList = $('periodList');
  const periodClose = $('periodClose');
  const overviewBar = $('overviewBar');
  const overviewPeriods = $('overviewPeriods');
  const journalBtn = $('journalBtn');
  const journalCount = $('journalCount');
  const journalDrawer = $('journalDrawer');
  const journalList = $('journalList');
  const journalClose = $('journalClose');
  const progressPill = $('progressPill');
  const settingsBtn = $('settingsBtn');
  const settingsDrawer = $('settingsDrawer');
  const settingsClose = $('settingsClose');
  const pocketSlider = $('pocketSlider');
  const pocketVal = $('pocketVal');
  const handTray = $('handTray');
  const handCards = $('handCards');
  const handWhisper = $('handWhisper');
  const dragGhost = $('dragGhost');
  const dragGhostImg = $('dragGhostImg');
  const cardZoomModal = $('cardZoomModal');
  const cardZoomImg = $('cardZoomImg');
  const cardZoomCaption = $('cardZoomCaption');
  const modalBackdrop = $('modalBackdrop');
  const infoPopover = $('infoPopover');
  const infoThread = $('infoThread');
  const infoTerm = $('infoTerm');
  const infoBody = $('infoBody');
  const infoQuoteWrap = $('infoQuoteWrap');
  const infoQuoteText = $('infoQuoteText');
  const infoQuoteRef = $('infoQuoteRef');
  const infoClose = $('infoClose');
  const toastEl = $('toast');
  const labPanel = $('labPanel');
  const labScroll = $('labScroll');
  const labScrim = $('labScrim');
  const labCloseBtn = $('labCloseBtn');
  const labRibbonTab = $('labRibbonTab');
  const labReadyPill = $('labReadyPill');
  const chronicleBtn = $('chronicleBtn');
  const chronicleBadge = $('chronicleBadge');
  const moreReadyPill = $('moreReadyPill');
  const moreReadyText = $('moreReadyText');

  // Ensure arrays exist on loaded state
  if (!Array.isArray(state.earned) || !state.earned.length) state.earned = PILOT_EARNED_IDS.slice();
  if (!Array.isArray(state.flipped)) state.flipped = [];
  if (!Array.isArray(state.placed)) state.placed = [];
  state.hand = state.dockCardId && !state.placed.includes(state.dockCardId) ? [state.dockCardId] : [];

  // v9-2j (Luke t2028u): preview-only "fill with every card" mode.
  // Active when window.EPIC_PREVIEW_FILL_ALL === true (set only in epic-preview/index.html) or ?all=1;
  // ?empty=1 always turns it off. All 52 cards are placed in memory only, so the player's saved
  // progress is untouched until they explicitly press Reset.
  // v9-3e1: once the player has saved normal progress (Reset, or play with ?empty=1), reloads keep it.
  // This also honours resets saved before this fix. An explicit ?all=1 still shows every card.
  function hasSavedNormalProgress() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return false;
      const s = JSON.parse(raw);
      return !!s && typeof s === 'object' && !Array.isArray(s) && (s.fillAllReset === true || Array.isArray(s.placed));
    } catch (e) { return false; }
  }

  // Opt-in temporary preview hand: hand=4-7, hand=1,2,5, or a combination such as hand=1,3-5.
  const previewHandNumbers = (function () {
    if (!V2 || V2_QUERY.get('all') === '1' || !V2_QUERY.has('hand')) return null;
    const raw = V2_QUERY.get('hand') || '';
    const result = [];
    for (const part of raw.split(',')) {
      const match = /^\s*(\d{1,2})(?:\s*-\s*(\d{1,2}))?\s*$/.exec(part);
      if (!match) return null;
      const a = Number(match[1]), b = match[2] === undefined ? a : Number(match[2]);
      if (a < 1 || b > 52 || a > 52 || b < 1 || a > b) return null;
      for (let n = a; n <= b; n++) if (!result.includes(n)) result.push(n);
    }
    return result.length ? result : null;
  })();
  function previewFillAllRequested() {
    if (previewHandNumbers) return false;
    let q = null;
    try { q = new URLSearchParams(window.location.search); } catch (e) {}
    if (q && q.get('empty') === '1') return false;
    if (q && q.get('all') === '1') return true;
    if (window.EPIC_PREVIEW_FILL_ALL !== true) return false;
    return !hasSavedNormalProgress();
  }
  const previewFillAll = previewFillAllRequested();
  if (previewFillAll) {
    const allCardIds = SLOTS.map(function (s) { return s.card.id; });
    state.earned = allCardIds.slice();
    state.flipped = allCardIds.slice();
    state.placed = allCardIds.slice();
    state.dockCardId = null;
    state.hand = [];
    state.handQueue = [];
    state.journalUnlocked = true;
    previewFillAllActive = true;
  }
  if (previewHandNumbers) {
    const ids = previewHandNumbers.map(function (n) { return CARDS_BY_SLOT.get(n).card.id; });
    state.earned = ids.slice();
    state.flipped = ids.slice(); // Ready to drag onto the map immediately.
    state.placed = [];
    state.handQueue = ids.slice();
    state.hand = ids.slice();
    state.dockCardId = ids[0];
    state.activeSlotNum = previewHandNumbers[0];
    state.journalUnlocked = true;
    previewFillAllActive = true;
  }
  // v9-1i: hand queue is normalised lazily by syncHandQueue() (defined with the hand tray).

  // Series 15: .world is 0x0 overflow:visible so iOS WebKit never allocates a 22800x5800 backing layer
  function resizeMapCanvases() {
    canvasDpr = Math.min(window.devicePixelRatio || 1, 2);
    const mw = Math.max(1, Math.round(cachedVw * canvasDpr));
    const mh = Math.max(1, Math.round(cachedVh * canvasDpr));
    if (mapCanvas.width !== mw || mapCanvas.height !== mh) {
      mapCanvas.width = mw;
      mapCanvas.height = mh;
    }
    const lmScale = Math.min(0.25, 420 / Math.max(1, cachedVw, cachedVh));
    const sw = Math.max(1, Math.round(cachedVw * lmScale));
    const sh = Math.max(1, Math.round(cachedVh * lmScale));
    if (shroudCanvas.width !== sw || shroudCanvas.height !== sh) {
      shroudCanvas.width = sw;
      shroudCanvas.height = sh;
    }
    mapDirty = true;
  }

  // ==================== CAMERA STATE ====================
  const cam = {
    x: 0, // world x at viewport center
    y: 0, // world y at viewport center
    scale: 1,
    overviewMode: false,
    animId: 0,
    isRevealing: false
  };

  // Series 14/15: Cache map viewport dimensions (accounts for desktop docked Lab panel)
  let cachedVw = viewport.clientWidth || window.innerWidth || 1280;
  let cachedVh = viewport.clientHeight || window.innerHeight || 800;
  let cachedVpLeft = 0;
  let cachedVpTop = 0;
  function refreshViewportSize() {
    // Keep the zoomed-out overview framed the same way when the map viewport changes size
    // (e.g. closing the desktop Chronicle panel), so the scroll handles stay hidden until
    // the player manually zooms out. A view already at the handle zoom stays at the handle zoom.
    const prevOverview = (typeof getOverviewScale === 'function') ? getOverviewScale() : 0;
    const prevMin = (typeof getMinScale === 'function') ? getMinScale() : 0;
    const wasOverview = prevOverview > 0 && Math.abs(cam.scale - prevOverview) <= prevOverview * 0.012;
    const wasHandles = !wasOverview && prevMin > 0 && cam.scale <= prevMin * 1.045 && cam.scale < prevOverview * 0.985;
    const r = viewport.getBoundingClientRect();
    cachedVw = Math.max(1, Math.round(r.width || viewport.clientWidth || window.innerWidth || 1280));
    cachedVh = Math.max(1, Math.round(r.height || viewport.clientHeight || window.innerHeight || 800));
    cachedVpLeft = r.left || 0;
    cachedVpTop = r.top || 0;
    resizeMapCanvases();
    if (wasOverview && !cam.animId && !cam.isRevealing) {
      cam.scale = getOverviewScale();
      cam.x = WORLD_W * 0.5;
      cam.y = WORLD_H * 0.5;
    } else if (wasHandles && !cam.animId && !cam.isRevealing) {
      cam.scale = Math.max(getMinScale(), Math.min(cam.scale, getMinScale() * 1.03));
    }
  }

  function getPlayScale() {
    const w = cachedVw;
    if (w <= 430) return Math.min(0.85, Math.max(0.76, (w - 14) / 452));
    return 1.0;
  }

  // Overview stops JUST short of the wooden scroll handles (SCROLL_LEFT..SCROLL_RIGHT)
  function getOverviewScale() {
    const innerScrollW = (SCROLL_RIGHT - SCROLL_LEFT) - 180;
    const innerScrollH = (SCROLL_BOTTOM - SCROLL_TOP) + 300;
    const sx = (cachedVw - 12) / innerScrollW;
    const sy = (cachedVh - 165) / innerScrollH;
    return Math.min(sx, sy);
  }

  // Manual pinch/wheel zoom-out reveals the carved wooden scroll handles!
  function getMinScale() {
    const fullW = WORLD_W + 700;
    const fullH = WORLD_H + 900;
    return Math.min((cachedVw - 24) / fullW, (cachedVh - 160) / fullH) * 0.92;
  }

  const MAX_SCALE = 1.45;

  // Series 14: 3-Tier Zoom LOD with hysteresis deadbands (0.60-0.64 & 0.30-0.34) + dirty-checked HUD writes
  let currentLodTier = 1;
  let lastOverviewMode = null;
  let lastProseOp = -1;
  let lastPeriodNum = -1;
  let camDirty = false;
  let camRafId = 0;

  function computeLodTier(scale, prevTier, isRevealing) {
    if (isRevealing) return scale >= 0.60 ? 1 : 2;
    if (prevTier === 1) {
      if (scale < 0.30) return 3;
      if (scale < 0.60) return 2;
      return 1;
    }
    if (prevTier === 2) {
      if (scale >= 0.64) return 1;
      if (scale < 0.30) return 3;
      return 2;
    }
    // prevTier === 3
    if (scale >= 0.64) return 1;
    if (scale > 0.34) return 2;
    return 3;
  }

  function scheduleCameraApply() {
    camDirty = true;
    if (!camRafId) {
      camRafId = requestAnimationFrame(flushCamera);
    }
  }

  function flushCamera() {
    camRafId = 0;
    if (!camDirty) return;
    camDirty = false;
    applyCamera();
  }

  function applyCamera() {
    camDirty = false;
    // v9-2k: hard stop at the room-background edges on every camera update (drag, touch, pinch,
    // wheel, zoom, resize, glide/jump and reveal-camera animations alike).
    clampCameraToBackground();
    const tx = cachedVw * 0.5 - cam.x * cam.scale;
    const ty = cachedVh * 0.5 - cam.y * cam.scale;
    world.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0) scale(' + cam.scale.toFixed(5) + ')';

    const nextTier = computeLodTier(cam.scale, currentLodTier, cam.isRevealing);
    const tierChanged = nextTier !== currentLodTier;
    if (tierChanged) {
      currentLodTier = nextTier;
      world.classList.toggle('lod-tier-1', nextTier === 1);
      world.classList.toggle('lod-tier-2', nextTier === 2);
      world.classList.toggle('lod-tier-3', nextTier === 3);
      world.classList.toggle('lod-overview', nextTier === 3);
    }

    // Smooth prose opacity cross-fade across 0.30-0.38x (locked to 1 while isRevealing)
    const proseOp = cam.isRevealing
      ? 1
      : (cam.scale <= 0.30 ? 0 : (cam.scale >= 0.38 ? 1 : Number(((cam.scale - 0.30) / 0.08).toFixed(2))));
    if (proseOp !== lastProseOp) {
      lastProseOp = proseOp;
      world.style.setProperty('--prose-opacity', String(proseOp));
    }

    const nextOverviewMode = !cam.isRevealing && (nextTier === 3 || cam.scale <= getOverviewScale() * 1.38);
    cam.overviewMode = nextOverviewMode;
    if (nextOverviewMode !== lastOverviewMode) {
      lastOverviewMode = nextOverviewMode;
      mapBtn.setAttribute('aria-pressed', nextOverviewMode ? 'true' : 'false');
      mapBtnLabel.textContent = nextOverviewMode ? 'Return' : 'Map';
      overviewBar.hidden = !nextOverviewMode;
      handTray.classList.toggle('is-hidden-overview', nextOverviewMode);
    }

    updateActivePeriodHud();
    if (typeof syncViewportCulling === 'function') syncViewportCulling(tierChanged);
    if (typeof syncMapPlates === 'function') syncMapPlates(tierChanged);
    if (typeof renderMapCanvas === 'function') renderMapCanvas();
  }

  function clampCamera() {
    const minS = getMinScale();
    cam.scale = Math.max(minS, Math.min(MAX_SCALE, cam.scale));
    clampCameraToBackground();
  }

  // v9-2k (Luke, 28 Dec 2026 20:39 GMT, via Hector): "I shouldn't be able to navigate off the
  // background, it should have a hard stop with the background coming no further than the edge of
  // the screen." The camera centre is clamped so the world-space room background always covers the
  // whole viewport: camX in [bgX + halfW, bgX + bgW - halfW], camY likewise (centred if the
  // background is no wider/taller than the view). A 1 CSS px inset guards against rounding.
  // There is no pan inertia/fling in this build, so a hard positional clamp is a hard stop.
  function clampCameraToBackground() {
    const s = Math.max(1e-6, cam.scale);
    const bg = envWorldRect(state && state.polarity === 'dark');
    if (!bg || !(bg.w > 0) || !(bg.h > 0)) return;
    const halfW = (cachedVw * 0.5) / s + 1 / s;
    const halfH = (cachedVh * 0.5) / s + 1 / s;
    const minX = bg.x + halfW, maxX = bg.x + bg.w - halfW;
    const minY = bg.y + halfH, maxY = bg.y + bg.h - halfH;
    if (minX >= maxX) cam.x = bg.x + bg.w * 0.5;
    else cam.x = Math.max(minX, Math.min(maxX, cam.x));
    if (minY >= maxY) cam.y = bg.y + bg.h * 0.5;
    else cam.y = Math.max(minY, Math.min(maxY, cam.y));
  }

  function stopCameraAnim() {
    if (typeof cancelMarkCamera === 'function') cancelMarkCamera();
    if (cam.animId) {
      cancelAnimationFrame(cam.animId);
      cam.animId = 0;
    }
    if (typeof tlLiftRaf !== 'undefined' && tlLiftRaf) {
      cancelAnimationFrame(tlLiftRaf);
      tlLiftRaf = 0;
    }
    if (revealCam.active) cancelRevealCamera();
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  // Focus coordinates for a Story Zone (puts card well top-center + dark-pocket text comfortably below)
  function zoneFocusPoint(slot) {
    const isMobile = window.innerWidth <= 430;
    return {
      x: slot.x,
      y: slot.y + (isMobile ? 285 : 155)
    };
  }

  // v9-1g (Luke, 28 Dec 2026, t1976u): distance-proportional jump height.
  // A jump only zooms out high enough to frame BOTH the start view and the target card,
  // then lands. Neighbour moves glide straight with no zoom-out; jumps never reveal the
  // wooden scroll ends (apex is clamped at getOverviewScale()).
  const JUMP_CARD_W = 154;   // .card-well width (world px)
  const JUMP_CARD_H = 215;   // .card-well height (world px)
  const JUMP_BREATHING = 1.65; // v9-1i (Luke t1995u): generous breathing room so both cards sit clearly on screen
  const JUMP_MIN_DIST = 180;  // jumps between distinct cards hop; tiny re-centres glide

  // The existing hard-stop edges (same bounds as clampCameraToBackground), without moving the camera.
  function tlHardStop(x, y, s) {
    const bg = envWorldRect(state && state.polarity === 'dark');
    if (!bg || !(bg.w > 0) || !(bg.h > 0)) return { x: x, y: y };
    const hw = (cachedVw * 0.5) / s + 1 / s;
    const hh = (cachedVh * 0.5) / s + 1 / s;
    const minX = bg.x + hw, maxX = bg.x + bg.w - hw;
    const minY = bg.y + hh, maxY = bg.y + bg.h - hh;
    return {
      x: minX >= maxX ? bg.x + bg.w * 0.5 : Math.max(minX, Math.min(maxX, x)),
      y: minY >= maxY ? bg.y + bg.h * 0.5 : Math.max(minY, Math.min(maxY, y))
    };
  }

  // Frame a card together with its landmark, between the top HUD and the hand dock.
  // Zoom changes only for this card, and only when the union does not fit.
  function tlUnionFrame(slot, preferredScale) {
    if (V2) {
      const spriteFrame = v2SpriteFrame(slot, preferredScale);
      if (spriteFrame) return spriteFrame;
    }
    if (!slot || !slot.card || typeof TL_ANCHOR_BY_ID === 'undefined') return null;
    if (!tlWanted()) return null;
    if (popWanted()) return popCellFrame(slot, preferredScale);
    const a = TL_ANCHOR_BY_ID.get(slot.card.id);
    if (!a) return null;
    const pi = tlPeriodForSlot(slot.slotNum);
    if (pi >= 0 && TL_STRIPS[pi].failed) return null;
    const mobile = cachedVw <= 430;
    const pad = 12;
    const side = mobile ? 12 : 16;
    let hud = 64;
    const h = document.getElementById('hudTop');
    if (h) {
      const r = h.getBoundingClientRect();
      if (r.height > 0) hud = Math.max(hud, r.bottom - cachedVpTop);
    }
    // Reserve the full resting dock even while the reveal camera has tucked it away.
    let dock = cachedVh - (mobile ? 146 : 196);
    const top = hud + pad;
    const bottom = Math.max(top + 100, dock - pad);

    // Include both the coords card rect and the rendered card (the DOM card sits 5 px higher).
    const x0 = Math.min(slot.x - JUMP_CARD_W / 2, a[3]);
    const x1 = Math.max(slot.x + JUMP_CARD_W / 2, a[3] + a[5]);
    const y0 = Math.min(slot.y - 112.5, a[4]);
    const y1 = Math.max(slot.y + JUMP_CARD_H / 2, a[4] + a[6]);
    const ux = (x0 + x1) / 2, uy = (y0 + y1) / 2;
    const desired = preferredScale || getPlayScale();
    const fit = Math.min((cachedVw - 2 * side) / (x1 - x0), (bottom - top) / (y1 - y0));
    const scale = Math.max(getMinScale(), Math.min(desired, fit));
    const c = tlHardStop(ux, uy - ((top + bottom) / 2 - cachedVh / 2) / scale, scale);
    return { x: c.x, y: c.y, scale: scale, ux: ux, uy: uy, zoomed: fit < desired };
  }

  // Move the union's centre along a straight screen path while the zoom eases.
  function tlSetUnionBetween(slot, x0, y0, s0, x1, y1, s1, ep) {
    const f = revealCam.unionFrame;
    cam.scale = Math.exp(Math.log(s0) + (Math.log(s1) - Math.log(s0)) * ep);
    if (!f) {
      cam.x = x0 + (x1 - x0) * ep;
      cam.y = y0 + (y1 - y0) * ep;
      return;
    }
    const ax = (f.ux - x0) * s0, bx = (f.ux - x1) * s1;
    const ay = (f.uy - y0) * s0, by = (f.uy - y1) * s1;
    cam.x = f.ux - (ax + (bx - ax) * ep) / cam.scale;
    cam.y = f.uy - (ay + (by - ay) * ep) / cam.scale;
  }

  function glideToSlot(slotNum, opts) {
    opts = opts || {};
    const slot = CARDS_BY_SLOT.get(slotNum);
    if (!slot) return;
    state.activeSlotNum = slotNum;
    saveState();

    const union = tlUnionFrame(slot);
    const target = union || zoneFocusPoint(slot);
    const targetScale = union ? union.scale : getPlayScale();

    if (opts.instant) {
      stopCameraAnim();
      cam.x = target.x;
      cam.y = target.y;
      cam.scale = targetScale;
      clampCamera();
      applyCamera();
      return;
    }

    stopCameraAnim();
    const x0 = cam.x;
    const y0 = cam.y;
    const s0 = cam.scale;
    const dist = Math.hypot(target.x - x0, target.y - y0);
    const overviewFloor = getOverviewScale(); // just inside the parchment; below this the scroll ends show

    // v9-1i (Luke t1995u): every jump between distinct cards zooms out just far enough to
    // frame BOTH the start position and the target card, then swoops back in.
    // usableW = cachedVw (already excludes the desktop Chronicle when it is open).
    const usableW = cachedVw;
    const usableH = Math.max(260, cachedVh - 220); // HUD above + fanned hand below
    const spanX = Math.abs(target.x - x0) + JUMP_CARD_W * 2.2;
    const spanY = Math.abs(target.y - y0) + JUMP_CARD_H * 2.0;
    let fitScale = Math.min(usableW / (spanX * JUMP_BREATHING), usableH / (spanY * JUMP_BREATHING));
    fitScale = Math.max(overviewFloor, Math.min(fitScale, MAX_SCALE));

    const refScale = Math.min(s0, targetScale);
    const startedZoomedOut = s0 <= overviewFloor * 1.38;
    // Distinct-card jumps always hop, dipping at least to 0.80x play scale; never below overview.
    const needsHop = !startedZoomedOut && dist >= JUMP_MIN_DIST;
    const apexScale = needsHop ? Math.max(overviewFloor, Math.min(fitScale, refScale * 0.80)) : refScale;

    const slotDist = dist / SLOT_DX;
    let duration;
    if (startedZoomedOut) {
      duration = 1250;                                   // straight dive down from the overview
    } else if (!needsHop) {
      duration = 650;                                    // tiny re-centre, no zoom
    } else {
      const t = Math.max(0, Math.min(1, (slotDist - 1) / (51 - 1)));
      duration = 850 + t * (2400 - 850);                 // ~850ms 1-slot hop -> ~2400ms cross-map
    }
    const tStart = performance.now();
    const ls0 = Math.log(s0);
    const ls1 = Math.log(targetScale);
    const lsa = Math.log(apexScale);

    function step(now) {
      const p = Math.max(0, Math.min(1, (now - tStart) / duration)); // rAF time can precede tStart
      const ep = easeInOutCubic(p);

      cam.x = x0 + (target.x - x0) * ep;
      cam.y = y0 + (target.y - y0) * ep;

      if (needsHop) {
        // Log-scale arc: s0 -> apexScale at mid-flight -> targetScale
        // Rise out briskly to frame the destination, then swoop down onto it
        const dip = Math.sin(Math.PI * Math.pow(p, 0.78));
        const baseL = ls0 + (ls1 - ls0) * ep;
        const midOffset = lsa - (ls0 + ls1) * 0.5;
        cam.scale = Math.exp(baseL + Math.min(0, midOffset) * Math.pow(dip, 0.85));
      } else {
        cam.scale = Math.exp(ls0 + (ls1 - ls0) * ep);
      }
      // Automatic jumps never reveal the wooden scroll ends
      if (cam.scale < overviewFloor && s0 >= overviewFloor) cam.scale = overviewFloor;

      clampCamera();
      applyCamera();
      if (p < 1) {
        cam.animId = requestAnimationFrame(step);
      } else {
        cam.animId = 0;
      }
    }
    cam.animId = requestAnimationFrame(step);
  }

  // v9-1g (Luke, t1976u): entering the Epic Journey / Reset Demo starts at the fully
  // zoomed-out map view that still hides the carved wooden scroll ends (manual Easter egg).
  function showOverviewInstant() {
    stopCameraAnim();
    cam.x = WORLD_W * 0.5;
    cam.y = WORLD_H * 0.5;
    cam.scale = getOverviewScale();
    clampCamera();
    applyCamera();
  }

  function animateTo(targetX, targetY, targetScale, duration) {
    stopCameraAnim();
    const x0 = cam.x, y0 = cam.y, ls0 = Math.log(cam.scale), ls1 = Math.log(targetScale);
    const tStart = performance.now();
    duration = duration || 620;
    function step(now) {
      const p = Math.max(0, Math.min(1, (now - tStart) / duration)); // rAF time can precede tStart
      const ep = easeInOutCubic(p);
      cam.x = x0 + (targetX - x0) * ep;
      cam.y = y0 + (targetY - y0) * ep;
      cam.scale = Math.exp(ls0 + (ls1 - ls0) * ep);
      clampCamera();
      applyCamera();
      if (p < 1) cam.animId = requestAnimationFrame(step);
      else cam.animId = 0;
    }
    cam.animId = requestAnimationFrame(step);
  }

  // ==================== SERIES 12 REVEAL CAMERA (card-placement pull-back) ====================
  const REVEAL_ONSET_MS = 260;
  const REVEAL_P1_END_MS = 1610;
  const REVEAL_P2_END_MS = 5700;
  const REVEAL_END_MS = 7780;
  const REVEAL_TRAY_RESTORE_MS = 7180; // final ~600 ms of Phase 3
  const REVEAL_EXHALE = 0.985;
  const ROLLER_MARGIN = SCROLL_LEFT; // 540 — keep viewport inside the painted scroll
  const TOP_MARGIN = SCROLL_TOP; // 340

  const revealCam = {
    active: false,
    slot: null,
    t0: 0,
    x0: 0,
    y0: 0,
    s0: 1,
    tx: 0,
    ty: 0,
    revealScale: 0.58,
    endX: 0,
    endY: 0,
    endScale: 1,
    trayTucked: false
  };
  let pendingRevealToasts = [];

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function revealCameraMode() {
    return state.revealCamera === 'still' ? 'still' : 'cinematic';
  }

  function cubicBezier(x1, y1, x2, y2) {
    function bez(u, a, b) {
      const c = 3 * a;
      const d = 3 * (b - a) - c;
      const e = 1 - c - d;
      return ((e * u + d) * u + c) * u;
    }
    function bezDx(u, a, b) {
      const c = 3 * a;
      const d = 3 * (b - a) - c;
      const e = 1 - c - d;
      return (3 * e * u + 2 * d) * u + c;
    }
    return function (t) {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      let u = t;
      for (let i = 0; i < 8; i++) {
        const x = bez(u, x1, x2) - t;
        const dx = bezDx(u, x1, x2);
        if (Math.abs(x) < 1e-6) break;
        if (Math.abs(dx) < 1e-6) break;
        u -= x / dx;
        if (u < 0) u = 0;
        if (u > 1) u = 1;
      }
      return bez(u, y1, y2);
    };
  }

  const easeRevealPull = cubicBezier(0.22, 1, 0.36, 1);
  const easeRevealSettle = cubicBezier(0.42, 0, 0.20, 1);

  function getRevealScale() {
    const vw = window.innerWidth;
    if (vw <= 430) return 0.47; // portrait iPhone floor ~0.46–0.48
    // Desktop ~0.58, eased a touch on narrower windows so the ~1520px wave keeps breathing room.
    if (vw < 1100) {
      const fitted = (vw * 0.90) / 1520;
      return Math.max(0.52, Math.min(0.58, fitted));
    }
    return 0.58;
  }

  function clampRevealCenter(x, y, scale) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const halfW = vw / (2 * scale);
    const halfH = vh / (2 * scale);
    let minX = halfW + ROLLER_MARGIN;
    let maxX = WORLD_W - halfW - ROLLER_MARGIN;
    let minY = halfH + TOP_MARGIN;
    let maxY = WORLD_H - halfH - TOP_MARGIN;
    if (minX > maxX) x = WORLD_W * 0.5;
    else x = Math.max(minX, Math.min(maxX, x));
    if (minY > maxY) y = WORLD_H * 0.5;
    else y = Math.max(minY, Math.min(maxY, y));
    return { x: x, y: y };
  }

  function revealFocusPoint(slot) {
    const zone = zoneEls.get(slot.card.id);
    const h = zone && zone.offsetHeight ? zone.offsetHeight : 980;
    const top = slot.y - 115;
    const contentMid = top + h * 0.5;
    const haloY = slot.y + 65;
    let y = contentMid * 0.74 + haloY * 0.26;
    // Portrait: bias slightly upward so card + translating text sit in the upper-middle third.
    if (window.innerWidth <= 430) y += 78;
    return { x: slot.x, y: y };
  }

  function setRevealClasses(on) {
    cam.isRevealing = !!on;
    world.classList.toggle('is-revealing', !!on);
    document.documentElement.classList.toggle('is-revealing', !!on);
  }

  function setHandTrayReveal(tucked, restoring) {
    if (V2 && tucked && revealCam.active && revealCam.unionFrame && revealCam.unionFrame.v2) tucked = false;
    handTray.classList.toggle('is-reveal-tucked', !!tucked);
    handTray.classList.toggle('is-reveal-restoring', !!restoring);
    revealCam.trayTucked = !!tucked;
  }

  function restoreHandTray(immediate) {
    handTray.classList.remove('is-reveal-tucked');
    if (immediate) {
      handTray.classList.remove('is-reveal-restoring');
      handTray.classList.add('is-reveal-snap');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          if (!revealCam.active) handTray.classList.remove('is-reveal-snap');
        });
      });
    } else {
      handTray.classList.remove('is-reveal-snap');
      handTray.classList.add('is-reveal-restoring');
    }
    revealCam.trayTucked = false;
  }

  function flushRevealToasts() {
    if (!pendingRevealToasts.length) return;
    const msg = pendingRevealToasts[pendingRevealToasts.length - 1];
    pendingRevealToasts = [];
    showToast(msg);
  }

  function cancelRevealCamera() {
    if (!revealCam.active && !cam.isRevealing) return;
    revealCam.active = false;
    if (cam.animId) {
      cancelAnimationFrame(cam.animId);
      cam.animId = 0;
    }
    setRevealClasses(false);
    restoreHandTray(true);
    applyCamera();
    flushRevealToasts();
  }

  function finishRevealCamera() {
    revealCam.active = false;
    cam.animId = 0;
    const union = tlUnionFrame(revealCam.slot);
    const end = union || zoneFocusPoint(revealCam.slot);
    cam.x = end.x;
    cam.y = end.y;
    cam.scale = union ? union.scale : getPlayScale();
    setRevealClasses(false);
    handTray.classList.remove('is-reveal-tucked');
    handTray.classList.remove('is-reveal-restoring');
    clampCamera();
    applyCamera();
    flushRevealToasts();
    if (!union) tlMobileAnchorLift(revealCam.slot, true); // v9-2p: iPhone anchor lift once back at play zoom
  }

  function startRevealCamera(slot) {
    if (!slot) return;
    if (revealCameraMode() === 'still' || prefersReducedMotion()) return;

    stopCameraAnim();
    revealCam.active = true;
    revealCam.slot = slot;
    revealCam.t0 = performance.now();
    revealCam.x0 = cam.x;
    revealCam.y0 = cam.y;
    revealCam.s0 = cam.scale;
    revealCam.revealScale = getRevealScale();
    const pull = tlUnionFrame(slot, revealCam.revealScale);
    revealCam.unionFrame = pull;
    const focus = pull || revealFocusPoint(slot);
    const clamped = pull || clampRevealCenter(focus.x, focus.y, revealCam.revealScale);
    if (pull) revealCam.revealScale = pull.scale;
    revealCam.tx = clamped.x;
    revealCam.ty = clamped.y;
    const union = tlUnionFrame(slot);
    const end = union || zoneFocusPoint(slot);
    revealCam.endX = end.x;
    revealCam.endY = end.y;
    revealCam.endScale = union ? union.scale : getPlayScale();
    setRevealClasses(true);
    setHandTrayReveal(false, false);
    applyCamera();

    function step(now) {
      if (!revealCam.active) return;
      const t = Math.max(0, now - revealCam.t0);
      const rs = revealCam.revealScale;

      if (t < REVEAL_ONSET_MS && !revealCam.unionFrame) {
        cam.x = revealCam.x0;
        cam.y = revealCam.y0;
        cam.scale = revealCam.s0;
      } else if (t < REVEAL_P1_END_MS) {
        const onset = revealCam.unionFrame ? 0 : REVEAL_ONSET_MS;
        const p = (t - onset) / (REVEAL_P1_END_MS - onset);
        const ep = easeRevealPull(p);
        if (revealCam.unionFrame) {
          tlSetUnionBetween(slot, revealCam.x0, revealCam.y0, revealCam.s0, revealCam.tx, revealCam.ty, rs, ep);
        } else {
          cam.x = revealCam.x0 + (revealCam.tx - revealCam.x0) * ep;
          cam.y = revealCam.y0 + (revealCam.ty - revealCam.y0) * ep;
          const ls0 = Math.log(revealCam.s0);
          const ls1 = Math.log(rs);
          cam.scale = Math.exp(ls0 + (ls1 - ls0) * ep);
        }
        const c = revealCam.unionFrame ? tlHardStop(cam.x, cam.y, cam.scale) : clampRevealCenter(cam.x, cam.y, cam.scale);
        cam.x = c.x;
        cam.y = c.y;
        setHandTrayReveal(!revealCam.unionFrame || t >= REVEAL_ONSET_MS, false);
      } else if (t < REVEAL_P2_END_MS) {
        const p = (t - REVEAL_P1_END_MS) / (REVEAL_P2_END_MS - REVEAL_P1_END_MS);
        const exhaled = rs * (1 - (1 - REVEAL_EXHALE) * p);
        if (revealCam.unionFrame) {
          (() => {
            const f = revealCam.unionFrame;
            cam.scale = exhaled;
            cam.x = f.ux - (f.ux - revealCam.tx) * rs / exhaled;
            cam.y = f.uy - (f.uy - revealCam.ty) * rs / exhaled;
          })();
        } else {
          cam.x = revealCam.tx;
          cam.y = revealCam.ty;
          cam.scale = exhaled;
        }
        const c = revealCam.unionFrame ? tlHardStop(cam.x, cam.y, cam.scale) : clampRevealCenter(cam.x, cam.y, cam.scale);
        cam.x = c.x;
        cam.y = c.y;
        setHandTrayReveal(true, false);
      } else if (t < REVEAL_END_MS) {
        const p = (t - REVEAL_P2_END_MS) / (REVEAL_END_MS - REVEAL_P2_END_MS);
        const ep = easeRevealSettle(p);
        const fromS = rs * REVEAL_EXHALE;
        if (revealCam.unionFrame) {
          const f = revealCam.unionFrame;
          // Phase 2 ended with the union centre held at the same screen position.
          const fromX = f.ux - (f.ux - revealCam.tx) * rs / fromS;
          const fromY = f.uy - (f.uy - revealCam.ty) * rs / fromS;
          tlSetUnionBetween(slot, fromX, fromY, fromS, revealCam.endX, revealCam.endY, revealCam.endScale, ep);
        } else {
          cam.x = revealCam.tx + (revealCam.endX - revealCam.tx) * ep;
          cam.y = revealCam.ty + (revealCam.endY - revealCam.ty) * ep;
          const ls0 = Math.log(fromS);
          const ls1 = Math.log(revealCam.endScale);
          cam.scale = Math.exp(ls0 + (ls1 - ls0) * ep);
        }
        if (t >= REVEAL_TRAY_RESTORE_MS) restoreHandTray(false);
        else setHandTrayReveal(true, false);
      } else {
        finishRevealCamera();
        return;
      }

      applyCamera();
      cam.animId = requestAnimationFrame(step);
    }
    cam.animId = requestAnimationFrame(step);
  }

  function enterOverview() {
    animateTo(WORLD_W * 0.5, WORLD_H * 0.5, getOverviewScale(), 640);
  }

  function zoomToScrollHandles() {
    animateTo(WORLD_W * 0.5, WORLD_H * 0.5, getMinScale() * 1.03, 680);
  }

  function updateActivePeriodHud() {
    let best = SLOTS[0];
    let bestD = Infinity;
    for (let i = 0; i < SLOTS.length; i++) {
      const d = Math.abs(SLOTS[i].x - cam.x);
      if (d < bestD) { bestD = d; best = SLOTS[i]; }
    }
    const p = PERIOD_BY_NUM.get(best.card.period);
    if (p && p.num !== lastPeriodNum) {
      lastPeriodNum = p.num;
      periodDot.style.background = p.color;
      periodLabel.textContent = 'P' + p.num + ' · ' + p.name;
    }
  }

  // ==================== SERIES 15: SINGLE SCREEN-SIZED CANVAS WORLD RENDERER ====================
  let threadPath = null;
  let threadSegments = []; // v9-2m: per-segment straight + wiggly paths with placement state
  let riverPath = null;
  let terrainGroups = [];
  let washEllipses = [];
  let periodHeaders = [];
  const COVENANT_SLOTS = [2, 7, 13, 14, 25, 37, 38, 43, 45, 52];
  let currentBlooms = [];

  function scheduleMapRender() {
    mapDirty = true;
    if (!mapRenderRafId && !camRafId) {
      mapRenderRafId = requestAnimationFrame(function () {
        mapRenderRafId = 0;
        if (mapDirty) renderMapCanvas();
      });
    }
  }


  // v9-2m: deterministic hand-inked wiggly thread. Each segment is sampled from the same base
  // curve (so the 2 splineDips troughs and Ezra's exact card-centre endpoints are kept) and given a
  // seeded vertical reed-pen wobble that fades to 0 at both endpoints. x follows the base curve,
  // which is strictly increasing, so the path never backtracks.
  function seededRand(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function bezPt(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
  }
  // v2: route #4 -> #5 around the west and south of Ararat's Ark, altar, family and flocks.
  // #5 -> #6 leaves the east side of #5 and rises into #6 from below.
  const V2_TRAIL_WAYPOINTS = {
    // Luke 31 Dec t2242u: #4 -> #5 runs straight down the right of the Ark, between Ark and altar.
    4: [[2190, 3478], [2290, 3510], [2375, 3560], [2420, 3640], [2428, 3740], [2436, 3840], [2448, 3910]],
    5: [[2537, 3985], [2608, 3992], [2685, 3980], [2745, 3945], [2775, 3870]]
  };
  function v2TrailCurves(a, b) {
    if (!V2 || b.slotNum !== a.slotNum + 1) return null;
    const pts = V2_TRAIL_WAYPOINTS[a.slotNum];
    if (!pts) return null;
    const w = [[a.x, a.y]].concat(pts.map(function (p) { return [p[0], p[1]]; }), [[b.x, b.y]]);
    const out = [];
    function knot(p, q) { return Math.max(0.001, Math.sqrt(Math.hypot(q[0] - p[0], q[1] - p[1]))); }
    for (let i = 0; i < w.length - 1; i++) {
      const p1 = w[i], p2 = w[i + 1];
      const p0 = i > 0 ? w[i - 1] : [2 * p1[0] - p2[0], 2 * p1[1] - p2[1]];
      const p3 = i + 2 < w.length ? w[i + 2] : [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]];
      const t0 = 0, t1 = knot(p0, p1), t2 = t1 + knot(p1, p2), t3 = t2 + knot(p2, p3);
      const c1 = [], c2 = [];
      for (let j = 0; j < 2; j++) {
        const m1 = (p1[j] - p0[j]) / (t1 - t0) - (p2[j] - p0[j]) / (t2 - t0) + (p2[j] - p1[j]) / (t2 - t1);
        const m2 = (p2[j] - p1[j]) / (t2 - t1) - (p3[j] - p1[j]) / (t3 - t1) + (p3[j] - p2[j]) / (t3 - t2);
        c1.push(p1[j] + m1 * (t2 - t1) / 3);
        c2.push(p2[j] - m2 * (t2 - t1) / 3);
      }
      out.push([p1, c1, c2, p2]);
    }
    return out;
  }

  function buildThreadSegments() {
    threadSegments = [];
    for (let i = 0; i < SLOTS.length - 1; i++) {
      const a = SLOTS[i], b = SLOTS[i + 1];
      const dx = b.x - a.x, dy = b.y - a.y;
      const dip = SPLINE_DIPS.find(function (d) { return d.betweenSlots[0] === a.slotNum && d.betweenSlots[1] === b.slotNum; });
      const rerouted = v2TrailCurves(a, b);
      const curves = rerouted || [];
      if (rerouted) {
        // Smooth curve through the v2 waypoints.
      } else if (dip) {
        const mx = (a.x + b.x) / 2;
        const my = elevationToY(dip.troughElevation);
        const w = Math.min(0.30, 0.16 * (dip.dxMultiplier || 1));
        curves.push([[a.x, a.y], [a.x + dx * 0.26, a.y], [mx - dx * w, my], [mx, my]]);
        curves.push([[mx, my], [mx + dx * w, my], [b.x - dx * 0.26, b.y], [b.x, b.y]]);
      } else {
        const sign = i % 2 === 0 ? 1 : -1;
        curves.push([[a.x, a.y], [a.x + dx * 0.35, a.y + dy * 0.28 + sign * 28], [a.x + dx * 0.65, a.y + dy * 0.72 - sign * 24], [b.x, b.y]]);
      }
      const straight = new Path2D();
      straight.moveTo(a.x, a.y);
      straight.lineTo(b.x, b.y);
      const base = new Path2D();
      base.moveTo(a.x, a.y);
      curves.forEach(function (c) { base.bezierCurveTo(c[1][0], c[1][1], c[2][0], c[2][1], c[3][0], c[3][1]); });

      const rnd = seededRand(9173 + a.slotNum * 7919);
      const waves = 0.85 + rnd() * 0.45;
      const phase = rnd() * Math.PI * 2;
      const amp = (30 + rnd() * 12) * (dip ? 0.6 : 1) * 1.8; // v9-2n: ~1.8x stronger wiggle
      const waves2 = 2.6 + rnd() * 1.2;
      const phase2 = rnd() * Math.PI * 2;
      const N = rerouted ? 24 * rerouted.length : 48;
      const wig = new Path2D();
      const pts = [];
      for (let k = 0; k <= N; k++) {
        const t = k / N;
        if (rerouted) {
          const ciR = Math.min(rerouted.length - 1, Math.floor(k / 24));
          const ltR = (k - ciR * 24) / 24;
          const cR = rerouted[ciR];
          pts.push([bezPt(cR[0][0], cR[1][0], cR[2][0], cR[3][0], ltR),
                    bezPt(cR[0][1], cR[1][1], cR[2][1], cR[3][1], ltR)]);
          continue;
        }
        const ci = curves.length === 2 ? (t < 0.5 ? 0 : 1) : 0;
        const lt = curves.length === 2 ? (t < 0.5 ? t * 2 : (t - 0.5) * 2) : t;
        const c = curves[ci];
        const px = bezPt(c[0][0], c[1][0], c[2][0], c[3][0], lt);
        let py = bezPt(c[0][1], c[1][1], c[2][1], c[3][1], lt);
        const env = Math.sin(Math.PI * t);
        py += env * (amp * Math.sin(2 * Math.PI * waves * t + phase) + amp * 0.18 * Math.sin(2 * Math.PI * waves2 * t + phase2));
        if (k === 0) py = a.y;
        pts.push([k === 0 ? a.x : (k === N ? b.x : px), k === N ? b.y : py]);
      }
      // smooth hand-drawn curve through the sampled points (quadratic mid-point smoothing)
      wig.moveTo(pts[0][0], pts[0][1]);
      for (let k = 1; k < pts.length - 1; k++) {
        const mxp = (pts[k][0] + pts[k + 1][0]) / 2, myp = (pts[k][1] + pts[k + 1][1]) / 2;
        wig.quadraticCurveTo(pts[k][0], pts[k][1], mxp, myp);
      }
      wig.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
      const mid = pts[Math.round(N / 2)];
      threadSegments.push({
        a: a, b: b, straight: straight, base: base, wig: wig, pts: pts,
        periodCross: PERIOD_BOUNDARY_AFTER.indexOf(a.slotNum) >= 0,
        midX: mid[0], midY: mid[1],
        minX: rerouted ? Math.min.apply(null, pts.map(function (p) { return p[0]; })) : Math.min(a.x, b.x),
        maxX: rerouted ? Math.max.apply(null, pts.map(function (p) { return p[0]; })) : Math.max(a.x, b.x)
      });
    }
  }

  function initCanvasWorldGeometry() {
    // 1. Smooth cubic-Bezier golden thread passing through all 52 slot card centers
    let threadD = 'M ' + SLOTS[0].x + ' ' + SLOTS[0].y;
    for (let i = 0; i < SLOTS.length - 1; i++) {
      const a = SLOTS[i];
      const b = SLOTS[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dip = SPLINE_DIPS.find(function (d) { return d.betweenSlots[0] === a.slotNum && d.betweenSlots[1] === b.slotNum; });
      const rerouted = v2TrailCurves(a, b);
      if (rerouted) {
        rerouted.forEach(function (c) {
          threadD += ' C ' + c[1][0].toFixed(1) + ' ' + c[1][1].toFixed(1) + ', ' + c[2][0].toFixed(1) + ' ' + c[2][1].toFixed(1) + ', ' + c[3][0].toFixed(1) + ' ' + c[3][1].toFixed(1);
        });
        continue;
      }
      if (dip) {
        // Inter-slot ravine: the thread dips to the trough elevation midway, with a flat bottom whose
        // width follows dxMultiplier (1.45 = wider Golgotha ravine). Slot x positions stay on the 400px grid.
        const mx = (a.x + b.x) / 2;
        const my = elevationToY(dip.troughElevation);
        // Horizontal tangents at both slots and at the trough keep the ravine smooth (no cusp).
        // A larger dxMultiplier pulls the trough controls outward, widening the flat bottom.
        const w = Math.min(0.30, 0.16 * (dip.dxMultiplier || 1));
        threadD += ' C ' + (a.x + dx * 0.26).toFixed(1) + ' ' + a.y.toFixed(1) + ', ' + (mx - dx * w).toFixed(1) + ' ' + my.toFixed(1) + ', ' + mx.toFixed(1) + ' ' + my.toFixed(1);
        threadD += ' C ' + (mx + dx * w).toFixed(1) + ' ' + my.toFixed(1) + ', ' + (b.x - dx * 0.26).toFixed(1) + ' ' + b.y.toFixed(1) + ', ' + b.x + ' ' + b.y;
        continue;
      }
      const sign = i % 2 === 0 ? 1 : -1;
      const c1x = a.x + dx * 0.35;
      const c1y = a.y + dy * 0.28 + sign * 28;
      const c2x = a.x + dx * 0.65;
      const c2y = a.y + dy * 0.72 - sign * 24;
      threadD += ' C ' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ', ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ', ' + b.x + ' ' + b.y;
    }
    threadPath = new Path2D(threadD);
    buildThreadSegments();

    // 2. Winding antique sepia river (beats 3-14 outside Pilot Plate 1)
    const riverPts = [
      [3600, 3260], [4350, 3150], [5850, 2450],
      [7550, 2950], [9200, 2450], [10850, 2150], [12650, 3980], [14250, 4250],
      [15850, 3100], [17450, 2320], [19050, 2680], [20650, 2220], [21820, 1820]
    ];
    let riverD = 'M ' + riverPts[0][0] + ' ' + riverPts[0][1];
    for (let i = 1; i < riverPts.length - 1; i++) {
      const xc = (riverPts[i][0] + riverPts[i + 1][0]) * 0.5;
      const yc = (riverPts[i][1] + riverPts[i + 1][1]) * 0.5;
      riverD += ' Q ' + riverPts[i][0] + ' ' + riverPts[i][1] + ', ' + xc.toFixed(1) + ' ' + yc.toFixed(1);
    }
    const lastR = riverPts[riverPts.length - 1];
    riverD += ' T ' + lastR[0] + ' ' + lastR[1];
    riverPath = new Path2D(riverD);

    // 3. Frustum-culled Near Eastern reed-pen ink landforms (beats 3-14, outside Pilot Plate 1)
    terrainGroups = [
      {
        minX: 3600, maxX: 5300,
        items: [
          { path: new Path2D('M 3650 2960 Q 4050 2820 4480 2960 Q 4860 3070 5260 2900'), width: 4, opacity: 0.48, stroke: '#6B4C2E' },
          { path: new Path2D('M 3820 3060 Q 4220 2950 4620 3050'), width: 3, opacity: 0.48, stroke: '#6B4C2E' },
          { path: new Path2D('M 4180 2850 L 4240 2795 L 4340 2795 L 4400 2850 M 4240 2795 L 4255 2850 M 4340 2795 L 4325 2850 M 4180 2850 L 4150 2862 M 4400 2850 L 4430 2862'), width: 4, opacity: 0.50, stroke: '#6B4C2E' }
        ]
      },
      {
        minX: 5150, maxX: 6880,
        items: [
          { path: new Path2D('M 5200 1820 L 5480 1440 L 5690 1630 L 5960 1290 L 6260 1610 L 6520 1420 L 6820 1840'), width: 6, opacity: 0.52, stroke: '#6A482A' },
          { path: new Path2D('M 5480 1440 L 5550 1690 M 5960 1290 L 6050 1640 M 5960 1290 L 5850 1560 M 6520 1420 L 6460 1680'), width: 3, opacity: 0.52, stroke: '#6A482A' },
          { path: new Path2D('M 5380 2120 Q 5760 2020 6120 2150 Q 6460 2260 6760 2120'), width: 3.5, opacity: 0.38, stroke: '#6A482A' }
        ]
      },
      {
        minX: 7550, maxX: 11500,
        items: [
          { path: new Path2D('M 7600 2780 Q 8200 2520 8850 2720 Q 9480 2320 10180 2120 Q 10820 1820 11420 2140'), width: 5, opacity: 0.50, stroke: '#6B4C2E' },
          { path: new Path2D('M 9620 1680 Q 10320 1410 11020 1660'), width: 4.5, opacity: 0.50, stroke: '#6B4C2E' },
          { path: new Path2D('M 10120 1495 L 10120 1390 L 10460 1390 L 10460 1495 M 10180 1390 L 10180 1345 L 10400 1345 L 10400 1390'), width: 4.5, opacity: 0.50, stroke: '#6B4C2E' },
          { path: new Path2D('M 9760 1750 Q 10300 1580 10880 1740 M 9880 1820 Q 10300 1690 10760 1815'), width: 3, opacity: 0.36, stroke: '#6B4C2E' }
        ]
      },
      {
        minX: 12250, maxX: 13900,
        items: [
          { path: new Path2D('M 12450 4340 L 12450 4230 L 12550 4230 L 12550 4150 L 12770 4150 L 12770 4230 L 12870 4230 L 12870 4340 Z'), width: 5, opacity: 0.52, stroke: '#5D422A', fill: 'rgba(110,82,48,0.12)' },
          { path: new Path2D('M 12300 4440 Q 13000 4370 13750 4450 M 12420 4520 Q 13120 4460 13840 4520'), width: 3.5, opacity: 0.52, stroke: '#5D422A' }
        ]
      },
      {
        minX: 16700, maxX: 18500,
        items: [
          { path: new Path2D('M 16780 1440 Q 17580 1060 18420 1440'), width: 5.5, opacity: 0.55, stroke: '#7A562C' },
          { path: new Path2D('M 17600 1020 L 17600 840 M 17430 1060 L 17320 910 M 17770 1060 L 17880 910 M 17260 1150 L 17110 1040 M 17940 1150 L 18090 1040'), width: 4, opacity: 0.72, stroke: '#9B7028' }
        ]
      },
      {
        minX: 18800, maxX: 22000,
        items: [
          { path: new Path2D('M 18850 2820 Q 19120 2765 19380 2820 T 19900 2820 T 20420 2820'), width: 4, opacity: 0.48, stroke: '#5F452B' },
          { path: new Path2D('M 19000 2910 Q 19260 2860 19520 2910 T 20040 2910'), width: 3.2, opacity: 0.48, stroke: '#5F452B' },
          { path: new Path2D('M 21240 1620 L 21240 1480 L 21340 1480 L 21340 1420 L 21540 1420 L 21540 1480 L 21660 1480 L 21660 1420 L 21820 1420 L 21820 1480 L 21920 1480 L 21920 1620'), width: 5, opacity: 0.52, stroke: '#8C6226' }
        ]
      }
    ];

    // 4. Soft antique watercolour washes (Light hybrid mode only, outside Pilot Plate 1)
    washEllipses = [
      { cx: 4550, cy: 2950, r: 950, color: 'rgba(182, 146, 94, 0.16)' },
      { cx: 6100, cy: 1900, r: 1050, color: 'rgba(176, 118, 82, 0.15)' },
      { cx: 10200, cy: 2100, r: 1250, color: 'rgba(128, 148, 102, 0.14)' },
      { cx: 13100, cy: 4100, r: 1100, color: 'rgba(116, 108, 124, 0.15)' },
      { cx: 17600, cy: 1600, r: 1150, color: 'rgba(218, 178, 92, 0.17)' },
      { cx: 21300, cy: 1900, r: 1100, color: 'rgba(132, 166, 138, 0.16)' }
    ];

    // 5. Period header anchors
    periodHeaders = PERIODS.map(function (p) {
      const pSlots = SLOTS.filter(function (s) { return s.card.period === p.num; });
      const firstX = pSlots[0].x;
      const lastX = pSlots[pSlots.length - 1].x;
      return {
        num: p.num,
        label: 'P' + p.num + ' · ' + p.name.toUpperCase(),
        midX: (firstX + lastX) * 0.5,
        startX: firstX - 200,
        endX: lastX + 200
      };
    });

    resizeMapCanvases();
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawScrollRoller(ctx, cx) {
    const woodGrad = ctx.createLinearGradient(cx - 115, 0, cx + 115, 0);
    woodGrad.addColorStop(0, '#22120A');
    woodGrad.addColorStop(0.28, '#4A2B18');
    woodGrad.addColorStop(0.52, '#613920');
    woodGrad.addColorStop(0.78, '#381E10');
    woodGrad.addColorStop(1, '#190C06');

    const brassGrad = ctx.createLinearGradient(cx - 88, 0, cx + 88, 0);
    brassGrad.addColorStop(0, '#6D4B1B');
    brassGrad.addColorStop(0.35, '#DFB864');
    brassGrad.addColorStop(0.55, '#F7DFA0');
    brassGrad.addColorStop(0.85, '#8C6223');
    brassGrad.addColorStop(1, '#4E3411');

    ctx.save();
    // Top finial
    drawRoundedRect(ctx, cx - 56, 80, 112, 190, 42);
    ctx.fillStyle = woodGrad; ctx.fill();
    ctx.strokeStyle = '#120905'; ctx.lineWidth = 8; ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, 130, 68, 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = brassGrad; ctx.fill();
    ctx.strokeStyle = '#2A170A'; ctx.lineWidth = 5; ctx.stroke();

    drawRoundedRect(ctx, cx - 88, 245, 176, 58, 18);
    ctx.fillStyle = brassGrad; ctx.fill();
    ctx.strokeStyle = '#2A170A'; ctx.lineWidth = 5; ctx.stroke();

    // Main carved dark-walnut shaft
    drawRoundedRect(ctx, cx - 115, 295, 230, WORLD_H - 590, 34);
    ctx.fillStyle = woodGrad; ctx.fill();
    ctx.strokeStyle = '#120905'; ctx.lineWidth = 10; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 38, 320);
    ctx.lineTo(cx - 38, WORLD_H - 320);
    ctx.strokeStyle = 'rgba(255,214,158,0.16)';
    ctx.lineWidth = 18;
    ctx.stroke();

    // Bottom finial
    drawRoundedRect(ctx, cx - 88, WORLD_H - 303, 176, 58, 18);
    ctx.fillStyle = brassGrad; ctx.fill();
    ctx.strokeStyle = '#2A170A'; ctx.lineWidth = 5; ctx.stroke();

    drawRoundedRect(ctx, cx - 56, WORLD_H - 270, 112, 190, 42);
    ctx.fillStyle = woodGrad; ctx.fill();
    ctx.strokeStyle = '#120905'; ctx.lineWidth = 8; ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, WORLD_H - 130, 68, 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = brassGrad; ctx.fill();
    ctx.strokeStyle = '#2A170A'; ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
  }

  function drawGoldStar(ctx, cx, cy, r, op) {
    ctx.save();
    ctx.globalAlpha = op;
    ctx.fillStyle = '#E9D29E';
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const ang = -Math.PI / 2 + k * Math.PI / 4;
      const rr = k % 2 === 0 ? r : r * 0.42;
      const px = cx + Math.cos(ang) * rr;
      const py = cy + Math.sin(ang) * rr;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ==================== OPT-IN v2: CONTINUOUS TILED MAP (?v2=1) ====================
  // Loaded only in v2 mode. Coordinates are world pixels; sprite x/y is the top-left corner.
  const v2 = { abEmptyPending: !!(V2_AB && V2_AB_READY[V2_AB]), started: false, tilesManifest: null, tiles: [], sprites: [], marks: [], loadedTiles: false,
               loadedSprites: false, overview: null, errors: [], layer: null, labelsDrawn: 0,
               tilesDrawn: 0, spritesDrawn: 0 };

  function v2Url(base, src) {
    const u = new URL(src, new URL(base, document.baseURI));
    return u.href;
  }
  const V2_ASSET_VERSION = '9-3yv9';
  function v2VersionedUrl(base, src, version) {
    const u = new URL(v2Url(base, src));
    u.searchParams.set('v', version || V2_ASSET_VERSION);
    return u.href;
  }
  function v2Fetch(name) {
    return fetch('./art/v2/' + name + '?v=' + encodeURIComponent(V2_ASSET_VERSION), { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(name + ': HTTP ' + r.status);
      return r.json();
    });
  }
  function v2Error(e) {
    v2.errors.push(String(e && e.message || e));
    console.error('Epic Journey v2:', e);
  }
  function v2Image(rec, url) {
    const img = new Image();
    rec.img = img;
    rec.ready = false;
    img.decoding = 'async';
    img.onload = function () {
      if (rec.img !== img) return;
      rec.ready = true;
      scheduleMapRender();
    };
    img.onerror = function () {
      if (rec.img !== img) return;
      rec.failed = true;
      v2Error(new Error('Could not load ' + url));
    };
    img.src = url;
  }
  function v2Start() {
    if (!V2 || v2.started) return;
    v2.started = true;
    v2Fetch('tiles-manifest.json').then(function (m) {
      if (!m || m.tileSize !== 1024 || !Array.isArray(m.tiles) || !(m.scale === 1 || m.scale === 0.5)) {
        throw new Error('Invalid v2 tiles manifest');
      }
      v2.tilesManifest = m;
      const base = './art/v2/tiles-manifest.json';
      v2.tiles = m.tiles.map(function (t) {
        const src = t.file || t.src;
        const url = v2VersionedUrl(base, src, m.version || V2_ASSET_VERSION);
        return { t: t, url: url, img: null, ready: false, failed: false };
      });
      if (m.overview) {
        v2.overview = { img: null, ready: false };
        const url = v2VersionedUrl(base, m.overview, m.version || V2_ASSET_VERSION);
        v2Image(v2.overview, url);
      }
      v2.loadedTiles = true;
      applyAbEmptyTiles();
      scheduleMapRender();
    }).catch(v2Error);
    v2Fetch('sprites-manifest.json').then(function (m) {
      const list = Array.isArray(m) ? m : m && m.sprites;
      if (!Array.isArray(list)) throw new Error('Invalid v2 sprites manifest');
      list.forEach(function (sp) {
        let slot = CARDS_BY_ID.get(String(sp.cardId));
        if (!slot && typeof sp.cardId === 'number') slot = CARDS_BY_SLOT.get(sp.cardId);
        if (!slot || ![sp.worldX, sp.worldY, sp.w, sp.h].every(Number.isFinite) || sp.w <= 0 || sp.h <= 0 ||
            (sp.layer_role !== undefined && sp.layer_role !== 'permanent' && sp.layer_role !== 'affliction') ||
            (sp.easter_egg !== undefined && sp.easter_egg !== null &&
             typeof sp.easter_egg !== 'boolean' && typeof sp.easter_egg !== 'string')) {
          v2Error(new Error('Invalid v2 sprite: ' + sp.id));
          return;
        }
        // Keep the original manifest entry, including layer_role and easter_egg, for later layers.
        const url = sp.src ? v2VersionedUrl('./art/v2/sprites-manifest.json', sp.src,
          sp.version || (!Array.isArray(m) && m.assetVersion) || V2_ASSET_VERSION) : null;
        const rec = markFromSprite(sp, slot, url);
        v2.marks.push(rec);
      });
      // Unknown kinds render as regular sprites through the same reveal mask.
      // Affliction and Easter-egg tags are metadata only until later reveal stages.
      markSort();
      v2.loadedSprites = true;
      if (V2_AB) v2StartAb();
      scheduleMapRender();
    }).catch(v2Error);
  }

  // Rebuild ownership for the uniform layout; the saved legacy index uses the old Period gaps.
  // The resulting index feeds the existing popBuildMask() light-wave and reveal animation.
  function v2BuildOwnerIndex() {
    const w = Math.ceil((WORLD_W - POP_X0) / POP_STEP);
    const h = Math.ceil((WORLD_H - POP_Y0) / POP_STEP);
    const own = new Uint8Array(w * h);
    const cells = {};
    const sx = SLOTS.map(function (s) { return s.x; });
    const sy = SLOTS.map(function (s) { return s.y; });
    for (let y = 0; y < h; y++) {
      const wy = POP_Y0 + (y + .5) * POP_STEP;
      let best = 0;
      for (let x = 0; x < w; x++) {
        const wx = POP_X0 + (x + .5) * POP_STEP;
        // Search outward from the card nearest in x; stop when x distance alone exceeds best.
        let seed = Math.round((wx - SLOT_X0) / 315);
        seed = Math.max(0, Math.min(SLOTS.length - 1, seed));
        best = seed;
        let bd = (wx - sx[seed]) * (wx - sx[seed]) + (wy - sy[seed]) * (wy - sy[seed]);
        for (let j = seed - 1; j >= 0; j--) {
          const dx = wx - sx[j];
          if (dx * dx > bd) continue;
          const d = dx * dx + (wy - sy[j]) * (wy - sy[j]);
          if (d < bd || (d === bd && j < best)) { bd = d; best = j; }
        }
        for (let j = seed + 1; j < SLOTS.length; j++) {
          const dx = wx - sx[j];
          if (dx * dx > bd) continue;
          const d = dx * dx + (wy - sy[j]) * (wy - sy[j]);
          if (d < bd) { bd = d; best = j; }
        }
        const n = SLOTS[best].slotNum;
        own[y * w + x] = n;
        let c = cells[n];
        if (!c) c = cells[n] = { x0: x, y0: y, x1: x, y1: y };
        if (x < c.x0) c.x0 = x;
        if (x > c.x1) c.x1 = x;
        if (y < c.y0) c.y0 = y;
        if (y > c.y1) c.y1 = y;
      }
    }
    popState.w = w; popState.h = h;
    popState.own = own;
    popState.oth = new Uint8Array(w * h);
    popState.wt = new Float32Array(w * h);
    popState.cells = cells;
    popState.baseKey = '';
  }

  // v2 only: frame the placed card and all of its sprites between the HUD and the open hand.
  function v2SpriteFrame(slot, preferredScale) {
    if (!V2 || !slot) return null;
    const list = v2.sprites.filter(function (r) { return r.slot === slot; });
    if (!list.length) return null;
    let x0 = slot.x - JUMP_CARD_W / 2, x1 = slot.x + JUMP_CARD_W / 2;
    let y0 = slot.y - 112.5, y1 = slot.y - 112.5 + JUMP_CARD_H;
    for (const r of list) {
      const p = r.sp;
      x0 = Math.min(x0, p.worldX); x1 = Math.max(x1, p.worldX + p.w);
      y0 = Math.min(y0, p.worldY); y1 = Math.max(y1, p.worldY + p.h);
    }
    const mobile = cachedVw <= 430;
    const side = mobile ? 12 : 16;
    let hud = 64;
    const hEl = document.getElementById('hudTop');
    if (hEl) {
      const r = hEl.getBoundingClientRect();
      if (r.height > 0) hud = Math.max(hud, r.bottom - cachedVpTop);
    }
    const top = hud + 12;
    let dock = cachedVh - (mobile ? 146 : 196);
    if (handTray && !handTray.hidden) {
      const cards = handTray.querySelectorAll('.hand-card');
      cards.forEach(function (el) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < cachedVpTop + cachedVh) {
          dock = Math.min(dock, r.top - cachedVpTop);
        }
      });
    }
    const bottom = Math.max(top + 100, dock - 12);
    const fit = Math.min((cachedVw - 2 * side) / (x1 - x0), (bottom - top) / (y1 - y0));
    const desired = preferredScale || getPlayScale();
    const scale = Math.max(getMinScale(), Math.min(desired, fit));
    const ux = (x0 + x1) / 2, uy = (y0 + y1) / 2;
    const c = tlHardStop(ux, uy - ((top + bottom) / 2 - cachedVh / 2) / scale, scale);
    return { x: c.x, y: c.y, scale: scale, ux: ux, uy: uy, zoomed: scale < desired, v2: true };
  }

  function v2Release(rec) {
    if (rec.img) { rec.img.onload = null; rec.img.onerror = null; rec.img.src = ''; }
    rec.img = null; rec.ready = false;
  }

  // Opt-in painted calibration patch. Base tiles remain underneath; only revealed #5/#6 cells show it.
  function v2StartPaint() {
    if (!V2_PAINT || v2.paint) return;
    const paint = v2.paint = { manifest: null, tiles: [], layer: null, drawn: 0 };
    v2Fetch('paint/patch-tiles-manifest.json').then(function (m) {
      if (!m || !m.worldBounds || !Array.isArray(m.replacedTiles)) throw new Error('Invalid painted patch manifest');
      paint.manifest = m;
      scheduleMapRender();
    }).catch(v2Error);
  }

  function v2PaintSetup(paint, base) {
    if (paint.configured) return;
    const m = paint.manifest;
    const urlBase = './art/v2/paint/patch-tiles-manifest.json';
    const matches = m.tileScale === base.scale && m.tileSize === base.tileSize &&
      m.replacedTiles.length > 0 && m.replacedTiles.every(function (t) {
        return base.tiles.some(function (b) {
          return b.col === t.col && b.row === t.row && b.worldX === t.worldX && b.worldY === t.worldY &&
                 b.worldW === t.worldW && b.worldH === t.worldH;
        });
      });
    if (matches) {
      paint.tiles = m.replacedTiles.map(function (t) {
        return { t: t, url: v2VersionedUrl(urlBase, t.file, m.version), img: null, ready: false };
      });
    } else {
      if (!m.worldOverlay) throw new Error('Painted patch grid differs and no world overlay is available');
      const b = m.worldBounds;
      paint.tiles = [{ t: { worldX: b.x, worldY: b.y, worldW: b.w, worldH: b.h },
        url: v2VersionedUrl(urlBase, m.worldOverlay, m.version), img: null, ready: false, world: true }];
    }
    paint.matches = matches;
    paint.configured = true;
  }

  // Merge adjacent revealed cells so their shared boundary does not leave a clipping seam.
  function v2PaintOutline(numbers) {
    const cells = v2BuildCellOverlay();
    const key = function (p) { return Math.round(p[0] * 100) + ',' + Math.round(p[1] * 100); };
    const edges = new Map();
    numbers.forEach(function (n) {
      const poly = cells[n - 1].poly;
      poly.forEach(function (a, i) {
        const b = poly[(i + 1) % poly.length];
        if (key(a) === key(b)) return;
        const k = [key(a), key(b)].sort().join('|');
        if (edges.has(k)) edges.delete(k);
        else edges.set(k, [a, b]);
      });
    });
    return Array.from(edges.values());
  }

  function drawV2Paint(ctx, s, tx, ty, vMinX, vMaxX, vMinY, vMaxY) {
    if (!V2_PAINT) return false;
    v2StartPaint();
    const paint = v2.paint;
    paint.drawn = 0;
    if (!paint.manifest || !v2.tilesManifest) return false;
    if (!paint.configured) {
      try { v2PaintSetup(paint, v2.tilesManifest); }
      catch (e) { paint.configured = true; v2Error(e); }
    }
    const b = paint.manifest.worldBounds;
    if (!(b.x < vMaxX && b.x + b.w > vMinX && b.y < vMaxY && b.y + b.h > vMinY)) return false;
    // Preload the visible patch tiles before placement so the first reveal is complete.
    const visible = paint.tiles.filter(function (r) {
      const t = r.t;
      return t.worldX < vMaxX && t.worldX + t.worldW > vMinX &&
             t.worldY < vMaxY && t.worldY + t.worldH > vMinY;
    });
    visible.forEach(function (r) { if (!r.img && !r.failed) v2Image(r, r.url); });
    const numbers = [5, 6].filter(function (n) { return state.placed.includes(CARDS_BY_SLOT.get(n).card.id); });
    if (!numbers.length || !visible.some(function (r) { return r.ready; })) return false;

    const maskKey = state.placed.join(',');
    const mask = (!Object.keys(popSpreads).length && !v2.maskWasAnimating &&
                  popState.maskValid && popState.maskPlacedKey === maskKey)
      ? popState.maskCanvas : popBuildMask();
    if (!mask) return false;
    if (!paint.layer) paint.layer = document.createElement('canvas');
    const layer = paint.layer;
    if (layer.width !== mapCanvas.width || layer.height !== mapCanvas.height) {
      layer.width = mapCanvas.width; layer.height = mapCanvas.height;
    }
    const g = layer.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, layer.width, layer.height);
    g.save();
    g.setTransform(canvasDpr * s, 0, 0, canvasDpr * s, canvasDpr * tx, canvasDpr * ty);
    g.beginPath();
    g.rect(b.x, b.y, b.w, b.h);
    g.clip();

    const outlineKey = numbers.join(',');
    if (!paint.outline || paint.outlineKey !== outlineKey) {
      paint.outline = v2PaintOutline(numbers);
      paint.outlineKey = outlineKey;
    }
    g.beginPath();
    const remaining = paint.outline.slice();
    while (remaining.length) {
      const first = remaining.shift();
      g.moveTo(first[0][0], first[0][1]);
      g.lineTo(first[1][0], first[1][1]);
      let end = first[1];
      while (remaining.length) {
        const i = remaining.findIndex(function (e) { return Math.hypot(e[0][0] - end[0], e[0][1] - end[1]) < .02; });
        if (i < 0) break;
        const e = remaining.splice(i, 1)[0];
        g.lineTo(e[1][0], e[1][1]);
        end = e[1];
      }
      g.closePath();
    }
    g.clip();
    visible.forEach(function (r) {
      if (!r.ready) return;
      const t = r.t;
      const x0 = Math.round((t.worldX * s + tx) * canvasDpr);
      const y0 = Math.round((t.worldY * s + ty) * canvasDpr);
      const x1 = Math.round(((t.worldX + t.worldW) * s + tx) * canvasDpr);
      const y1 = Math.round(((t.worldY + t.worldH) * s + ty) * canvasDpr);
      if (x1 <= x0 || y1 <= y0) return;
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (r.world) g.drawImage(r.img, x0, y0, x1 - x0, y1 - y0);
      else g.drawImage(r.img, 0, 0, t.worldW * paint.manifest.tileScale, t.worldH * paint.manifest.tileScale,
                       x0, y0, x1 - x0, y1 - y0);
      g.restore();
      paint.drawn++;
    });
    g.restore();

    g.setTransform(canvasDpr * s, 0, 0, canvasDpr * s, canvasDpr * tx, canvasDpr * ty);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(mask, POP_X0, POP_Y0, popState.w * POP_STEP, popState.h * POP_STEP);
    g.setTransform(1, 0, 0, 1, 0, 0);
    const mx0 = Math.max(0, Math.min(layer.width, (POP_X0 * s + tx) * canvasDpr));
    const my0 = Math.max(0, Math.min(layer.height, (POP_Y0 * s + ty) * canvasDpr));
    const mx1 = Math.max(mx0, Math.min(layer.width, ((POP_X0 + popState.w * POP_STEP) * s + tx) * canvasDpr));
    const my1 = Math.max(my0, Math.min(layer.height, ((POP_Y0 + popState.h * POP_STEP) * s + ty) * canvasDpr));
    g.clearRect(0, 0, layer.width, my0);
    g.clearRect(0, my1, layer.width, layer.height - my1);
    g.clearRect(0, my0, mx0, my1 - my0);
    g.clearRect(mx1, my0, layer.width - mx1, my1 - my0);
    g.globalCompositeOperation = 'source-over';
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(layer, 0, 0);
    ctx.restore();
    v2.maskWasAnimating = Object.keys(popSpreads).length > 0;
    return true;
  }


  // ---- v2 marks engine: per-card marks, no Voronoi clipping of the detail layer ----
  // Luke 31 Dec t2241u: match the Chronicle lab reveal pace (lab SWEEP_MS 1850 at SPEED 0.325 = ~5.7 s)
  const MARK_SWEEP_MS = Math.round(1850 / 0.325);
  const MARK_FADE_MS = 600;
  const MARK_RIM_MS = 520;
  const MARK_REACH_PAD = 80;
  const MARK_EASE = 2.15;
  const markWaves = {};
  const markPulses = {};
  let markCam = null;

  function markCardDist(slot, x, y) {
    return Math.max(0, popCardDist(slot, x, y));
  }

  function markNearestPoint(slot, m) {
    const x0 = m.worldX, y0 = m.worldY, x1 = m.worldX + m.w, y1 = m.worldY + m.h;
    let best = null, bd = Infinity;
    function consider(x, y) {
      const d = markCardDist(slot, x, y);
      if (d < bd) { bd = d; best = { x: x, y: y }; }
    }
    consider(Math.max(x0, Math.min(x1, slot.x)), Math.max(y0, Math.min(y1, slot.y)));
    for (let i = 0; i <= 8; i++) {
      const fx = x0 + (x1 - x0) * i / 8;
      const fy = y0 + (y1 - y0) * i / 8;
      consider(fx, y0); consider(fx, y1); consider(x0, fy); consider(x1, fy);
    }
    return { pt: best, dist: bd };
  }

  function markFarthestDist(slot, m) {
    let far = 0;
    const xs = [m.worldX, m.worldX + m.w], ys = [m.worldY, m.worldY + m.h];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) far = Math.max(far, markCardDist(slot, xs[i], ys[j]));
    for (let i = 1; i < 6; i++) {
      const fx = m.worldX + m.w * i / 6, fy = m.worldY + m.h * i / 6;
      far = Math.max(far, markCardDist(slot, fx, m.worldY), markCardDist(slot, fx, m.worldY + m.h));
      far = Math.max(far, markCardDist(slot, m.worldX, fy), markCardDist(slot, m.worldX + m.w, fy));
    }
    return far;
  }

  function markSlotForCard(cardId) {
    let slot = CARDS_BY_ID.get(String(cardId));
    if (!slot && typeof cardId === 'number') slot = CARDS_BY_SLOT.get(cardId);
    if (!slot && /^\d+$/.test(String(cardId))) slot = CARDS_BY_SLOT.get(Number(cardId));
    return slot || null;
  }

  function markDerive(rec) {
    const near = markNearestPoint(rec.slot, rec);
    rec.nearestPt = near.pt;
    rec.revealAt = near.dist;
    rec.farDist = markFarthestDist(rec.slot, rec);
    if (!Number.isFinite(rec.z)) rec.z = rec.worldY + rec.h;
  }

  function markSort() {
    v2.marks.sort(function (a, b) {
      if (a.z !== b.z) return a.z - b.z;
      if (a.cardNum !== b.cardNum) return a.cardNum - b.cardNum;
      return String(a.markId).localeCompare(String(b.markId));
    });
    v2.sprites = v2.marks;
  }

  function markFromSprite(sp, slot, url) {
    const rec = {
      markId: sp.id, cardId: slot.card.id, cardNum: slot.slotNum, slot: slot,
      src: sp.src || null, worldX: sp.worldX, worldY: sp.worldY, w: sp.w, h: sp.h,
      z: sp.worldY + sp.h, kind: sp.kind, sp: sp,
      img: null, ready: false, failed: false, url: url || null,
      layer_role: sp.layer_role || 'permanent',
      easter_egg: sp.easter_egg === undefined ? false : sp.easter_egg
    };
    markDerive(rec);
    return rec;
  }

  function markFromEntry(m, baseUrl, version) {
    const slot = markSlotForCard(m.cardId);
    if (!slot || !m.src || ![m.worldX, m.worldY, m.w, m.h].every(Number.isFinite) || m.w <= 0 || m.h <= 0) {
      v2Error(new Error('Invalid v2 mark: ' + (m && (m.markId || m.id))));
      return null;
    }
    const rec = {
      markId: m.markId || m.id, cardId: slot.card.id, cardNum: slot.slotNum, slot: slot,
      src: m.src, worldX: m.worldX, worldY: m.worldY, w: m.w, h: m.h,
      z: Number.isFinite(Number(m.z)) ? Number(m.z) : m.worldY + m.h,
      kind: m.kind || 'cluster',
      sp: { id: m.markId || m.id, cardId: slot.slotNum, worldX: m.worldX, worldY: m.worldY, w: m.w, h: m.h,
            kind: m.kind || 'cluster', src: m.src, label: m.label || m.markId || m.id },
      img: null, ready: false, failed: false,
      url: v2VersionedUrl(baseUrl, m.src, m.version || version || V2_ASSET_VERSION),
      layer_role: m.layer_role || 'permanent',
      easter_egg: m.easter_egg === undefined ? false : m.easter_egg
    };
    markDerive(rec);
    return rec;
  }

  function markReachFor(slot) {
    let far = 0, any = false;
    for (const m of v2.marks) {
      if (m.slot !== slot) continue;
      any = true;
      far = Math.max(far, m.farDist);
    }
    return (any ? far : 240) + MARK_REACH_PAD;
  }

  function markWaveEase(p) {
    p = Math.max(0, Math.min(1, p));
    return 1 - Math.pow(1 - p, MARK_EASE);
  }

  function markWaveFront(wave, now) {
    if (!wave) return Infinity;
    if (wave.t0 < 0) return 0;
    const p = (now - wave.t0) / wave.duration;
    if (p >= 1) return wave.reach;
    return wave.reach * markWaveEase(p);
  }

  function markTimeAtFront(wave, dist) {
    const start = wave.t0 < 0 ? performance.now() : wave.t0;
    if (dist <= 0) return start;
    const e = Math.max(0, Math.min(0.999999, dist / Math.max(1, wave.reach)));
    const p = 1 - Math.pow(1 - e, 1 / MARK_EASE);
    return start + p * wave.duration;
  }

  function markAlpha(rec, now) {
    if (!state.placed.includes(rec.cardId)) return 0;
    const wave = markWaves[rec.cardId];
    if (!wave || prefersReducedMotion()) return 1;
    if (markWaveFront(wave, now) + 0.01 < rec.revealAt) return 0;
    return Math.max(0, Math.min(1, (now - markTimeAtFront(wave, rec.revealAt)) / MARK_FADE_MS));
  }

  function markRim(rec, now) {
    if (!state.placed.includes(rec.cardId)) return 0;
    const wave = markWaves[rec.cardId];
    if (!wave || prefersReducedMotion()) return 0;
    if (markWaveFront(wave, now) + 0.01 < rec.revealAt) return 0;
    const t = (now - markTimeAtFront(wave, rec.revealAt)) / MARK_RIM_MS;
    if (t < 0 || t >= 1) return 0;
    return Math.sin(Math.PI * t);
  }

  function markWavesActive(now) {
    let active = false;
    Object.keys(markWaves).forEach(function (id) {
      const w = markWaves[id];
      if (!state.placed.includes(id)) { delete markWaves[id]; return; }
      if (w.t0 < 0) { active = true; return; }
      if (now >= w.t0 + w.duration + MARK_FADE_MS + MARK_RIM_MS) delete markWaves[id];
      else active = true;
    });
    Object.keys(markPulses).forEach(function (id) {
      if (now - markPulses[id] > 700) delete markPulses[id];
      else active = true;
    });
    return active;
  }

  function startMarkWave(slot) {
    const reach = markReachFor(slot);
    const duration = MARK_SWEEP_MS;
    const cardId = slot.card.id;
    markWaves[cardId] = { t0: -1, slot: slot, reach: reach, duration: duration };
    markPulses[cardId] = performance.now();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        const w = markWaves[cardId];
        if (w && w.t0 < 0) w.t0 = performance.now();
        scheduleMapRender();
      });
    });
    if (activeMapReveals[cardId] && activeMapReveals[cardId].rafId) cancelAnimationFrame(activeMapReveals[cardId].rafId);
    const rec = { cx: slot.x, cy: slot.y + WAVE_CARD_CY_OFF, r: 4, p: 0, rafId: 0, cardId: cardId, shape: null };
    rec.shape = waveShapeAt(slot, 0, 4);
    activeMapReveals[cardId] = rec;
    const t0 = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - t0) / duration);
      const ep = markWaveEase(p);
      rec.p = p;
      rec.r = Math.max(4, ep * reach);
      rec.shape = waveShapeAt(slot, Math.min(1, ep), Math.max(rec.r, 4));
      scheduleMapRender();
      if (p < 1) rec.rafId = requestAnimationFrame(tick);
      else {
        delete activeMapReveals[cardId];
        scheduleMapRender();
      }
    }
    rec.rafId = requestAnimationFrame(tick);
    scheduleMapRender();
  }

  function markVisibleRect() {
    const mobile = cachedVw <= 430;
    let hud = 64;
    const hEl = document.getElementById('hudTop');
    if (hEl) {
      const r = hEl.getBoundingClientRect();
      if (r.height > 0) hud = Math.max(hud, r.bottom - cachedVpTop);
    }
    let dock = cachedVh - (mobile ? 146 : 196);
    if (handTray && !handTray.hidden) {
      handTray.querySelectorAll('.hand-card').forEach(function (el) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < cachedVpTop + cachedVh) dock = Math.min(dock, r.top - cachedVpTop);
      });
    }
    return { left: 8, top: hud + 8, right: cachedVw - 8, bottom: Math.max(hud + 80, dock - 8) };
  }

  function marksOffscreen(slot) {
    const view = markVisibleRect();
    const s = cam.scale;
    const tx = cachedVw * 0.5 - cam.x * s;
    const ty = cachedVh * 0.5 - cam.y * s;
    const mine = v2.marks.filter(function (m) { return m.slot === slot; });
    if (!mine.length) return false;
    return mine.some(function (m) {
      const x0 = m.worldX * s + tx, y0 = m.worldY * s + ty;
      const x1 = (m.worldX + m.w) * s + tx, y1 = (m.worldY + m.h) * s + ty;
      return x0 < view.left - 1 || y0 < view.top - 1 || x1 > view.right + 1 || y1 > view.bottom + 1;
    });
  }

  function markFrame(slot) {
    const mine = v2.marks.filter(function (m) { return m.slot === slot; });
    let x0 = slot.x - JUMP_CARD_W / 2, x1 = slot.x + JUMP_CARD_W / 2;
    let y0 = slot.y - 112.5, y1 = slot.y + 102.5;
    mine.forEach(function (m) {
      x0 = Math.min(x0, m.worldX); x1 = Math.max(x1, m.worldX + m.w);
      y0 = Math.min(y0, m.worldY); y1 = Math.max(y1, m.worldY + m.h);
    });
    const view = markVisibleRect();
    const fit = Math.min((view.right - view.left - 16) / Math.max(1, x1 - x0),
                         (view.bottom - view.top - 16) / Math.max(1, y1 - y0));
    const scale = Math.max(getMinScale(), Math.min(cam.scale, fit));
    const ux = (x0 + x1) / 2, uy = (y0 + y1) / 2;
    const cy = uy - ((view.top + view.bottom) / 2 - cachedVh / 2) / scale;
    const c = tlHardStop(ux, cy, scale);
    return { x: c.x, y: c.y, scale: scale };
  }

  function cancelMarkCamera() {
    if (!markCam) return;
    if (markCam.raf) cancelAnimationFrame(markCam.raf);
    markCam = null;
    v2.markCamCancelled = (v2.markCamCancelled || 0) + 1;
  }

  function startMarkCamera(slot) {
    cancelMarkCamera();
    v2.markCamLast = { card: slot.slotNum, offscreen: marksOffscreen(slot), started: false };
    if (!v2.markCamLast.offscreen || prefersReducedMotion()) {
      v2.markCamSkipped = (v2.markCamSkipped || 0) + 1;
      return;
    }
    const target = markFrame(slot);
    const from = { x: cam.x, y: cam.y, scale: cam.scale };
    const t0 = performance.now();
    markCam = { raf: 0, slot: slot };
    v2.markCamLast.started = true;
    v2.markCamStarted = (v2.markCamStarted || 0) + 1;
    function step(now) {
      if (!markCam) return;
      const p = Math.min(1, (now - t0) / 780);
      const ep = easeInOutCubic(p);
      cam.x = from.x + (target.x - from.x) * ep;
      cam.y = from.y + (target.y - from.y) * ep;
      cam.scale = Math.exp(Math.log(from.scale) + (Math.log(target.scale) - Math.log(from.scale)) * ep);
      clampCamera();
      applyCamera();
      if (p < 1) markCam.raf = requestAnimationFrame(step);
      else markCam = null;
    }
    markCam.raf = requestAnimationFrame(step);
  }

  function drawMarkPulses(ctx, s, tx, ty) {
    const now = performance.now();
    const ids = Object.keys(markPulses);
    if (!ids.length) return;
    ctx.save();
    ctx.setTransform(canvasDpr * s, 0, 0, canvasDpr * s, canvasDpr * tx, canvasDpr * ty);
    ids.forEach(function (id) {
      const slot = CARDS_BY_ID.get(id);
      if (!slot) return;
      const t = Math.max(0, Math.min(1, (now - markPulses[id]) / 620));
      const a = (1 - t) * 0.9;
      const grow = 4 + t * 26;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 214, 120, ' + a.toFixed(3) + ')';
      ctx.lineWidth = Math.max(3, 6 / Math.max(s, 0.15));
      ctx.shadowColor = 'rgba(255, 196, 80, ' + (a * 0.9).toFixed(3) + ')';
      ctx.shadowBlur = 16;
      const x = slot.x - 77 - grow, y = slot.y - 112.5 - grow;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, 154 + grow * 2, 215 + grow * 2, 12);
      else ctx.rect(x, y, 154 + grow * 2, 215 + grow * 2);
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawMarksEngine(ctx, s, tx, ty, vMinX, vMaxX, vMinY, vMaxY) {
    const now = performance.now();
    const animating = markWavesActive(now);
    for (const r of v2.marks) {
      if (r.url && !r.img && !r.failed && r.worldX < vMaxX + 512 && r.worldX + r.w > vMinX - 512 &&
          r.worldY < vMaxY + 512 && r.worldY + r.h > vMinY - 512) v2Image(r, r.url);
    }
    const placed = new Set(state.placed);
    const live = v2.marks.filter(function (m) { return placed.has(m.cardId); });
    v2.spritesDrawn = 0;
    if (!live.length) {
      if (animating) scheduleMapRender();
      return;
    }
    const tiles = (v2.tilesManifest && v2.tilesManifest.tiles) || [];
    const bake = Math.max(0.2, Math.min(2, s * canvasDpr));
    const placedKey = state.placed.slice().sort().join(',');
    if (!v2.markTiles) v2.markTiles = new Map();
    const visibleTiles = tiles.filter(function (t) {
      return t.worldX < vMaxX && t.worldX + t.worldW > vMinX && t.worldY < vMaxY && t.worldY + t.worldH > vMinY;
    });

    visibleTiles.forEach(function (t) {
      const key = t.col + ',' + t.row;
      let cache = v2.markTiles.get(key);
      const readyKey = live.filter(function (m) {
        return m.worldX < t.worldX + t.worldW && m.worldX + m.w > t.worldX &&
               m.worldY < t.worldY + t.worldH && m.worldY + m.h > t.worldY;
      }).map(function (m) { return m.markId + ':' + (m.ready ? 1 : 0) + (m.composite === 'b' ? ':' + (v2.abFull && v2.abFull.ready ? 1 : 0) : ''); }).join('|');
      const cacheKey = placedKey + '|' + bake.toFixed(3) + '|' + readyKey;
      if (!cache || cache.key !== cacheKey || animating) {
        if (!cache) {
          cache = { canvas: document.createElement('canvas') };
          v2.markTiles.set(key, cache);
        }
        const cw = Math.max(1, Math.round(t.worldW * bake));
        const ch = Math.max(1, Math.round(t.worldH * bake));
        if (cache.canvas.width !== cw || cache.canvas.height !== ch) {
          cache.canvas.width = cw;
          cache.canvas.height = ch;
        }
        const g = cache.canvas.getContext('2d');
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
        g.clearRect(0, 0, cw, ch);
        g.save();
        g.setTransform(bake, 0, 0, bake, -t.worldX * bake, -t.worldY * bake);
        g.beginPath();
        g.rect(t.worldX, t.worldY, t.worldW, t.worldH);
        g.clip();
        live.forEach(function (m) {
          if (m.worldX >= t.worldX + t.worldW || m.worldX + m.w <= t.worldX ||
              m.worldY >= t.worldY + t.worldH || m.worldY + m.h <= t.worldY) return;
          const alpha = animating ? markAlpha(m, now) : 1;
          if (alpha <= 0.001) return;
          const rim = animating ? markRim(m, now) : 0;
          if (m.url && !m.img && !m.failed) v2Image(m, m.url);
          if (!(m.ready && m.img)) return;
          if (m.composite === 'b') {
            const piece = markBPiece(m);
            if (!piece) return;
            g.save();
            g.globalAlpha = alpha;
            if (rim > 0.02) {
              g.shadowColor = 'rgba(255, 186, 72, ' + (0.95 * rim).toFixed(3) + ')';
              g.shadowBlur = 22 * bake;
            }
            g.drawImage(piece, m.worldX, m.worldY, m.w, m.h);
            g.restore();
            v2.spritesDrawn++;
            return;
          }
          g.save();
          g.globalAlpha = alpha;
          if (rim > 0.02) {
            g.shadowColor = 'rgba(255, 186, 72, ' + (0.95 * rim).toFixed(3) + ')';
            g.shadowBlur = 22 * bake;
          }
          g.drawImage(m.img, m.worldX, m.worldY, m.w, m.h);
          g.restore();
          v2.spritesDrawn++;
        });
        g.restore();
        cache.key = animating ? null : cacheKey;
      }
      const x0 = Math.round((t.worldX * s + tx) * canvasDpr);
      const y0 = Math.round((t.worldY * s + ty) * canvasDpr);
      const x1 = Math.round(((t.worldX + t.worldW) * s + tx) * canvasDpr);
      const y1 = Math.round(((t.worldY + t.worldH) * s + ty) * canvasDpr);
      if (x1 > x0 && y1 > y0 && cache.canvas.width) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(cache.canvas, 0, 0, cache.canvas.width, cache.canvas.height, x0, y0, x1 - x0, y1 - y0);
        ctx.restore();
      }
    });
    if (animating) scheduleMapRender();
  }


  // B cluster masks: out = canvas*(1-mask) + full*mask, using the full painting's feather alpha.
  function markMaskCanvas(img) {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || img.width;
    c.height = img.naturalHeight || img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height);
    let alphaVaries = false;
    for (let i = 3; i < d.data.length; i += 4) {
      if (d.data[i] !== 255) { alphaVaries = true; break; }
    }
    for (let i = 0; i < d.data.length; i += 4) {
      const mask = alphaVaries ? d.data[i + 3] : d.data[i];
      d.data[i] = 255; d.data[i + 1] = 255; d.data[i + 2] = 255; d.data[i + 3] = mask;
    }
    g.putImageData(d, 0, 0);
    return c;
  }

  function markBPiece(m) {
    const full = v2.abFull;
    if (!full || !full.ready || !full.img || !(m.ready && m.img)) return null;
    if (m.piece && m.pieceFull === full.img && m.pieceMask === m.img) return m.piece;
    if (!m.maskCanvas || m.maskSrc !== m.img) {
      m.maskCanvas = markMaskCanvas(m.img);
      m.maskSrc = m.img;
    }
    const c = document.createElement('canvas');
    c.width = m.maskCanvas.width;
    c.height = m.maskCanvas.height;
    const g = c.getContext('2d');
    const fb = full.bounds;
    const sx = (m.worldX - fb.x) / fb.w * (full.img.naturalWidth || full.img.width);
    const sy = (m.worldY - fb.y) / fb.h * (full.img.naturalHeight || full.img.height);
    const sw = m.w / fb.w * (full.img.naturalWidth || full.img.width);
    const sh = m.h / fb.h * (full.img.naturalHeight || full.img.height);
    g.drawImage(full.img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(m.maskCanvas, 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-over';
    m.piece = c;
    m.pieceFull = full.img;
    m.pieceMask = m.img;
    return c;
  }

  function v2StartAb() {
    if (!V2_AB || !V2_AB_READY[V2_AB] || v2.abStarted) return;
    v2.abStarted = true;
    v2.abEmptyPending = true;
    const mode = V2_AB;
    fetch('./art/v2/ab/empty/tiles-manifest.json?v=' + encodeURIComponent('9-3yw5'), { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('ab empty manifest: HTTP ' + r.status); return r.json(); })
      .then(function (m) {
        v2.abEmpty = m;
        applyAbEmptyTiles();
        v2.abEmptyPending = false;
        if (m.worldWebp || m.worldOverlay) {
          v2.abEmptyWorld = { img: null, ready: false, failed: false };
          const src = m.worldOverlay || 'empty-patch-world.webp';
          v2Image(v2.abEmptyWorld, v2VersionedUrl('./art/v2/ab/empty/tiles-manifest.json', src, m.version || 'step7-ab'));
        }
        scheduleMapRender();
      })
      .catch(function (err) { v2.abEmptyPending = false; v2Error(err); });
    const markBase = './art/v2/ab/' + (mode === 'a' ? 'a-redraw' : mode) + '/';
    fetch(markBase + 'manifest.json?v=' + encodeURIComponent('9-3yw5'), { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('ab marks manifest: HTTP ' + r.status); return r.json(); })
      .then(function (m) {
        const list = Array.isArray(m) ? m : (m.marks || []);
        if (!Array.isArray(list)) throw new Error('Invalid A/B marks manifest');
        const version = (!Array.isArray(m) && (m.version || m.assetVersion)) || 'step7-ab';
        const added = [];
        list.forEach(function (entry) {
          const rec = markFromEntry(entry, markBase + 'manifest.json', version);
          if (rec) added.push(rec);
        });
        if (mode === 'b' && !Array.isArray(m) && m.full) {
          added.forEach(function (rec) { rec.composite = 'b'; });
          const fb = m.full;
          v2.abFull = { img: null, ready: false, failed: false,
            bounds: { x: fb.worldX, y: fb.worldY, w: fb.w, h: fb.h } };
          const fullSrc = fb.src || fb.webp;
          v2Image(v2.abFull, v2VersionedUrl(markBase + 'manifest.json', fullSrc, version));
        }
        v2.marks = v2.marks.filter(function (r) { return r.cardNum !== 5 && r.cardNum !== 6; }).concat(added);
        markSort();
        v2.abMarksReady = true;
        if (v2.markTiles) v2.markTiles.clear();
        scheduleMapRender();
      }).catch(v2Error);
  }

  function applyAbEmptyTiles() {
    const m = v2.abEmpty;
    if (!m || !v2.tiles.length) return;
    const list = m.tiles || m.replacedTiles || [];
    const base = './art/v2/ab/empty/manifest.json';
    list.forEach(function (t) {
      const rec = v2.tiles.find(function (q) {
        return (Number.isFinite(t.col) && Number.isFinite(t.row) && t.col === q.t.col && t.row === q.t.row) ||
               (t.file && (q.t.file === t.file || q.t.src === t.file));
      });
      if (!rec) return;
      let src = t.file || t.src;
      if (!src) return;
      if (src.indexOf('/') < 0) src = 'tiles/' + src;
      rec.url = v2VersionedUrl(base, src, t.version || m.version || m.assetVersion || 'step7-ab');
      if (rec.img) v2Release(rec);
      rec.failed = false;
    });
  }

  function drawV2Map(ctx, s, tx, ty, vMinX, vMaxX, vMinY, vMaxY) {
    v2Start();
    popEnsureIndex();
    ctx.save();
    clipToScrollSheet(ctx);
    ctx.setTransform(canvasDpr * s, 0, 0, canvasDpr * s, canvasDpr * tx, canvasDpr * ty);
    v2.tilesDrawn = 0;
    v2.spritesDrawn = 0;
    const m = v2.tilesManifest;
    if (m) {
      const overviewReady = v2.overview && v2.overview.ready;
      if (overviewReady) {
        ctx.drawImage(v2.overview.img, m.worldX0, m.worldY0, m.worldW, m.worldH);
      }
      const useOverview = overviewReady && s * canvasDpr <= (v2.overview.img.naturalWidth / m.worldW) * 1.15;
      const margin = m.tileSize / m.scale;
      for (const rec of v2.tiles) {
        const t = rec.t;
        const visible = t.worldX < vMaxX && t.worldX + t.worldW > vMinX &&
                        t.worldY < vMaxY && t.worldY + t.worldH > vMinY;
        if (!useOverview && visible) {
          if (!rec.img && !rec.failed && !(V2_AB && v2.abEmptyPending)) v2Image(rec, rec.url);
          if (rec.ready) {
            // Adjacent tiles share snapped device-pixel boundaries: no gaps and no overlapping draw.
            const x0 = Math.round((t.worldX * s + tx) * canvasDpr);
            const y0 = Math.round((t.worldY * s + ty) * canvasDpr);
            const x1 = Math.round(((t.worldX + t.worldW) * s + tx) * canvasDpr);
            const y1 = Math.round(((t.worldY + t.worldH) * s + ty) * canvasDpr);
            if (x1 > x0 && y1 > y0) {
              ctx.save();
              ctx.setTransform(1, 0, 0, 1, 0, 0);
              ctx.drawImage(rec.img, 0, 0, t.worldW * m.scale, t.worldH * m.scale,
                            x0, y0, x1 - x0, y1 - y0);
              ctx.restore();
              v2.tilesDrawn++;
            }
          }
        } else if (rec.img && (useOverview ||
                   t.worldX > vMaxX + margin || t.worldX + t.worldW < vMinX - margin ||
                   t.worldY > vMaxY + margin || t.worldY + t.worldH < vMinY - margin)) {
          v2Release(rec);
        }
      }
    }

    if (V2_AB && v2.abEmpty && v2.abEmptyWorld && v2.abEmptyWorld.ready && v2.abEmpty.worldBounds) {
      const b = v2.abEmpty.worldBounds;
      if (b.x < vMaxX && b.x + b.w > vMinX && b.y < vMaxY && b.y + b.h > vMinY) {
        ctx.drawImage(v2.abEmptyWorld.img, b.x, b.y, b.w, b.h);
      }
    }
    drawMarksEngine(ctx, s, tx, ty, vMinX, vMaxX, vMinY, vMaxY);
    drawMarkPulses(ctx, s, tx, ty);

    ctx.restore();
    // Advance reveal clocks even when no sprite is currently visible.
  }

  function v2MaskAt(x, y) {
    if (!popState.maskData) return 0;
    const ix = Math.floor((x - POP_X0) / POP_STEP), iy = Math.floor((y - POP_Y0) / POP_STEP);
    if (ix < 0 || iy < 0 || ix >= popState.w || iy >= popState.h) return 0;
    return popState.maskData.data[(iy * popState.w + ix) * 4 + 3];
  }


  // ---- Opt-in reveal-cell borders: ?v2=1&cells=1 ----
  // These are the exact half-plane boundaries of the nearest-card cells sampled by v2BuildOwnerIndex().
  function v2CellPolygonContains(poly, x, y) {
    let sign = 0;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const cross = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
      if (Math.abs(cross) < 1e-6) continue;
      const next = cross > 0 ? 1 : -1;
      if (sign && next !== sign) return false;
      sign = next;
    }
    return true;
  }

  function v2BuildCellOverlay() {
    if (v2.cellOverlay) return v2.cellOverlay;
    const left = SCROLL_LEFT, right = SCROLL_RIGHT, top = SCROLL_TOP, bottom = SCROLL_BOTTOM;
    const cells = SLOTS.map(function (slot) {
      let poly = [[left, top], [right, top], [right, bottom], [left, bottom]];
      const neighbours = [];
      for (const other of SLOTS) {
        if (other === slot || !poly.length) continue;
        const ax = other.x - slot.x, ay = other.y - slot.y;
        const limit = (other.x * other.x + other.y * other.y - slot.x * slot.x - slot.y * slot.y) / 2;
        const out = [];
        for (let i = 0; i < poly.length; i++) {
          const a = poly[i], b = poly[(i + 1) % poly.length];
          const da = a[0] * ax + a[1] * ay - limit;
          const db = b[0] * ax + b[1] * ay - limit;
          if (da <= 0) out.push(a);
          if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
            const t = da / (da - db);
            out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
          }
        }
        poly = out;
      }
      for (const other of SLOTS) {
        if (other === slot) continue;
        const ax = other.x - slot.x, ay = other.y - slot.y;
        const limit = (other.x * other.x + other.y * other.y - slot.x * slot.x - slot.y * slot.y) / 2;
        const len = Math.hypot(ax, ay);
        for (let i = 0; i < poly.length; i++) {
          const a = poly[i], b = poly[(i + 1) % poly.length];
          if (Math.hypot(a[0] - b[0], a[1] - b[1]) < .01) continue;
          if (Math.abs(a[0] * ax + a[1] * ay - limit) / len < .05 &&
              Math.abs(b[0] * ax + b[1] * ay - limit) / len < .05) {
            neighbours.push(other.slotNum);
            break;
          }
        }
      }
      let area = 0, cx = 0, cy = 0;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        const cross = a[0] * b[1] - b[0] * a[1];
        area += cross;
        cx += (a[0] + b[0]) * cross;
        cy += (a[1] + b[1]) * cross;
      }
      cx = Math.abs(area) > 1e-6 ? cx / (3 * area) : slot.x;
      cy = Math.abs(area) > 1e-6 ? cy / (3 * area) : slot.y;
      return { n: slot.slotNum, slot: slot, poly: poly, neighbours: neighbours, cx: cx, cy: cy };
    });
    const palette = ['#C62828', '#1565C0', '#7B1FA2', '#00796B', '#E65100', '#C2185B', '#3949AB'];
    const assigned = new Map();
    cells.forEach(function (cell) {
      const used = new Set(cell.neighbours.filter(function (n) { return assigned.has(n); }).map(function (n) { return assigned.get(n); }));
      let index = (cell.n - 1) % palette.length;
      for (let k = 0; k < palette.length; k++) {
        const candidate = (index + k) % palette.length;
        if (!used.has(candidate)) { index = candidate; break; }
      }
      assigned.set(cell.n, index);
      cell.color = palette[index];
    });
    // Draw each shared edge once, preserving a solid 3 CSS px coloured border.
    cells.forEach(function (cell) {
      cell.edges = [];
      cell.poly.forEach(function (a, i) {
        const b = cell.poly[(i + 1) % cell.poly.length];
        if (Math.hypot(a[0] - b[0], a[1] - b[1]) < .01) return;
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        const earlier = cell.neighbours.some(function (n) {
          if (n >= cell.n) return false;
          const o = cells[n - 1].slot;
          const da = (a[0] - o.x) ** 2 + (a[1] - o.y) ** 2 - (a[0] - cell.slot.x) ** 2 - (a[1] - cell.slot.y) ** 2;
          const db = (b[0] - o.x) ** 2 + (b[1] - o.y) ** 2 - (b[0] - cell.slot.x) ** 2 - (b[1] - cell.slot.y) ** 2;
          const dm = (mx - o.x) ** 2 + (my - o.y) ** 2 - (mx - cell.slot.x) ** 2 - (my - cell.slot.y) ** 2;
          const tolerance = 2 * Math.hypot(o.x - cell.slot.x, o.y - cell.slot.y) * .1;
          return Math.abs(da) < tolerance && Math.abs(db) < tolerance && Math.abs(dm) < tolerance;
        });
        if (!earlier) cell.edges.push([a, b]);
      });
    });
    v2.cellOverlay = cells;
    return cells;
  }

  function v2CellTagPosition(cell, s, tx, ty, occupied, view) {
    const slot = cell.slot;
    const xs = cell.poly.map(function (p) { return p[0]; });
    const ys = cell.poly.map(function (p) { return p[1]; });
    const minX = Math.max(Math.min.apply(null, xs), (view.left - tx) / s);
    const maxX = Math.min(Math.max.apply(null, xs), (view.right - tx) / s);
    const minY = Math.max(Math.min.apply(null, ys), (view.top - ty) / s);
    const maxY = Math.min(Math.max.apply(null, ys), (view.bottom - ty) / s);
    if (minX >= maxX || minY >= maxY) return null;

    function blocked(sx, sy, w, h) {
      if (sx - w / 2 < view.left || sx + w / 2 > view.right ||
          sy - h / 2 < view.top || sy + h / 2 > view.bottom) return true;
      return view.ui.some(function (r) {
        return sx + w / 2 > r[0] && sx - w / 2 < r[2] && sy + h / 2 > r[1] && sy - h / 2 < r[3];
      });
    }

    const baseW = String(cell.n).length > 1 ? 27 : 22;
    const sizes = s < .16 ? [1, .78, .62] : [1];
    for (const size of sizes) {
      const w = Math.round(baseW * size), h = Math.round(20 * size);
      const hw = w / (2 * s), hh = h / (2 * s);
      const gapY = (h / 2 + 7) / s, gapX = (w / 2 + 7) / s;
      const cx = cell.cx, cy = cell.cy;
      const centreVisible = !blocked(cx * s + tx, cy * s + ty, w, h);
      const candidates = [[cx, cy]];
      const besideCard = [
        [slot.x, slot.y + 102.5 + gapY],
        [slot.x, slot.y - 112.5 - gapY],
        [slot.x - 77 - gapX, slot.y - 5],
        [slot.x + 77 + gapX, slot.y - 5]
      ];
      if (!centreVisible) candidates.unshift.apply(candidates, besideCard);
      else candidates.push.apply(candidates, besideCard);

      const alternatives = [];
      for (let iy = 0; iy < 11; iy++) {
        for (let ix = 0; ix < 9; ix++) {
          alternatives.push([minX + (ix + .5) / 9 * (maxX - minX), minY + (iy + .5) / 11 * (maxY - minY)]);
        }
      }
      const targetX = centreVisible ? cx : (minX + maxX) / 2;
      const targetY = centreVisible ? cy : (minY + maxY) / 2;
      alternatives.sort(function (a, b) {
        return Math.hypot(a[0] - targetX, a[1] - targetY) - Math.hypot(b[0] - targetX, b[1] - targetY);
      });
      candidates.push.apply(candidates, alternatives);

      for (let pass = 0; pass < 2; pass++) {
        for (const p of candidates) {
          const x = p[0], y = p[1], sx = x * s + tx, sy = y * s + ty;
          if (blocked(sx, sy, w, h)) continue;
          const inside = [[-1,-1],[1,-1],[1,1],[-1,1]].every(function (q) {
            return v2CellPolygonContains(cell.poly, x + q[0] * (hw + 2 / s), y + q[1] * (hh + 2 / s));
          });
          if (!inside) continue;
          if (SLOTS.some(function (o) {
            return Math.abs(x - o.x) < 77 + hw + 3 / s && Math.abs(y - (o.y - 5)) < 107.5 + hh + 3 / s;
          })) continue;
          if (occupied.some(function (o) {
            return Math.abs(o.x - sx) < (o.w + w) / 2 + 2 && Math.abs(o.y - sy) < (o.h + h) / 2 + 2;
          })) continue;
          if (pass === 0 && view.sprites.some(function (p) {
            return Math.abs(x - (p.worldX + p.w / 2)) < p.w / 2 + hw &&
                   Math.abs(y - (p.worldY + p.h / 2)) < p.h / 2 + hh;
          })) continue;
          return { x: x, y: y, sx: sx, sy: sy, w: w, h: h, size: size };
        }
      }
    }
    return null;
  }

  function drawV2Cells(ctx, s, tx, ty) {
    if (!V2 || !V2_CELLS) return;
    const cells = v2BuildCellOverlay();
    // Map CSS coordinates to the canvas backing store so borders stay 3 CSS px at every zoom.
    const rect = mapCanvas.getBoundingClientRect();
    const dx = rect.width ? mapCanvas.width / rect.width : canvasDpr;
    const dy = rect.height ? mapCanvas.height / rect.height : canvasDpr;
    ctx.save();
    ctx.setTransform(dx, 0, 0, dy, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
    ctx.setLineDash([]);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    function visible(cell) {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      cell.poly.forEach(function (p) {
        const x = p[0] * s + tx, y = p[1] * s + ty;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      });
      return x1 >= -4 && x0 <= cachedVw + 4 && y1 >= -4 && y0 <= cachedVh + 4;
    }
    const shown = cells.filter(visible);

    function strokeEdges(backing) {
      shown.forEach(function (cell) {
        ctx.beginPath();
        cell.edges.forEach(function (e) {
          ctx.moveTo(e[0][0] * s + tx, e[0][1] * s + ty);
          ctx.lineTo(e[1][0] * s + tx, e[1][1] * s + ty);
        });
        ctx.strokeStyle = backing || cell.color;
        ctx.lineWidth = backing ? 5 : 3;
        ctx.stroke();
      });
    }
    strokeEdges('rgba(255,248,230,0.8)');
    strokeEdges(null);

    const view = { left: 3, top: 3, right: cachedVw - 3, bottom: cachedVh - 3, ui: [], sprites: [] };
    const uiElements = [document.getElementById('hudTop')];
    if (overviewBar && !overviewBar.hidden) uiElements.push(overviewBar);
    const more = document.getElementById('moreReadyPill');
    if (more && !more.hidden) uiElements.push(more);
    function addUi(el) {
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return;
      const box = [r.left - rect.left - 3, r.top - rect.top - 3, r.right - rect.left + 3, r.bottom - rect.top + 3];
      if (box[2] <= 0 || box[3] <= 0 || box[0] >= cachedVw || box[1] >= cachedVh) return;
      view.ui.push(box);
    }
    uiElements.forEach(addUi);
    if (handTray && !handTray.hidden) {
      handCards.querySelectorAll('.hand-card').forEach(addUi);
      if (fanMorePill) addUi(fanMorePill);
    }
    if (labPanelOpen) addUi(labPanel);
    view.sprites = v2.sprites.filter(function (r) { return !r.hiddenByPaint && state.placed.includes(r.slot.card.id); })
      .map(function (r) { return r.sp; });

    const occupied = [];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    shown.forEach(function (cell) {
      const tag = v2CellTagPosition(cell, s, tx, ty, occupied, view);
      if (!tag) return;
      occupied.push({ x: tag.sx, y: tag.sy, w: tag.w, h: tag.h, n: cell.n, worldX: tag.x, worldY: tag.y });
      const x = tag.sx - tag.w / 2, y = tag.sy - tag.h / 2;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, tag.w, tag.h, 5 * tag.size);
      else ctx.rect(x, y, tag.w, tag.h);
      ctx.fillStyle = cell.color;
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = '#FFF8E6';
      ctx.stroke();
      ctx.font = '700 ' + Math.max(8, Math.round(12 * tag.size)) + 'px sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(String(cell.n), tag.sx, tag.sy + .5);
    });
    v2.cellTags = occupied;
    ctx.restore();
  }

  function drawV2Labels(ctx, s, tx, ty) {
    v2.labelsDrawn = 0;
    if (!V2 || !V2_LABELS) return;
    ctx.save();
    ctx.font = '600 ' + (13 / s) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    function label(text, x, y) {
      const w = ctx.measureText(text).width + 10 / s;
      // Keep debug labels for on-screen anchors fully inside the viewport.
      const sx = x * s + tx;
      if (sx >= 0 && sx <= cachedVw && w * s + 8 <= cachedVw) {
        const clamped = Math.max(w * s / 2 + 4, Math.min(cachedVw - w * s / 2 - 4, sx));
        x = (clamped - tx) / s;
      }
      ctx.fillStyle = 'rgba(255,248,230,0.92)';
      ctx.fillRect(x - w / 2, y - 10 / s, w, 20 / s);
      ctx.fillStyle = '#3c2819';
      ctx.fillText(text, x, y);
      v2.labelsDrawn++;
    }
    for (const slot of SLOTS) label('#' + slot.slotNum + ' ' + slot.card.title, slot.x, slot.y + 135);
    for (const r of v2.sprites) {
      const p = r.sp;
      if (!r.hiddenByPaint && state.placed.includes(r.slot.card.id) && v2MaskAt(p.worldX + p.w / 2, p.worldY + p.h / 2) > 0) {
        label(String(p.label || p.id), p.worldX + p.w / 2, p.worldY - 12 / s);
      }
    }
    ctx.restore();
  }

  function renderMapCanvas() {
    if (!mapCtx || !mapCanvas.width || !mapCanvas.height) return;
    mapDirty = false;

    const ctx = mapCtx;
    const isDark = state.polarity === 'dark';
    const isSepia = state.mapStyle === 'sepia';
    const s = cam.scale;
    const tx = cachedVw * 0.5 - cam.x * s;
    const ty = cachedVh * 0.5 - cam.y * s;
    const halfW = (cachedVw * 0.5) / s;
    const halfH = (cachedVh * 0.5) / s;
    const vMinX = cam.x - halfW;
    const vMaxX = cam.x + halfW;
    const vMinY = cam.y - halfH;
    const vMaxY = cam.y + halfH;

    // ---- PASS 1: Outer Desk Ground & Scroll Parchment ----
    // v9-2g (Luke t2022u): the room background is anchored in WORLD space and drawn through the
    // same camera transform as the scroll, so desk, lamps and scroll zoom and pan as one fixed group.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#140B07'; // v9-2f: both modes sit in the darker room
    ctx.fillRect(0, 0, mapCanvas.width, mapCanvas.height);
    ctx.setTransform(canvasDpr * s, 0, 0, canvasDpr * s, canvasDpr * tx, canvasDpr * ty);
    drawEnvBackground(ctx, isDark);

    // v9-2d: soft warm contact shadow so the scroll rests physically on the lamplit desk
    drawScrollContactShadow(ctx, s, tx, ty, isDark, vMinX, vMaxX, vMinY, vMaxY);

    ctx.setTransform(canvasDpr * s, 0, 0, canvasDpr * s, canvasDpr * tx, canvasDpr * ty);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const scrollW = SCROLL_RIGHT - SCROLL_LEFT;
    const scrollH = SCROLL_BOTTOM - SCROLL_TOP;
    drawRoundedRect(ctx, SCROLL_LEFT, SCROLL_TOP, scrollW, scrollH, 14);
    if (isDark) {
      ctx.fillStyle = '#1B140E';
    } else {
      const pGrad = ctx.createLinearGradient(0, SCROLL_TOP, 0, SCROLL_BOTTOM);
      pGrad.addColorStop(0, '#DFC89E');
      pGrad.addColorStop(0.18, '#EBD9B7');
      pGrad.addColorStop(0.52, '#E5D1A9');
      pGrad.addColorStop(0.84, '#DCC497');
      pGrad.addColorStop(1, '#CFAF7E');
      ctx.fillStyle = pGrad;
    }
    ctx.fill();

    // v9-2i (Luke t2025u close-up): the inner parchment hairline rule is removed so the flat
    // parchment sheet runs clean right up to the rolled cylinders at both scroll ends.

    if (V2) {
      drawV2Map(ctx, s, tx, ty, vMinX, vMaxX, vMinY, vMaxY);
    } else {
    // ---- PASS 2: Map Artwork (3-Tier LOD with zero flash) ----
    let needOverviewFallback = currentLodTier === 3;
    if (!needOverviewFallback) {
      for (let i = 0; i < BEAT_PLATES.length; i++) {
        const bp = BEAT_PLATES[i];
        if (bp.x + bp.w >= vMinX && bp.x <= vMaxX && bp.y + bp.h >= vMinY && bp.y <= vMaxY) {
          const rec = plateCache.get(bp.id);
          if (!rec || !rec.img || !rec.decoded) {
            needOverviewFallback = true;
            break;
          }
        }
      }
    }

    if (needOverviewFallback && !livingMap.readyCount && overviewCache.img && overviewCache.decoded) {
      ctx.save();
      clipToScrollSheet(ctx);
      drawArtMapped(ctx, overviewCache.img, 0, 0, 22800, WORLD_H);
      ctx.restore();
    }

    if (currentLodTier !== 3) {
      // Soft watercolour washes (Light hybrid only, outside Pilot Plate 1, frustum-culled)
      if (!isDark && !isSepia && !livingMap.readyCount) {
        for (let i = 0; i < washEllipses.length; i++) {
          const w = washEllipses[i];
          if (w.cx + w.r < vMinX || w.cx - w.r > vMaxX || w.cy + w.r < vMinY || w.cy - w.r > vMaxY) continue;
          const wg = ctx.createRadialGradient(w.cx, w.cy, 0, w.cx, w.cy, w.r);
          wg.addColorStop(0, w.color);
          wg.addColorStop(1, 'rgba(230,213,180,0)');
          ctx.fillStyle = wg;
          ctx.beginPath();
          ctx.arc(w.cx, w.cy, w.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Procedural sepia river (beats 3-14, frustum-culled)
      if (vMaxX >= 3550 && riverPath && !livingMap.readyCount) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = isDark ? 'rgba(168,136,86,0.28)' : 'rgba(110,80,46,0.34)';
        ctx.lineWidth = 22;
        ctx.stroke(riverPath);
        ctx.strokeStyle = isDark ? 'rgba(198,164,106,0.22)' : 'rgba(154,122,82,0.28)';
        ctx.lineWidth = 8;
        ctx.stroke(riverPath);
        ctx.restore();
      }

      // Frustum-culled procedural ink terrain groups (beats 3-14)
      if (!livingMap.readyCount) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < terrainGroups.length; i++) {
        const g = terrainGroups[i];
        if (g.maxX < vMinX || g.minX > vMaxX) continue;
        for (let j = 0; j < g.items.length; j++) {
          const it = g.items[j];
          ctx.globalAlpha = isDark ? 0.34 : it.opacity;
          if (it.fill && !isDark) {
            ctx.fillStyle = it.fill;
            ctx.fill(it.path);
          }
          ctx.strokeStyle = isDark ? '#A88856' : it.stroke;
          ctx.lineWidth = it.width;
          ctx.stroke(it.path);
        }
      }
      ctx.restore();

      }

      // Decoded nearby beat plates (or Pure Terrain Living Base + Single-Pass Clipped Event Stamps!)
      const activeTheme = activeArtTheme();
      const livingBaseImg = livingPilot.ready ? livingPilot.baseImgs[activeTheme] : null;
      if (livingMap.readyCount) {
        // v9-3c: the populated strips are opaque and cover the whole scroll sheet, so the living
        // terrain underneath is hidden. Skip it once every strip over the view is cached.
        if (!popCoversView(vMinX, vMaxX)) drawLivingTerrain(ctx, activeTheme, vMinX, vMaxX, vMinY, vMaxY, false);
        drawTwoLayerMap(ctx, vMinX, vMaxX);
        drawLivingStamps(ctx, activeTheme, vMinX, vMaxX, vMinY, vMaxY, false);
      }
      ctx.save();
      clipToScrollSheet(ctx);
      for (let i = 0; livingMap.readyCount ? false : i < BEAT_PLATES.length; i++) {
        const bp = BEAT_PLATES[i];
        if (bp.x + bp.w < vMinX || bp.x > vMaxX || bp.y + bp.h < vMinY || bp.y > vMaxY) continue;
        if (bp.id === 'beat-01-02' && livingBaseImg && livingBaseImg.decoded && livingBaseImg.img) {
          const bx = livingPilot.baseBox ? livingPilot.baseBox.x : bp.x;
          const by = livingPilot.baseBox ? livingPilot.baseBox.y : bp.y;
          const bw = livingPilot.baseBox ? livingPilot.baseBox.w : bp.w;
          const bh = livingPilot.baseBox ? livingPilot.baseBox.h : bp.h;
          drawArtMapped(ctx, livingBaseImg.img, bx, by, bw, bh);
        } else {
          const rec = plateCache.get(bp.id);
          if (rec && rec.img && rec.decoded) {
            drawArtMapped(ctx, rec.img, bp.x, bp.y, bp.w, bp.h);
          }
        }
      }

      ctx.restore();
      // Single-pass transparent RGBA Living Event Stamps (drawn ONLY when card is placed; clipped to expanding golden wavefront during ~2.4s reveal!)
      if (!livingMap.readyCount && livingPilot.ready && livingPilot.stamps.length && mapToggles.stickers === 'on') {
        for (let i = 0; mapToggles.stickers === 'on' && i < livingPilot.stamps.length; i++) {
          const st = livingPilot.stamps[i];
          if (!state.placed.includes(st.cardId)) continue;
          if (st.x + st.w < vMinX || st.x > vMaxX || st.y + st.h < vMinY || st.y > vMaxY) continue;
          const srec = st.imgs[activeTheme] || st.imgs.hybrid;
          if (!srec || !srec.decoded || !srec.img) continue;
          const rev = activeMapReveals[st.cardId];
          if (rev && rev.p < 1) {
            ctx.save();
            if (rev.shape) traceWaveShape(ctx, rev.shape, 0);
            else { ctx.beginPath(); ctx.arc(rev.cx, rev.cy, Math.max(2, rev.r), 0, Math.PI * 2); }
            ctx.clip();
            drawArtMapped(ctx, srec.img, st.x, st.y, st.w, st.h);
            ctx.restore();
          } else {
            drawArtMapped(ctx, srec.img, st.x, st.y, st.w, st.h);
          }
        }
      }

      // Legacy Covenant gold-leaf ornaments: keep them off the populated two-layer map,
      // where they cover the story scenes. Reveal waves and the connecting route are separate.
      for (let i = 0; !popWanted() && i < COVENANT_SLOTS.length; i++) {
        const sl = CARDS_BY_SLOT.get(COVENANT_SLOTS[i]);
        if (!sl) continue;
        const cx = sl.x, cy = sl.y + 65;
        if (cx + 600 < vMinX || cx - 600 > vMaxX || cy + 600 < vMinY || cy - 600 > vMaxY) continue;
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, 470, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(212,168,67,0.20)'; ctx.lineWidth = 28; ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, 470, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(212,168,67,0.58)'; ctx.lineWidth = 9; ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, 470, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(233,210,158,0.84)'; ctx.lineWidth = 3; ctx.stroke();
        drawGoldStar(ctx, cx - 520, cy - 470, 46, 0.90);
        drawGoldStar(ctx, cx + 540, cy - 430, 34, 0.82);
        drawGoldStar(ctx, cx + 470, cy + 520, 28, 0.75);
        ctx.restore();
      }
    }

    // Dark Option B warm lantern-amber revealed lift around placed cards
    if (isDark && currentBlooms.length) {
      for (let i = 0; i < currentBlooms.length; i++) {
        const b = currentBlooms[i];
        const lr = b.r * 0.96;
        if (b.cx + lr < vMinX || b.cx - lr > vMaxX || b.cy + lr < vMinY || b.cy - lr > vMaxY) continue;
        const lg = ctx.createRadialGradient(b.cx, b.cy, 0, b.cx, b.cy, lr);
        lg.addColorStop(0, 'rgba(217, 155, 68, 0.22)');
        lg.addColorStop(0.48, 'rgba(58, 40, 23, 0.42)');
        lg.addColorStop(0.76, 'rgba(45, 32, 20, 0.20)');
        lg.addColorStop(1, 'rgba(27, 20, 14, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(b.cx, b.cy, lr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ---- PASS 2B: Living Landscape in Tier 3 Overview (pure terrain base replaces the baked mosaic landmarks; placed stamps drawn on top) ----
    if (currentLodTier === 3 && livingMap.readyCount) {
      const ovT = activeArtTheme();
      if (!popCoversView(vMinX, vMaxX)) drawLivingTerrain(ctx, ovT, vMinX, vMaxX, vMinY, vMaxY, true);
      drawTwoLayerMap(ctx, vMinX, vMaxX);
      drawLivingStamps(ctx, ovT, vMinX, vMaxX, vMinY, vMaxY, true);
    } else if (currentLodTier === 3 && livingPilot.ready) {
      const ovTheme = activeArtTheme();
      const ovBase = livingPilot.baseImgs[ovTheme];
      if (ovBase && ovBase.decoded && ovBase.img) {
        ctx.save();
        clipToScrollSheet(ctx);
        const bx = livingPilot.baseBox ? livingPilot.baseBox.x : 540;
        const by = livingPilot.baseBox ? livingPilot.baseBox.y : 640;
        const bw = livingPilot.baseBox ? livingPilot.baseBox.w : 3060;
        const bh = livingPilot.baseBox ? livingPilot.baseBox.h : 3260;
        drawArtMapped(ctx, ovBase.img, bx, by, bw, bh);
        for (let i = 0; mapToggles.stickers === 'on' && i < livingPilot.stamps.length; i++) {
          const st = livingPilot.stamps[i];
          if (!state.placed.includes(st.cardId)) continue;
          const srec = st.imgs[ovTheme] || st.imgs.hybrid;
          if (!srec || !srec.decoded || !srec.img) continue;
          drawArtMapped(ctx, srec.img, st.x, st.y, st.w, st.h);
        }
        ctx.restore();
      }
    }

    }

    // ---- PASS 3: v9-2d Unified Room-Darkness Lightmap (scroll + desk share one room shadow) ----
    // Built on the low-res shroud canvas; composited later, after the deckled edges and handles,
    // so the whole scroll frame sits in the same room darkness. Placed-card blooms and the
    // card-to-circle morph wave punch through exactly as before.
    const sw = shroudCanvas.width;
    const sh = shroudCanvas.height;
    const sx = sw / Math.max(1, cachedVw);
    const sy = sh / Math.max(1, cachedVh);
    buildRoomDarknessLightmap(isDark, s, tx, ty, sw, sh, sx, sy, vMinX, vMaxX, vMinY, vMaxY);

    // ---- PASS 4: Above-Shroud Layer (Golden Thread, Period Headers, Rollers, Overview Markers) ----
    ctx.setTransform(canvasDpr * s, 0, 0, canvasDpr * s, canvasDpr * tx, canvasDpr * ty);

    // Period headers & subtle divider ticks (frustum-culled)
    if (!V2) {
    ctx.save();
    ctx.font = '700 112px Cinzel, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = isDark ? 'rgba(226,196,138,0.82)' : 'rgba(232,197,116,0.72)';
    for (let i = 0; i < periodHeaders.length; i++) {
      const ph = periodHeaders[i];
      if (ph.endX < vMinX || ph.startX > vMaxX) continue;
      if (680 >= vMinY - 140 && 680 <= vMaxY + 140) {
        ctx.fillText(ph.label, ph.midX, 680);
      }
      if (i > 0 && ph.startX >= vMinX && ph.startX <= vMaxX) {
        ctx.beginPath();
        ctx.moveTo(ph.startX, SCROLL_TOP + 80);
        ctx.lineTo(ph.startX, SCROLL_TOP + 220);
        ctx.strokeStyle = 'rgba(212,168,67,0.32)';
        ctx.lineWidth = 5;
        ctx.stroke();
      }
    }
    ctx.restore();

    }

    drawFourWindsSeal(ctx);

    // Double-stroked illuminated golden timeline thread (v9-2m: Path Style toggle)
    if (mapToggles.path === 'straight' || !threadSegments.length) {
      if (threadPath) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (!isDark) {
          // Option A subtle sepia keyline so golden thread pops on sunlit parchment
          ctx.strokeStyle = 'rgba(68, 42, 18, 0.42)';
          ctx.lineWidth = 17;
          ctx.stroke(threadPath);
        }
        // Soft wide gold halo stroke
        ctx.strokeStyle = 'rgba(212, 168, 67, 0.30)';
        ctx.lineWidth = 24;
        ctx.stroke(threadPath);
        // Crisp illuminated gold core
        ctx.strokeStyle = '#F3D37A';
        ctx.lineWidth = 8;
        ctx.stroke(threadPath);
        ctx.restore();
      }
    } else {
      drawWigglyThread(ctx, vMinX, vMaxX, isDark, mapToggles.path);
    }

    // v9-2h (Luke t2023u): clean newly-cut top & bottom parchment edges, beneath the rollers
    drawCleanScrollCutEdges(ctx, isDark, vMinX, vMaxX, vMinY, vMaxY);

    // Carved scroll handles on left and right ends (frustum-culled; hidden in the overview, shown at min zoom / scroll ends)
    const centredOverview = cam.scale >= getOverviewScale() * 0.985 &&
      Math.abs(cam.x - WORLD_W * 0.5) < 600 && Math.abs(cam.y - WORLD_H * 0.5) < 600;
    if (!centredOverview && vMinX <= SCROLL_LEFT + 160) {
      if (!drawCarvedScrollHandle(ctx, 'left', isDark)) drawScrollRoller(ctx, SCROLL_LEFT);
    }
    if (!centredOverview && vMaxX >= SCROLL_RIGHT - 160) {
      if (!drawCarvedScrollHandle(ctx, 'right', isDark)) drawScrollRoller(ctx, SCROLL_RIGHT);
    }

    // v9-2d: composite the unified room darkness ABOVE background + scroll + terrain + edges + handles
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(shroudCanvas, 0, 0, mapCanvas.width, mapCanvas.height);
    drawPlacedCardWarmGlow(ctx, isDark, s, tx, ty, vMinX, vMaxX, vMinY, vMaxY);

    // ---- PASS 3B: Active Map Light-Bloom Wavefronts (~2.4s; card-shaped -> expanding circle, Reveal Lab light streak) ----
    // v9-1h: draw in world space (the shroud composite above leaves the context in device pixels)
    ctx.setTransform(canvasDpr * s, 0, 0, canvasDpr * s, canvasDpr * tx, canvasDpr * ty);
    const revKeys = Object.keys(activeMapReveals);
    if (revKeys.length) {
      const nowMs = performance.now();
      for (let i = 0; i < revKeys.length; i++) {
        const rev = activeMapReveals[revKeys[i]];
        if (!rev || rev.r <= 2) continue;
        if (!rev.cardId) rev.cardId = revKeys[i];
        drawCardCircleWavefront(ctx, rev, isDark, nowMs);
      }
    }


    if (V2 && V2_CELLS) {
      drawV2Cells(ctx, s, tx, ty);
      ctx.setTransform(canvasDpr * s, 0, 0, canvasDpr * s, canvasDpr * tx, canvasDpr * ty);
    }

    if (V2 && V2_LABELS) {
      ctx.setTransform(canvasDpr * s, 0, 0, canvasDpr * s, canvasDpr * tx, canvasDpr * ty);
      drawV2Labels(ctx, s, tx, ty);
    }

    // Tier 3 Overview crisp mini-card markers along the thread (ZERO HTML Story Zones needed!)
    if (currentLodTier === 3) {
      ctx.save();
      const placedSet = new Set(state.placed);
      const handSet = new Set(state.hand);
      for (let i = 0; i < SLOTS.length; i++) {
        const sl = SLOTS[i];
        if (sl.x + 120 < vMinX || sl.x - 120 > vMaxX || sl.y + 160 < vMinY || sl.y - 220 > vMaxY) continue;
        const isPlaced = placedSet.has(sl.card.id);
        const isHand = !isPlaced && handSet.has(sl.card.id);
        const isMilestone = MILESTONE_SLOTS.has(sl.slotNum); // slots carry slotNum (sl.num was undefined, so markers never drew)

        if (isPlaced) {
          if (cardSpriteCache.decoded) {
            // v8-14: faithful mini card front at the full world card size (154 x 215, same as .card-well)
            const n = sl.slotNum;
            const col = (n - 1) % 13;
            const row = Math.floor((n - 1) / 13);
            const dx = sl.x - 77, dy = sl.y - 112.5; // .card-well centre sits 5px above slot.y (measured), so the swap has zero jump
            ctx.save();
            ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(74, 48, 20, 0.42)';
            ctx.shadowBlur = 18;
            ctx.shadowOffsetY = 8;
            drawRoundedRect(ctx, dx, dy, 154, 215, 10);
            ctx.fillStyle = isDark ? '#1B140E' : '#E6D5B4';
            ctx.fill();
            ctx.restore();
            ctx.drawImage(cardSpriteCache.img, col * 96, row * 134, 96, 134, dx, dy, 154, 215);
            // v8-14: match the placed card's own 2px soft gold border so Tier 2 -> Tier 3 stays seamless
            drawRoundedRect(ctx, dx, dy, 154, 215, 10);
            ctx.lineWidth = 2;
            ctx.strokeStyle = 'rgba(242, 206, 126, 0.85)';
            ctx.stroke();
          } else {
            // Fallback while the sprite sheet is still decoding: luminous mini-card marker
            drawRoundedRect(ctx, sl.x - 52, sl.y - 72, 104, 144, 12);
            ctx.fillStyle = isDark ? '#3A6B9C' : '#2C5C8A';
            ctx.fill();
            ctx.lineWidth = 10;
            ctx.strokeStyle = '#F3D37A';
            ctx.stroke();
          }
        } else if (isHand) {
          // Glowing active drop slot ring
          ctx.beginPath();
          ctx.arc(sl.x, sl.y, 62, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(243, 211, 122, 0.24)';
          ctx.fill();
          ctx.lineWidth = 12;
          ctx.strokeStyle = '#F3D37A';
          ctx.stroke();
        } else {
          // Unplaced warm antique dot
          ctx.beginPath();
          ctx.arc(sl.x, sl.y, 30, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? 'rgba(216, 188, 136, 0.42)' : 'rgba(232, 197, 116, 0.56)';
          ctx.fill();
        }

        // 5 Crimson milestone markers (Luke t568u)
        if (isMilestone) {
          ctx.beginPath();
          ctx.arc(sl.x, sl.y - (isPlaced && cardSpriteCache.decoded ? 168 : 115), 42, 0, Math.PI * 2); // clear the top of the 215px mini card
          ctx.fillStyle = '#C83E32';
          ctx.fill();
          ctx.lineWidth = 8;
          ctx.strokeStyle = '#F5D68A';
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  function escapeXml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function formatLordSmallCaps(html) {
    return html.replace(/\b(the)\s+(LORD|Lord)\b/g, '$1 <span class="sc">Lord</span>');
  }

  // ==================== BUILD 52 BORDERLESS STORY ZONES ====================
  const zoneEls = new Map();
  const labReveals = new Map();
  const activeBloomFracs = {};

  function renderParagraphWithPopovers(text, card) {
    const popovers = card.popovers || [];
    const safe = escapeHtml(text);
    const withChips = safe.replace(/\[([^\]]+?)\s*ⓘ\]/g, function (_, termText) {
      const cleanTerm = termText.trim();
      const match = popovers.find(p =>
        (p.term && p.term.toLowerCase() === cleanTerm.toLowerCase()) ||
        (p.label && p.label.toLowerCase() === cleanTerm.toLowerCase())
      ) || popovers[0];
      const pid = match ? match.id : '';
      return '<button type="button" class="info-chip" data-popover-id="' + escapeHtml(pid) + '" data-card-id="' + escapeHtml(card.id) + '">' +
        '<span>' + cleanTerm + '</span>' +
        '<span class="info-chip-dot" aria-hidden="true">i</span>' +
      '</button>';
    });
    return formatLordSmallCaps(withChips);
  }

  function stripPopoverMarkup(text) {
    return formatLordSmallCaps(escapeHtml(String(text || '')).replace(/\[([^\]]+?)\s*ⓘ\]/g, '$1'));
  }


  // ==================== v9-2 LIVING-MAP PERIOD PACKS (manifest-driven, Periods 1..N) ====================
  // Oholiab production art: art/periods/period-0N/{manifest.json, base tiles, event stamps}.
  // Periods are discovered by probing period-01, period-02, ... so a new Period folder drops in with no code change.
  const LIVING_ART_V = '?v=9-3y';
  const LIVING_PERIOD_MAX_PROBE = 12;
  const LIVING_THEME_KEYS = { hybrid: 'hybrid-10-4', sepia: 'sepia-10-2', dark: 'nocturnal-option-b' };
  const livingMap = {
    periods: [],      // { n, dir, tiles: [], stamps: [] }
    tiles: [],        // flat, sorted by x
    stamps: [],       // flat, sorted by zOrder
    readyCount: 0,
    probed: false
  };

  function livingFileUrl(dir, f) {
    if (!f) return null;
    if (typeof f === 'object') f = f.file;
    if (!f) return null;
    if (/^(https?:|\/)/.test(f)) return f + LIVING_ART_V;
    return dir + '/' + f.replace(/^\.\//, '') + LIVING_ART_V;
  }

  function livingThemeFiles(files, dir) {
    const out = { hybrid: null, sepia: null, dark: null };
    if (!files) return out;
    ['hybrid', 'sepia', 'dark'].forEach(function (t) {
      const k = LIVING_THEME_KEYS[t];
      out[t] = livingFileUrl(dir, files[k] || files[t] || null);
    });
    if (!out.hybrid) out.hybrid = out.sepia || out.dark;
    if (!out.sepia) out.sepia = out.hybrid;
    if (!out.dark) out.dark = out.hybrid;
    return out;
  }

  function livingWorldBox(item) {
    const w = item.world || item;
    const x = Number(w.x), y = Number(w.y), ww = Number(w.w), hh = Number(w.h);
    if (![x, y, ww, hh].every(Number.isFinite) || ww <= 0 || hh <= 0) return null;
    return { x: x, y: y, w: ww, h: hh };
  }

  function registerLivingPeriod(n, dir, m) {
    if (!m || !Array.isArray(m.baseTiles)) return false;
    const period = { n: n, dir: dir, tiles: [], stamps: [] };
    m.baseTiles.forEach(function (t, i) {
      const box = livingWorldBox(t);
      if (!box) return;
      period.tiles.push(Object.assign({ id: t.tileId || ('p' + n + '-' + i), period: n, files: livingThemeFiles(t.files, dir), imgs: {}, low: {}, shown: null }, box));
    });
    (Array.isArray(m.stamps) ? m.stamps : []).forEach(function (s) {
      const box = livingWorldBox(s);
      const slotNum = Number(s.slotNum || s.slot);
      const slot = CARDS_BY_SLOT.get(slotNum);
      if (!box || !slot) return;
      period.stamps.push(Object.assign({ cardId: slot.card.id, slotNum: slotNum, period: n, zOrder: Number(s.zOrder) || slotNum, files: livingThemeFiles(s.files, dir), imgs: {}, shown: null }, box));
    });
    if (!period.tiles.length) return false;
    livingMap.periods.push(period);
    livingMap.periods.sort(function (a, b) { return a.n - b.n; });
    livingMap.tiles = [];
    livingMap.stamps = [];
    livingMap.periods.forEach(function (p) {
      livingMap.tiles = livingMap.tiles.concat(p.tiles);
      livingMap.stamps = livingMap.stamps.concat(p.stamps);
    });
    livingMap.tiles.sort(function (a, b) { return a.x - b.x; });
    livingMap.stamps.sort(function (a, b) { return a.zOrder - b.zOrder; });
    livingMap.readyCount = livingMap.periods.length;
    refreshLivingArtLayout();
    return true;
  }

  function initLivingMapLoader() {
    if (V2) return;
    if (typeof fetch !== 'function') return;
    // Preferred: art/periods/index.json lists the finished Period folders (no 404 probing).
    fetch(ASSET_BASE + '/periods/index.json' + LIVING_ART_V)
      .then(function (res) {
        const ct = res.headers && res.headers.get ? (res.headers.get('content-type') || '') : '';
        if (!res.ok || /text\/html/i.test(ct)) return null;
        return res.json().catch(function () { return null; });
      })
      .then(function (idx) {
        const list = idx && Array.isArray(idx.periods) ? idx.periods : null;
        if (!list || !list.length) { probeLivingPeriods(); return; }
        Promise.all(list.map(function (entry) {
          const nn = Number(typeof entry === 'object' ? entry.period : entry);
          const folder = (typeof entry === 'object' && entry.folder) ? entry.folder : ('period-' + (nn < 10 ? '0' : '') + nn);
          const dir = ASSET_BASE + '/periods/' + folder;
          return fetch(dir + '/manifest.json' + LIVING_ART_V)
            .then(function (res) { return res.ok ? res.json() : null; })
            .then(function (m) { return m ? { nn: nn, dir: dir, m: m } : null; })
            .catch(function () { return null; });
        })).then(function (rows) {
          rows.forEach(function (r) { if (r) registerLivingPeriod(r.nn, r.dir, r.m); });
          livingMap.probed = true;
          if (!livingMap.readyCount) initLivingPilotLoader();
          syncMapPlates(true);
          scheduleMapRender();
        });
      })
      .catch(function () { probeLivingPeriods(); });
  }

  function probeLivingPeriods() {
    let n = 1;
    let misses = 0;
    function next() {
      if (n > LIVING_PERIOD_MAX_PROBE || misses >= 1) {
        livingMap.probed = true;
        if (!livingMap.readyCount) initLivingPilotLoader(); // legacy pilot fallback only if no Period pack exists
        return;
      }
      const nn = n++;
      const dir = ASSET_BASE + '/periods/period-' + (nn < 10 ? '0' : '') + nn;
      fetch(dir + '/manifest.json' + LIVING_ART_V)
        .then(function (res) {
          const ct = res.headers && res.headers.get ? (res.headers.get('content-type') || '') : '';
          if (!res.ok || /text\/html/i.test(ct)) return null;
          return res.json().catch(function () { return null; });
        })
        .then(function (m) {
          if (m && registerLivingPeriod(nn, dir, m)) {
            misses = 0;
            syncMapPlates(true);
            scheduleMapRender();
          } else {
            misses++;
          }
          next();
        })
        .catch(function () { misses++; next(); });
    }
    next();
  }

  function livingImgReady(rec) { return !!(rec && rec.decoded && rec.img); }

  function ensureLivingImg(owner, theme, lowRes) {
    const url = owner.files[theme] || owner.files.hybrid;
    if (!url) return;
    const store = lowRes ? owner.low : owner.imgs;
    const cur = store[theme];
    if (cur && (cur.decoded || cur.loading)) return;
    const rec = { img: null, decoded: false, loading: true };
    store[theme] = rec;
    loadDecodedCanvasImg(url, function (img) {
      if (store[theme] !== rec) { evictCanvasImg(img); return; }
      if (lowRes) {
        // Tier 3 Overview: keep a small downscaled copy so all Periods fit comfortably in iPhone memory.
        try {
          const targetW = Math.min(img.naturalWidth, 640);
          const sc = targetW / img.naturalWidth;
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.naturalWidth * sc));
          c.height = Math.max(1, Math.round(img.naturalHeight * sc));
          const g = c.getContext('2d');
          g.imageSmoothingEnabled = true;
          g.imageSmoothingQuality = 'high';
          g.drawImage(img, 0, 0, c.width, c.height);
          rec.img = c;
        } catch (e) {
          rec.img = img;
        }
        if (rec.img !== img) evictCanvasImg(img);
      } else {
        rec.img = img;
      }
      rec.decoded = true;
      rec.loading = false;
      owner.shown = theme;
      scheduleMapRender();
    });
  }

  function pickLivingImg(owner, theme, preferLow) {
    const order = (preferLow ? [owner.low, owner.imgs] : [owner.imgs, owner.low]).filter(Boolean);
    for (let i = 0; i < order.length; i++) {
      if (livingImgReady(order[i][theme])) return order[i][theme].img;
    }
    // Theme swap without flicker: hold the previously shown theme until the new one decodes.
    const prev = owner.shown;
    if (prev && prev !== theme) {
      for (let i = 0; i < order.length; i++) {
        if (livingImgReady(order[i][prev])) return order[i][prev].img;
      }
    }
    for (let i = 0; i < order.length; i++) {
      const ks = Object.keys(order[i]);
      for (let j = 0; j < ks.length; j++) if (livingImgReady(order[i][ks[j]])) return order[i][ks[j]].img;
    }
    return null;
  }

  function evictLivingFull(tile) {
    Object.keys(tile.imgs).forEach(function (t) {
      const rec = tile.imgs[t];
      if (rec && rec.img && rec.img.tagName === 'IMG') evictCanvasImg(rec.img);
    });
    tile.imgs = {};
  }

  function syncLivingMapTiles(theme) {
    if (!livingMap.readyCount) return;
    const overview = currentLodTier === 3;
    const s = Math.max(0.02, cam.scale);
    const halfW = (cachedVw * 0.5) / s;
    const mountMinX = cam.x - halfW - Math.max(800, halfW * 1.5);
    const mountMaxX = cam.x + halfW + Math.max(800, halfW * 1.5);
    const evictMinX = cam.x - halfW - Math.max(1600, halfW * 2.5);
    const evictMaxX = cam.x + halfW + Math.max(1600, halfW * 2.5);
    for (let i = 0; i < livingMap.tiles.length; i++) {
      const t = livingMap.tiles[i];
      if (overview) {
        ensureLivingImg(t, theme, true);
        evictLivingFull(t);
        continue;
      }
      const inMount = t.x + t.w >= mountMinX && t.x <= mountMaxX;
      const inKeep = t.x + t.w >= evictMinX && t.x <= evictMaxX;
      if (inMount) ensureLivingImg(t, theme, false);
      else if (!inKeep) evictLivingFull(t);
    }
    // Stamps: only for placed cards (small files), active theme.
    const placed = state.placed;
    for (let i = 0; i < livingMap.stamps.length; i++) {
      const st = livingMap.stamps[i];
      if (placed.includes(st.cardId)) ensureLivingImg(st, theme, false);
    }
  }

  // v9-2b: terrain / parchment art stays strictly inside the scroll sheet, never past the carved handles.
  function clipToScrollSheet(ctx) {
    ctx.beginPath();
    ctx.rect(SCROLL_LEFT, SCROLL_TOP, SCROLL_RIGHT - SCROLL_LEFT, SCROLL_BOTTOM - SCROLL_TOP);
    ctx.clip();
  }


  // ==================== v9-2p TWO-LAYER MAP, ALL 7 PERIODS (SPI-233) ====================
  // Oholiab period-01-two-layer-v2 + period-02..07-two-layer-v1: each period is a matched pair,
  // Layer 1 pure geography + Layer 2 populated world, painted natively for Tight + Period Breath
  // (SLOT_DX 315/+70), image = world/2, y 340..5460, 200 world px seam overlap between neighbours.
  // Layer 2 is revealed only by placed cards: each placed card's own light pool (existing radius)
  // plus a soft r~220 pool on that card's own anchorRect (dual mask). Unplaced cards' anchorRects
  // are punched back to Layer 1 so a neighbour's pool never spoils them.
  const TL_ART_V = '?v=9-3y';
  const TL_DIR = ASSET_BASE + '/two-layer/';
  const TL_SEAL_SRC = ASSET_BASE + '/period-01-two-layer-v1/four-winds-seal.webp' + TL_ART_V;
  const TL_STRIPS = [
    { p: 1, x0: 540, x1: 4230, cards: [1, 10] },
    { p: 2, x0: 4030, x1: 6288, cards: [11, 16] },
    { p: 3, x0: 6088, x1: 7932, cards: [17, 21] },
    { p: 4, x0: 7732, x1: 10208, cards: [22, 28] },
    { p: 5, x0: 10008, x1: 12798, cards: [29, 36] },
    { p: 6, x0: 12598, x1: 15388, cards: [37, 44] },
    { p: 7, x0: 15188, x1: 18346, cards: [45, 52] }
  ];
  const TL_Y0 = 340, TL_H = 5120;
  const TL_OVERLAP = 200;          // world px seam overlap, linear crossfade
  const TL_ANCHOR_R = 220;         // world px soft pool on the card's own anchorRect centre (minimum)
  const TL_ANCHOR_FEATHER = 60;    // v9-2q C3: pool extends this far past the hero bbox edge
  const TL_ANCHOR_DELAY_MS = 200;  // anchor pool blooms ~200 ms after the card's wave starts
  const TL_ANCHOR_BLOOM_MS = 700;
  const TL_KEEP_MARGIN = 2600;     // world px beyond the view before a strip is released (mobile)
  // [slotNum, cardId, period, anchorRect x, y, w, h] from periods-two-layer-guides/epic-journey-all-52-315-coords.json
  const TL_ANCHORS = [[1, "1-1", 1, 1110.0, 1714.0, 200.0, 156.0], [2, "1-2", 1, 1378.0, 1154.0, 274.0, 196.0], [3, "1-3", 1, 1636.0, 2720.0, 258.0, 158.0], [4, "1-4", 1, 1998.0, 3548.0, 262.0, 160.0], [5, "1-5", 1, 2344.0, 3552.0, 268.0, 200.0], [6, "1-6", 1, 2648.0, 3934.0, 264.0, 152.0], [7, "1-7", 1, 2946.0, 2840.0, 284.0, 196.0], [8, "1-8", 1, 3262.0, 2612.0, 292.0, 194.0], [9, "1-9", 1, 3570.0, 2812.0, 300.0, 200.0], [10, "1-10", 1, 3866.0, 3134.0, 246.0, 152.0], [11, "2-1", 2, 4350.0, 3016.0, 254.0, 156.0], [12, "2-2", 2, 4588.0, 2134.0, 294.0, 196.0], [13, "2-3", 2, 4900.0, 2314.0, 298.0, 200.0], [14, "2-4", 2, 5212.0, 2512.0, 214.0, 156.0], [15, "2-5", 2, 5538.0, 3370.0, 272.0, 154.0], [16, "2-6", 2, 5846.0, 2198.0, 296.0, 190.0], [17, "3-1", 3, 6218.0, 2040.0, 332.0, 216.0], [18, "3-2", 3, 6514.0, 3134.0, 308.0, 134.0], [19, "3-3", 3, 6850.0, 3430.0, 322.0, 134.0], [20, "3-4", 3, 7100.0, 2522.0, 286.0, 168.0], [21, "3-5", 3, 7544.0, 2274.0, 296.0, 202.0], [22, "4-1", 4, 7860.0, 2956.0, 336.0, 136.0], [23, "4-2", 4, 8220.0, 2602.0, 304.0, 132.0], [24, "4-3", 4, 8470.0, 1782.0, 272.0, 186.0], [25, "4-4", 4, 8868.0, 1688.0, 296.0, 212.0], [26, "4-5", 4, 9118.0, 3074.0, 272.0, 132.0], [27, "4-6", 4, 9436.0, 2568.0, 332.0, 220.0], [28, "4-7", 4, 9726.0, 3666.0, 210.0, 134.0], [29, "5-1", 5, 10112.0, 3240.0, 290.0, 202.0], [30, "5-2", 5, 10490.0, 3408.0, 260.0, 194.0], [31, "5-3", 5, 10800.0, 3146.0, 294.0, 184.0], [32, "5-4", 5, 11112.0, 3608.0, 300.0, 132.0], [33, "5-5", 5, 11402.0, 2596.0, 284.0, 186.0], [34, "5-6", 5, 11752.0, 2956.0, 240.0, 128.0], [35, "5-7", 5, 12030.0, 2472.0, 290.0, 202.0], [36, "5-8", 5, 12400.0, 2838.0, 282.0, 132.0], [37, "6-1", 6, 12798.0, 2196.0, 272.0, 126.0], [38, "6-2", 6, 13100.0, 2128.0, 256.0, 132.0], [39, "6-3", 6, 13400.0, 2276.0, 260.0, 136.0], [40, "6-4", 6, 13666.0, 2108.0, 194.0, 126.0], [41, "6-5", 6, 14004.0, 2040.0, 264.0, 132.0], [42, "6-6", 6, 14260.0, 2306.0, 244.0, 134.0], [43, "6-7", 6, 14754.0, 2010.0, 238.0, 136.0], [44, "6-8", 6, 15074.0, 1952.0, 264.0, 136.0], [45, "7-1", 7, 15342.0, 1968.0, 274.0, 122.0], [46, "7-2", 7, 15660.0, 2246.0, 274.0, 136.0], [47, "7-3", 7, 15982.0, 2070.0, 258.0, 130.0], [48, "7-4", 7, 16322.0, 2014.0, 246.0, 124.0], [49, "7-5", 7, 16614.0, 1982.0, 246.0, 122.0], [50, "7-6", 7, 16924.0, 2038.0, 264.0, 130.0], [51, "7-7", 7, 17242.0, 1890.0, 262.0, 132.0], [52, "7-8", 7, 17570.0, 1482.0, 346.0, 138.0]];
  const TL_SEAM_PATCHES = [{"file":"seam-p1-side1-0.webp","p":1,"seam":1,"x":4030,"y":3086,"w":124,"h":240,"src":"909404daaa650514"},{"file":"seam-p2-side1-0.webp","p":2,"seam":2,"x":6088,"y":2184,"w":108,"h":218,"src":"9064350c6c2f2581"},{"file":"seam-p2-side2-0.webp","p":3,"seam":2,"x":6170,"y":1994,"w":118,"h":292,"src":"9064350c6c2f2581"},{"file":"seam-p3-side1-0.webp","p":3,"seam":3,"x":7732,"y":2234,"w":152,"h":276,"src":"4c5d743c653813e7"},{"file":"seam-p3-side2-0.webp","p":4,"seam":3,"x":7814,"y":2922,"w":118,"h":192,"src":"4c5d743c653813e7"},{"file":"seam-p4-side2-0.webp","p":5,"seam":4,"x":10064,"y":3202,"w":144,"h":278,"src":"58a4e2ddd9c4e7dd"},{"file":"seam-p5-side1-0.webp","p":5,"seam":5,"x":12598,"y":2794,"w":140,"h":214,"src":"899c93efacce3f7c"},{"file":"seam-p6-side1-0.webp","p":6,"seam":6,"x":15188,"y":1904,"w":188,"h":234,"src":"84510b6a410097ed"},{"file":"seam-p6-side2-0.webp","p":7,"seam":6,"x":15306,"y":1942,"w":82,"h":170,"src":"84510b6a410097ed"}]; // generated by build-seam-hero-patches.py
  const TL_ANCHOR_BY_ID = new Map(TL_ANCHORS.map(function (a) { return [a[1], a]; }));
  TL_STRIPS.forEach(function (s) {
    s.w = s.x1 - s.x0;
    s.l1 = null; s.l2 = null; s.loading = false; s.failed = false; s.want = 0;
  });
  const tlState = { seal: null, sealLoading: false, scratch: {}, fade: null, animating: false };

  function tlSpacingOk() { return mapToggles.spacing === 'breath'; }
  function tlWanted() { return V2 || ((mapToggles.map === 'new' || mapToggles.map === 'heroes') && tlSpacingOk()); }
  function tlStripReady(s) { return !!(s.l1 && s.l2) && !s.failed; }
  // Any strip drawn? (used for sticker suppression / debug)
  function twoLayerActive() {
    if (V2) return true;
    return tlWanted() && TL_STRIPS.some(tlStripReady);
  }
  function tlPeriodForSlot(n) {
    for (let i = 0; i < TL_STRIPS.length; i++) if (n >= TL_STRIPS[i].cards[0] && n <= TL_STRIPS[i].cards[1]) return i;
    return -1;
  }

  function tlLoadImg(url, onOk, onFail) {
    const img = new Image();
    img.decoding = 'async';
    let done = false;
    const ok = function () { if (done) return; done = true; if (img.naturalWidth > 0) onOk(img); else onFail(); };
    const fail = function () { if (done) return; done = true; onFail(); };
    img.addEventListener('error', fail, { once: true });
    img.src = url;
    if (typeof img.decode === 'function') {
      img.decode().then(ok).catch(function () {
        if (img.complete) { if (img.naturalWidth > 0) ok(); else fail(); }
        else img.addEventListener('load', ok, { once: true });
      });
    } else {
      img.addEventListener('load', ok, { once: true });
    }
    return img;
  }
  function tlL2Src(s) {
    return heroesWanted() ? TL_DIR + 'v9-2t-heroes/p' + s.p + '-layer2.webp' + TL_ART_V
                          : TL_DIR + 'p' + s.p + '-ink.webp' + TL_ART_V;
  }
  function tlEnsureStrip(s) {
    if (V2) return;
    const wantHero = heroesWanted();
    if ((s.l1 || s.l2 || s.loading) && s.heroArt !== undefined && s.heroArt !== wantHero) {
      if (s.loading) return;
      tlReleaseStrip(s);
    }
    if (s.loading || s.failed || tlStripReady(s)) return;
    s.loading = true;
    s.heroArt = wantHero;
    if (wantHero) tlEnsureSeamPatches(s);
    let pending = 2, bad = false;
    const fin = function () {
      pending--;
      if (pending > 0) return;
      s.loading = false;
      if (bad) { s.failed = true; s.l1 = null; s.l2 = null; }
      scheduleMapRender();
    };
    tlLoadImg(TL_DIR + 'p' + s.p + '-layer1.webp' + TL_ART_V, function (img) { s.l1 = img; fin(); }, function () { bad = true; fin(); });
    tlLoadImg(tlL2Src(s), function (img) { s.l2 = img; fin(); }, function () { bad = true; fin(); });
  }
  function tlEnsureSeal() {
    if (tlState.seal || tlState.sealLoading) return;
    tlState.sealLoading = true;
    tlLoadImg(TL_SEAL_SRC, function (img) { tlState.seal = img; scheduleMapRender(); }, function () { tlState.sealLoading = false; });
  }
  function tlReleaseStrip(s) {
    if (s.loading) return;
    s.l1 = null; s.l2 = null;
    popReleaseCache(s);
    tlReleaseSeamPatches(s);
  }

  function tlScratch(key, w, h) {
    let c = tlState.scratch[key];
    if (!c) { c = document.createElement('canvas'); tlState.scratch[key] = c; }
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    return c;
  }

  // Seam alpha for strip i: left overlap fades in if the left neighbour is drawn (or still loading),
  // right overlap fades out only if the right neighbour failed (otherwise the next strip fades in on top).
  function tlSeamFlags(i, drawn) {
    const left = i > 0;
    const right = i < TL_STRIPS.length - 1 ? TL_STRIPS[i + 1].failed : false;
    return { left: left, right: right };
  }
  function tlApplySeams(c, s, flags) {
    if (!flags.left && !flags.right) return;
    const g = c.getContext('2d');
    const w = c.width, h = c.height;
    const ov = w * (TL_OVERLAP / s.w);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    // destination-out erases only inside the filled overlap rect (destination-in would wipe the rest).
    g.globalCompositeOperation = 'destination-out';
    if (flags.left) {
      const grad = g.createLinearGradient(0, 0, ov, 0);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, ov + 1, h);
    }
    if (flags.right) {
      const grad = g.createLinearGradient(w - ov, 0, w, 0);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,1)');
      g.fillStyle = grad;
      g.fillRect(w - ov - 1, 0, ov + 1, h);
    }
    g.restore();
  }

  // v9-2q C5: brief brightness/contrast bloom on a freshly revealed hero, then settle to normal Layer 2.
  const TL_HERO_BLOOM_DELAY_MS = 1200;  // earliest start; also waits until the reveal camera has returned to play zoom
  const TL_HERO_BLOOM_MS = 850;        // within the requested 600-900 ms
  const TL_HERO_BLOOM_BRIGHT = 0.22;   // peak +22% brightness
  const TL_HERO_BLOOM_CONTRAST = 0.18; // peak +18% contrast
  const tlHeroBlooms = {};             // cardId -> start ms (fresh placements only)
  const tlHeroBloomStart = {};         // cardId -> ms when the bloom itself began
  function tlHeroBloomEnv(cardId, now) {
    const t0 = tlHeroBlooms[cardId];
    if (t0 == null) return 0;
    // The cinematic reveal camera stays pulled back until about 7.8 s, so a fixed 1500 ms
    // delay played the bloom while zoomed out and it was over before play zoom returned.
    // Hold the bloom until the reveal camera has finished, and never before the hero is shown.
    const cameraBusy = (typeof revealCam !== 'undefined' && revealCam.active) || cam.isRevealing;
    if (cameraBusy || now - t0 < TL_HERO_BLOOM_DELAY_MS) { tlState.animating = true; return 0; }
    if (tlHeroBloomStart[cardId] == null) tlHeroBloomStart[cardId] = now;
    const t = (now - tlHeroBloomStart[cardId]) / TL_HERO_BLOOM_MS;
    if (t >= 1) { delete tlHeroBlooms[cardId]; delete tlHeroBloomStart[cardId]; return 0; }
    tlState.animating = true;
    return Math.sin(Math.PI * Math.max(0, t)); // 0 -> 1 -> 0
  }
  function tlDrawHeroBloom(ctx, s, flags, cardId, env, iw, ih) {
    const a = TL_ANCHOR_BY_ID.get(cardId);
    if (!a || env <= 0) return;
    const kx = iw / s.w, ky = ih / TL_H;
    const pad = 40;
    const bx = a[3] - pad, by = a[4] - pad, bw = a[5] + pad * 2, bh = a[6] + pad * 2;
    const cw = Math.max(1, Math.ceil(bw * kx)), ch = Math.max(1, Math.ceil(bh * ky));
    const fx = tlScratch('heroBloom', cw, ch);
    const f = fx.getContext('2d');
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.globalCompositeOperation = 'source-over';
    f.globalAlpha = 1;
    f.filter = 'none';
    f.clearRect(0, 0, cw, ch);
    f.filter = 'brightness(' + (1 + TL_HERO_BLOOM_BRIGHT * env).toFixed(3) + ') contrast(' + (1 + TL_HERO_BLOOM_CONTRAST * env).toFixed(3) + ')';
    f.drawImage(s.l2, (bx - s.x0) * kx, (by - TL_Y0) * ky, bw * kx, bh * ky, 0, 0, cw, ch);
    f.filter = 'none';
    const mask = tlState.scratch.mask;
    f.save();
    f.globalCompositeOperation = 'destination-in';
    if (mask) f.drawImage(mask, (bx - s.x0) * kx, (by - TL_Y0) * ky, bw * kx, bh * ky, 0, 0, cw, ch);
    // v9-2t: ellipse inscribed in the bloom canvas, monotonically fading to zero with zero slope at its edge.
    f.translate(cw / 2, ch / 2);
    f.scale(cw / 2, ch / 2);
    f.fillStyle = tlBloomFadeGradient(f);
    f.fillRect(-1, -1, 2, 2);
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.drawImage(tlHeroDetailMask(s, a), 0, 0, cw, ch);
    f.restore();
    if (flags.left || flags.right) {
      const ov = iw * (TL_OVERLAP / s.w);
      f.save();
      f.globalCompositeOperation = 'destination-out';
      if (flags.left) {
        const x0 = (s.x0 - bx) * kx;
        const grad = f.createLinearGradient(x0, 0, x0 + ov, 0);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        f.fillStyle = grad;
        f.fillRect(0, 0, Math.max(0, x0 + ov + 1), ch);
      }
      if (flags.right) {
        const x1 = (s.x1 - bx) * kx;
        const grad = f.createLinearGradient(x1 - ov, 0, x1, 0);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,1)');
        f.fillStyle = grad;
        f.fillRect(Math.min(cw, x1 - ov - 1), 0, cw, ch);
      }
      f.restore();
    }
    ctx.save();
    ctx.globalAlpha = Math.min(1, env * 1.15);
    ctx.drawImage(fx, bx, by, bw, bh);
    ctx.restore();
  }

  function tlAnchorBloom(cardId, now) {
    const rev = activeMapReveals[cardId];
    if (!rev || rev.p >= 1 || !rev.t0) return 1;
    const t = (now - rev.t0 - TL_ANCHOR_DELAY_MS) / TL_ANCHOR_BLOOM_MS;
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    tlState.animating = true;
    return 1 - Math.pow(1 - t, 2);
  }

  // v9-2t: bloom follows the hero's own L2-vs-L1 detail, softly blurred, never an outer glowing ring.
  const tlBloomDetailCache = new Map();
  function tlHeroDetailMask(s, a) {
    const key = s.p + ':' + a[0];
    const hit = tlBloomDetailCache.get(key);
    if (hit) return hit.canvas;
    const kx = s.l2.naturalWidth / s.w, ky = s.l2.naturalHeight / TL_H;
    const bx = a[3] - 40, by = a[4] - 40, bw = a[5] + 80, bh = a[6] + 80;
    const w = Math.max(1, Math.ceil(bw * kx / 2)), h = Math.max(1, Math.ceil(bh * ky / 2));
    const raw = document.createElement('canvas');
    raw.width = w; raw.height = h;
    const r = raw.getContext('2d', { willReadFrequently: true });
    // Draw only the intersection with this strip, so off-strip sampling cannot smear the edge.
    const ix0 = Math.max(bx, s.x0), ix1 = Math.min(bx + bw, s.x1);
    const iy0 = Math.max(by, TL_Y0), iy1 = Math.min(by + bh, TL_Y0 + TL_H);
    const out = document.createElement('canvas');
    out.width = w; out.height = h;
    const o = out.getContext('2d');
    if (ix1 > ix0 && iy1 > iy0) {
      const dx = (ix0 - bx) / bw * w, dy = (iy0 - by) / bh * h;
      const dw = (ix1 - ix0) / bw * w, dh = (iy1 - iy0) / bh * h;
      const args = [(ix0 - s.x0) * kx, (iy0 - TL_Y0) * ky, (ix1 - ix0) * kx, (iy1 - iy0) * ky, dx, dy, dw, dh];
      r.drawImage(s.l2, ...args);
      r.globalCompositeOperation = 'difference';
      r.drawImage(s.l1, ...args);
      const im = r.getImageData(0, 0, w, h);
      for (let i = 0; i < im.data.length; i += 4) {
        const diff = im.data[i] + im.data[i + 1] + im.data[i + 2];
        const u = Math.max(0, Math.min(1, (diff - 24) / 76));
        im.data[i] = im.data[i + 1] = im.data[i + 2] = 255;
        im.data[i + 3] = Math.round(255 * u * u * (3 - 2 * u));
      }
      r.globalCompositeOperation = 'source-over';
      r.putImageData(im, 0, 0);
      o.filter = 'blur(1.5px)';
      o.drawImage(raw, 0, 0);
      o.drawImage(raw, 0, 0);
      o.filter = 'none';
    }
    if (tlBloomDetailCache.size >= 12) {
      const first = tlBloomDetailCache.keys().next().value;
      tlBloomDetailCache.delete(first);
    }
    tlBloomDetailCache.set(key, { canvas: out });
    return out;
  }

  function tlBloomFadeGradient(g) {
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const u = Math.max(0, Math.min(1, (t - 0.2) / 0.8));
      const a = 1 - u * u * u * (u * (u * 6 - 15) + 10);
      grad.addColorStop(t, 'rgba(0,0,0,' + a.toFixed(4) + ')');
    }
    return grad;
  }

  // v9-2q C3: anchor pool sized to the regenerated hero bbox (ellipse), never smaller than the old r220 circle.
  function tlAnchorRadii(a, scale) {
    const rx = Math.max(TL_ANCHOR_R, a[5] / 2 + TL_ANCHOR_FEATHER);
    const ry = Math.max(TL_ANCHOR_R, a[6] / 2 + TL_ANCHOR_FEATHER);
    return [rx * scale, ry * scale];
  }
  function tlSoftEllipse(m, cx, cy, rx, ry, alpha, hole) {
    if (rx <= 0 || ry <= 0 || alpha <= 0) return;
    m.save();
    m.translate(cx, cy);
    m.scale(1, ry / rx);
    tlSoftPool(m, 0, 0, rx, alpha, hole);
    m.restore();
  }

  function tlSoftPool(m, cx, cy, r, alpha, hole) {
    if (r <= 0 || alpha <= 0) return;
    const grad = m.createRadialGradient(cx, cy, 0, cx, cy, r);
    if (!hole) {
      // v9-2t: monotonic falloff with no shoulder; reaches zero alpha and zero slope at the edge.
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const u = Math.max(0, Math.min(1, (t - 0.35) / 0.65));
        const a = alpha * (1 - u * u * u * (u * (u * 6 - 15) + 10));
        grad.addColorStop(t, 'rgba(255,255,255,' + a.toFixed(4) + ')');
      }
    } else {
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const u = Math.max(0, Math.min(1, (t - 0.7) / 0.3));
        const a = alpha * (1 - u * u * u * (u * (u * 6 - 15) + 10));
        grad.addColorStop(t, 'rgba(0,0,0,' + a.toFixed(4) + ')');
      }
    }
    m.fillStyle = grad;
    m.beginPath();
    m.arc(cx, cy, r, 0, Math.PI * 2);
    m.fill();
  }

  // Build the Layer 2 reveal mask for strip s (strip-image pixels).
  function tlBuildMask(s, iw, ih, region) {
    const mask = tlScratch(region ? 'seamMask' : 'mask', iw, ih);
    const maskY = region ? region.y0 : TL_Y0;
    const maskH = region ? region.h : TL_H;
    let m = mask.getContext('2d');
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.globalCompositeOperation = 'source-over';
    m.clearRect(0, 0, iw, ih);
    const kx = iw / s.w, ky = ih / maskH;
    const R = lightRadiusWorld;
    const now = performance.now();
    const placed = state.placed;
    let any = false;
    tlState.animating = false;
    const drawCardReveal = function (cardId) {
      const slot = CARDS_BY_ID.get(cardId);
      if (!slot) return false;
      const rev = activeMapReveals[cardId];
      const frac = (lastBloomOverrides && Object.prototype.hasOwnProperty.call(lastBloomOverrides, cardId))
        ? lastBloomOverrides[cardId] : 1;
      const cx = slot.x, cy = slot.y + 65;
      const a = TL_ANCHOR_BY_ID.get(cardId);
      const reach = R + TL_ANCHOR_R + 900;
      if (cx + reach < s.x0 || cx - reach > s.x1) return false;
      // Card light pool, clipped to the Reveal Lab light-streak wave while it sweeps out.
      m.save();
      m.scale(kx, ky);
      m.translate(-s.x0, -maskY);
      if (rev && rev.p < 1 && rev.shape) {
        traceWaveShape(m, rev.shape, 0);
        m.clip();
      }
      const rr = Math.max(1, R * Math.max(0.03, frac));
      tlSoftPool(m, cx, cy, rr, 1, false);
      m.restore();
      // Anchor pool on this card's own anchorRect, blooming ~200 ms after the wave starts.
      if (a) {
        const bloom = tlAnchorBloom(cardId, now) * Math.max(0, Math.min(1, frac));
        if (bloom > 0) {
          const ax = a[3] + a[5] / 2, ay = a[4] + a[6] / 2;
          const bs = 0.55 + 0.45 * bloom;
          // Wider outer falloff; the spoiler guards below still hide unplaced heroes.
          const rr = tlAnchorRadii(a, bs * 1.2);
          m.save();
          m.scale(kx, ky);
          m.translate(-s.x0, -maskY);
          tlSoftEllipse(m, ax, ay, rr[0], rr[1], bloom, false);
          m.restore();
        }
      }
      return true;
    };
    placed.forEach(function (cardId) { if (drawCardReveal(cardId)) any = true; });
    if (!any) return null;
    // Spoiler guard: every unplaced card's anchorRect goes back to Layer 1.
    m.save();
    m.scale(kx, ky);
    m.translate(-s.x0, -maskY);
    m.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < TL_ANCHORS.length; i++) {
      const a = TL_ANCHORS[i];
      if (placed.includes(a[1])) continue;
      const ax = a[3] + a[5] / 2, ay = a[4] + a[6] / 2;
      if (ax + 330 < s.x0 || ax - 330 > s.x1) continue;
      const hr = tlAnchorRadii(a, 1);
      tlSoftEllipse(m, ax, ay, Math.max(hr[0], a[5] / 2 + 70), Math.max(hr[1], a[6] / 2 + 70), 1, true);
    }
    m.restore();
    // v9-2s: a neighbouring unplaced card's spoiler guard must not erase a placed card's own hero.
    // Restore only that placed card's hero rectangle; the unplaced hero stays hidden.
    for (const cardId of placed) {
      const a = TL_ANCHOR_BY_ID.get(cardId);
      if (!a) continue;
      if (a[3] + a[5] < s.x0 || a[3] > s.x1) continue;
      if (region && (a[4] + a[6] < region.y0 || a[4] > region.y0 + region.h)) continue;
      let affected = false;
      for (const o of TL_ANCHORS) {
        if (placed.includes(o[1])) continue;
        const rx = Math.max(TL_ANCHOR_R, o[5] / 2 + 70);
        const ry = Math.max(TL_ANCHOR_R, o[6] / 2 + 70);
        const ox = o[3] + o[5] / 2, oy = o[4] + o[6] / 2;
        if (a[3] < ox + rx && a[3] + a[5] > ox - rx && a[4] < oy + ry && a[4] + a[6] > oy - ry) {
          affected = true; break;
        }
      }
      if (!affected) continue;
      // v9-2t: restore the placed hero through a softly blurred area around its rectangle.
      const feather = 24;
      const px0 = Math.max(0, Math.floor((a[3] - feather - s.x0) * kx));
      const py0 = Math.max(0, Math.floor((a[4] - feather - maskY) * ky));
      const px1 = Math.min(iw, Math.ceil((a[3] + a[5] + feather - s.x0) * kx));
      const py1 = Math.min(ih, Math.ceil((a[4] + a[6] + feather - maskY) * ky));
      if (px1 <= px0 || py1 <= py0) continue;
      const rw = px1 - px0, rh = py1 - py0;
      const local = tlScratch('restoreHero', rw, rh);
      const lc = local.getContext('2d');
      lc.setTransform(1, 0, 0, 1, 0, 0);
      lc.globalCompositeOperation = 'source-over';
      lc.filter = 'none';
      lc.clearRect(0, 0, rw, rh);
      lc.setTransform(1, 0, 0, 1, -px0, -py0);
      const mainMask = m;
      m = lc;
      drawCardReveal(cardId);
      m = mainMask;
      lc.setTransform(1, 0, 0, 1, 0, 0);

      const fade = tlScratch('restoreFade', rw, rh);
      const fc = fade.getContext('2d');
      fc.setTransform(1, 0, 0, 1, 0, 0);
      fc.globalCompositeOperation = 'source-over';
      fc.filter = 'none';
      fc.clearRect(0, 0, rw, rh);
      fc.filter = 'blur(' + Math.max(1, 6 * kx).toFixed(2) + 'px)';
      fc.fillStyle = '#fff';
      fc.fillRect((a[3] - s.x0) * kx - px0, (a[4] - maskY) * ky - py0, a[5] * kx, a[6] * ky);
      fc.filter = 'none';

      // Preserve the centre of the placed hero while feathering its outer edge.
      fc.globalCompositeOperation = 'source-over';
      fc.filter = 'blur(' + Math.max(1, 4 * kx).toFixed(2) + 'px)';
      const inset = Math.min(10, a[5] / 4, a[6] / 4);
      fc.fillRect((a[3] + inset - s.x0) * kx - px0, (a[4] + inset - maskY) * ky - py0,
                  (a[5] - 2 * inset) * kx, (a[6] - 2 * inset) * ky);
      fc.filter = 'none';

      // Keep every unplaced neighbouring hero hidden.
      for (const o of TL_ANCHORS) {
        if (placed.includes(o[1])) continue;
        if (o[3] < a[3] + a[5] + feather && o[3] + o[5] > a[3] - feather &&
            o[4] < a[4] + a[6] + feather && o[4] + o[6] > a[4] - feather) {
          fc.clearRect((o[3] - s.x0) * kx - px0, (o[4] - maskY) * ky - py0, o[5] * kx, o[6] * ky);
        }
      }
      lc.globalCompositeOperation = 'destination-in';
      lc.drawImage(fade, 0, 0);
      lc.globalCompositeOperation = 'source-over';
      m.save();
      m.setTransform(1, 0, 0, 1, 0, 0);
      m.globalCompositeOperation = 'source-over';
      m.drawImage(local, px0, py0);
      m.restore();
    }
    return mask;
  }

  // v9-2s: restore Layer 2 detail that only one strip has in a seam overlap.
  // Drawn after both strips because the right strip's Layer 1 otherwise covers the left strip's heroes.
  function tlEnsureSeamPatches(s) {
    if (!heroesWanted()) return;
    for (const pt of TL_SEAM_PATCHES) {
      if (pt.p !== s.p || pt.img || pt.loading || pt.failed) continue;
      pt.loading = true;
      const gen = pt.gen || 0;
      tlLoadImg(TL_DIR + 'v9-2t-heroes/' + pt.file + TL_ART_V, function (img) {
        if ((pt.gen || 0) !== gen) return;
        pt.loading = false;
        pt.img = img;
        scheduleMapRender();
      }, function () {
        if ((pt.gen || 0) !== gen) return;
        pt.loading = false;
        pt.failed = true; // keep the plain linear crossfade; don't fail the whole strip
      });
    }
  }

  function tlReleaseSeamPatches(s) {
    for (const pt of TL_SEAM_PATCHES) {
      if (pt.p !== s.p) continue;
      pt.img = null;
      pt.loading = false;
      pt.gen = (pt.gen || 0) + 1;
    }
  }

  function tlDrawSeamPatches(ctx, s, vMinX, vMaxX) {
    for (const pt of TL_SEAM_PATCHES) {
      if (pt.p !== s.p || !pt.img) continue;
      if (pt.x + pt.w < vMinX - 50 || pt.x > vMaxX + 50) continue;
      const iw = pt.img.naturalWidth, ih = pt.img.naturalHeight;
      const wasAnimating = tlState.animating;
      const region = { x0: pt.x, x1: pt.x + pt.w, w: pt.w, y0: pt.y, h: pt.h };
      const mask = tlBuildMask(region, iw, ih, region);
      tlState.animating = tlState.animating || wasAnimating;
      if (!mask) continue;
      const c = tlScratch('seamPatch', iw, ih);
      const g = c.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, iw, ih);
      g.drawImage(pt.img, 0, 0);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(mask, 0, 0);
      g.globalCompositeOperation = 'source-over';
      ctx.drawImage(c, pt.x, pt.y, pt.w, pt.h);

      // Carry the brief hero bloom across the restored part of the seam as well.
      for (const bid of Object.keys(tlHeroBlooms)) {
        const bslot = CARDS_BY_ID.get(bid);
        const a = TL_ANCHOR_BY_ID.get(bid);
        if (!bslot || !a || !state.placed.includes(bid) || tlHeroBloomStart[bid] == null) continue;
        if (a[3] + a[5] + 40 <= pt.x || a[3] - 40 >= pt.x + pt.w ||
            a[4] + a[6] + 40 <= pt.y || a[4] - 40 >= pt.y + pt.h) continue;
        const env = tlHeroBloomStart[bid] == null ? 0 : Math.sin(Math.PI * Math.max(0, Math.min(1,
          (performance.now() - tlHeroBloomStart[bid]) / TL_HERO_BLOOM_MS)));
        if (env <= 0) continue;
        const fx = tlScratch('seamBloom', iw, ih);
        const f = fx.getContext('2d');
        f.setTransform(1, 0, 0, 1, 0, 0);
        f.globalCompositeOperation = 'source-over';
        f.clearRect(0, 0, iw, ih);
        f.filter = 'brightness(' + (1 + TL_HERO_BLOOM_BRIGHT * env).toFixed(3) + ') contrast(' + (1 + TL_HERO_BLOOM_CONTRAST * env).toFixed(3) + ')';
        f.drawImage(c, 0, 0);
        f.filter = 'none';
        const k = iw / pt.w;
        const cx = (a[3] + a[5] / 2 - pt.x) * k;
        const cy = (a[4] + a[6] / 2 - pt.y) * k;
        // Copy the same elliptical fade used by the main bloom.
        const fade = tlScratch('seamBloomFade', iw, ih);
        const q = fade.getContext('2d');
        q.setTransform(1, 0, 0, 1, 0, 0);
        q.globalCompositeOperation = 'source-over';
        q.clearRect(0, 0, iw, ih);
        q.translate(cx, cy);
        q.scale(Math.max(1, (a[5] + 80) * k / 2), Math.max(1, (a[6] + 80) * k / 2));
        q.fillStyle = tlBloomFadeGradient(q);
        q.fillRect(-1, -1, 2, 2);
        f.globalCompositeOperation = 'destination-in';
        f.drawImage(fade, 0, 0);
        f.drawImage(tlHeroDetailMask(s, a),
          (a[3] - 40 - pt.x) * k, (a[4] - 40 - pt.y) * (ih / pt.h),
          (a[5] + 80) * k, (a[6] + 80) * (ih / pt.h));
        f.globalCompositeOperation = 'source-over';
        ctx.save();
        ctx.globalAlpha = Math.min(1, env * 1.15);
        ctx.drawImage(fx, pt.x, pt.y, pt.w, pt.h);
        ctx.restore();
      }
    }
  }

  // ==================== v9-3a POPULATED AFTER-MAP: OWNERSHIP CELLS + INK SPREAD ====================
  // One continuous after layer (Layer 2). The map is split into 52 cells, one per card, by nearest
  // card ALONG Ezra's route (cell-owner-index.png, 8 world px per texel, borders feathered 70 px).
  // Placing a card spreads ink outwards from the card's rounded rect, clipped to its own cell, over
  // ~900 ms, until the whole cell is the after layer. Unplaced cells stay plain. Saved progress
  // shows placed cells already detailed.
  const POP_INDEX_SRC = TL_DIR + 'cell-owner-index.png' + TL_ART_V;
  const POP_STEP = V2 ? 16 : 8;
  const POP_X0 = 540, POP_Y0 = 340;
  const POP_SPREAD_MS = 900;
  const POP_FRONT_SOFT = 70;       // world px soft edge of the spreading front
  const POP_NOISE_AMP = 110;       // world px irregularity of the front
  const POP_CARD_HW = 77, POP_CARD_HH = 107.5, POP_CARD_R = 12;
  const popState = { img: null, loading: false, failed: false, w: 0, h: 0, own: null, oth: null, wt: null,
                     base: null, baseKey: '', cells: null, maskCanvas: null, maskData: null };
  const popSpreads = {};           // cardId -> start ms (fresh placements only)

  function popWanted() { return V2 || (mapToggles.map === 'new' && tlSpacingOk()); }
  function heroesWanted() { return mapToggles.map === 'heroes' && tlSpacingOk(); }

  function popEnsureIndex() {
    if (popState.own || popState.loading || popState.failed) return;
    if (V2) { v2BuildOwnerIndex(); return; }
    popState.loading = true;
    tlLoadImg(POP_INDEX_SRC, function (img) {
      try {
        const w = img.naturalWidth, h = img.naturalHeight;
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0);
        const px = g.getImageData(0, 0, w, h).data;
        const n = w * h;
        const own = new Uint8Array(n), oth = new Uint8Array(n), wt = new Float32Array(n);
        const cells = {};
        for (let i = 0; i < n; i++) {
          own[i] = px[i * 4];
          oth[i] = px[i * 4 + 1];
          wt[i] = px[i * 4 + 2] / 255;
        }
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const o = own[y * w + x];
            if (!o) continue;
            let b = cells[o];
            if (!b) b = cells[o] = { x0: x, y0: y, x1: x, y1: y };
            if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x;
            if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y;
          }
        }
        popState.w = w; popState.h = h;
        popState.own = own; popState.oth = oth; popState.wt = wt;
        popState.cells = cells;
        popState.loading = false;
        popState.baseKey = '';
        scheduleMapRender();
      } catch (e) {
        popState.loading = false; popState.failed = true;
      }
    }, function () { popState.loading = false; popState.failed = true; });
  }

  function popSlotForN(n) { return CARDS_BY_SLOT.get(n); }

  // Distance from a world point to the outside of the card's rounded rectangle (0 inside).
  function popCardDist(slot, x, y) {
    const qx = Math.abs(x - slot.x) - (POP_CARD_HW - POP_CARD_R);
    const qy = Math.abs(y - slot.y) - (POP_CARD_HH - POP_CARD_R);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - POP_CARD_R * (qx > 0 || qy > 0 ? 0 : 1) + (qx > 0 || qy > 0 ? 0 : 0);
  }

  function popNoise(x, y, seed) {
    return Math.sin(x * 0.0041 + seed * 1.7) * Math.sin(y * 0.0037 - seed * 0.9) * 0.55
         + Math.sin((x + y) * 0.0093 + seed * 2.3) * 0.30
         + Math.sin((x - y) * 0.0171 - seed * 1.1) * 0.15;
  }

  function popSpreadProgress(cardId, now) {
    const t0 = popSpreads[cardId];
    if (t0 == null) return 1;
    if (t0 < 0) return 0; // still waiting for the first presented frame
    if (popState.hold != null) return popState.hold; // proof captures only
    if (prefersReducedMotion()) { delete popSpreads[cardId]; return 1; }
    const p = (now - t0) / POP_SPREAD_MS;
    if (p >= 1) { delete popSpreads[cardId]; return 1; }
    return Math.max(0, p);
  }

  // Settled membership: every placed cell fully revealed, with feathered shared borders.
  function popBuildBase() {
    const key = state.placed.join(',');
    if (popState.base && popState.baseKey === key) return popState.base;
    const n = popState.w * popState.h;
    const base = popState.base && popState.base.length === n ? popState.base : new Float32Array(n);
    const placed = new Uint8Array(53);
    for (let i = 0; i < state.placed.length; i++) {
      const slot = CARDS_BY_ID.get(state.placed[i]);
      if (slot) placed[slot.slotNum] = 1;
    }
    const own = popState.own, oth = popState.oth, wt = popState.wt;
    for (let i = 0; i < n; i++) {
      const a = placed[own[i]];
      const o = oth[i];
      if (!o) { base[i] = a; continue; }
      const b = placed[o];
      base[i] = a === b ? a : wt[i] * a + (1 - wt[i]) * b;
    }
    popState.base = base;
    popState.baseKey = key;
    return base;
  }

  // Returns the low-res reveal mask canvas, or null if nothing is revealed.
  function popBuildMask() {
    if (!popState.own) { popEnsureIndex(); return null; }
    const w = popState.w, h = popState.h;
    const base = popBuildBase();
    const now = performance.now();
    let out = base;
    const active = [];
    for (const id of Object.keys(popSpreads)) {
      if (!state.placed.includes(id)) { delete popSpreads[id]; continue; }
      const p = popSpreadProgress(id, now);
      if (p < 1) active.push([id, p]);
    }
    if (active.length) {
      out = new Float32Array(base);
      const placed = new Uint8Array(53);
      for (const id of state.placed) { const s = CARDS_BY_ID.get(id); if (s) placed[s.slotNum] = 1; }
      for (const [id, p] of active) {
        const slot = CARDS_BY_ID.get(id);
        if (!slot) continue;
        const n = slot.slotNum;
        const cell = popState.cells[n];
        if (!cell) continue;
        const ep = 1 - Math.pow(1 - p, 1.6);
        // Front distance grows from the card edge to past the farthest point of the cell.
        let maxD = 0;
        const corners = [[cell.x0, cell.y0], [cell.x1, cell.y0], [cell.x0, cell.y1], [cell.x1, cell.y1]];
        for (const [cx, cy] of corners) {
          maxD = Math.max(maxD, popCardDist(slot, POP_X0 + (cx + 0.5) * POP_STEP, POP_Y0 + (cy + 0.5) * POP_STEP));
        }
        const reach = maxD + POP_NOISE_AMP + POP_FRONT_SOFT;
        const front = ep * reach;
        const x0 = Math.max(0, cell.x0 - 6), x1 = Math.min(w - 1, cell.x1 + 6);
        const y0 = Math.max(0, cell.y0 - 6), y1 = Math.min(h - 1, cell.y1 + 6);
        for (let y = y0; y <= y1; y++) {
          const wy = POP_Y0 + (y + 0.5) * POP_STEP;
          for (let x = x0; x <= x1; x++) {
            const i = y * w + x;
            const o = popState.own[i], q = popState.oth[i];
            if (o !== n && q !== n) continue;
            const wx = POP_X0 + (x + 0.5) * POP_STEP;
            const d = Math.max(0, popCardDist(slot, wx, wy)) + popNoise(wx, wy, n) * POP_NOISE_AMP;
            let s = (front - d) / POP_FRONT_SOFT + 0.5;
            s = s <= 0 ? 0 : s >= 1 ? 1 : s * s * (3 - 2 * s);
            // Membership of this card's cell at this texel (feathered border).
            let m;
            if (o === n) m = q ? popState.wt[i] : 1;
            else m = 1 - popState.wt[i];
            // Only the part of the texel that belongs to this cell is still spreading;
            // the neighbour's share keeps its settled value.
            const settledOther = o === n ? (q && placed[q] ? 1 - m : 0) : (placed[o] ? 1 - m : 0);
            out[i] = Math.min(1, settledOther + m * s);
          }
        }
      }
      popState.animating = true;
    }
    let any = active.length > 0;
    if (!any) {
      for (const id of state.placed) { if (CARDS_BY_ID.get(id)) { any = true; break; } }
    }
    if (!any) return null;
    if (!popState.maskCanvas) {
      popState.maskCanvas = document.createElement('canvas');
      popState.maskCanvas.width = w; popState.maskCanvas.height = h;
      popState.maskData = popState.maskCanvas.getContext('2d').createImageData(w, h);
    }
    const data = popState.maskData.data;
    // v9-3c: during a spread only the active cells' texels change, so rewrite just their bounding
    // boxes (plus the feather) instead of the whole 2226x640 mask.
    let rx0 = 0, ry0 = 0, rx1 = w, ry1 = h;
    if (active.length && popState.maskValid && popState.maskPlacedKey === state.placed.join(',')) {
      rx0 = w; ry0 = h; rx1 = 0; ry1 = 0;
      for (const [id] of active) {
        const slot = CARDS_BY_ID.get(id);
        const cell = slot && popState.cells[slot.slotNum];
        if (!cell) { rx0 = 0; ry0 = 0; rx1 = w; ry1 = h; break; }
        rx0 = Math.min(rx0, cell.x0 - 12); ry0 = Math.min(ry0, cell.y0 - 12);
        rx1 = Math.max(rx1, cell.x1 + 13); ry1 = Math.max(ry1, cell.y1 + 13);
      }
      rx0 = Math.max(0, rx0); ry0 = Math.max(0, ry0); rx1 = Math.min(w, rx1); ry1 = Math.min(h, ry1);
    }
    for (let y = ry0; y < ry1; y++) {
      for (let x = rx0; x < rx1; x++) {
        const i = y * w + x;
        const v = Math.round(out[i] * 255);
        data[i * 4] = 255; data[i * 4 + 1] = 255; data[i * 4 + 2] = 255; data[i * 4 + 3] = v;
      }
    }
    if (rx1 > rx0 && ry1 > ry0) popState.maskCanvas.getContext('2d').putImageData(popState.maskData, 0, 0, rx0, ry0, rx1 - rx0, ry1 - ry0);
    popState.trailRev = (popState.trailRev || 0) + 1;
    popState.maskValid = true;
    popState.maskPlacedKey = state.placed.join(',');
    return popState.maskCanvas;
  }

  // v9-3c: cached "revealed" bitmap per strip. The expensive work (masking L2 by the placed
  // cells, seam fades) happens only when a card is placed or a spread advances, and during a
  // spread only inside the affected cell's bounding box. Each frame just draws one bitmap per
  // visible strip, like Current mode draws its plates.
  // Desktop caches at the strip's native resolution (half world px); iPhone at 3/4 of that.
  function popCoversView(vMinX, vMaxX) {
    if (!popWanted()) return false;
    let covered = false;
    for (let i = 0; i < TL_STRIPS.length; i++) {
      const s = TL_STRIPS[i];
      if (s.x1 < vMinX - 50 || s.x0 > vMaxX + 50) continue;
      if (!tlStripReady(s) || !s.popCache || !s.popKey) return false;
      covered = true;
    }
    // The view must be inside the strips' span.
    return covered && vMaxX > TL_STRIPS[0].x0 && vMinX < TL_STRIPS[TL_STRIPS.length - 1].x1;
  }

  function popCacheScale() { return 0.5; }

  // v9-3d: low-zoom emphasis. Play zoom keeps the v9-3c ink unchanged. A few discrete levels
  // (with hysteresis) avoid repainting the cached strips on every frame of a zoom gesture.
  let popLowZoom = 0;
  const POP_LOW_LEVELS = [0, 0.5, 1];
  function popUpdateLowZoom() {
    const s = cam.scale;
    const start = 0.36, end = Math.max(getOverviewScale(), 0.08);
    let t = (Math.log(start) - Math.log(Math.max(s, 0.001))) / (Math.log(start) - Math.log(end));
    t = t <= 0 ? 0 : t >= 1 ? 1 : t;
    const cur = POP_LOW_LEVELS.indexOf(popLowZoom);
    let target = Math.round(t * 2);
    if (t === 0) target = 0;
    else if (t === 1) target = 2;
    else if (cur >= 0 && Math.abs(t * 2 - cur) < 0.65) target = cur;
    popLowZoom = POP_LOW_LEVELS[target];
  }

  // Small cached density map: a warm sepia wash around clusters of ink, built once per loaded strip.
  function popInkWash(s) {
    if (s.popWash && s.popWashSrc === s.l2) return s.popWash;
    const iw = s.l2.naturalWidth, ih = s.l2.naturalHeight;
    // Downsample in steps so the browser averages the fine ink instead of point-sampling it.
    let w = iw, h = ih, src = s.l2;
    const c = document.createElement('canvas');
    const g = c.getContext('2d', { willReadFrequently: true });
    while (w > iw / 16 + 1) {
      const nw = Math.max(Math.ceil(iw / 16), Math.ceil(w / 4));
      const nh = Math.max(Math.ceil(ih / 16), Math.ceil(h / 4));
      const n = document.createElement('canvas');
      n.width = nw; n.height = nh;
      const ng = n.getContext('2d', { willReadFrequently: true });
      ng.imageSmoothingEnabled = true; ng.imageSmoothingQuality = 'high';
      ng.drawImage(src, 0, 0, w, h, 0, 0, nw, nh);
      if (src !== s.l2) { src.width = 0; src.height = 0; }
      src = n; w = nw; h = nh;
    }
    c.width = w; c.height = h;
    const im = src.getContext('2d').getImageData(0, 0, w, h);
    const d = im.data;
    const a = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] / 255;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sum = 0, count = 0;
        for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++)
          for (let xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx++) { sum += a[yy * w + xx]; count++; }
        const i = (y * w + x) * 4;
        d[i] = 104; d[i + 1] = 70; d[i + 2] = 34;
        d[i + 3] = Math.round(Math.min(0.38, sum / count * 2.8) * 255);
      }
    }
    g.putImageData(im, 0, 0);
    src.width = 0; src.height = 0;
    if (s.popWash) { s.popWash.width = 0; s.popWash.height = 0; }
    s.popWash = c; s.popWashSrc = s.l2;
    return c;
  }

  function popReleaseCache(s) {
    if (!s.l2) {
      s.threadDensity = null; s.threadDensitySrc = null;
      for (let j = 0; j < threadSegments.length; j++) {
        const tr = threadSegments[j].trail;
        if (tr && tr.strips.indexOf(s) >= 0) { tr.srcs = []; tr.densityReady = false; }
      }
    }
    if (!s.l2 && s.popWash) { s.popWash.width = 0; s.popWash.height = 0; s.popWash = null; s.popWashSrc = null; }
    if (s.popCache) { s.popCache.width = 0; s.popCache.height = 0; s.popCache = null; }
    s.popKey = null; s.popL1 = null; s.popL2 = null;
  }

  function popPlacedKey() {
    const a = [];
    for (let i = 0; i < state.placed.length; i++) {
      const slot = CARDS_BY_ID.get(state.placed[i]);
      if (slot) a.push(slot.slotNum);
    }
    a.sort(function (x, y) { return x - y; });
    return a.join(',');
  }

  function popActiveSpreads(now) {
    const active = [];
    for (const id of Object.keys(popSpreads)) {
      if (!state.placed.includes(id)) { delete popSpreads[id]; continue; }
      const p = popSpreadProgress(id, now);
      if (p < 1) active.push([id, p]);
    }
    return active;
  }

  // Paint strip s into its cache. rect = [x0, y0, x1, y1] in cache pixels, or null for the whole strip.
  function popPaintStrip(s, i, drawn, mask, rect) {
    const c = s.popCache, g = c.getContext('2d', { alpha: false });
    const cw = c.width, ch = c.height;
    const iw = s.l1.naturalWidth, ih = s.l1.naturalHeight;
    let x0 = 0, y0 = 0, x1 = cw, y1 = ch;
    if (rect) {
      x0 = Math.max(0, Math.floor(rect[0])); y0 = Math.max(0, Math.floor(rect[1]));
      x1 = Math.min(cw, Math.ceil(rect[2])); y1 = Math.min(ch, Math.ceil(rect[3]));
      if (x1 <= x0 || y1 <= y0) return;
    }
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
    g.clearRect(x0, y0, x1 - x0, y1 - y0);
    g.drawImage(s.l1, x0 * iw / cw, y0 * ih / ch, (x1 - x0) * iw / cw, (y1 - y0) * ih / ch, x0, y0, x1 - x0, y1 - y0);
    if (mask) {
      const t = tlScratch('popLayer', cw, ch);
      const t2 = t.getContext('2d');
      t2.setTransform(1, 0, 0, 1, 0, 0);
      t2.globalCompositeOperation = 'source-over';
      t2.imageSmoothingEnabled = true;
      t2.imageSmoothingQuality = 'high';
      t2.clearRect(x0, y0, x1 - x0, y1 - y0);
      const inkArgs = [s.l2, x0 * iw / cw, y0 * ih / ch, (x1 - x0) * iw / cw, (y1 - y0) * ih / ch, x0, y0, x1 - x0, y1 - y0];
      t2.drawImage(...inkArgs);
      if (popLowZoom > 0) {
        // v9-3d: at low zoom strengthen the ink (up to 2x) and lay a soft warm wash around the marks.
        // The wash follows ink density, so empty sky and cell borders stay invisible.
        // Both are baked into the cache and use the same feathered cell mask below.
        t2.globalCompositeOperation = 'lighter';
        t2.globalAlpha = popLowZoom;
        t2.drawImage(...inkArgs);
        t2.globalAlpha = 1;
        t2.globalCompositeOperation = 'destination-over';
        // Slightly broader strokes keep sub-pixel marks legible in the overview.
        t2.save();
        t2.beginPath(); t2.rect(x0, y0, x1 - x0, y1 - y0); t2.clip();
        t2.globalAlpha = 0.8 * popLowZoom;
        t2.translate(1.25, 1.0);
        t2.drawImage(...inkArgs);
        t2.translate(-2.5, -2.0);
        t2.drawImage(...inkArgs);
        t2.restore();
        const wash = popInkWash(s);
        t2.globalAlpha = popLowZoom;
        t2.drawImage(wash, x0 * wash.width / cw, y0 * wash.height / ch,
          (x1 - x0) * wash.width / cw, (y1 - y0) * wash.height / ch, x0, y0, x1 - x0, y1 - y0);
        t2.globalAlpha = 1;
        t2.globalCompositeOperation = 'source-over';
      }
      t2.save();
      t2.beginPath(); t2.rect(x0, y0, x1 - x0, y1 - y0); t2.clip();
      t2.globalCompositeOperation = 'destination-in';
      // Low-res owner mask, upscaled smoothly so the 70 px feather stays soft.
      const msx = (s.x0 - POP_X0) / POP_STEP, msy = (TL_Y0 - POP_Y0) / POP_STEP;
      t2.drawImage(mask, msx, msy, s.w / POP_STEP, TL_H / POP_STEP, 0, 0, cw, ch);
      t2.restore();
      g.drawImage(t, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
    }
    g.restore();
    const flags = tlSeamFlags(i, drawn);
    if (flags.left) popBakeLeftSeam(s, i, x0, x1);
    if (flags.right) popSeamCache(c, s, { left: false, right: true }, x0, x1);
  }

  // Fade the right edge into parchment only when the neighbouring right strip failed to load.
  function popSeamCache(c, s, flags, x0, x1) {
    if (!flags.right) return;
    const w = c.width, h = c.height;
    const edge = w - w * (TL_OVERLAP / s.w);
    const a = Math.max(0, Math.floor(x0), Math.floor(edge));
    const b = Math.min(w, Math.ceil(x1));
    if (b <= a) return;
    const t = tlScratch('popSeamRight', w, h);
    const t2 = t.getContext('2d');
    t2.setTransform(1, 0, 0, 1, 0, 0);
    t2.globalCompositeOperation = 'source-over';
    t2.clearRect(a, 0, b - a, h);
    t2.drawImage(c, a, 0, b - a, h, a, 0, b - a, h);
    t2.save();
    t2.beginPath(); t2.rect(a, 0, b - a, h); t2.clip();
    t2.globalCompositeOperation = 'destination-in';
    const grad = t2.createLinearGradient(edge, 0, w, 0);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    t2.fillStyle = grad;
    t2.fillRect(a, 0, b - a, h);
    t2.restore();
    const g = c.getContext('2d');
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#E5D1A9';
    g.fillRect(a, 0, b - a, h);
    g.drawImage(t, a, 0, b - a, h, a, 0, b - a, h);
    g.restore();
  }

  // v9-3c: bake the left seam crossfade into this strip's cache as opaque pixels:
  // left neighbour faded out beneath, this strip faded in on top. Keeps the cache opaque so
  // drawing it each frame is a cheap copy, and matches the old transparent fade over the neighbour.
  function popBakeLeftSeam(s, i, x0, x1) {
    const c = s.popCache, w = c.width, h = c.height;
    const ov = Math.ceil(w * (TL_OVERLAP / s.w)) + 1;
    const a = Math.max(0, Math.floor(x0)), b = Math.min(x1, ov);
    if (b <= a) return;
    const prev = TL_STRIPS[i - 1];
    const t = tlScratch('popSeam', w, h);
    const t2 = t.getContext('2d');
    t2.setTransform(1, 0, 0, 1, 0, 0);
    t2.globalCompositeOperation = 'source-over';
    t2.clearRect(a, 0, b - a, h);
    t2.drawImage(c, a, 0, b - a, h, a, 0, b - a, h);
    t2.save();
    t2.globalCompositeOperation = 'destination-in';
    const fin = t2.createLinearGradient(0, 0, w * (TL_OVERLAP / s.w), 0);
    fin.addColorStop(0, 'rgba(0,0,0,0)');
    fin.addColorStop(1, 'rgba(0,0,0,1)');
    t2.fillStyle = fin;
    t2.fillRect(a, 0, b - a, h);
    t2.restore();
    const g = c.getContext('2d');
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    if (prev && prev.popCache && prev.popKey && tlStripReady(prev)) {
      const pw = prev.popCache.width, ph = prev.popCache.height;
      const sx = (s.x0 - prev.x0) * (pw / prev.w);
      g.drawImage(prev.popCache, sx + a * pw / w, 0, (b - a) * pw / w, ph, a, 0, b - a, h);
    } else {
      g.fillStyle = '#E5D1A9';
      g.fillRect(a, 0, b - a, h);
    }
    g.drawImage(t, a, 0, b - a, h, a, 0, b - a, h);
    g.restore();
  }

  function popCellCacheRect(s, n, cw, ch) {
    const cell = popState.cells[n];
    if (!cell) return null;
    const pad = 70 + POP_STEP * 2;   // feathered border plus upscale margin
    const wx0 = POP_X0 + cell.x0 * POP_STEP - pad, wx1 = POP_X0 + (cell.x1 + 1) * POP_STEP + pad;
    const wy0 = POP_Y0 + cell.y0 * POP_STEP - pad, wy1 = POP_Y0 + (cell.y1 + 1) * POP_STEP + pad;
    if (wx1 < s.x0 || wx0 > s.x1) return null;
    const kx = cw / s.w, ky = ch / TL_H;
    return [(wx0 - s.x0) * kx, (wy0 - TL_Y0) * ky, (wx1 - s.x0) * kx, (wy1 - TL_Y0) * ky];
  }

  function drawPopulatedMap(ctx, vMinX, vMaxX) {
    const mobile = window.innerWidth <= 820;
    const drawn = TL_STRIPS.map(tlStripReady);
    TL_STRIPS.forEach(function (s) {
      const near = s.x1 >= vMinX - 1800 && s.x0 <= vMaxX + 1800;
      if (near) tlEnsureStrip(s);
      else if (mobile && (s.x1 < vMinX - TL_KEEP_MARGIN || s.x0 > vMaxX + TL_KEEP_MARGIN)) {
        if (s.l1 || s.l2) tlReleaseStrip(s);
        popReleaseCache(s);
      }
    });
    popEnsureIndex();
    const now = performance.now();
    const active = popState.own ? popActiveSpreads(now) : [];
    const animating = active.length > 0;
    const placedKey = popPlacedKey();
    const scale = popCacheScale();
    popUpdateLowZoom();
    const lowZoom = state.placed.length ? popLowZoom : 0;
    let mask = null, maskBuilt = false;
    function getMask() {
      if (!maskBuilt) { mask = popBuildMask(); maskBuilt = true; }
      return mask;
    }
    ctx.save();
    clipToScrollSheet(ctx);
    for (let i = 0; i < TL_STRIPS.length; i++) {
      const s = TL_STRIPS[i];
      if (!tlStripReady(s)) { popReleaseCache(s); continue; }
      const visible = !(s.x1 < vMinX - 50 || s.x0 > vMaxX + 50);
      if (!visible && !s.popCache) continue;
      const iw = s.l1.naturalWidth, ih = s.l1.naturalHeight;
      const cw = Math.max(1, Math.round(iw * scale)), ch = Math.max(1, Math.round(ih * scale));
      if (!s.popCache || s.popCache.width !== cw || s.popCache.height !== ch) {
        s.popCache = document.createElement('canvas');
        s.popCache.width = cw; s.popCache.height = ch;
        s.popKey = null;
      }
      const flags = tlSeamFlags(i, drawn);
      const prevS = i > 0 ? TL_STRIPS[i - 1] : null;
      const key = placedKey + '|z' + lowZoom + '|' + (popState.own ? 1 : 0) + '|' + (flags.left ? 1 : 0) + (flags.right ? 1 : 0) + '|' + (s.heroArt ? 'h' : 'p')
        + '|' + (prevS ? (prevS.popKey || '') + (prevS.popCache ? '#' + prevS.popGen : '') : '');
      const srcChanged = s.popL1 !== s.l1 || s.popL2 !== s.l2;
      if (s.popKey !== key || srcChanged) {
        // Settled state changed (placement, removal, load, toggle): rebuild the whole strip once.
        popPaintStrip(s, i, drawn, (state.placed.length || active.length) ? getMask() : null, null);
        s.popKey = key; s.popL1 = s.l1; s.popL2 = s.l2; s.popGen = (s.popGen || 0) + 1;
        s.popAnim = animating;
      } else if (animating) {
        // Spread advancing: repaint only the active cells' bounding boxes.
        const m = getMask();
        for (const [id] of active) {
          const slot = CARDS_BY_ID.get(id);
          if (!slot) continue;
          const r = popCellCacheRect(s, slot.slotNum, cw, ch);
          if (r) popPaintStrip(s, i, drawn, m, r);
        }
        s.popAnim = true;
      } else if (s.popAnim) {
        // Spread finished: one last full paint so the cell is exactly settled.
        popPaintStrip(s, i, drawn, getMask(), null);
        s.popAnim = false;
      }
      if (visible) ctx.drawImage(s.popCache, s.x0, TL_Y0, s.w, TL_H);
    }
    ctx.restore();
    if (animating) scheduleMapRender();
  }

  // Camera: card plus as much of its cell as fits at play zoom; if the cell is large, keep play zoom
  // and shift toward the cell's centre only as far as the card stays nicely on screen.
  function popCellFrame(slot, preferredScale) {
    if (!slot || !popWanted()) return null;
    if (!popState.own) { popEnsureIndex(); return null; }
    const cell = popState.cells[slot.slotNum];
    if (!cell) return null;
    const mobile = cachedVw <= 430;
    const pad = 12;
    const side = mobile ? 12 : 16;
    let hud = 64;
    const hEl = document.getElementById('hudTop');
    if (hEl) {
      const r = hEl.getBoundingClientRect();
      if (r.height > 0) hud = Math.max(hud, r.bottom - cachedVpTop);
    }
    const dock = cachedVh - (mobile ? 146 : 196);
    const top = hud + pad;
    const bottom = Math.max(top + 100, dock - pad);
    const cx0 = POP_X0 + cell.x0 * POP_STEP, cx1 = POP_X0 + (cell.x1 + 1) * POP_STEP;
    const cy0 = POP_Y0 + cell.y0 * POP_STEP, cy1 = POP_Y0 + (cell.y1 + 1) * POP_STEP;
    const cardX0 = slot.x - JUMP_CARD_W / 2, cardX1 = slot.x + JUMP_CARD_W / 2;
    const cardY0 = slot.y - 112.5, cardY1 = slot.y + JUMP_CARD_H / 2;
    const x0 = Math.min(cardX0, cx0), x1 = Math.max(cardX1, cx1);
    const y0 = Math.min(cardY0, cy0), y1 = Math.max(cardY1, cy1);
    const desired = preferredScale || getPlayScale();
    const fit = Math.min((cachedVw - 2 * side) / (x1 - x0), (bottom - top) / (y1 - y0));
    // Don't zoom out past 72% of play zoom just to fit a huge cell; show the card plus its nearest area.
    const floor = desired * 0.72;
    let scale, ux, uy;
    if (fit >= floor) {
      scale = Math.min(desired, fit);
      ux = (x0 + x1) / 2; uy = (y0 + y1) / 2;
    } else {
      scale = Math.max(getMinScale(), Math.min(desired, Math.max(fit, floor)));
      const halfW = (cachedVw - 2 * side) / (2 * scale);
      const halfH = (bottom - top) / (2 * scale);
      const ccx = (cx0 + cx1) / 2, ccy = (cy0 + cy1) / 2;
      // Keep the whole card inside the view with a margin.
      const minUx = cardX1 + 40 - halfW, maxUx = cardX0 - 40 + halfW;
      const minUy = cardY1 + 40 - halfH, maxUy = cardY0 - 40 + halfH;
      ux = Math.min(Math.max(ccx, Math.min(minUx, maxUx)), Math.max(minUx, maxUx));
      uy = Math.min(Math.max(ccy, Math.min(minUy, maxUy)), Math.max(minUy, maxUy));
      if (minUx > maxUx) ux = slot.x;
      if (minUy > maxUy) uy = slot.y;
    }
    const c = tlHardStop(ux, uy - ((top + bottom) / 2 - cachedVh / 2) / scale, scale);
    // v9-3u1: lower the settled phone view where sky otherwise fills most of the screen.
    // Only the settled frame changes; the zoomed-out reveal keeps its original framing.
    const lowerSettled = { 41: 220, 44: 220, 45: 220 };
    const lowerPx = (!preferredScale && mobile) ? (lowerSettled[slot.slotNum] || 0) : 0;
    if (lowerPx > 0) {
      const wanted = lowerPx * Math.min(1, cachedVh / 844) / scale;
      // Never move the card above the area below the top HUD.
      const limit = cardY0 - (top + 12 - cachedVh / 2) / scale;
      const nextY = Math.min(c.y + wanted, limit);
      if (nextY > c.y) {
        const stopped = tlHardStop(c.x, nextY, scale);
        if (stopped.y > c.y) c.y = stopped.y;
      }
    }
    return { x: c.x, y: c.y, scale: scale, ux: ux, uy: uy, zoomed: scale < desired };
  }

  function drawTwoLayerMap(ctx, vMinX, vMaxX) {
    if (popWanted()) {
      drawPopulatedMap(ctx, vMinX, vMaxX);
      return;
    }
    if (!tlWanted()) {
      // Release decoded strips when the two-layer map is off.
      TL_STRIPS.forEach(function (s) { if (s.l1 || s.l2) tlReleaseStrip(s); });
      return;
    }
    const mobile = window.innerWidth <= 820;
    const drawn = TL_STRIPS.map(tlStripReady);
    // Lazy-load strips near the camera; on phones release strips far from the view.
    TL_STRIPS.forEach(function (s) {
      const near = s.x1 >= vMinX - 1800 && s.x0 <= vMaxX + 1800;
      if (near) tlEnsureStrip(s);
      else if (mobile && (s.l1 || s.l2) && (s.x1 < vMinX - TL_KEEP_MARGIN || s.x0 > vMaxX + TL_KEEP_MARGIN)) tlReleaseStrip(s);
    });
    let animating = false;
    ctx.save();
    clipToScrollSheet(ctx);
    for (let i = 0; i < TL_STRIPS.length; i++) {
      const s = TL_STRIPS[i];
      if (!tlStripReady(s)) continue;
      if (s.x1 < vMinX - 50 || s.x0 > vMaxX + 50) continue;
      const iw = s.l1.naturalWidth, ih = s.l1.naturalHeight;
      const flags = tlSeamFlags(i, drawn);

      // Layer 1: pure geography.
      if (flags.left || flags.right) {
        const f1 = tlScratch('fade', iw, ih);
        const g1 = f1.getContext('2d');
        g1.setTransform(1, 0, 0, 1, 0, 0);
        g1.globalCompositeOperation = 'source-over';
        g1.clearRect(0, 0, iw, ih);
        g1.drawImage(s.l1, 0, 0, iw, ih);
        tlApplySeams(f1, s, flags);
        ctx.drawImage(f1, s.x0, TL_Y0, s.w, TL_H);
      } else {
        ctx.drawImage(s.l1, 0, 0, iw, ih, s.x0, TL_Y0, s.w, TL_H);
      }

      // Layer 2: populated world through the dual-mask reveal.
      const mask = tlBuildMask(s, iw, ih);
      if (tlState.animating) animating = true;
      if (mask) {
        const comp = tlScratch('comp', iw, ih);
        const c2 = comp.getContext('2d');
        c2.setTransform(1, 0, 0, 1, 0, 0);
        c2.globalCompositeOperation = 'source-over';
        c2.clearRect(0, 0, iw, ih);
        c2.drawImage(s.l2, 0, 0, iw, ih);
        c2.save();
        c2.globalCompositeOperation = 'destination-in';
        c2.drawImage(mask, 0, 0);
        c2.restore();
        tlApplySeams(comp, s, flags);
        ctx.drawImage(comp, s.x0, TL_Y0, s.w, TL_H);
        // v9-2q C5: hero bloom for fresh placements on this strip.
        const nowB = performance.now();
        for (const bid of Object.keys(tlHeroBlooms)) {
          const bslot = CARDS_BY_ID.get(bid);
          if (!bslot || !state.placed.includes(bid)) continue;
          const ba = TL_ANCHOR_BY_ID.get(bid);
          const bcx = ba ? ba[3] + ba[5] / 2 : bslot.x;
          if (bcx < s.x0 - 200 || bcx > s.x1 + 200) continue;
          const env = tlHeroBloomEnv(bid, nowB);
          if (env > 0) tlDrawHeroBloom(ctx, s, flags, bid, env, iw, ih);
        }
      }
    }
    // v9-2s: one-sided hero detail in seam overlaps, after every strip and terrain crossfade.
    for (const s of TL_STRIPS) {
      if (!tlStripReady(s) || s.x1 < vMinX - 50 || s.x0 > vMaxX + 50) continue;
      tlDrawSeamPatches(ctx, s, vMinX, vMaxX);
      if (tlState.animating) animating = true;
    }
    ctx.restore();
    // v9-2q C5: keep rendering while a hero bloom is pending or running, otherwise the bloom
    // window can pass between frames once the reveal animation has stopped.
    if (Object.keys(tlHeroBlooms).length) animating = true;
    if (animating) scheduleMapRender();
  }

  function drawFourWindsSeal(ctx) {
    if (mapToggles.seal !== 'on') return;
    tlEnsureSeal();
    const img = tlState.seal;
    if (!img) return;
    ctx.save();
    clipToScrollSheet(ctx);
    ctx.globalAlpha = 0.82;
    ctx.drawImage(img, 700, 580, 360, 360);
    ctx.restore();
  }

  // ---- v9-2p mobile camera lift: keep a freshly placed card's anchor clear of the HUD / hand dock ----
  function tlMobileDockTop() {
    const vh = window.innerHeight;
    let top = vh - 146;
    try {
      if (handTray) {
        const r = handTray.getBoundingClientRect();
        if (r.height > 0 && r.top < vh) top = Math.min(top, r.top);
      }
    } catch (e) {}
    return top;
  }
  function tlMobileHudBottom() {
    let b = 64;
    try {
      const h = document.getElementById('hudTop');
      if (h) { const r = h.getBoundingClientRect(); if (r.height > 0) b = r.bottom; }
    } catch (e) {}
    return b;
  }
  // Returns the camera-centre y that shows the anchor, or null if no nudge is needed.
  function tlAnchorLiftTargetY(slot, scale, camY) {
    const a = TL_ANCHOR_BY_ID.get(slot.card.id);
    if (!a) return null;
    const vh = window.innerHeight;
    const pad = 10;
    const topLimit = tlMobileHudBottom() + pad;
    const botLimit = tlMobileDockTop() - pad;
    const aTop = a[4], aBot = a[4] + a[6];
    const scrTop = (aTop - camY) * scale + vh / 2;
    const scrBot = (aBot - camY) * scale + vh / 2;
    let dyScreen = 0;
    if (scrBot > botLimit) dyScreen = scrBot - botLimit;          // anchor hidden behind dock: move content up
    if (scrTop - dyScreen < topLimit) dyScreen = scrTop - topLimit; // anchor hidden under HUD: move content down
    if (Math.abs(dyScreen) < 2) return null;
    return camY + dyScreen / scale;
  }
  let tlLiftRaf = 0;
  function tlAnimateCamY(targetY, ms) {
    if (tlLiftRaf) cancelAnimationFrame(tlLiftRaf);
    const y0 = cam.y;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / ms);
      const ep = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      cam.y = y0 + (targetY - y0) * ep;
      clampCamera();
      applyCamera();
      if (p < 1) tlLiftRaf = requestAnimationFrame(step);
      else tlLiftRaf = 0;
    }
    tlLiftRaf = requestAnimationFrame(step);
  }
  function tlMobileAnchorLift(slot, gentle) {
    if (!slot || window.innerWidth > 430) return;
    if (!tlWanted()) return;
    const pi = tlPeriodForSlot(slot.slotNum);
    if (pi < 0 || !tlStripReady(TL_STRIPS[pi])) return;
    const target = tlAnchorLiftTargetY(slot, cam.scale, cam.y);
    if (target == null) return;
    if (gentle && !prefersReducedMotion()) tlAnimateCamY(target, 650);
    else { cam.y = target; clampCamera(); applyCamera(); }
  }

  function drawLivingTerrain(ctx, theme, vMinX, vMaxX, vMinY, vMaxY, overview) {
    ctx.save();
    clipToScrollSheet(ctx);
    let drawn = 0;
    for (let i = 0; i < livingMap.tiles.length; i++) {
      const t = livingMap.tiles[i];
      if (!overview && (t.x + t.w < vMinX || t.x > vMaxX || t.y + t.h < vMinY || t.y > vMaxY)) continue;
      const img = pickLivingImg(t, theme, overview);
      if (!img) continue;
      drawArtMapped(ctx, img, t.ox != null ? t.ox : t.x, t.y, t.ow != null ? t.ow : t.w, t.h);
      drawn++;
    }
    ctx.restore();
    return drawn;
  }

  function drawLivingStamps(ctx, theme, vMinX, vMaxX, vMinY, vMaxY, overview) {
    ctx.save();
    clipToScrollSheet(ctx);
    if (mapToggles.stickers !== 'on') { ctx.restore(); return; } // v9-2m Old Stickers: Off
    const placed = state.placed;
    for (let i = 0; i < livingMap.stamps.length; i++) {
      const st = livingMap.stamps[i];
      if (!placed.includes(st.cardId)) continue;
      if (tlWanted()) { // v9-2p: old stickers suppressed on periods whose two-layer strip is drawn
        const tlPi = tlPeriodForSlot(st.slotNum);
        if (tlPi >= 0 && tlStripReady(TL_STRIPS[tlPi])) continue;
      }
      if (!overview && (st.x + st.w < vMinX || st.x > vMaxX || st.y + st.h < vMinY || st.y > vMaxY)) continue;
      const img = pickLivingImg(st, theme, false);
      if (!img) { ensureLivingImg(st, theme, false); continue; }
      const rev = overview ? null : activeMapReveals[st.cardId];
      if (rev && rev.p < 1) {
        ctx.save();
        if (rev.shape) traceWaveShape(ctx, rev.shape, 0);
        else { ctx.beginPath(); ctx.arc(rev.cx, rev.cy, Math.max(2, rev.r), 0, Math.PI * 2); }
        ctx.clip();
        drawArtMapped(ctx, img, st.ox != null ? st.ox : st.x, st.y, st.ow != null ? st.ow : st.w, st.h);
        ctx.restore();
      } else {
        drawArtMapped(ctx, img, st.ox != null ? st.ox : st.x, st.y, st.ow != null ? st.ow : st.w, st.h);
      }
    }
    ctx.restore();
  }

  // ==================== v9-2 SCROLL FRAME: carved handles, deckled edges (v9-2c: static full-bleed environment background) ====================
  // v9-2i (Luke t2024u/t2025u): seamless full-height scroll handles (unified-scroll-v3), one image per
  // handle and tone. The old cap/shaft/cap sliced handles in scroll-frame-v1 are no longer requested.
  const SCROLL_FRAME_DIR = ASSET_BASE + '/unified-scroll-v3/';
  const SCROLL_HANDLE_V = '?v=9-3y';
  const scrollFrame = { imgs: {}, patterns: {}, ready: false };
  const SCROLL_FRAME_FILES = [
    'scroll-handle-left', 'scroll-handle-right',
    'scroll-handle-left-dark', 'scroll-handle-right-dark'
  ];
  function initScrollFrameLoader() {
    let pending = SCROLL_FRAME_FILES.length;
    SCROLL_FRAME_FILES.forEach(function (name) {
      loadDecodedCanvasImg(SCROLL_FRAME_DIR + name + '.webp' + SCROLL_HANDLE_V, function (img) {
        scrollFrame.imgs[name] = img;
        pending--;
        if (pending <= 0) scrollFrame.ready = true;
        scheduleMapRender();
      });
    });
  }
  // v9-2c full-bleed static environment: one image per orientation (desktop landscape / mobile portrait)
  // and theme (light / dark). Only the single image matching the current device + theme is fetched;
  // switching theme or rotating loads the newly needed one on demand.
  const ENV_BG_DIR = ASSET_BASE + '/scroll-frame-v2/';
  const envBg = { loading: {} };
  function envBgName(isDark) {
    const orient = (cachedVh > cachedVw) ? 'mobile' : 'desktop';
    // v9-2f (Luke t2019u): Light mode uses the same darker lamplit room as Dark mode.
    // The room background is always the dark env-bg image, so the lamp cutouts use the
    // dark-image flame anchors (ENV_LAMPS is keyed by this name). Map/scroll theme unchanged.
    const tone = 'dark';
    return 'env-bg-' + orient + '-' + tone;
  }
  function ensureEnvBg(isDark) {
    const name = envBgName(isDark);
    if (scrollFrame.imgs[name] || envBg.loading[name]) return;
    envBg.loading[name] = true;
    loadDecodedCanvasImg(ENV_BG_DIR + name + '.webp' + LIVING_ART_V, function (img) {
      scrollFrame.imgs[name] = img;
      scheduleMapRender();
    });
  }

  // ==================== v9-2d UNIFIED ROOM-DARKNESS SHROUD ====================
  // Oil-lamp flame positions, normalised (u, v) in each env-bg image, measured from the brightest
  // flame pixels (upper-left, upper-right, lower-left, lower-right).
  const ENV_LAMPS = {
    'env-bg-desktop-light': [[0.1970, 0.2353], [0.7990, 0.2343], [0.1510, 0.7277], [0.8600, 0.7227]],
    'env-bg-desktop-dark': [[0.1973, 0.2468], [0.7915, 0.2408], [0.1529, 0.7450], [0.8591, 0.7366]],
    'env-bg-mobile-light': [[0.1701, 0.2677], [0.8324, 0.2602], [0.1600, 0.7141], [0.8389, 0.7157]],
    'env-bg-mobile-dark': [[0.1827, 0.2259], [0.8370, 0.2232], [0.1587, 0.7779], [0.8496, 0.7812]]
  };
  const ENV_DIMS = { desktop: [2560, 1600], mobile: [1080, 1909] };  // v9-2l: mobile dark bg cropped 209px top / 222px bottom (was 2340 tall)
  // Tunable lighting (experiment knobs)
  const ROOM_LIGHT = {
    lightAlpha: 0.70,
    darkAlpha: 0.78,
    lampStrength: 0.96,
    lampRadiusDesk: 0.30,   // fraction of drawn bg width
    lampRadiusMob: 0.40,    // fraction of drawn bg width
    cardRadiusMul: 1.35,
    cardMinScreenR: 78,     // overview (desktop): keep placed-card pools readable as light sources
    cardMinScreenRMob: 44,  // v9-2e: narrow portrait phones, proportional to the scroll (was 78)
    cardStrength: 1.0,
    glowCoreAlpha: 0.12,    // v9-2e: warm ivory-gold core (#F6C36B), monotonic falloff, no rim ring
    glowMidAlpha: 0.05,     // v9-2e: honey-amber (#C96A22) at mid radius
    zoomEaseStart: 0.16,
    zoomEaseEnd: 0.50,
    zoomEaseAmount: 0.52
  };
  // v9-2g (Luke t2022u): fixed WORLD-space rectangle for the room background, centred on the
  // scroll centre (WORLD_W / 2, WORLD_H / 2). Its size is the old viewport cover-fit size divided
  // by the zoomed-out minimum scale, so:
  //  - at min zoom (wooden scroll handles) the image still covers the whole viewport when centred;
  //  - at overview zoom it is only ~overview/min (~1.2x) larger than the old cover fit, so the
  //    scroll still sits between the 4 corner oil lamps;
  //  - it never depends on the current camera, so it scales and pans 1:1 with the scroll.
  const ENV_WORLD_MARGIN = 1.03;
  const envWorld = { x: 0, y: 0, w: 0, h: 0, name: '' };

  function envWorldRect(isDark) {
    const name = envBgName(isDark);
    const orient = (cachedVh > cachedVw) ? 'mobile' : 'desktop';
    const dims = ENV_DIMS[orient];
    const vw = cachedVw, vh = cachedVh;
    const cover = Math.max(vw / dims[0], vh / dims[1]);
    const ref = Math.max(1e-6, Math.min(getOverviewScale(), getMinScale()));
    envWorld.w = (dims[0] * cover / ref) * ENV_WORLD_MARGIN;
    envWorld.h = (dims[1] * cover / ref) * ENV_WORLD_MARGIN;
    envWorld.x = WORLD_W * 0.5 - envWorld.w * 0.5;
    envWorld.y = WORLD_H * 0.5 - envWorld.h * 0.5;
    envWorld.name = name;
    return envWorld;
  }

  function drawScrollContactShadow(ctx, s, tx, ty, isDark, vMinX, vMaxX, vMinY, vMaxY) {
    // v9-2i: shadow reaches the outer edge of the new full-height rolled handles (shaft outer
    // columns), and stays within the parchment height so no dark box sits behind the finials.
    const L = SCROLL_LEFT - SF3_SHADOW_OUT, R = SCROLL_RIGHT + SF3_SHADOW_OUT;
    // v9-2h: shadow hugs the clean-cut parchment edges (no deckled strip beyond them)
    const T = SCROLL_TOP, B = SCROLL_BOTTOM;
    if (R < vMinX - 400 || L > vMaxX + 400 || B < vMinY - 400 || T > vMaxY + 400) return;
    const x0 = tx + L * s, y0 = ty + T * s;
    const w = (R - L) * s, h = (B - T) * s;
    ctx.save();
    ctx.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
    ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.62)' : 'rgba(16, 8, 3, 0.55)';
    ctx.shadowBlur = Math.max(10, Math.min(46, 34));
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(4, Math.min(16, 520 * s));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
    const r = Math.min(40, h * 0.08);
    ctx.beginPath();
    ctx.moveTo(x0 + r, y0);
    ctx.lineTo(x0 + w - r, y0);
    ctx.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
    ctx.lineTo(x0 + w, y0 + h - r);
    ctx.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
    ctx.lineTo(x0 + r, y0 + h);
    ctx.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
    ctx.lineTo(x0, y0 + r);
    ctx.quadraticCurveTo(x0, y0, x0 + r, y0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Soft organic pool: two slightly offset, slightly different ellipses, destination-out.
  function punchOrganicPool(sctx, x, y, radius, strength, seed, squashY) {
    if (radius < 0.6 || strength <= 0) return;
    const sq = squashY || 1;
    const ox = Math.sin(seed * 2.17) * radius * 0.07;
    const oy = Math.cos(seed * 1.63) * radius * 0.06;
    const lobes = [
      [x, y, radius, radius * 0.94 * sq, strength],
      [x + ox, y + oy, radius * 0.84, radius * 1.02 * sq, strength * 0.62]
    ];
    sctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < lobes.length; i++) {
      const L = lobes[i];
      const cx = L[0], cy = L[1], rx = Math.max(0.5, L[2]), ry = Math.max(0.5, L[3]), a = L[4];
      sctx.save();
      sctx.translate(cx, cy);
      sctx.scale(1, ry / rx);
      const g = sctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, 'rgba(0,0,0,' + a.toFixed(3) + ')');
      g.addColorStop(0.38, 'rgba(0,0,0,' + (a * 0.86).toFixed(3) + ')');
      g.addColorStop(0.68, 'rgba(0,0,0,' + (a * 0.40).toFixed(3) + ')');
      g.addColorStop(0.88, 'rgba(0,0,0,' + (a * 0.10).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      sctx.fillStyle = g;
      sctx.beginPath();
      sctx.arc(0, 0, rx, 0, Math.PI * 2);
      sctx.fill();
      sctx.restore();
    }
  }

  // v9-2e: placed-card light pool, single smooth bell-curved destination-out cutout (no offset lobes,
  // no sharp edge or Mach-band ring where card light meets room shadow).
  function punchCardLightPool(sctx, x, y, radius, strength) {
    if (radius < 0.6 || strength <= 0) return;
    sctx.globalCompositeOperation = 'destination-out';
    const g = sctx.createRadialGradient(x, y, 0, x, y, radius);
    const a = strength;
    g.addColorStop(0.00, 'rgba(0,0,0,' + a.toFixed(3) + ')');
    g.addColorStop(0.25, 'rgba(0,0,0,' + (a * 0.90).toFixed(3) + ')');
    g.addColorStop(0.50, 'rgba(0,0,0,' + (a * 0.56).toFixed(3) + ')');
    g.addColorStop(0.72, 'rgba(0,0,0,' + (a * 0.22).toFixed(3) + ')');
    g.addColorStop(0.88, 'rgba(0,0,0,' + (a * 0.05).toFixed(3) + ')');
    g.addColorStop(1.00, 'rgba(0,0,0,0)');
    sctx.fillStyle = g;
    sctx.beginPath();
    sctx.arc(x, y, radius, 0, Math.PI * 2);
    sctx.fill();
  }

  // v9-2e: overview minimum pool radius; trimmed on narrow portrait phones so pools stay
  // proportional to the scroll instead of throwing a big blob onto the desk above/below it.
  function placedCardMinScreenR() {
    if (cachedVh > cachedVw) {
      return Math.max(38, Math.min(ROOM_LIGHT.cardMinScreenRMob, cachedVw * 0.112));
    }
    return ROOM_LIGHT.cardMinScreenR;
  }

  function roomAmbientAlpha(isDark, s) {
    const veil = Math.max(35, Math.min(90, Number(state.twilightVeil) || 62)) / 62;
    let a = (isDark ? ROOM_LIGHT.darkAlpha : ROOM_LIGHT.lightAlpha) * veil;
    // Zoom-in readability: ease the room darkness back as the player zooms toward play scale.
    const t = Math.max(0, Math.min(1, (s - ROOM_LIGHT.zoomEaseStart) / (ROOM_LIGHT.zoomEaseEnd - ROOM_LIGHT.zoomEaseStart)));
    const ease = t * t * (3 - 2 * t);
    a *= (1 - ROOM_LIGHT.zoomEaseAmount * ease);
    return Math.max(0, Math.min(0.92, a));
  }

  function buildRoomDarknessLightmap(isDark, s, tx, ty, sw, sh, sx, sy, vMinX, vMaxX, vMinY, vMaxY) {
    const sctx = shroudCtx;
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.globalCompositeOperation = 'source-over';
    sctx.globalAlpha = 1;
    sctx.clearRect(0, 0, sw, sh);
    const a = roomAmbientAlpha(isDark, s);
    sctx.fillStyle = isDark ? 'rgba(7, 4, 2,' + a.toFixed(3) + ')' : 'rgba(30, 17, 8,' + a.toFixed(3) + ')';
    sctx.fillRect(0, 0, sw, sh);

    // v9-2g: room oil lamps locked to the same WORLD-space background rectangle, then projected
    // through the camera, so each light pool stays on its painted wick at every zoom and pan.
    const bg = envWorldRect(isDark);
    const lamps = ENV_LAMPS[bg.name] || [];
    const mobile = cachedVh > cachedVw;
    const lampR = bg.w * (mobile ? ROOM_LIGHT.lampRadiusMob : ROOM_LIGHT.lampRadiusDesk) * s * sx;
    for (let i = 0; i < lamps.length; i++) {
      const lx = (tx + (bg.x + lamps[i][0] * bg.w) * s) * sx;
      const ly = (ty + (bg.y + lamps[i][1] * bg.h) * s) * sy;
      punchOrganicPool(sctx, lx, ly, lampR, ROOM_LIGHT.lampStrength, i + 1.3, mobile ? 1.0 : 0.92);
    }

    // Placed cards as new warm light sources (plus the active reveal wave via its morph shape).
    if (currentBlooms.length) {
      for (let i = 0; i < currentBlooms.length; i++) {
        const b = currentBlooms[i];
        const reach = b.r * ROOM_LIGHT.cardRadiusMul;
        if (b.cx + reach < vMinX || b.cx - reach > vMaxX || b.cy + reach < vMinY || b.cy - reach > vMaxY) continue;
        if (b.shape) {
          punchMorphShroud(sctx, b, tx, ty, s, sx, sy, sw, sh);
          continue;
        }
        const bx = (tx + b.cx * s) * sx;
        const by = (ty + b.cy * s) * sy;
        const br = Math.max(b.r * s * ROOM_LIGHT.cardRadiusMul, placedCardMinScreenR() * Math.min(1, (b.frac == null ? 1 : b.frac) + 0.15)) * sx;
        punchCardLightPool(sctx, bx, by, br, ROOM_LIGHT.cardStrength);
      }
    }
    sctx.globalCompositeOperation = 'source-over';

    // v9-2q C1: the broad dark V over P3-P5 in the overview was this room-darkness lightmap:
    // the four corner oil lamps light the scroll ends, and the middle of the sheet stays in room
    // shadow except inside placed-card pools. On the New Two-Layer map, lift the room shadow off
    // the scroll sheet so the map tone is even; the desk/room around the sheet stays dark.
    if (twoLayerActive()) {
      const rx0 = (tx + SCROLL_LEFT * s) * sx;
      const ry0 = (ty + SCROLL_TOP * s) * sy;
      const rx1 = (tx + SCROLL_RIGHT * s) * sx;
      const ry1 = (ty + SCROLL_BOTTOM * s) * sy;
      sctx.save();
      sctx.globalCompositeOperation = 'destination-out';
      sctx.fillStyle = 'rgba(0,0,0,1)';
      sctx.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);
      sctx.restore();
    }
  }

  // v9-2e: natural warm point-light glow for each placed card (Luke t2018u). Strictly monotonic
  // falloff from the card centre outward: ivory-gold core -> honey-amber mid -> 0 at the outer edge.
  // Never brighter at the circumference than inside (the old v9-2d rim peaked at 0.80R).
  function drawPlacedCardWarmGlow(ctx, isDark, s, tx, ty, vMinX, vMaxX, vMinY, vMaxY) {
    if (!currentBlooms.length || ROOM_LIGHT.glowCoreAlpha <= 0) return;
    ctx.save();
    ctx.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    const amb = roomAmbientAlpha(isDark, s);
    const minR = placedCardMinScreenR();
    for (let i = 0; i < currentBlooms.length; i++) {
      const b = currentBlooms[i];
      if (b.shape) continue; // active card-to-circle reveal wave keeps its own light streak
      const rr = Math.max(b.r * ROOM_LIGHT.cardRadiusMul * s, minR * Math.min(1, (b.frac == null ? 1 : b.frac) + 0.15));
      if (rr < 3) continue;
      if (b.cx + b.r * 1.4 < vMinX || b.cx - b.r * 1.4 > vMaxX || b.cy + b.r * 1.4 < vMinY || b.cy - b.r * 1.4 > vMaxY) continue;
      const cx = tx + b.cx * s, cy = ty + b.cy * s;
      const fade = Math.min(1, amb / 0.5) * Math.min(1, (b.frac == null ? 1 : b.frac) * 1.2);
      const core = ROOM_LIGHT.glowCoreAlpha * fade;
      const mid = ROOM_LIGHT.glowMidAlpha * fade;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr);
      g.addColorStop(0.00, 'rgba(246, 195, 107, ' + core.toFixed(3) + ')');
      g.addColorStop(0.28, 'rgba(232, 168, 82, ' + (core * 0.70).toFixed(3) + ')');
      g.addColorStop(0.55, 'rgba(201, 106, 34, ' + mid.toFixed(3) + ')');
      g.addColorStop(0.78, 'rgba(201, 106, 34, ' + (mid * 0.34).toFixed(3) + ')');
      g.addColorStop(1.00, 'rgba(201, 106, 34, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // v9-2g: drawn inside the canvas world transform (caller sets it), at the fixed world rectangle.
  function drawEnvBackground(ctx, isDark) {
    ensureEnvBg(isDark);
    const img = scrollFrame.imgs[envBgName(isDark)];
    if (!img || !img.naturalWidth || !img.naturalHeight) return;
    const bg = envWorldRect(isDark);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, bg.x, bg.y, bg.w, bg.h);
    ctx.restore();
  }

  function scrollFramePattern(ctx, name) {
    if (scrollFrame.patterns[name]) return scrollFrame.patterns[name];
    const img = scrollFrame.imgs[name];
    if (!img) return null;
    try { scrollFrame.patterns[name] = ctx.createPattern(img, 'repeat'); } catch (e) { scrollFrame.patterns[name] = null; }
    return scrollFrame.patterns[name];
  }

  // v9-2h (Luke t2023u): torn/deckled top & bottom scroll edges removed; the scroll is a new,
  // cleanly cut scroll. Straight top and bottom parchment edges with a whisper-thin warm
  // cut-edge highlight (~2 world units) and a soft warm bevel just inside it. No teeth, no dark line.

  // v9-2m Path Style: 'caravan' = fine dashed reed-pen trail; 'ribbon' = continuous hand-drawn hairline
  // warming into a luminous antique-gold ribbon. Warmth follows the placed endpoints:
  // 0 = quiet ~35% sepia, 0.5 = one end placed, 1 = both ends placed (strongest glow).
  // v9-3q1: on the populated two-layer map, fade the route trail only where revealed L2 ink is dense.
  // Density along each trail is sampled once per loaded strip; the baked map cache stays unchanged.
  // Other map modes, and trail segments over open land, use the original drawing path.
  function threadSmooth(v, lo, hi) {
    const t = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
    return t * t * (3 - 2 * t);
  }

  function threadDensityMap(s) {
    if (s.threadDensity && s.threadDensitySrc === s.l2) return s.threadDensity;
    const iw = s.l2.naturalWidth, ih = s.l2.naturalHeight;
    // Image pixels are 2 world px; reduce to about 16 world px per sample in averaging steps.
    let w = iw, h = ih, src = s.l2;
    const tw = Math.max(1, Math.ceil(iw / 8)), th = Math.max(1, Math.ceil(ih / 8));
    while (w > tw || h > th) {
      const nw = Math.max(tw, Math.ceil(w / 4)), nh = Math.max(th, Math.ceil(h / 4));
      const n = document.createElement('canvas');
      n.width = nw; n.height = nh;
      const ng = n.getContext('2d', { willReadFrequently: true });
      ng.imageSmoothingEnabled = true; ng.imageSmoothingQuality = 'high';
      ng.drawImage(src, 0, 0, w, h, 0, 0, nw, nh);
      if (src !== s.l2) { src.width = 0; src.height = 0; }
      src = n; w = nw; h = nh;
    }
    const im = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
    const a = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sum = 0, count = 0;
        for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++)
          for (let xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx++) {
            sum += im[(yy * w + xx) * 4 + 3]; count++;
          }
        a[y * w + x] = Math.round(sum / count);
      }
    }
    src.width = 0; src.height = 0;
    s.threadDensity = { w: w, h: h, a: a };
    s.threadDensitySrc = s.l2;
    return s.threadDensity;
  }

  function threadSampleDensity(s, x, y) {
    const d = threadDensityMap(s);
    const fx = (x - s.x0) / s.w * d.w - 0.5, fy = (y - TL_Y0) / TL_H * d.h - 0.5;
    const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    function at(xx, yy) {
      if (xx < 0 || yy < 0 || xx >= d.w || yy >= d.h) return 0;
      return d.a[yy * d.w + xx] / 255;
    }
    return (at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx) * (1 - ty)
         + (at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx) * ty;
  }

  function threadGeometry(sg) {
    if (sg.trail) return sg.trail;
    const pts = sg.pts, px = [pts[0][0]], py = [pts[0][1]], pd = [0];
    function add(x, y) {
      const n = px.length - 1, d = Math.hypot(x - px[n], y - py[n]);
      if (d < 0.0001) return;
      px.push(x); py.push(y); pd.push(pd[n] + d);
    }
    let cx = pts[0][0], cy = pts[0][1];
    for (let k = 1; k < pts.length - 1; k++) {
      const qx = pts[k][0], qy = pts[k][1];
      const ex = (pts[k][0] + pts[k + 1][0]) / 2, ey = (pts[k][1] + pts[k + 1][1]) / 2;
      for (let j = 1; j <= 8; j++) {
        const t = j / 8, u = 1 - t;
        add(u * u * cx + 2 * u * t * qx + t * t * ex, u * u * cy + 2 * u * t * qy + t * t * ey);
      }
      cx = ex; cy = ey;
    }
    add(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    const len = pd[pd.length - 1];
    const count = Math.max(1, Math.ceil(len / 6));
    const tr = { px: px, py: py, pd: pd, len: len, step: len / count, count: count,
                 x: new Float32Array(count + 1), y: new Float32Array(count + 1),
                 density: new Float32Array(count + 1), cell: new Int32Array(count + 1),
                 raw: new Float32Array(count + 1), fade: new Float32Array(count + 1),
                 strips: [], srcs: [], densityReady: false, ink: [], rev: -1, placedKey: '', any: false };
    TL_STRIPS.forEach(function (s) {
      let minX = Infinity, maxX = -Infinity;
      for (let k = 0; k < px.length; k++) { if (px[k] < minX) minX = px[k]; if (px[k] > maxX) maxX = px[k]; }
      if (s.x1 >= minX && s.x0 <= maxX) tr.strips.push(s);
    });
    for (let k = 0; k <= count; k++) {
      const p = threadPoint(tr, k * tr.step);
      tr.x[k] = p[0]; tr.y[k] = p[1];
    }
    sg.trail = tr;
    return tr;
  }

  function threadIndex(tr, d) {
    let lo = 0, hi = tr.pd.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (tr.pd[mid] <= d) lo = mid; else hi = mid;
    }
    return lo;
  }
  function threadPoint(tr, d) {
    if (tr.px.length < 2) return [tr.px[0], tr.py[0]];
    d = Math.max(0, Math.min(tr.len, d));
    const i = threadIndex(tr, d);
    const t = (d - tr.pd[i]) / (tr.pd[i + 1] - tr.pd[i]);
    return [tr.px[i] + (tr.px[i + 1] - tr.px[i]) * t, tr.py[i] + (tr.py[i + 1] - tr.py[i]) * t];
  }

  function threadFade(sg) {
    if (!popWanted() || !state.placed.length || !popState.own || !popState.maskData ||
        popState.maskPlacedKey !== state.placed.join(',')) return null;
    const tr = threadGeometry(sg);
    let changed = !tr.densityReady;
    for (let i = 0; i < tr.strips.length; i++) {
      const s = tr.strips[i], src = tlStripReady(s) ? s.l2 : null;
      if (tr.srcs[i] !== src) changed = true;
    }
    if (changed) {
      tr.ink = [];
      for (let i = 0; i < tr.strips.length; i++) {
        const s = tr.strips[i];
        tr.srcs[i] = tlStripReady(s) ? s.l2 : null;
      }
      for (let k = 0; k <= tr.count; k++) {
        const x = tr.x[k], y = tr.y[k];
        let density = 0;
        for (let i = 0; i < tr.strips.length; i++) {
          const s = tr.strips[i];
          if (!tr.srcs[i] || x < s.x0 || x > s.x1 || y < TL_Y0 || y > TL_Y0 + TL_H) continue;
          const d = threadSampleDensity(s, x, y);
          if (s.p > 1 && x < s.x0 + TL_OVERLAP) {
            const f = (x - s.x0) / TL_OVERLAP;
            density = density * (1 - f) + d * f;
          } else density = d;
        }
        tr.density[k] = density;
        const ix = Math.floor((x - POP_X0) / POP_STEP), iy = Math.floor((y - POP_Y0) / POP_STEP);
        tr.cell[k] = ix >= 0 && iy >= 0 && ix < popState.w && iy < popState.h ? iy * popState.w + ix : -1;
        if (density > 0.025 && tr.cell[k] >= 0) tr.ink.push(k);
      }
      tr.densityReady = true;
      tr.rev = -1;
    }
    if (!tr.ink.length) return null;
    const rev = popState.trailRev || 0, key = state.placed.join(',');
    if (tr.rev === rev && tr.placedKey === key) return tr.any ? tr : null;
    const data = popState.maskData.data, raw = tr.raw;
    raw.fill(0);
    for (let j = 0; j < tr.ink.length; j++) {
      const k = tr.ink[j];
      raw[k] = threadSmooth(tr.density[k] * data[tr.cell[k] * 4 + 3] / 255, 0.025, 0.095);
    }
    // Bridge small gaps between the lines of one scene, then soften the transition back to open land.
    const n = tr.count;
    const close = Math.max(1, Math.round(18 / (tr.step || 6)));
    const dil = new Float32Array(n + 1);
    for (let k = 0; k <= n; k++) {
      let m = 0;
      for (let j = Math.max(0, k - close); j <= Math.min(n, k + close); j++) if (raw[j] > m) m = raw[j];
      dil[k] = m;
    }
    const closed = new Float32Array(n + 1);
    for (let k = 0; k <= n; k++) {
      let m = 1;
      for (let j = Math.max(0, k - close); j <= Math.min(n, k + close); j++) if (dil[j] < m) m = dil[j];
      closed[k] = Math.max(raw[k], m);
    }
    let any = false;
    for (let k = 0; k <= n; k++) {
      let m = closed[k];
      for (let j = 1; j <= 2; j++) {
        const a = Math.max(0, k - j), b = Math.min(n, k + j);
        m = Math.max(m, closed[a] * (1 - j * 0.2), closed[b] * (1 - j * 0.2));
      }
      const f = m < 0.015 ? 0 : m > 0.97 ? 1 : m;
      tr.fade[k] = f;
      if (f > 0) any = true;
    }
    tr.any = any; tr.rev = rev; tr.placedKey = key;
    tr.paths = null;
    return any ? tr : null;
  }

  function threadAlphaAt(tr, d) {
    if (!tr.len) return 1 - tr.fade[0];
    const f = Math.max(0, Math.min(tr.count, d / tr.step));
    const i = Math.min(tr.count, Math.floor(f)), j = Math.min(tr.count, i + 1);
    return 1 - (tr.fade[i] + (tr.fade[j] - tr.fade[i]) * (f - i));
  }

  function threadAddSlice(path, tr, a, b) {
    const p = threadPoint(tr, a), q = threadPoint(tr, b);
    path.moveTo(p[0], p[1]);
    for (let i = threadIndex(tr, a) + 1; i < tr.pd.length && tr.pd[i] < b; i++) path.lineTo(tr.px[i], tr.py[i]);
    path.lineTo(q[0], q[1]);
  }

  function strokeFadedThread(ctx, tr, dashed) {
    const name = dashed ? 'caravan' : 'ribbon';
    if (!tr.paths) tr.paths = {};
    if (!tr.paths[name]) {
      const groups = [];
      function group(level) {
        if (!groups[level]) groups[level] = new Path2D();
        return groups[level];
      }
      // Group neighbouring pieces with the same opacity into continuous paths.
      let runLevel = -1, runStart = 0, runEnd = 0;
      function flush() {
        if (runLevel > 0 && runEnd > runStart) threadAddSlice(group(runLevel), tr, runStart, runEnd);
        runLevel = -1;
      }
      function piece(a, b) {
        let alpha = threadAlphaAt(tr, (a + b) / 2);
        const a0 = threadAlphaAt(tr, a), a1 = threadAlphaAt(tr, b);
        alpha = (a0 + 2 * alpha + a1) / 4;
        let level = Math.round(Math.max(0, alpha) * 10);
        if (alpha === 1) level = 10;
        if (level === runLevel && Math.abs(runEnd - a) < 0.0001) { runEnd = b; return; }
        flush();
        runLevel = level; runStart = a; runEnd = b;
      }
      function interval(a, b) {
        let uniform = true;
        const base = threadAlphaAt(tr, a);
        for (let d = a; d < b; d += 3) {
          if (Math.abs(threadAlphaAt(tr, d) - base) > 0.0001) { uniform = false; break; }
        }
        if (uniform && Math.abs(threadAlphaAt(tr, b) - base) < 0.0001) { piece(a, b); return; }
        const parts = Math.max(1, Math.ceil((b - a) / 4));
        for (let j = 0; j < parts; j++) piece(a + (b - a) * j / parts, a + (b - a) * (j + 1) / parts);
      }
      if (dashed) {
        // Same 16-on, 13-off pattern and starting phase as the original dashed path.
        for (let a = 0; a < tr.len; a += 29) {
          interval(a, Math.min(tr.len, a + 16));
          flush();
        }
      } else {
        interval(0, tr.len);
        flush();
      }
      tr.paths[name] = groups;
    }
    const groups = tr.paths[name], alpha = ctx.globalAlpha;
    const dash = ctx.getLineDash();
    ctx.setLineDash([]);
    try {
      for (let level = 1; level <= 10; level++) {
        if (!groups[level]) continue;
        ctx.globalAlpha = alpha * level / 10;
        ctx.stroke(groups[level]);
      }
    } finally {
      ctx.globalAlpha = alpha;
      ctx.setLineDash(dash);
    }
  }

  function drawWigglyThread(ctx, vMinX, vMaxX, isDark, style) {
    const placed = state.placed;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < threadSegments.length; i++) {
      const sg = threadSegments[i];
      if (sg.maxX < vMinX - 80 || sg.minX > vMaxX + 80) continue;
      const pa = placed.includes(sg.a.card.id) ? 1 : 0;
      const pb = placed.includes(sg.b.card.id) ? 1 : 0;
      const warm = (pa + pb) / 2;
      const faded = threadFade(sg);
      function strokeTrail() {
        if (faded) strokeFadedThread(ctx, faded, style === 'caravan');
        else ctx.stroke(sg.wig);
      }
      if (style === 'caravan') {
        ctx.setLineDash([16, 13]);
        if (warm > 0) {
          ctx.strokeStyle = 'rgba(217, 167, 74, ' + (0.22 + 0.26 * warm).toFixed(3) + ')';
          ctx.lineWidth = 9 + 5 * warm;
          strokeTrail();
        }
        if (warm >= 1) ctx.strokeStyle = '#D9A74A';
        else if (warm > 0) ctx.strokeStyle = 'rgba(168, 124, 58, 0.78)';
        else ctx.strokeStyle = isDark ? 'rgba(168, 132, 84, 0.40)' : 'rgba(90, 59, 34, 0.35)';
        ctx.lineWidth = warm >= 1 ? 5 : 4;
        strokeTrail();
        ctx.setLineDash([]);
      } else {
        if (warm > 0) {
          ctx.strokeStyle = 'rgba(226, 178, 82, ' + (0.16 + 0.30 * warm).toFixed(3) + ')';
          ctx.lineWidth = 8 + 12 * warm;
          strokeTrail();
        }
        if (warm >= 1) {
          ctx.strokeStyle = 'rgba(243, 211, 122, 0.96)';
          ctx.lineWidth = 6;
        } else if (warm > 0) {
          ctx.strokeStyle = 'rgba(214, 168, 84, 0.82)';
          ctx.lineWidth = 4;
        } else {
          ctx.strokeStyle = isDark ? 'rgba(176, 140, 90, 0.46)' : 'rgba(96, 64, 36, 0.50)';
          ctx.lineWidth = 2.6;
        }
        strokeTrail();
      }
      if (sg.periodCross) {
        // tiny cartographic milestone knot at each Period crossing
        const r = 9;
        ctx.save();
        ctx.translate(sg.midX, sg.midY);
        ctx.rotate(Math.PI / 4);
        if (faded) {
          let best = 0, bestD = Infinity;
          for (let k = 0; k <= faded.count; k++) {
            const d = Math.hypot(faded.x[k] - sg.midX, faded.y[k] - sg.midY);
            if (d < bestD) { bestD = d; best = k; }
          }
          ctx.globalAlpha *= 1 - faded.fade[best];
        }
        ctx.beginPath();
        ctx.rect(-r, -r, r * 2, r * 2);
        ctx.fillStyle = warm >= 1 ? '#D9A74A' : (isDark ? 'rgba(176, 140, 90, 0.55)' : 'rgba(90, 59, 34, 0.55)');
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = warm > 0 ? 'rgba(255, 232, 170, 0.85)' : 'rgba(60, 38, 20, 0.45)';
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawCleanScrollCutEdges(ctx, isDark, vMinX, vMaxX, vMinY, vMaxY) {
    const x0 = Math.max(SCROLL_LEFT, vMinX - 4);
    const x1 = Math.min(SCROLL_RIGHT, vMaxX + 4);
    if (x1 <= x0) return;
    const CUT_H = 2;      // world units: thin lit cut face
    const BEVEL_H = 10;   // world units: soft warm falloff just inside the cut
    const hi = isDark ? 'rgba(226, 190, 128, 0.42)' : 'rgba(255, 240, 206, 0.62)';
    const bev = isDark ? 'rgba(196, 156, 98, 0.16)' : 'rgba(255, 232, 190, 0.26)';
    ctx.save();
    if (SCROLL_TOP >= vMinY - BEVEL_H - 4 && SCROLL_TOP <= vMaxY + 4) {
      const g = ctx.createLinearGradient(0, SCROLL_TOP + CUT_H, 0, SCROLL_TOP + CUT_H + BEVEL_H);
      g.addColorStop(0, bev);
      g.addColorStop(1, 'rgba(255, 236, 200, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x0, SCROLL_TOP + CUT_H, x1 - x0, BEVEL_H);
      ctx.fillStyle = hi;
      ctx.fillRect(x0, SCROLL_TOP, x1 - x0, CUT_H);
    }
    if (SCROLL_BOTTOM + 4 >= vMinY - 4 && SCROLL_BOTTOM - BEVEL_H <= vMaxY + 4) {
      const g = ctx.createLinearGradient(0, SCROLL_BOTTOM - CUT_H - BEVEL_H, 0, SCROLL_BOTTOM - CUT_H);
      g.addColorStop(0, 'rgba(255, 236, 200, 0)');
      g.addColorStop(1, bev);
      ctx.fillStyle = g;
      ctx.fillRect(x0, SCROLL_BOTTOM - CUT_H - BEVEL_H, x1 - x0, BEVEL_H);
      ctx.fillStyle = hi;
      ctx.fillRect(x0, SCROLL_BOTTOM - CUT_H, x1 - x0, CUT_H);
    }
    ctx.restore();
  }

  // v9-2i handle geometry (manifest unified-scroll-v3): canvas 420x2882; rolled cylinder spans rows
  // 478..2401 (1924 px) = the full scroll sheet height; flat sheet join at column 384 (left handle)
  // / column 36 (right handle). One drawImage per handle, scaled uniformly.
  const SF3_IMG_W = 420;
  const SF3_IMG_H = 2882;
  const SF3_TOP_OVERHANG_PX = 478;
  const SF3_SCROLL_SPAN_PX = 1924;
  const SF3_JOIN_X_LEFT_PX = 384;
  const SF3_JOIN_X_RIGHT_PX = 36;
  const SF3_WORLD_PER_PX = (SCROLL_BOTTOM - SCROLL_TOP) / SF3_SCROLL_SPAN_PX; // 5120 / 1924
  const SF3_HANDLE_W = SF3_IMG_W * SF3_WORLD_PER_PX;
  const SF3_HANDLE_H = SF3_IMG_H * SF3_WORLD_PER_PX;
  const SF3_HANDLE_Y = SCROLL_TOP - SF3_TOP_OVERHANG_PX * SF3_WORLD_PER_PX;
  // Outer edge of the rolled shaft within the sheet height: left handle col 25, right handle col 394.
  const SF3_SHADOW_OUT = (SF3_JOIN_X_LEFT_PX - 25) * SF3_WORLD_PER_PX;

  function drawCarvedScrollHandle(ctx, side, isDark) {
    const tone = isDark ? '-dark' : '';
    const img = scrollFrame.imgs['scroll-handle-' + side + tone];
    if (!img) return false;
    const x = side === 'left'
      ? SCROLL_LEFT - SF3_JOIN_X_LEFT_PX * SF3_WORLD_PER_PX
      : SCROLL_RIGHT - SF3_JOIN_X_RIGHT_PX * SF3_WORLD_PER_PX;
    ctx.drawImage(img, x, SF3_HANDLE_Y, SF3_HANDLE_W, SF3_HANDLE_H);
    return true;
  }

  // ==================== LIVING-LANDSCAPE PILOT LOADER (PART 2 READY) ====================
  const LIVING_MANIFEST_URL = ASSET_BASE + '/pilot-living-v9-2/living-pilot-manifest.json?v=9-3y';
  const livingPilot = {
    loaded: false,
    ready: false,
    baseBox: null,
    baseFiles: null,
    baseImgs: { hybrid: null, sepia: null, dark: null },
    stamps: []
  };
  const activeMapReveals = {};

  function resolveLivingUrl(file) {
    if (!file) return null;
    if (/^(https?:|\.\/|\/)/.test(file)) return file;
    return ASSET_BASE + '/pilot-living-v9-2/' + file;
  }

  function loadLivingAssetsForTheme(theme) {
    if (!livingPilot.ready) return;
    const t = theme || activeArtTheme();
    if (livingPilot.baseFiles) {
      const bf = livingPilot.baseFiles[t] || livingPilot.baseFiles.hybrid;
      const cur = livingPilot.baseImgs[t];
      if (bf && (!cur || (!cur.decoded && !cur.loading))) {
        const rec = { img: null, decoded: false, loading: true };
        livingPilot.baseImgs[t] = rec;
        loadDecodedCanvasImg(resolveLivingUrl(bf), function (img) {
          rec.img = img;
          rec.decoded = true;
          rec.loading = false;
          scheduleMapRender();
        });
      }
    }
    livingPilot.stamps.forEach(function (st) {
      const sf = st.files && (st.files[t] || st.files.hybrid);
      const cur = st.imgs[t];
      if (sf && (!cur || (!cur.decoded && !cur.loading))) {
        const rec = { img: null, decoded: false, loading: true };
        st.imgs[t] = rec;
        loadDecodedCanvasImg(resolveLivingUrl(sf), function (img) {
          rec.img = img;
          rec.decoded = true;
          rec.loading = false;
          scheduleMapRender();
        });
      }
    });
  }

  function normaliseLivingStamps(rawStamps) {
    const out = [];
    if (!rawStamps) return out;
    const list = Array.isArray(rawStamps)
      ? rawStamps
      : Object.keys(rawStamps).map(k => Object.assign({ _key: k }, rawStamps[k]));
    list.forEach(function (item) {
      if (!item) return;
      let cardId = item.cardId || null;
      let slotNum = item.slot || item.slotNum || null;
      if (!cardId && item._key) {
        if (CARDS_BY_ID.has(item._key)) cardId = item._key;
        else if (/^\d+$/.test(item._key)) slotNum = Number(item._key);
      }
      if (!cardId && slotNum) {
        const sl = CARDS_BY_SLOT.get(Number(slotNum));
        if (sl) cardId = sl.card.id;
      }
      if (!cardId) return;
      const sl = CARDS_BY_ID.get(cardId);
      if (!sl) return;
      const files = item.files || {
        hybrid: item.hybrid || item.file || null,
        sepia: item.sepia || item.hybrid || item.file || null,
        dark: item.dark || item.hybrid || item.file || null
      };
      out.push({
        cardId: cardId,
        slotNum: sl.slotNum,
        x: Number(item.x) || (sl.x - 200),
        y: Number(item.y) || (sl.y - 200),
        w: Number(item.w) || 400,
        h: Number(item.h) || 400,
        files: files,
        imgs: { hybrid: null, sepia: null, dark: null }
      });
    });
    return out;
  }

  function initLivingPilotLoader() {
    if (typeof fetch !== 'function') return;
    fetch(LIVING_MANIFEST_URL)
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (m) {
        livingPilot.loaded = true;
        if (!m || m.ready === false || !m.base) return;
        const baseFiles = m.base.files || {
          hybrid: m.base.hybrid || null,
          sepia: m.base.sepia || m.base.hybrid || null,
          dark: m.base.dark || m.base.hybrid || null
        };
        if (!baseFiles.hybrid && !baseFiles.dark) return;
        livingPilot.baseFiles = baseFiles;
        livingPilot.baseBox = (Number.isFinite(m.base.x) && Number.isFinite(m.base.w))
          ? { x: m.base.x, y: m.base.y, w: m.base.w, h: m.base.h }
          : null;
        livingPilot.stamps = normaliseLivingStamps(m.stamps);
        livingPilot.ready = true;
        loadLivingAssetsForTheme(activeArtTheme());
      })
      .catch(function () {
        livingPilot.loaded = true;
        livingPilot.ready = false;
      });
  }

  // ==================== PURE TEXT-FREE MAP SLOTS (ZERO PROSE ON MAP) ====================
  function buildZones() {
    const frag = document.createDocumentFragment();
    SLOTS.forEach(slot => {
      const card = slot.card;
      const zone = document.createElement('section');
      zone.className = 'story-zone is-map-slot-only';
      zone.dataset.slot = String(slot.slotNum);
      zone.dataset.cardId = card.id;
      zone.style.left = slot.x + 'px';
      zone.style.top = slot.y + 'px';

      const milestoneTag = MILESTONE_SLOTS.has(slot.slotNum)
        ? '<span class="well-milestone-tag">' + escapeHtml(MILESTONE_NAMES[slot.slotNum]) + '</span>'
        : '';

      const starHtml = slot.slotNum === 1
        ? '<span class="slot1-star" aria-hidden="true">&#10022;</span>'
        : '';

      zone.innerHTML =
        '<div class="card-well-wrap" data-slot="' + slot.slotNum + '">' +
          starHtml +
          '<div class="card-well">' +
            '<span class="well-num">#' + slot.slotNum + '</span>' +
            '<span class="well-hint">Drop card</span>' +
            milestoneTag +
            '<img class="placed-card-img"' + (slot.slotNum <= 10 ? '' : ' loading="lazy"') + ' alt="' + escapeHtml(card.title) + '" src="' + escapeHtml(card.front) + '" draggable="false">' +
          '</div>' +
        '</div>';

      const wellWrap = zone.querySelector('.card-well-wrap');
      wellWrap.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (cam.overviewMode || cam.scale < 0.72) {
          glideToSlot(slot.slotNum);
          return;
        }
        const st = getCardState(card.id);
        if (st === 'placed') {
          openLabPanel(card.id);
        } else if (state.dockCardId === card.id) {
          showToast('Drag #' + slot.slotNum + ' from the front of your hand onto its slot');
        } else if (st === 'earned_unflipped' || st === 'flipped_unplaced') {
          openLabPanel(card.id);
        } else {
          glideToSlot(slot.slotNum);
        }
      });

      zoneEls.set(card.id, zone);
      frag.appendChild(zone);
    });
    zonesLayer.appendChild(frag);
  }

  // ==================== DARK REVEAL LAB SIDE PANEL (STRICTLY DARK VELLUM + VIRTUALISED GLOW) ====================
  const labEntryEls = new Map();
  const visibleLabIds = new Set();
  let labPanelOpen = true;
  let labIO = null;

  // v9-3e5: every Chronicle navigation puts the whole card box just below its header.
  let labAnchor = null;
  const LAB_ENTRY_GAP = 12;

  function labNavigation(entry, phase) {
    const api = window.CK_LAB_REVEAL;
    if (api && api.navigate) api.navigate(entry, phase);
  }

  function releaseLabAnchor() {
    if (!labAnchor) return;
    const a = labAnchor;
    labAnchor = null;
    if (a.observer) a.observer.disconnect();
    if (a.raf) cancelAnimationFrame(a.raf);
    a.timers.forEach(clearTimeout);
  }

  function labEntryTarget(target) {
    const sc = labScroll;
    const head = labPanel && labPanel.querySelector('.lab-panel-head');
    const sr = sc.getBoundingClientRect();
    const viewTop = sr.top + sc.clientTop;
    const hr = head ? head.getBoundingClientRect() : null;
    // The header normally sits above #labScroll. Subtract its live height only
    // from the point where the header begins, avoiding counting it twice.
    let visibleTop = hr ? Math.max(viewTop, hr.top + hr.height) : viewTop;
    visibleTop = Math.max(visibleTop, 0);
    const inset = visibleTop - viewTop;
    const offset = target.getBoundingClientRect().top - viewTop + sc.scrollTop;
    const max = Math.max(0, sc.scrollHeight - sc.clientHeight);
    return { top: Math.min(max, Math.max(0, offset - inset - LAB_ENTRY_GAP)), margin: inset + LAB_ENTRY_GAP };
  }

  function applyLabAnchor(force) {
    const a = labAnchor;
    if (!a || !labPanelOpen || !labScroll) return;
    const target = labEntryEls.get(a.id);
    if (!target || !target.isConnected) return;
    const sc = labScroll;
    const current = sc.scrollTop;
    if (!force && Math.abs(current - a.expected) > 1.5) {
      // Browser clamping after a layout shrink is still ours to correct.
      const max = Math.max(0, sc.scrollHeight - sc.clientHeight);
      if (!(a.expected > max && Math.abs(current - max) <= 1.5)) {
        releaseLabAnchor();
        return;
      }
    }
    const calc = labEntryTarget(target);
    target.style.scrollMarginTop = calc.margin + 'px';
    if (Math.abs(sc.scrollTop - calc.top) > 0.5 || force) {
      sc.scrollTo({ top: calc.top, behavior: 'instant' });
    }
    a.expected = sc.scrollTop;
    a.positions.push(sc.scrollTop);
    if (a.positions.length > 12) a.positions.shift();
    labNavigation(target, 'sync');
  }

  function observeLabAnchor() {
    const a = labAnchor;
    if (!a || !a.observer) return;
    a.observer.disconnect();
    a.observer.observe(labScroll);
    a.observer.observe(labPanel);
    const head = labPanel.querySelector('.lab-panel-head');
    if (head) a.observer.observe(head);
    labEntryEls.forEach(el => a.observer.observe(el));
  }

  function scheduleLabAnchor() {
    const a = labAnchor;
    if (!a || a.raf) return;
    a.raf = requestAnimationFrame(() => {
      a.raf = 0;
      if (labAnchor === a) applyLabAnchor(false);
    });
  }

  function scrollLabToCard(cardId) {
    const target = labEntryEls.get(cardId);
    if (!target || !labScroll) return;
    releaseLabAnchor();
    labNavigation(target, 'before');
    const a = { id: cardId, expected: labScroll.scrollTop, positions: [labScroll.scrollTop], raf: 0, timers: [], observer: null };
    labAnchor = a;
    applyLabAnchor(true);
    target.classList.add('is-highlight-pulse');
    setTimeout(() => target.classList.remove('is-highlight-pulse'), 1400);
    if ('ResizeObserver' in window) {
      a.observer = new ResizeObserver(() => { if (labAnchor === a) scheduleLabAnchor(); });
      observeLabAnchor();
    }
    scheduleLabAnchor();
    [120, 400, 900, 1500].forEach(ms => {
      a.timers.push(setTimeout(() => { if (labAnchor === a) applyLabAnchor(false); }, ms));
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { if (labAnchor === a) scheduleLabAnchor(); }).catch(() => {});
    }
  }

  if (labPanel && labScroll) {
    // A simple tap (for example, to flip the card) keeps the initial alignment.
    labPanel.addEventListener('wheel', releaseLabAnchor, { capture: true, passive: true });
    labPanel.addEventListener('touchmove', releaseLabAnchor, { capture: true, passive: true });
    labPanel.addEventListener('pointerdown', function (ev) {
      if (ev.target === labScroll && ev.pointerType !== 'touch') releaseLabAnchor();
    }, { capture: true, passive: true });
    document.addEventListener('keydown', function (ev) {
      if (!labAnchor || !labPanelOpen) return;
      if (!['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(ev.key)) return;
      const t = ev.target;
      if (ev.key === ' ' && t && t.closest && t.closest('button, [role="button"]')) return;
      releaseLabAnchor();
    }, { capture: true, passive: true });
    labScroll.addEventListener('scroll', function () {
      const a = labAnchor;
      if (!a) return;
      const now = labScroll.scrollTop;
      if (Math.abs(now - a.expected) <= 1.5) return;
      if (a.positions.some(v => Math.abs(v - now) <= 0.5)) {
        // A stale event from an earlier correction; recheck on the next frame.
        scheduleLabAnchor();
        return;
      }
      const max = Math.max(0, labScroll.scrollHeight - labScroll.clientHeight);
      if (a.expected > max && Math.abs(now - max) <= 1.5) { scheduleLabAnchor(); return; }
      releaseLabAnchor();
    }, { passive: true });
    labScroll.addEventListener('load', scheduleLabAnchor, true);
    labScroll.addEventListener('error', scheduleLabAnchor, true);
    labScroll.addEventListener('transitionend', scheduleLabAnchor);
    window.addEventListener('resize', scheduleLabAnchor);
    window.addEventListener('load', scheduleLabAnchor);
    window.addEventListener('pageshow', function (ev) {
      if (ev.persisted) scheduleLabAnchor();
    });
    if (document.fonts && document.fonts.addEventListener) {
      document.fonts.addEventListener('loadingdone', scheduleLabAnchor);
    }
    labScroll.addEventListener('ck-chronicle-sweep', function (ev) {
      const a = labAnchor;
      if (!a) return;
      if (ev.detail.phase === 'tracking') {
        releaseLabAnchor();
        return;
      }
      if (labEntryEls.get(a.id) === ev.detail.zone) applyLabAnchor(false);
    });
  }

  function setLabPanelOpen(open, scrollToCardId) {
    labPanelOpen = !!open;
    document.body.classList.toggle('lab-open', labPanelOpen);
    if (chronicleBtn) chronicleBtn.setAttribute('aria-expanded', labPanelOpen ? 'true' : 'false');
    if (labPanelOpen && moreReadyPill) moreReadyPill.hidden = true;

    if (isDesktopLayout()) {
      refreshViewportSize();
      clampCamera();
      applyCamera();
      syncViewportCulling(true);
      syncMapPlates(true);
    }

    if (!labPanelOpen) {
      releaseLabAnchor();
      labNavigation(null, 'before');
    } else if (scrollToCardId) {
      scrollLabToCard(scrollToCardId);
    }
    syncLabRevealActives();
  }

  function openLabPanel(scrollToCardId) {
    const firstReady = getReadyCards()[0] || '1-2';
    setLabPanelOpen(true, scrollToCardId || firstReady);
  }

  function closeLabPanel() {
    setLabPanelOpen(false);
  }

  function updateLabEntryDom(cardId) {
    const entry = labEntryEls.get(cardId);
    if (!entry) return;
    const slot = CARDS_BY_ID.get(cardId);
    const st = getCardState(cardId);
    entry.dataset.cardState = st;

    const actions = entry.querySelector('.lab-entry-actions');
    if (!actions) return;

    const waitingBack = st === 'earned_unflipped' && !isFrontHandCard(cardId);
    entry.classList.toggle('is-waiting-front', waitingBack);
    if (st === 'earned_unflipped' && waitingBack) {
      actions.innerHTML = '<span class="lab-locked-note lab-waiting-note">' + escapeHtml(LAB_WAIT_CUE) + '</span>';
    } else if (st === 'earned_unflipped') {
      actions.innerHTML = '<span class="lab-locked-note">Tap the red card above to flip &amp; translate</span>';
    } else if (st === 'flipped_unplaced') {
      actions.innerHTML =
        '<button type="button" class="lab-put-map-btn" data-put-map="' + escapeHtml(cardId) + '">' +
          '<span>Put it on the Map &rarr;</span>' +
        '</button>';
      const btn = actions.querySelector('.lab-put-map-btn');
      if (btn) btn.addEventListener('click', () => putCardOnMap(cardId));
    } else if (st === 'placed') {
      actions.innerHTML =
        '<button type="button" class="lab-placed-seal" data-jump-slot="' + slot.slotNum + '">' +
          '<span>On the Map &#10003;</span>' +
        '</button>';
      const seal = actions.querySelector('.lab-placed-seal');
      if (seal) {
        seal.addEventListener('click', () => {
          if (!isDesktopLayout()) closeLabPanel();
          glideToSlot(slot.slotNum);
        });
      }
    } else {
      actions.innerHTML = slot.slotNum === 1
        ? '<span class="lab-locked-note">Locked mystery · Revealed near the end</span>'
        : '<span class="lab-locked-note">Locked · Earn in Discovery to reveal</span>';
    }
  }

  function flipLabCard(cardId) {
    const st = getCardState(cardId);
    if (st !== 'earned_unflipped') return;
    // v9-1i Workshop 3 zero-spoiler lock: only the front card of the hand can be flipped.
    if (!isFrontHandCard(cardId)) { showToast(LAB_WAIT_CUE); return; }
    if (!state.flipped.includes(cardId)) state.flipped.push(cardId);
    saveState();
    updateLabEntryDom(cardId);

    if (window.ckEpicAudio && typeof window.ckEpicAudio.playPlace === 'function') {
      try { window.ckEpicAudio.playPlace(); } catch (e) {}
    }

    const ctrl = labReveals.get(cardId);
    if (ctrl) {
      ctrl.trigger();
    }
    syncUi();
  }

  function putCardOnMap(cardId) {
    const slot = CARDS_BY_ID.get(cardId);
    if (!slot) return;
    const st = getCardState(cardId);
    if (st === 'placed') {
      if (!isDesktopLayout()) closeLabPanel();
      glideToSlot(slot.slotNum);
      return;
    }
    if (st === 'earned_unflipped') {
      flipLabCard(cardId);
    }

    syncHandQueue();
    if (state.handQueue[0] !== cardId) {
      // v9-1i Workshop 3: only the front card of the hand can be laid; never hijack the front slot.
      syncUi();
      showToast('Place your front card first to lay this one');
      return;
    }
    state.dockCardId = cardId;
    state.hand = state.handQueue.slice();
    saveState();

    // Mobile: close drawer smoothly. Desktop (>= 1024px): KEEP Lab panel OPEN side-by-side!
    if (!isDesktopLayout()) {
      closeLabPanel();
    }

    if (moreReadyPill) moreReadyPill.hidden = true;
    syncUi();
    glideToSlot(slot.slotNum);
    showToast('Drag #' + slot.slotNum + ' from the front of your hand onto its pulsing slot');
  }

  function buildLabPanel() {
    if (!labScroll) return;
    labScroll.innerHTML = '';
    labEntryEls.clear();
    const frag = document.createDocumentFragment();

    // PREVIEW ONLY deal button can earn cards beyond #10, so the Chronicle also lists any earned/placed card.
    const labSlotNums = SLOTS.map(sl => sl.slotNum).filter(n => LAB_PILOT_SLOTS.includes(n) || (function () {
      const sl = CARDS_BY_SLOT.get(n);
      return sl && (state.earned.includes(sl.card.id) || state.placed.includes(sl.card.id));
    })()).sort((a, b) => a - b);
    labSlotNums.forEach(slotNum => {
      const slot = CARDS_BY_SLOT.get(slotNum);
      if (!slot) return;
      const card = slot.card;
      const tr = TRANS[card.id] || {};
      const isHebrew = (tr.script || card.script || 'hebrew').toLowerCase() === 'hebrew';
      const scriptDir = isHebrew ? 'rtl' : 'ltr';
      const scriptLang = isHebrew ? 'he' : 'el';
      const scriptCls = isHebrew ? 'is-hebrew' : 'is-greek';
      const isCard2 = card.id === '1-2';
      const st = getCardState(card.id);

      const entry = document.createElement('article');
      entry.className = 'lab-entry is-lab-zone';
      entry.dataset.slot = String(slot.slotNum);
      entry.dataset.cardId = card.id;
      entry.dataset.cardState = st;
      entry.dataset.script = isHebrew ? 'hebrew' : 'greek';

      const teaserHtml = slot.slotNum === 1
        ? '<p class="slot1-teaser">' + escapeHtml(DATA.GODS_PLAN_TEASER || "What could possibly have come before Yahweh created everything?") + '</p>'
        : '';

      const enKicker = isCard2
        ? ('Start · The Beginning — ' + escapeHtml(card.verse || 'Genesis 1'))
        : ('Card #' + slot.slotNum + (card.verse ? (' · ' + escapeHtml(card.verse)) : ''));
      const ancientKicker = isCard2
        ? (window.innerWidth <= 559 ? 'התחלה · בראשית א' : 'ההתחלה · בראשית א')
        : ('#' + slot.slotNum);
      const ancientTitle = tr.title || (isCard2 ? 'בריאת השמים והארץ' : card.title);
      const ancientOpener = tr.headline || (isCard2 ? 'יהוה עושה עולם טוב — ובורא את האנושות לחיות ולמשול עמו.' : '');
      const ancientParas = Array.isArray(tr.paragraphs) ? tr.paragraphs : [];
      const ancientClosing = tr.closingBeat || '';

      const stackedParas = (card.paragraphs || []).map((p, idx) =>
        '<div class="tl tl-p' + (idx + 1) + '">' +
          '<p class="en-para en-line">' + renderParagraphWithPopovers(p, card) + '</p>' +
          '<p class="hb-line hb-para ' + scriptCls + '" dir="' + scriptDir + '" lang="' + scriptLang + '" aria-hidden="true">' + escapeHtml(ancientParas[idx] || '') + '</p>' +
        '</div>'
      ).join('');

      const stackedClosing = card.closingBeat
        ? '<div class="tl tl-closing">' +
            '<p class="en-closing en-line">' + formatLordSmallCaps(escapeHtml(card.closingBeat)) + '</p>' +
            '<p class="hb-line hb-closing ' + scriptCls + '" dir="' + scriptDir + '" lang="' + scriptLang + '" aria-hidden="true">' + escapeHtml(ancientClosing) + '</p>' +
          '</div>'
        : '';

      const cardWellInner = (st === 'locked' && !PILOT_EARNED_IDS.includes(card.id))
        ? '<span class="well-num">' + (slot.slotNum === 1 ? '&#10022; #1' : ('#' + slot.slotNum)) + '</span>' +
          '<span class="well-hint">' + (slot.slotNum === 1 ? 'Mystery' : 'Locked') + '</span>'
        : '<div class="lab-flip-card" role="button" tabindex="0" aria-label="Flip Card #' + slot.slotNum + ' ' + escapeHtml(card.title) + '">' +
            '<img class="lab-flip-face lab-flip-back" src="' + escapeHtml(card.back) + '" alt="Card #' + slot.slotNum + ' red back" draggable="false">' +
            '<img class="lab-flip-face lab-flip-front placed-card-img" src="' + escapeHtml(card.front) + '" alt="' + escapeHtml(card.title) + '" draggable="false">' +
          '</div>' +
          '<span class="lab-tap-cue">Tap to Flip</span>';

      entry.innerHTML =
        '<canvas class="lab-fx-canvas" aria-hidden="true"></canvas>' +
        '<div class="card-well-wrap" data-slot="' + slot.slotNum + '">' +
          '<div class="card-well">' + cardWellInner + '</div>' +
        '</div>' +
        '<div class="zone-text-wrap">' +
          '<div class="zone-text-content lab-text-stack">' +
            '<div class="tl tl-kicker">' +
              '<div class="en-meta en-line">' + enKicker + '</div>' +
              '<div class="hb-line hb-meta ' + scriptCls + '" dir="' + scriptDir + '" lang="' + scriptLang + '" aria-hidden="true">' + escapeHtml(ancientKicker) + '</div>' +
            '</div>' +
            '<div class="tl tl-title">' +
              '<h3 class="en-title en-line">' + formatLordSmallCaps(escapeHtml(card.title)) + '</h3>' +
              '<h3 class="hb-line hb-title ' + scriptCls + '" dir="' + scriptDir + '" lang="' + scriptLang + '" aria-hidden="true">' + escapeHtml(ancientTitle) + '</h3>' +
            '</div>' +
            '<div class="tl tl-opener">' +
              '<p class="en-opener en-line">' + formatLordSmallCaps(escapeHtml(card.opener || '')) + '</p>' +
              '<p class="hb-line hb-opener ' + scriptCls + '" dir="' + scriptDir + '" lang="' + scriptLang + '" aria-hidden="true">' + escapeHtml(ancientOpener) + '</p>' +
            '</div>' +
            teaserHtml +
            stackedParas +
            stackedClosing +
          '</div>' +
        '</div>' +
        '<div class="lab-entry-actions"></div>';

      const flipEl = entry.querySelector('.lab-flip-card');
      if (flipEl) {
        const handleFlipTap = function (ev) {
          ev.stopPropagation();
          const curSt = getCardState(card.id);
          if (curSt === 'earned_unflipped') {
            if (!isFrontHandCard(card.id)) { showToast(LAB_WAIT_CUE); return; }
            flipLabCard(card.id);
          } else {
            openCardZoom(card.front, '#' + slot.slotNum + ' · ' + card.title);
          }
        };
        flipEl.addEventListener('click', handleFlipTap);
        flipEl.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            handleFlipTap(ev);
          }
        });
      }

      entry.querySelectorAll('.info-chip').forEach(btn => {
        btn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          openInfoPopover(btn.dataset.cardId, btn.dataset.popoverId);
        });
      });

      labEntryEls.set(card.id, entry);
      updateLabEntryDom(card.id);
      frag.appendChild(entry);
    });

    labScroll.appendChild(frag);
    if (labAnchor) {
      observeLabAnchor();
      applyLabAnchor(true);
    }

    if (labIO) labIO.disconnect();
    visibleLabIds.clear();
    if ('IntersectionObserver' in window) {
      labIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (ent) {
          const cid = ent.target.dataset.cardId;
          if (!cid) return;
          if (ent.isIntersecting) visibleLabIds.add(cid);
          else visibleLabIds.delete(cid);
        });
        syncLabRevealActives();
      }, { root: labScroll, rootMargin: '140px 0px', threshold: 0.01 });
      labEntryEls.forEach(el => labIO.observe(el));
    } else {
      labEntryEls.forEach((_, cid) => visibleLabIds.add(cid));
    }
  }

  if (labPanel && labScroll) {
    labPanel.addEventListener('wheel', function (ev) {
      ev.stopPropagation();
      if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) {
        ev.preventDefault();
      }
    }, { passive: false });

    let swipeStartX = 0, swipeStartY = 0, swipeTracking = false;
    labPanel.addEventListener('touchstart', function (ev) {
      if (isDesktopLayout() || !labPanelOpen || ev.touches.length !== 1) return;
      swipeStartX = ev.touches[0].clientX;
      swipeStartY = ev.touches[0].clientY;
      swipeTracking = true;
    }, { passive: true });
    labPanel.addEventListener('touchend', function (ev) {
      if (!swipeTracking || !ev.changedTouches.length) return;
      swipeTracking = false;
      const dx = ev.changedTouches[0].clientX - swipeStartX;
      const dy = ev.changedTouches[0].clientY - swipeStartY;
      if (dx < -48 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        closeLabPanel();
      }
    }, { passive: true });
  }
  if (labScrim) labScrim.addEventListener('click', closeLabPanel);
  if (labCloseBtn) labCloseBtn.addEventListener('click', closeLabPanel);
  if (labRibbonTab) labRibbonTab.addEventListener('click', closeLabPanel);
  if (chronicleBtn) {
    chronicleBtn.addEventListener('click', function () {
      if (labPanelOpen) closeLabPanel();
      else openLabPanel();
    });
  }
  if (moreReadyPill) {
    moreReadyPill.addEventListener('click', function () {
      moreReadyPill.hidden = true;
      openLabPanel();
    });
  }

  // Series 14: Viewport-culling for Story Zones (1.5x viewport margin) + Reveal Lab canvases
  let lastCullX = -1e9;
  let lastCullY = -1e9;
  let lastCullScale = -1;
  let lastCullTier = -1;

  function syncViewportCulling(force) {
    const s = Math.max(0.02, cam.scale);
    if (!force && lastCullTier === currentLodTier &&
        Math.abs(cam.x - lastCullX) < 90 && Math.abs(cam.y - lastCullY) < 90 &&
        Math.abs(s - lastCullScale) < 0.02) {
      return;
    }
    lastCullX = cam.x;
    lastCullY = cam.y;
    lastCullScale = s;
    lastCullTier = currentLodTier;

    const halfW = (cachedVw * 0.5) / s;
    const halfH = (cachedVh * 0.5) / s;
    const cullPadX = Math.max(520, halfW * 1.5);
    const cullPadY = Math.max(640, halfH * 1.5);
    const zMinX = cam.x - halfW - cullPadX;
    const zMaxX = cam.x + halfW + cullPadX;
    const zMinY = cam.y - halfH - cullPadY;
    const zMaxY = cam.y + halfH + cullPadY;

    for (let i = 0; i < SLOTS.length; i++) {
      const slot = SLOTS[i];
      const cardId = slot.card.id;
      const zone = zoneEls.get(cardId);
      if (zone) {
        const isDockTarget = state.dockCardId === cardId;
        const shouldShow = isDockTarget || (currentLodTier !== 3 &&
          slot.x >= zMinX && slot.x <= zMaxX && slot.y >= zMinY && slot.y <= zMaxY);
        const culled = !shouldShow;
        if (zone.classList.contains('is-culled') !== culled) {
          zone.classList.toggle('is-culled', culled);
        }
      }
    }
  }

  function syncLabRevealActives() {
    labReveals.forEach(function (ctrl, cardId) {
      const st = getCardState(cardId);
      const isRevealedInLab = st === 'flipped_unplaced' || st === 'placed';
      const isSweeping = ctrl.getState().state === 'sweeping';
      const want = labPanelOpen && (isSweeping || (visibleLabIds.has(cardId) && isRevealedInLab));
      ctrl.setActive(want);
    });
  }

  // ==================== SERIES 15: OFF-DOM IMAGE CACHE & SEAMLESS SHROUD BLOOMS ====================
  // Loads ONLY active theme's nearby beat plates & Overview mosaic into off-DOM Image() objects with
  // async img.decode(), decode-gated theme swap (zero flash!), and real GPU eviction (img.src = '').
  const plateCache = new Map(); // plateId -> { img, theme, decoded, pendingImg, pendingTheme }
  const overviewCache = { img: null, theme: null, decoded: false, pendingImg: null, pendingTheme: null };
  // v8-14: faithful downscaled miniatures of the 52 real card fronts (13 cols x 4 rows, 96 x 134 per cell, timeline slot order)
  const cardSpriteCache = { img: null, decoded: false };
  let lastPlateSyncX = -1e9;
  let lastPlateSyncY = -1e9;
  let lastPlateSyncTier = -1;
  let lastPlateSyncTheme = '';

  function activeArtTheme() {
    if (state.polarity === 'dark') return 'dark';
    return state.mapStyle === 'sepia' ? 'sepia' : 'hybrid';
  }

  function evictCanvasImg(img) {
    if (!img) return;
    img.src = '';
  }

  function loadDecodedCanvasImg(url, onReady) {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    const finish = function () {
      if (!img.src) return;
      onReady(img);
    };
    if (typeof img.decode === 'function') {
      img.decode().then(finish).catch(function () {
        if (img.complete && img.naturalWidth > 0) finish();
        else img.addEventListener('load', finish, { once: true });
      });
    } else {
      img.addEventListener('load', finish, { once: true });
    }
    return img;
  }

  function ensureCardSprite() {
    if (cardSpriteCache.img) return;
    cardSpriteCache.img = loadDecodedCanvasImg(ASSET_BASE + '/overview-cards-sprite-52.webp?v=9-3y', function () {
      cardSpriteCache.decoded = true;
      scheduleMapRender(); // repaint straight away so the mini cards appear with zero flash
    });
  }
  ensureCardSprite();

  function ensureOverviewMosaic(theme) {
    if (overviewCache.theme === theme && overviewCache.img && overviewCache.decoded) return;
    if (overviewCache.pendingTheme === theme && overviewCache.pendingImg) return;
    if (overviewCache.pendingImg) {
      evictCanvasImg(overviewCache.pendingImg);
      overviewCache.pendingImg = null;
      overviewCache.pendingTheme = null;
    }
    const url = ASSET_BASE + '/' + (OVERVIEW_MOSAICS[theme] || OVERVIEW_MOSAICS.hybrid);
    overviewCache.pendingTheme = theme;
    overviewCache.pendingImg = loadDecodedCanvasImg(url, function (img) {
      if (overviewCache.pendingImg !== img) {
        evictCanvasImg(img);
        return;
      }
      if (overviewCache.img && overviewCache.img !== img) evictCanvasImg(overviewCache.img);
      overviewCache.img = img;
      overviewCache.theme = theme;
      overviewCache.decoded = true;
      overviewCache.pendingImg = null;
      overviewCache.pendingTheme = null;
      scheduleMapRender();
    });
  }

  function evictAllBeatPlates() {
    plateCache.forEach(function (rec) {
      evictCanvasImg(rec.img);
      evictCanvasImg(rec.pendingImg);
    });
    plateCache.clear();
  }

  function getDecodedPlateCount() {
    let n = 0;
    plateCache.forEach(function (rec) {
      if (rec.img && rec.decoded) n++;
    });
    return n;
  }

  function syncMapPlates(force) {
    if (V2) return;
    const theme = activeArtTheme();
    const s = Math.max(0.02, cam.scale);
    if (!force && lastPlateSyncTier === currentLodTier && lastPlateSyncTheme === theme &&
        Math.abs(cam.x - lastPlateSyncX) < 160 && Math.abs(cam.y - lastPlateSyncY) < 160) {
      return;
    }
    lastPlateSyncX = cam.x;
    lastPlateSyncY = cam.y;
    lastPlateSyncTier = currentLodTier;
    lastPlateSyncTheme = theme;

    // Tier 3 (Overview): load Overview mosaic & evict all full-res beat plates from GPU memory!
    if (currentLodTier === 3) {
      ensureOverviewMosaic(theme);
      evictAllBeatPlates();
      loadLivingAssetsForTheme(theme); // keep pure terrain base + stamps available for the Tier 3 Overview
      syncLivingMapTiles(theme);
      return;
    }

    const halfW = (cachedVw * 0.5) / s;
    const halfH = (cachedVh * 0.5) / s;
    const mountMinX = cam.x - halfW - Math.max(800, halfW * 1.5);
    const mountMaxX = cam.x + halfW + Math.max(800, halfW * 1.5);
    const mountMinY = cam.y - halfH - Math.max(800, halfH * 1.5);
    const mountMaxY = cam.y + halfH + Math.max(800, halfH * 1.5);

    const evictMinX = cam.x - halfW - Math.max(1200, halfW * 2.0);
    const evictMaxX = cam.x + halfW + Math.max(1200, halfW * 2.0);
    const evictMinY = cam.y - halfH - Math.max(1200, halfH * 2.0);
    const evictMaxY = cam.y + halfH + Math.max(1200, halfH * 2.0);

    // Keep lightweight overview mosaic ready as zero-flash fallback while a beat plate decodes
    ensureOverviewMosaic(theme);
    loadLivingAssetsForTheme(theme);
    syncLivingMapTiles(theme);

    for (let i = 0; livingMap.readyCount ? false : i < BEAT_PLATES.length; i++) {
      const bp = BEAT_PLATES[i];
      const inMount = bp.x + bp.w >= mountMinX && bp.x <= mountMaxX &&
                      bp.y + bp.h >= mountMinY && bp.y <= mountMaxY;
      const inKeep = bp.x + bp.w >= evictMinX && bp.x <= evictMaxX &&
                     bp.y + bp.h >= evictMinY && bp.y <= evictMaxY;
      const rec = plateCache.get(bp.id);

      if (!inKeep) {
        if (rec) {
          evictCanvasImg(rec.img);
          evictCanvasImg(rec.pendingImg);
          plateCache.delete(bp.id);
        }
        continue;
      }

      if (inMount) {
        if (rec && rec.theme === theme && rec.img && rec.decoded) continue;
        if (rec && rec.pendingTheme === theme && rec.pendingImg) continue;
        const url = ASSET_BASE + '/' + (bp.files[theme] || bp.files.hybrid);
        const entry = rec || { img: null, theme: null, decoded: false, pendingImg: null, pendingTheme: null };
        if (entry.pendingImg) evictCanvasImg(entry.pendingImg);
        entry.pendingTheme = theme;
        plateCache.set(bp.id, entry);
        entry.pendingImg = loadDecodedCanvasImg(url, function (img) {
          const cur = plateCache.get(bp.id);
          if (!cur || cur.pendingImg !== img) {
            evictCanvasImg(img);
            return;
          }
          if (cur.img && cur.img !== img) evictCanvasImg(cur.img);
          cur.img = img;
          cur.theme = theme;
          cur.decoded = true;
          cur.pendingImg = null;
          cur.pendingTheme = null;
          scheduleMapRender();
        });
      }
    }
  }

  function getActiveRafCount() {
    let n = 0;
    labReveals.forEach(function (ctrl) { if (ctrl.isActive()) n++; });
    return n;
  }


  // ==================== v9-1h CARD-TO-CIRCLE LIGHT-STREAK REVEAL WAVE (Luke t1977u) ====================
  // The placement wave starts as the placed card's own rounded-rectangle footprint (154 x 215, r 10,
  // the same outline as the card's living glow border), then its half-width / half-height ease out
  // toward the expanding radius while the corner radius grows to min(hw, hh), so by t ~0.35-0.45 the
  // straight edges have melted into a clean expanding circle. The leading edge carries the Reveal Lab
  // light streak (soft amber bloom band, bright ivory-gold rim, travelling shimmer highlights).
  const WAVE_CARD_W = 154;
  const WAVE_CARD_H = 215;
  const WAVE_CARD_R = 10;
  const WAVE_CARD_CY_OFF = -5;   // .card-well centre sits 5px above slot.y
  const WAVE_MORPH_END = 0.42;   // fully circular by here
  let waveMaskCanvas = null;
  let waveMaskCtx = null;

  function waveShapeAt(slot, p, r) {
    const q = Math.max(0, Math.min(1, p / WAVE_MORPH_END));
    const m = 1 - Math.pow(1 - q, 2.2); // ease-out: converges to 1:1 quickly
    const hw0 = WAVE_CARD_W / 2;
    const hh0 = WAVE_CARD_H / 2;
    const R = Math.max(r, hh0);
    const hw = hw0 + (R - hw0) * m;
    const hh = hh0 + (R - hh0) * m;
    const cr = Math.min(WAVE_CARD_R + (Math.min(hw, hh) - WAVE_CARD_R) * m, hw, hh);
    const cardCy = slot.y + WAVE_CARD_CY_OFF;
    const bloomCy = slot.y + 65;
    return { cx: slot.x, cy: cardCy + (bloomCy - cardCy) * m, hw: hw, hh: hh, cr: cr, m: m, p: p };
  }

  function traceWaveShape(c, sh, grow) {
    const g = grow || 0;
    const hw = Math.max(1, sh.hw + g);
    const hh = Math.max(1, sh.hh + g);
    const cr = Math.max(0, Math.min(sh.cr + g, hw, hh));
    c.beginPath();
    if (typeof c.roundRect === 'function') {
      c.roundRect(sh.cx - hw, sh.cy - hh, hw * 2, hh * 2, cr);
    } else {
      const x = sh.cx - hw, y = sh.cy - hh, w = hw * 2, h = hh * 2;
      c.moveTo(x + cr, y);
      c.lineTo(x + w - cr, y);
      c.quadraticCurveTo(x + w, y, x + w, y + cr);
      c.lineTo(x + w, y + h - cr);
      c.quadraticCurveTo(x + w, y + h, x + w - cr, y + h);
      c.lineTo(x + cr, y + h);
      c.quadraticCurveTo(x, y + h, x, y + h - cr);
      c.lineTo(x, y + cr);
      c.quadraticCurveTo(x, y, x + cr, y);
      c.closePath();
    }
  }

  // Perimeter point + outward normal at arc-length fraction u (for travelling shimmer highlights)
  function wavePerimeterPoint(sh, u) {
    const hw = sh.hw, hh = sh.hh;
    const cr = Math.max(0.01, Math.min(sh.cr, hw, hh));
    const sw = Math.max(0, 2 * (hw - cr));
    const shh = Math.max(0, 2 * (hh - cr));
    const arc = Math.PI * 0.5 * cr;
    const total = 2 * sw + 2 * shh + 4 * arc;
    let d = ((u % 1) + 1) % 1 * total;
    const x0 = sh.cx - hw, x1 = sh.cx + hw, y0 = sh.cy - hh, y1 = sh.cy + hh;
    // start at top middle, clockwise
    const segs = [];
    if (d < sw / 2) return { x: sh.cx + d, y: y0, nx: 0, ny: -1 };
    d -= sw / 2;
    if (d < arc) { const a = -Math.PI / 2 + d / cr; return { x: x1 - cr + Math.cos(a) * cr, y: y0 + cr + Math.sin(a) * cr, nx: Math.cos(a), ny: Math.sin(a) }; }
    d -= arc;
    if (d < shh) { return { x: x1, y: y0 + cr + d, nx: 1, ny: 0 }; }
    d -= shh;
    if (d < arc) { const a = d / cr; return { x: x1 - cr + Math.cos(a) * cr, y: y1 - cr + Math.sin(a) * cr, nx: Math.cos(a), ny: Math.sin(a) }; }
    d -= arc;
    if (d < sw) { return { x: x1 - cr - d, y: y1, nx: 0, ny: 1 }; }
    d -= sw;
    if (d < arc) { const a = Math.PI / 2 + d / cr; return { x: x0 + cr + Math.cos(a) * cr, y: y1 - cr + Math.sin(a) * cr, nx: Math.cos(a), ny: Math.sin(a) }; }
    d -= arc;
    if (d < shh) { return { x: x0, y: y1 - cr - d, nx: -1, ny: 0 }; }
    d -= shh;
    if (d < arc) { const a = Math.PI + d / cr; return { x: x0 + cr + Math.cos(a) * cr, y: y0 + cr + Math.sin(a) * cr, nx: Math.cos(a), ny: Math.sin(a) }; }
    d -= arc;
    return { x: x0 + cr + d, y: y0, nx: 0, ny: -1 };
  }

  function drawCardCircleWavefront(ctx, rev, isDark, nowMs) {
    const sh = rev.shape;
    if (!sh) return;
    const p = rev.p;
    const alpha = p < 0.76 ? 0.9 : Math.max(0, (1 - p) / 0.24) * 0.9;
    if (alpha <= 0.01) return;
    const isLight = !isDark;
    const burst = 1 + 0.35 * Math.max(0, 1 - p / 0.12); // brighten at the burst
    const a = Math.min(1, alpha * burst);
    const isFall = rev.cardId === '1-3';
    const time = nowMs / 1000;

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 3. Gentle trailing inner wash just behind the rim, fading inward
    ctx.save();
    traceWaveShape(ctx, sh, 0);
    ctx.clip();
    const washR = Math.max(sh.hw, sh.hh);
    const wg = ctx.createRadialGradient(sh.cx, sh.cy, Math.max(1, washR * 0.35), sh.cx, sh.cy, washR * 1.02);
    wg.addColorStop(0, 'rgba(255, 222, 140, 0)');
    wg.addColorStop(0.72, 'rgba(255, 214, 120, ' + (a * (isLight ? 0.10 : 0.13)).toFixed(3) + ')');
    wg.addColorStop(1, 'rgba(255, 236, 176, ' + (a * (isLight ? 0.26 : 0.30)).toFixed(3) + ')');
    ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter';
    ctx.fillStyle = wg;
    ctx.fillRect(sh.cx - sh.hw - 2, sh.cy - sh.hh - 2, sh.hw * 2 + 4, sh.hh * 2 + 4);
    ctx.restore();

    traceWaveShape(ctx, sh, 0);

    // 1. Soft warm golden-amber bloom band around the leading rim.
    //    Built from shadowBlur halos of the rim path (soft falloff both sides) rather than wide flat
    //    strokes, whose hard inner/outer stroke edges read as a second ring beside the light streak.
    ctx.save();
    ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter';
    ctx.shadowColor = isLight ? 'rgba(176, 114, 18, ' + (a * 0.85).toFixed(3) + ')' : (isFall ? 'rgba(214, 184, 132, ' + (a * 0.75).toFixed(3) + ')' : 'rgba(255, 200, 96, ' + (a * 0.80).toFixed(3) + ')');
    ctx.shadowBlur = 34;
    ctx.strokeStyle = isLight ? 'rgba(198, 139, 30, ' + (a * 0.55).toFixed(3) + ')' : 'rgba(255, 212, 118, ' + (a * 0.45).toFixed(3) + ')';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.stroke();
    if (isLight) {
      // Reveal Lab Option A: warm amber-gold backing so the wave stays rich on sunlit parchment
      ctx.shadowBlur = 18;
      ctx.strokeStyle = 'rgba(176, 114, 18, ' + (a * 0.40).toFixed(3) + ')';
      ctx.lineWidth = 8;
      ctx.stroke();
    }
    ctx.restore();
    ctx.shadowBlur = 0;

    // 2. Bright luminous ivory-gold light streak on the leading rim
    ctx.strokeStyle = isLight
      ? 'rgba(255, 241, 184, ' + (a * 0.80).toFixed(3) + ')'
      : 'rgba(255, 236, 174, ' + (a * 0.66).toFixed(3) + ')';
    ctx.lineWidth = 10;
    ctx.stroke();
    // Crisp white-gold ignition crest
    ctx.strokeStyle = isLight
      ? 'rgba(255, 246, 212, ' + (a * 0.92).toFixed(3) + ')'
      : 'rgba(255, 250, 224, ' + (a * 0.88).toFixed(3) + ')';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Travelling / shimmering high-intensity highlight arcs running around the perimeter
    const perim = 2 * (2 * Math.max(0, sh.hw - sh.cr) + 2 * Math.max(0, sh.hh - sh.cr)) + Math.PI * 2 * sh.cr;
    const dash = Math.max(40, perim * 0.11);
    const gap = Math.max(30, perim / 3 - dash);
    ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter';
    ctx.setLineDash([dash, gap]);
    ctx.lineDashOffset = -time * perim * 0.16;
    const shimmer = 0.78 + 0.22 * Math.sin(time * 6.0);
    ctx.strokeStyle = isLight
      ? 'rgba(255, 252, 236, ' + (a * 0.85 * shimmer).toFixed(3) + ')'
      : 'rgba(255, 253, 240, ' + (a * 0.80 * shimmer).toFixed(3) + ')';
    ctx.lineWidth = 5.2;
    ctx.stroke();
    ctx.setLineDash([dash * 0.45, gap * 1.2 + dash * 0.55]);
    ctx.lineDashOffset = time * perim * 0.11 + perim * 0.37;
    ctx.strokeStyle = 'rgba(255, 255, 248, ' + (a * 0.62 * shimmer).toFixed(3) + ')';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  let lastBloomOverrides = null;
  function syncShroudBlooms(bloomOverrides) {
    lastBloomOverrides = bloomOverrides || null;
    const blooms = [];
    state.placed.forEach(function (cardId) {
      const slot = CARDS_BY_ID.get(cardId);
      if (!slot) return;
      const frac = bloomOverrides && Object.prototype.hasOwnProperty.call(bloomOverrides, cardId)
        ? bloomOverrides[cardId]
        : 1;
      const r = Math.max(1, Math.round(lightRadiusWorld * frac));
      const rev = activeMapReveals[cardId];
      const shape = (bloomOverrides && rev && rev.shape && frac < 1) ? rev.shape : null;
      blooms.push({ cx: shape ? shape.cx : slot.x, cy: shape ? shape.cy : slot.y + 65, r: r, shape: shape, frac: frac, n: slot.slotNum });
    });
    if (V2) blooms.sort(function (a, b) { return a.n - b.n; });
    currentBlooms = blooms;
    scheduleMapRender();

    // Series 13 shared fix: drive unplaced neighbouring ancient script & teaser from local shroud illumination
    SLOTS.forEach(function (slot) {
      const zone = zoneEls.get(slot.card.id);
      if (!zone) return;
      if (state.placed.includes(slot.card.id)) {
        zone.classList.remove('is-halo-lit');
        return;
      }
      let maxIllum = 0;
      const pts = [[slot.x, slot.y + 65], [slot.x, slot.y + 185]];
      for (let i = 0; i < blooms.length; i++) {
        const b = blooms[i];
        for (let j = 0; j < pts.length; j++) {
          const dist = Math.hypot(pts[j][0] - b.cx, pts[j][1] - b.cy);
          if (dist < b.r) {
            const f = dist <= b.r * 0.54 ? 1 : (1 - (dist - b.r * 0.54) / (b.r * 0.46));
            if (f > maxIllum) maxIllum = f;
          }
        }
      }
      zone.classList.toggle('is-halo-lit', maxIllum >= 0.20);
    });
  }


  // v9-1h: shroud opening shaped like the morphing card->circle wave. Inside the leading edge the
  // opening matches the settled circular bloom's radial profile (scaled by progress); outside it a
  // short soft feather, so the landscape is revealed by the light streak sweeping over it and the
  // end of the reveal hands over to the settled bloom with no jump.
  function punchMorphShroud(sctx, b, tx, ty, s, sx, sy, sw, sh) {
    if (!waveMaskCanvas) {
      waveMaskCanvas = document.createElement('canvas');
      waveMaskCtx = waveMaskCanvas.getContext('2d');
    }
    if (waveMaskCanvas.width !== sw || waveMaskCanvas.height !== sh) {
      waveMaskCanvas.width = sw;
      waveMaskCanvas.height = sh;
    }
    const m = waveMaskCtx;
    const k = s * sx; // shroud px per world px
    const bx = (tx + b.cx * s) * sx;
    const by = (ty + b.cy * s) * sy;
    const br = Math.max(1, b.r * k);
    const feather = Math.max(2, (10 + 46 * (b.frac || 0)) * k);
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.globalCompositeOperation = 'source-over';
    m.clearRect(0, 0, sw, sh);
    // settled-style radial profile
    // While the wave travels, the swept area is fully revealed right up to the light streak;
    // over the last part of the reveal it eases back into the settled bloom's soft radial falloff.
    const pp = b.shape && typeof b.shape.p === 'number' ? b.shape.p : 1;
    const soft = Math.max(0, Math.min(1, (pp - 0.70) / 0.30));
    const mix = (v) => (1 - (1 - v) * soft).toFixed(3);
    const bg = m.createRadialGradient(bx, by, 0, bx, by, br * 1.08);
    bg.addColorStop(0, 'rgba(0,0,0,1)');
    bg.addColorStop(0.42, 'rgba(0,0,0,' + mix(0.92) + ')');
    bg.addColorStop(0.72, 'rgba(0,0,0,' + mix(0.38) + ')');
    bg.addColorStop(0.90, 'rgba(0,0,0,' + mix(0.08) + ')');
    bg.addColorStop(1, 'rgba(0,0,0,' + (1 - soft).toFixed(3) + ')');
    if (soft < 1) { /* keep edge alpha high until the hand-over */ }
    m.fillStyle = bg;
    m.fillRect(0, 0, sw, sh);
    // keep only inside the wave shape, with a soft feathered edge
    m.globalCompositeOperation = 'destination-in';
    m.save();
    m.setTransform(sx * s, 0, 0, sy * s, sx * tx, sy * ty);
    if (typeof m.filter === 'string') m.filter = 'blur(' + (feather * 0.5).toFixed(2) + 'px)';
    m.fillStyle = '#000';
    traceWaveShape(m, b.shape, 0);
    m.fill();
    m.restore();
    m.filter = 'none';
    m.globalCompositeOperation = 'source-over';
    sctx.save();
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.globalCompositeOperation = 'destination-out';
    sctx.drawImage(waveMaskCanvas, 0, 0);
    sctx.restore();
  }

  // ==================== 0.325x GOLDEN LIGHT WAVE REVEAL ====================
  function runGoldenWaveReveal(slot, onDone) {
    const zone = zoneEls.get(slot.card.id);
    if (!zone) { if (onDone) onDone(); return; }

    zone.classList.add('is-revealing');
    const enBlock = zone.querySelector('.english-block');

    // Wrap text nodes inside enBlock temporarily for luminous wave sweep
    const targets = Array.from(enBlock.querySelectorAll('.en-meta, .en-title, .en-opener, .en-para, .en-closing'));
    targets.forEach(el => {
      el.classList.add('reveal-word', 'is-pending');
    });

    // Position FX canvas right over this Story Zone in world space
    const fxW = 680;
    const fxH = 880;
    fxCanvas.width = fxW;
    fxCanvas.height = fxH;
    fxCanvas.style.width = fxW + 'px';
    fxCanvas.style.height = fxH + 'px';
    fxCanvas.style.left = (slot.x - fxW * 0.5) + 'px';
    fxCanvas.style.top = (slot.y - 180) + 'px';

    // 0.325x speed wave -> calm atmospheric ~2300ms sweep
    const DURATION = 2300;
    const originX = fxW * 0.5;
    const originY = 175;
    const maxR = 640;

    // Gentle golden embers
    const sparks = Array.from({ length: 28 }, () => ({
      ang: Math.random() * Math.PI * 2,
      speed: 0.75 + Math.random() * 0.5,
      size: 1.5 + Math.random() * 2.8,
      jitter: (Math.random() - 0.5) * 40
    }));

    const t0 = performance.now();
    function frame(now) {
      const p = Math.min(1, (now - t0) / DURATION);
      const ep = 1 - Math.pow(1 - p, 2.1);
      const r = ep * maxR;

      fxCtx.clearRect(0, 0, fxW, fxH);

      // Golden luminous wave ring
      const alpha = p < 0.75 ? 0.85 : Math.max(0, (1 - p) / 0.25) * 0.85;
      if (alpha > 0.01) {
        const grad = fxCtx.createRadialGradient(originX, originY, Math.max(1, r - 64), originX, originY, r + 28);
        grad.addColorStop(0, 'rgba(255, 226, 138, 0)');
        grad.addColorStop(0.55, 'rgba(255, 218, 120, ' + (alpha * 0.42).toFixed(3) + ')');
        grad.addColorStop(0.78, 'rgba(255, 244, 198, ' + (alpha * 0.72).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(240, 185, 70, 0)');
        fxCtx.fillStyle = grad;
        fxCtx.beginPath();
        fxCtx.arc(originX, originY, r + 28, 0, Math.PI * 2);
        fxCtx.fill();

        // Subtle ember motes trailing the wave front
        sparks.forEach(sp => {
          const sr = Math.max(0, r * sp.speed - 18);
          const sx = originX + Math.cos(sp.ang) * sr + sp.jitter * p;
          const sy = originY + Math.sin(sp.ang) * sr;
          fxCtx.fillStyle = 'rgba(255, 238, 178, ' + (alpha * 0.78).toFixed(3) + ')';
          fxCtx.beginPath();
          fxCtx.arc(sx, sy, sp.size, 0, Math.PI * 2);
          fxCtx.fill();
        });
      }

      // Sweep English blocks from pending -> hot gold -> settled warm ivory
      targets.forEach((el, idx) => {
        const threshold = 0.14 + (idx / Math.max(1, targets.length)) * 0.56;
        if (p >= threshold && p < threshold + 0.24) {
          el.classList.remove('is-pending');
          el.classList.add('is-hot');
        } else if (p >= threshold + 0.24) {
          el.classList.remove('is-pending', 'is-hot');
        }
      });

      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        fxCtx.clearRect(0, 0, fxW, fxH);
        targets.forEach(el => el.classList.remove('reveal-word', 'is-pending', 'is-hot'));
        zone.classList.remove('is-revealing');
        zone.classList.add('is-placed');
        if (onDone) onDone();
      }
    }
    requestAnimationFrame(frame);
  }

  // ==================== PLACE CARD ON MAP (~2.4s WAVEFRONT + LIVING STAMP INK-IN) ====================
  function runMapBloomReveal(slot, onDone) {
    const cardId = slot.card.id;
    const DURATION = 2400;
    const maxR = 620 * (lightRadiusWorld / 580);
    const cx = slot.x;
    const cy = slot.y + 65;

    if (activeMapReveals[cardId] && activeMapReveals[cardId].rafId) {
      cancelAnimationFrame(activeMapReveals[cardId].rafId);
    }

    const t0 = performance.now();
    const rec = { cx: cx, cy: cy, r: 4, p: 0, rafId: 0, cardId: cardId, shape: null, t0: t0 };
    rec.shape = waveShapeAt(slot, 0, 4);
    activeMapReveals[cardId] = rec;

    function tick(now) {
      const p = Math.min(1, (now - t0) / DURATION);
      const ep = 1 - Math.pow(1 - p, 2.15);
      rec.p = p;
      rec.r = Math.max(4, ep * maxR);
      rec.shape = waveShapeAt(slot, p, Math.max(rec.r, ep * lightRadiusWorld));
      activeBloomFracs[cardId] = Math.max(0.03, ep);
      syncShroudBlooms(activeBloomFracs);
      scheduleMapRender();

      if (p < 1) {
        rec.rafId = requestAnimationFrame(tick);
      } else {
        delete activeMapReveals[cardId];
        delete activeBloomFracs[cardId];
        syncShroudBlooms(activeBloomFracs);
        scheduleMapRender();
        if (onDone) onDone();
      }
    }
    rec.rafId = requestAnimationFrame(tick);
  }

  function placeCard(cardId, opts) {
    opts = opts || {};
    if (state.placed.includes(cardId)) return;
    const slot = CARDS_BY_ID.get(cardId);
    if (!slot) return;

    if (!state.earned.includes(cardId)) state.earned.push(cardId);
    if (!state.flipped.includes(cardId)) state.flipped.push(cardId);
    syncHandQueue();
    const wasFront = state.handQueue[0] === cardId; // check BEFORE the card leaves the ready list
    state.placed.push(cardId);
    syncHandQueue();
    state.handQueue = state.handQueue.filter(id => id !== cardId);
    state.dockCardId = state.handQueue[0] || null;
    state.hand = state.handQueue.slice();
    saveState();
    // v9-1i: hold the next card's slide-forward for 1400ms so the light-streak wave + ink-in own the screen.
    if (wasFront && !opts.instant && state.handQueue.length) beginFanHold();

    updateLabEntryDom(cardId);
    const labCtrl = labReveals.get(cardId);
    if (labCtrl && labCtrl.getState().state === 'waiting') {
      labCtrl.setInstantLit();
    }

    if (window.ckEpicAudio && typeof window.ckEpicAudio.playPlace === 'function') {
      try { window.ckEpicAudio.playPlace(); } catch (e) {}
    }

    const zone = zoneEls.get(cardId);
    if (zone) zone.classList.add('is-placed');

    if (opts.instant) {
      delete activeBloomFracs[cardId];
      delete activeMapReveals[cardId];
      syncShroudBlooms(activeBloomFracs);
      syncUi();
      return;
    }

    activeBloomFracs[cardId] = 0.03;
    if (V2) {
      startMarkWave(slot);
    } else if (popWanted()) {
      popSpreads[cardId] = -1; // v9-3a: clock starts once the placement frame has been presented, so a slow placement render doesn't eat the spread
      requestAnimationFrame(function () { requestAnimationFrame(function () { if (popSpreads[cardId] === -1) { popSpreads[cardId] = performance.now(); scheduleMapRender(); } }); });
    }
    else tlHeroBlooms[cardId] = performance.now(); // v9-2q C5
    syncShroudBlooms(activeBloomFracs);
    syncUi();
    if (V2) startMarkCamera(slot);
    else startRevealCamera(slot);
    if (!V2 && !revealCam.active) {
      const union = tlUnionFrame(slot);
      if (union) {
        stopCameraAnim();
        if (prefersReducedMotion()) {
          cam.x = union.x; cam.y = union.y; cam.scale = union.scale;
          clampCamera(); applyCamera();
        } else if (Math.abs(cam.x - union.x) > 0.5 || Math.abs(cam.y - union.y) > 0.5 || Math.abs(cam.scale - union.scale) > 0.001) {
          animateTo(union.x, union.y, union.scale, 650);
        }
      } else {
        setTimeout(function () { tlMobileAnchorLift(slot, true); }, 900); // still camera / reduced motion, Current map
      }
    }
    if (V2) {
      const remaining = getReadyCards().length;
      if (remaining > 0 && moreReadyPill && moreReadyText && !state.dockCardId) {
        moreReadyText.textContent = remaining + ' more ready in Chronicle →';
        moreReadyPill.hidden = labPanelOpen;
      }
    } else runMapBloomReveal(slot, function () {
      const remaining = getReadyCards().length;
      if (remaining > 0 && moreReadyPill && moreReadyText && !state.dockCardId) {
        moreReadyText.textContent = remaining + ' more ready in Chronicle →';
        moreReadyPill.hidden = labPanelOpen;
      }
    });
  }


  // ==================== v9-1i WORKSHOP 3: FANNED HAND QUEUE (persisted order, front card first) ====================
  const LAB_WAIT_CUE = 'Unlocks to flip once it reaches the front of your hand';
  const FAN_HOLD_MS = 1400;   // hold the next card's slide-forward after a drop
  const FAN_SLIDE_MS = 260;   // slide-forward duration, cubic-bezier(0.22, 1, 0.36, 1)
  let fanHoldActive = false;
  let fanHoldPlacedId = null;
  let fanHoldTimer = 0;
  let fanSlideFrom = null;    // Map cardId -> previous fan index, used for the FLIP slide
  let fanSlideTimer = 0;
  let fanLastLayout = isDesktopLayout();

  function syncHandQueue() {
    const ready = getReadyCards();
    const readySet = new Set(ready);
    const q = Array.isArray(state.handQueue) ? state.handQueue : [];
    const out = [];
    q.forEach(function (id) { if (readySet.has(id) && !out.includes(id)) out.push(id); });
    // Cards earned before v9-1i (or by any other path) join the back of the queue in earned order.
    ready.forEach(function (id) { if (!out.includes(id)) out.push(id); });
    state.handQueue = out;
    state.hand = out.slice();
    state.dockCardId = out[0] || null;
    return out;
  }

  // During the 1400ms post-drop hold no card has slid into the front slot yet, so nothing unlocks to flip.
  function frontHandId() {
    if (fanHoldActive) return null;
    syncHandQueue();
    return state.handQueue[0] || null;
  }

  function isFrontHandCard(cardId) {
    return !!cardId && frontHandId() === cardId;
  }

  function refreshLabFrontLocks() {
    labEntryEls.forEach(function (_, cid) {
      if (getCardState(cid) === 'earned_unflipped') updateLabEntryDom(cid);
    });
  }

  function beginFanHold() {
    fanHoldActive = true;
    clearTimeout(fanHoldTimer);
    fanHoldTimer = setTimeout(function () {
      fanHoldActive = false;
      fanSlideFrom = new Map();
      handCards.querySelectorAll('.hand-card').forEach(function (el) {
        fanSlideFrom.set(el.dataset.cardId, Number(el.dataset.fanIndex));
      });
      syncUi();
      clearTimeout(fanSlideTimer);
      fanSlideTimer = setTimeout(function () { fanSlideFrom = null; }, FAN_SLIDE_MS + 80);
    }, FAN_HOLD_MS);
  }

  function fanVisibleCap() {
    return isDesktopLayout() ? 5 : 4;
  }

  function fanMetrics() {
    if (isDesktopLayout()) return { w: 110, h: 154, step: 32, drop: 3, lift: 6, top: 12 };
    return { w: 86, h: 120, step: 30, drop: 3, lift: 6, top: 6 };
  }

  // ==================== PREVIEW ONLY: "+" DEALS A RANDOM CARD (Luke t1984u/t1985u) ====================
  // Testing aid so the whole 52-card Journey can be played without winning mini-games.
  // Must NOT ship to the finished production version.
  function previewDealCandidates() {
    const out = [];
    SLOTS.forEach(function (slot) {
      const id = slot.card.id;
      if (slot.slotNum < 2) return;
      if (state.earned.includes(id) || state.placed.includes(id)) return;
      out.push(id);
    });
    if (!out.length) {
      const first = CARDS_BY_SLOT.get(1);
      if (first && !state.earned.includes(first.card.id) && !state.placed.includes(first.card.id)) out.push(first.card.id);
    }
    return out;
  }

  // ALPHA ONLY (Luke t1998u): "Deal random card" lives in Settings -> Demo Controls, never beside the hand.
  function syncPreviewDealBtn() {
    const btn = document.getElementById('previewDealBtn');
    if (!btn) return;
    const can = testerControlsAllowed && previewDealCandidates().length > 0;
    btn.hidden = !can;
    btn.disabled = !can;
  }

  function dealPreviewRandomCard() {
    const pool = previewDealCandidates();
    if (!pool.length) { syncPreviewDealBtn(); return; }
    const id = pool[Math.floor(Math.random() * pool.length)];
    const slot = CARDS_BY_ID.get(id);
    syncHandQueue();
    state.earned.push(id);
    state.handQueue.push(id); // append to the BACK of the queue; never hijacks the front card
    syncHandQueue();
    saveState();
    if (!labEntryEls.has(id)) {
      buildLabPanel();
      labReveals.clear();
      attachLabReveals();
    }
    if (typeof updateLabEntryDom === 'function') updateLabEntryDom(id);
    syncUi();
    syncPreviewDealBtn();
    showToast('Added #' + slot.slotNum + ' ' + slot.card.title + ' to the back of your hand');
  }

  (function bindPreviewDealBtn() {
    const btn = document.getElementById('previewDealBtn');
    if (!btn) return;
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      dealPreviewRandomCard();
    });
    btn.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
    btn.addEventListener('touchstart', function (ev) { ev.stopPropagation(); }, { passive: true });
  })();

  function applyTestingControlsVisibility() {
    const grp = document.getElementById('demoControlsGroup');
    if (grp) grp.hidden = !testerControlsAllowed;
    syncPreviewDealBtn();
  }
  function readAcctToken() {
    try {
      const t = JSON.parse(localStorage.getItem('ckAcctV1'));
      if (!t || typeof t !== 'object') return null;
      return t.device || t.access || null;
    } catch (e) { return null; }
  }
  function previewTesterOverride() {
    // v9-2m (Luke t2038u): /epic-preview/ always shows Settings -> Testing Controls (map toggles)
    // without login. /epic-journey/ stays tester-gated.
    if (/\/epic-preview(\/|$)/.test(location.pathname)) return true;
    if (!/\/epic-preview(\/|$)/.test(location.pathname)) return false;
    try { return new URLSearchParams(location.search).get('tester') === '1'; } catch (e) { return false; }
  }
  function resolveTestingControls() {
    if (previewTesterOverride()) { testerControlsAllowed = true; applyTestingControlsVisibility(); return; }
    testerControlsAllowed = false;
    applyTestingControlsVisibility();
    const tok = readAcctToken();
    if (!tok || typeof fetch !== 'function') return;
    // GET /auth/me -> { ok, memberId } for the signed-in Wix member (works with Wix or device tokens).
    fetch(CK_GAME_API + '/auth/me', { headers: { Authorization: 'Bearer ' + tok } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        const id = j && j.ok && typeof j.memberId === 'string' ? j.memberId.toLowerCase() : null;
        testerControlsAllowed = !!id && TESTER_MEMBER_IDS.indexOf(id) >= 0;
        applyTestingControlsVisibility();
      })
      .catch(function () { testerControlsAllowed = false; applyTestingControlsVisibility(); });
  }
  resolveTestingControls();


  // v9-2m map rethink toggles: UI + live switching
  function syncMapToggleButtons() {
    [['[data-epic-spacing]', 'data-epic-spacing', 'spacing'], ['[data-epic-path]', 'data-epic-path', 'path'], ['[data-epic-stickers]', 'data-epic-stickers', 'stickers'], ['[data-epic-map]', 'data-epic-map', 'map'], ['[data-epic-seal]', 'data-epic-seal', 'seal']].forEach(function (cfg) {
      document.querySelectorAll(cfg[0]).forEach(function (b) {
        const on = b.getAttribute(cfg[1]) === mapToggles[cfg[2]];
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
    // v9-2p: small pill note while the New Two-Layer map is unavailable outside Tight + Period Breath.
    const note = document.getElementById('mapSpacingNote');
    if (note) note.hidden = mapToggles.spacing === 'breath';
  }
  function repositionZonesForSpacing() {
    document.querySelectorAll('.story-zone[data-slot]').forEach(function (z) {
      const slot = CARDS_BY_SLOT.get(Number(z.dataset.slot));
      if (slot) z.style.left = slot.x + 'px';
    });
  }
  function setMapToggle(kind, value) {
    if (V2) {
      if (kind === 'spacing' || kind === 'map') return;
      if (!MAP_TOGGLE_ALLOWED[kind] || MAP_TOGGLE_ALLOWED[kind].indexOf(value) < 0) return;
    }
    if (!MAP_TOGGLE_ALLOWED[kind] || MAP_TOGGLE_ALLOWED[kind].indexOf(value) < 0) return;
    // v9-2p no-stretch guard (was v9-2n, both ways): New Two-Layer only exists at Tight + Period Breath (315/+70).
    let spacingChanged = kind === 'spacing';
    if (kind === 'spacing' && value !== 'breath' && (mapToggles.map === 'new' || mapToggles.map === 'heroes')) {
      mapToggles.map = 'current';
      try { localStorage.setItem(MAP_TOGGLE_KEYS.map, 'current'); } catch (e) {}
    }
    if (kind === 'map' && (value === 'new' || value === 'heroes') && mapToggles.spacing !== 'breath') {
      mapToggles.spacing = 'breath';
      spacingChanged = true;
      try { localStorage.setItem(MAP_TOGGLE_KEYS.spacing, 'breath'); } catch (e) {}
    }
    if (mapToggles[kind] === value && !spacingChanged) { syncMapToggleButtons(); return; }
    const oldCamX = cam.x;
    const wasOverview = cam.overviewMode;
    const oldX400 = spacingChanged ? unmapArtX(oldCamX) : 0;
    mapToggles[kind] = value;
    if (!V2) { try { localStorage.setItem(MAP_TOGGLE_KEYS[kind], value); } catch (e) {} }
    if (spacingChanged) {
      applySpacingLayout(value);
      refreshLivingArtLayout();
      initCanvasWorldGeometry();
      repositionZonesForSpacing();
      stopCameraAnim();
      cam.scale = Math.max(getMinScale(), Math.min(MAX_SCALE, cam.scale));
      cam.x = wasOverview ? WORLD_W * 0.5 : mapArtX(oldX400);
      if (wasOverview) cam.y = WORLD_H * 0.5;
    }
    syncMapToggleButtons();
    syncShroudBlooms(lastBloomOverrides);
    clampCamera();
    applyCamera();
    scheduleMapRender();
  }
  (function bindMapToggles() {
    document.querySelectorAll('[data-epic-spacing]').forEach(function (b) {
      b.addEventListener('click', function () { setMapToggle('spacing', b.getAttribute('data-epic-spacing')); });
    });
    document.querySelectorAll('[data-epic-path]').forEach(function (b) {
      b.addEventListener('click', function () { setMapToggle('path', b.getAttribute('data-epic-path')); });
    });
    document.querySelectorAll('[data-epic-stickers]').forEach(function (b) {
      b.addEventListener('click', function () { setMapToggle('stickers', b.getAttribute('data-epic-stickers')); });
    });
    document.querySelectorAll('[data-epic-map]').forEach(function (b) {
      b.addEventListener('click', function () { setMapToggle('map', b.getAttribute('data-epic-map')); });
    });
    document.querySelectorAll('[data-epic-seal]').forEach(function (b) {
      b.addEventListener('click', function () { setMapToggle('seal', b.getAttribute('data-epic-seal')); });
    });
    syncMapToggleButtons();
  })();

  // ==================== FANNED HAND (Workshop 3, v9-1i) ====================
  // Always visible on desktop (front + 4 back) and iPhone 15 (front + 3 back), including overview.
  // ONLY the front card can be laid, strictly by dragging it onto its pulsing slot.
  //   Tap front  -> glide map to its slot + open Chronicle straight to that card.
  //   Drag front -> flipped_unplaced: place on its slot. earned_unflipped: snap back, open Chronicle, "Flip to reveal first".
  //   Tap back card / +N -> read-only inspect lightbox (zero Place button).
  let selectedHandCardId = null;
  let fanMorePill = null;

  function navigateFromFrontCard(cardId) {
    const slot = CARDS_BY_ID.get(cardId);
    if (!slot) return;
    selectedHandCardId = cardId;
    state.activeSlotNum = slot.slotNum;
    setLabPanelOpen(true, cardId);
    glideToSlot(slot.slotNum);
  }

  function fanTransform(idx, extraLift) {
    const m = fanMetrics();
    const rot = idx === 0 ? 0 : idx * 2.5;
    const lift = extraLift || 0;
    return 'translate(' + (idx * m.step) + 'px,' + (idx * m.drop - lift) + 'px) rotate(' + rot + 'deg)';
  }

  function renderHand() {
    syncHandQueue();
    const queue = state.handQueue;
    const desktop = isDesktopLayout();
    fanLastLayout = desktop;
    const m = fanMetrics();
    const cap = fanVisibleCap();
    handTray.classList.add('fan-hand');
    handTray.classList.toggle('desktop-hand', desktop);
    handTray.classList.remove('preview-deal-only');
    handWhisper.hidden = true;

    // Layout indices: during the post-drop hold the back cards keep their old places (index + 1).
    const holdShift = fanHoldActive ? 1 : 0;
    const items = [];
    queue.forEach(function (id, qi) {
      const li = qi + holdShift;
      if (li < cap) items.push({ id: id, qi: qi, li: li });
    });
    const shownCount = items.length;
    const overflow = Math.max(0, queue.length - shownCount - (fanHoldActive && queue.length ? 0 : 0));
    // Hidden cards = queue cards not shown. During hold, the card at layout cap is also hidden.
    const hiddenCount = queue.filter(function (id, qi) { return qi + holdShift >= cap; }).length;

    handCards.innerHTML = '';
    if (fanMorePill) { fanMorePill.remove(); fanMorePill = null; }

    if (!queue.length && !fanHoldActive) {
      handCards.style.width = '0px';
      handCards.style.height = '0px';
      handTray.hidden = true;
      syncPreviewDealBtn();
      refreshLabFrontLocks();
      return;
    }
    handTray.hidden = false;
    syncPreviewDealBtn();

    const maxLi = items.length ? items[items.length - 1].li : 0;
    const fanW = m.w + maxLi * m.step + Math.ceil(m.h * 0.18);
    // rotated back cards lean: bottom-right corner drops by ~(w/2)*sin(rot)
    const lastRot = maxLi * 2.5 * Math.PI / 180;
    const fanH = m.top + m.h + maxLi * m.drop + Math.ceil((m.w / 2) * Math.sin(lastRot)) + 1;
    handCards.style.width = fanW + 'px';
    handCards.style.height = fanH + 'px';

    const slideFrom = fanSlideFrom;
    const slidingEls = [];

    items.forEach(function (it) {
      const slot = CARDS_BY_ID.get(it.id);
      if (!slot) return;
      const card = slot.card;
      const st = getCardState(it.id);
      const isFront = it.li === 0 && it.qi === 0 && !fanHoldActive;
      const flipped = st === 'flipped_unplaced';
      const el = document.createElement('div');
      el.className = 'hand-card fan-card' + (isFront ? ' is-front' : ' is-back') + (flipped ? ' is-flipped' : ' is-unflipped') +
        (isFront && flipped ? ' is-ready' : '');
      el.dataset.cardId = card.id;
      el.dataset.slot = String(slot.slotNum);
      el.dataset.fanIndex = String(it.li);
      el.dataset.queueIndex = String(it.qi);
      el.style.width = m.w + 'px';
      el.style.height = m.h + 'px';
      el.style.left = '0px';
      el.style.top = m.top + 'px';
      el.style.zIndex = String(40 - it.li);
      el.style.setProperty('--fan-rot', (it.li === 0 ? 0 : it.li * 2.5) + 'deg');
      el.style.setProperty('--fan-x', (it.li * m.step) + 'px');
      el.style.setProperty('--fan-y', (it.li * m.drop) + 'px');
      const lift = isFront && flipped ? m.lift : 0;
      el.style.setProperty('--fan-lift', lift + 'px');
      el.style.transform = fanTransform(it.li, lift);
      el.setAttribute('role', 'button');
      if (isFront) {
        el.setAttribute('aria-label', 'Front card of your hand' + (flipped ? ', #' + slot.slotNum + ' ' + card.title : ', not yet flipped') +
          '. Tap to find it in the Chronicle and on the map; drag onto its slot to place.');
      } else {
        el.setAttribute('aria-label', 'Card waiting behind the front of your hand. Tap to inspect.');
      }
      // Strictly real card art: flipped cards show the real front; unflipped cards show the real red back.
      const src = flipped ? card.front : (card.back || card.front);
      el.innerHTML = '<img src="' + escapeHtml(src) + '" alt="' + (flipped ? escapeHtml(card.title) : 'Red card back') + '" draggable="false">';
      if (isFront) attachFrontCardPointer(el, slot);
      else {
        attachBackCardTap(el, it.qi);
        // The next ready v2 card can be dragged before the hand finishes sliding forward.
        if (V2 && fanHoldActive && it.qi === 0 && flipped) attachFrontCardPointer(el, slot, true);
      }
      handCards.appendChild(el);

      if (slideFrom && slideFrom.has(card.id)) {
        const from = slideFrom.get(card.id);
        if (from !== it.li) {
          el.style.transition = 'none';
          el.style.transform = fanTransform(from, 0);
          slidingEls.push({ el: el, to: fanTransform(it.li, lift) });
        }
      }
    });

    if (slidingEls.length) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          slidingEls.forEach(function (s) {
            s.el.style.transition = '';
            s.el.classList.add('is-sliding');
            s.el.style.transform = s.to;
          });
        });
      });
    }

    // +N overflow pill on the trailing top-right edge of the last visible back card
    let trailRight = m.w + maxLi * m.step;
    if (hiddenCount > 0 && items.length) {
      const last = items[items.length - 1];
      fanMorePill = document.createElement('button');
      fanMorePill.type = 'button';
      fanMorePill.className = 'fan-more-pill';
      fanMorePill.textContent = '+' + hiddenCount;
      fanMorePill.setAttribute('aria-label', hiddenCount + ' more cards waiting in your hand. Tap to inspect.');
      const pill = 44;
      const cx = last.li * m.step + m.w;
      const cy = m.top + last.li * m.drop;
      fanMorePill.style.left = Math.round(cx - pill * 0.55) + 'px';
      fanMorePill.style.top = Math.round(cy - pill * 0.42) + 'px';
      fanMorePill.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
      fanMorePill.addEventListener('click', function (ev) {
        ev.stopPropagation();
        const firstHidden = queue.findIndex(function (id, qi) { return qi + holdShift >= cap; });
        openFanInspect(Math.max(1, firstHidden));
      });
      handCards.appendChild(fanMorePill);
      trailRight = Math.max(trailRight, cx - pill * 0.55 + pill);
    }
    refreshLabFrontLocks();
    if (fanInspectOpen) renderFanInspect();
  }

  function attachBackCardTap(el, queueIndex) {
    let sx = 0, sy = 0, pid = null, moved = false, thr = 10;
    el.addEventListener('pointerdown', function (ev) {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      ev.stopPropagation();
      pid = ev.pointerId;
      sx = ev.clientX; sy = ev.clientY; moved = false;
      thr = ev.pointerType === 'touch' ? 14 : 10;
    });
    el.addEventListener('pointermove', function (ev) {
      if (pid !== ev.pointerId) return;
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) >= thr) moved = true;
    });
    el.addEventListener('pointerup', function (ev) {
      if (pid !== ev.pointerId) return;
      pid = null;
      if (!moved) openFanInspect(Number(el.dataset.queueIndex));
    });
    el.addEventListener('pointercancel', function () { pid = null; });
  }

  let activeCardDrag = null;

  function attachFrontCardPointer(el, slot, keepBackTap) {
    let startX = 0, startY = 0, lastX = 0, lastY = 0, dragging = false, pid = null, threshold = 10;
    let hoveredZone = null;
    let blockedUnflipped = false;
    let frame = 0;
    let slotCache = [];
    let cacheKey = '';

    function cameraKey() {
      return cam.x + ',' + cam.y + ',' + cam.scale + ',' + cachedVpLeft + ',' + cachedVpTop + ',' + cachedVw + ',' + cachedVh;
    }

    function readSlots(force) {
      const key = cameraKey();
      if (!force && key === cacheKey && slotCache.length) return slotCache;
      slotCache = [];
      const placed = new Set(state.placed);
      const earned = new Set(state.earned);
      for (let i = 0; i < SLOTS.length; i++) {
        const s = SLOTS[i], id = s.card.id;
        if (placed.has(id)) continue;
        if (id !== slot.card.id && !earned.has(id)) continue;
        const zone = zoneEls.get(id);
        const well = zone && zone.querySelector('.card-well');
        if (!well) continue;
        const r = well.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) slotCache.push({ id: id, zone: zone, rect: r });
      }
      cacheKey = key;
      return slotCache;
    }

    function positionGhost() {
      dragGhost.style.left = '0px';
      dragGhost.style.top = '0px';
      dragGhost.style.transform = 'translate3d(' + lastX + 'px,' + lastY + 'px,0) translate(-50%,-50%) rotate(-2deg)';
    }

    function chooseDropSlot(force) {
      const d = dragGhost.getBoundingClientRect();
      let best = null, bestArea = 0;
      readSlots(force).forEach(function (c) {
        const r = c.rect;
        const w = Math.min(d.right, r.right) - Math.max(d.left, r.left);
        const h = Math.min(d.bottom, r.bottom) - Math.max(d.top, r.top);
        if (w <= 0 || h <= 0) return;
        const area = w * h;
        if (area > bestArea || (area === bestArea && c.id === slot.card.id)) {
          best = c;
          bestArea = area;
        }
      });
      return best;
    }

    function setHover(zone) {
      if (hoveredZone === zone) return;
      if (hoveredZone) hoveredZone.classList.remove('is-drop-target', 'is-drop-hover');
      hoveredZone = zone;
      if (hoveredZone) hoveredZone.classList.add('is-drop-target', 'is-drop-hover');
    }

    function paintDrag() {
      frame = 0;
      if (pid === null || !dragging || blockedUnflipped) return;
      positionGhost();
      const chosen = chooseDropSlot(false);
      setHover(chosen && chosen.id === slot.card.id ? chosen.zone : null);
    }

    function beginDrag() {
      dragging = true;
      blockedUnflipped = getCardState(slot.card.id) !== 'flipped_unplaced';
      if (!blockedUnflipped) {
        el.classList.add('is-dragging');
        if (dragGhostImg.getAttribute('src') !== slot.card.front) dragGhostImg.src = slot.card.front;
        dragGhost.hidden = false;
        dragGhost.style.willChange = 'transform';
      } else {
        el.classList.add('is-snap-nudge');
      }
    }

    function cleanup() {
      window.removeEventListener('pointermove', onMove, true);
      window.removeEventListener('pointerup', finishDrag, true);
      window.removeEventListener('pointercancel', finishDrag, true);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      const oldPid = pid;
      pid = null;
      if (activeCardDrag === controller) activeCardDrag = null;
      el.classList.remove('is-dragging');
      el.classList.remove('is-snap-nudge');
      setHover(null);
      dragGhost.hidden = true;
      dragGhost.style.willChange = '';
      try { if (oldPid !== null && el.hasPointerCapture(oldPid)) el.releasePointerCapture(oldPid); } catch (e) {}
    }

    function onMove(ev) {
      if (pid !== ev.pointerId) return;
      lastX = ev.clientX;
      lastY = ev.clientY;
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (!dragging && dist >= threshold) beginDrag();
      if (!dragging || blockedUnflipped) return;
      if (ev.cancelable) ev.preventDefault();
      if (!frame) frame = requestAnimationFrame(paintDrag);
    }

    function finishDrag(ev) {
      if (pid !== ev.pointerId) return;
      if (ev.type === 'pointercancel') {
        cleanup();
        blockedUnflipped = false;
        dragging = false;
        return;
      }
      lastX = ev.clientX;
      lastY = ev.clientY;
      if (!dragging && Math.hypot(lastX - startX, lastY - startY) >= threshold) beginDrag();

      let droppedOnTarget = false;
      if (dragging && !blockedUnflipped) {
        positionGhost();
        const chosen = chooseDropSlot(true);
        droppedOnTarget = !!chosen && chosen.id === slot.card.id;
      }
      cleanup();

      if (!dragging) {
        if (keepBackTap) return; // The back-card handler opens the inspector for a tap.
        // Tap on the front card: glide the map to its slot + open Chronicle straight to it. NEVER places.
        navigateFromFrontCard(slot.card.id);
        return;
      }

      if (blockedUnflipped || getCardState(slot.card.id) !== 'flipped_unplaced') {
        // Red-side-up front card: snap back, open Chronicle to flip, gentle nudge.
        blockedUnflipped = false;
        setLabPanelOpen(true, slot.card.id);
        showToast('Flip to reveal first');
        return;
      }

      if (droppedOnTarget && state.handQueue[0] === slot.card.id) {
        placeCard(slot.card.id);
      } else {
        glideToSlot(slot.slotNum);
        showToast('Drop #' + slot.slotNum + ' onto its pulsing slot on the scroll');
      }
    }

    const controller = { cancel: function () { cleanup(); dragging = false; } };

    el.addEventListener('pointerdown', function (ev) {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      ev.stopPropagation();
      if (activeCardDrag && activeCardDrag !== controller) activeCardDrag.cancel();
      if (pid !== null) cleanup();
      pid = ev.pointerId;
      startX = lastX = ev.clientX;
      startY = lastY = ev.clientY;
      dragging = false;
      blockedUnflipped = false;
      cacheKey = '';
      threshold = ev.pointerType === 'touch' ? 14 : 10;
      activeCardDrag = controller;
      // Window listeners survive a rebuild of the hand while the card is being dragged.
      window.addEventListener('pointermove', onMove, { capture: true, passive: false });
      window.addEventListener('pointerup', finishDrag, true);
      window.addEventListener('pointercancel', finishDrag, true);
      try { el.setPointerCapture(pid); } catch (e) {}
    });
  }

  // ==================== BACK-CARD INSPECT LIGHTBOX (read-only, zero Place button) ====================
  let fanInspectOpen = false;
  let fanInspectIndex = 1;
  const fanInspect = $('fanInspect');
  const fanInspectImg = $('fanInspectImg');
  const fanInspectCue = $('fanInspectCue');
  const fanInspectCount = $('fanInspectCount');

  function fanBackIds() {
    syncHandQueue();
    return state.handQueue.slice(1);
  }

  function openFanInspect(queueIndex) {
    const backs = fanBackIds();
    if (!backs.length || !fanInspect) return;
    fanInspectIndex = Math.max(0, Math.min(backs.length - 1, (queueIndex || 1) - 1));
    fanInspectOpen = true;
    fanInspect.hidden = false;
    renderFanInspect();
  }

  function closeFanInspect() {
    fanInspectOpen = false;
    if (fanInspect) fanInspect.hidden = true;
  }

  function renderFanInspect() {
    const backs = fanBackIds();
    if (!backs.length) { closeFanInspect(); return; }
    fanInspectIndex = Math.max(0, Math.min(backs.length - 1, fanInspectIndex));
    const id = backs[fanInspectIndex];
    const slot = CARDS_BY_ID.get(id);
    if (!slot) return;
    const flipped = getCardState(id) === 'flipped_unplaced';
    fanInspectImg.src = flipped ? slot.card.front : (slot.card.back || slot.card.front);
    fanInspectImg.alt = flipped ? slot.card.title : 'Red card back';
    fanInspectCue.textContent = flipped
      ? 'Place your front card first to lay this one'
      : 'Waiting in your hand \u2014 place your front card to reveal this one next';
    if (fanInspectCount) fanInspectCount.textContent = (fanInspectIndex + 1) + ' / ' + backs.length;
    const prev = $('fanInspectPrev'), next = $('fanInspectNext');
    if (prev) prev.disabled = fanInspectIndex <= 0;
    if (next) next.disabled = fanInspectIndex >= backs.length - 1;
  }

  function stepFanInspect(dir) {
    fanInspectIndex += dir;
    renderFanInspect();
  }

  (function bindFanInspect() {
    if (!fanInspect) return;
    $('fanInspectScrim').addEventListener('click', closeFanInspect);
    $('fanInspectClose').addEventListener('click', function (ev) { ev.stopPropagation(); closeFanInspect(); });
    $('fanInspectPrev').addEventListener('click', function (ev) { ev.stopPropagation(); stepFanInspect(-1); });
    $('fanInspectNext').addEventListener('click', function (ev) { ev.stopPropagation(); stepFanInspect(1); });
    let sx = 0, sy = 0, tracking = false;
    fanInspect.addEventListener('pointerdown', function (ev) {
      if (ev.target.closest && ev.target.closest('button')) return;
      sx = ev.clientX; sy = ev.clientY; tracking = true;
    });
    fanInspect.addEventListener('pointerup', function (ev) {
      if (!tracking) return;
      tracking = false;
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (dy > 60 && Math.abs(dy) > Math.abs(dx) * 1.2) { closeFanInspect(); return; }
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) stepFanInspect(dx < 0 ? 1 : -1);
    });
    window.addEventListener('keydown', function (ev) {
      if (!fanInspectOpen) return;
      if (ev.key === 'Escape') closeFanInspect();
      else if (ev.key === 'ArrowRight') stepFanInspect(1);
      else if (ev.key === 'ArrowLeft') stepFanInspect(-1);
    });
  })();

  // ==================== POINTER PAN + PINCH ZOOM + WHEEL ZOOM ====================
  // v9-1g: touch navigation is driven ONLY by native touch events and the OS ground-truth
  // ev.touches list (1 touch = pan, 2 touches = pinch, 0 touches = full reset), so a stale
  // "ghost" pointer can never turn a one-finger drag into a pinch zoom on iOS / WKWebView.
  // Pointer events keep handling mouse / pen only.
  const NAV_EXCLUDE_SEL = '.hud-top, .hand-tray, .desktop-hand, .lab-panel, .lab-panel-scrim, .lab-scrim, .popover-sheet, .drawer-panel, .info-popover, .overview-bar, .card-zoom-overlay, .card-zoom-modal, .modal-backdrop, .more-ready-pill';
  function isNavExcluded(target) {
    return !!(target && target.closest && target.closest(NAV_EXCLUDE_SEL));
  }

  const pointers = new Map();
  let lastPinchDist = 0;
  let lastCenter = null;
  let panCaptured = false;
  let pinchActive = false;

  function resetPointerNav() {
    pointers.clear();
    viewport.classList.remove('is-panning');
    lastCenter = null;
    lastPinchDist = 0;
    panCaptured = false;
    pinchActive = false;
  }

  viewport.addEventListener('pointerdown', function (ev) {
    if (ev.pointerType === 'touch') return;
    if (isNavExcluded(ev.target)) return;
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    stopCameraAnim();
    // A fresh press with no buttons held means any earlier entry is stale.
    if (ev.pointerType === 'mouse' && ev.buttons === 1 && pointers.size > 0 && !pointers.has(ev.pointerId)) pointers.clear();
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, startX: ev.clientX, startY: ev.clientY });
    if (pointers.size === 2) {
      panCaptured = true;
      pinchActive = true;
      viewport.classList.add('is-panning');
      for (const id of pointers.keys()) { try { viewport.setPointerCapture(id); } catch (e) {} }
      const pts = Array.from(pointers.values());
      lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      lastCenter = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
    } else if (pointers.size === 1) {
      panCaptured = false;
      pinchActive = false;
      lastCenter = { x: ev.clientX, y: ev.clientY };
    }
  });

  viewport.addEventListener('pointermove', function (ev) {
    if (ev.pointerType === 'touch') return;
    if (!pointers.has(ev.pointerId)) return;
    // Mouse moving with no button held: the release happened elsewhere. Drop stale entries.
    if (ev.pointerType === 'mouse' && ev.buttons === 0) { resetPointerNav(); return; }
    const prev = pointers.get(ev.pointerId);
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, startX: prev.startX, startY: prev.startY });

    if (pointers.size === 1) {
      // Series 15 fix: after lifting one finger of a two-finger pinch, pause panning until all fingers lift
      if (pinchActive) return;
      if (!panCaptured) {
        if (Math.hypot(ev.clientX - prev.startX, ev.clientY - prev.startY) < 6) return;
        panCaptured = true;
        viewport.classList.add('is-panning');
        try { viewport.setPointerCapture(ev.pointerId); } catch (e) {}
      }
      const dx = ev.clientX - lastCenter.x;
      const dy = ev.clientY - lastCenter.y;
      cam.x -= dx / cam.scale;
      cam.y -= dy / cam.scale;
      lastCenter = { x: ev.clientX, y: ev.clientY };
      clampCamera();
      scheduleCameraApply();
    } else if (pointers.size === 2) {
      const pts = Array.from(pointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const center = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };

      if (lastPinchDist > 4) {
        const factor = dist / lastPinchDist;
        zoomAroundScreenPoint(center.x, center.y, cam.scale * factor);
      }
      const dx = center.x - lastCenter.x;
      const dy = center.y - lastCenter.y;
      cam.x -= dx / cam.scale;
      cam.y -= dy / cam.scale;

      lastPinchDist = dist;
      lastCenter = center;
      clampCamera();
      scheduleCameraApply();
    }
  });

  function endViewportPointer(ev) {
    if (ev.pointerType === 'touch') return;
    if (!pointers.has(ev.pointerId)) return;
    const ended = pointers.get(ev.pointerId);
    pointers.delete(ev.pointerId);
    try { if (viewport.hasPointerCapture && viewport.hasPointerCapture(ev.pointerId)) viewport.releasePointerCapture(ev.pointerId); } catch (e) {}
    if (pointers.size === 1) {
      const p = Array.from(pointers.values())[0];
      lastCenter = { x: p.x, y: p.y };
      lastPinchDist = 0;
    } else if (pointers.size === 0) {
      const wasTap = !panCaptured && !pinchActive && ended &&
        Math.hypot(ev.clientX - ended.startX, ev.clientY - ended.startY) < 10;
      viewport.classList.remove('is-panning');
      lastCenter = null;
      lastPinchDist = 0;
      panCaptured = false;
      pinchActive = false;

      // Series 15: Tap a slot marker on the canvas in Tier 3 Overview to glide in
      if (wasTap && ev.type === 'pointerup' && currentLodTier === 3 && !isNavExcluded(ev.target)) {
        handleOverviewTap(ev.clientX, ev.clientY);
      }
    }
  }
  viewport.addEventListener('pointerup', endViewportPointer);
  viewport.addEventListener('pointercancel', endViewportPointer);
  // Mouse / pen released or cancelled outside the viewport (over HUD, overlays, or off-window)
  window.addEventListener('pointerup', endViewportPointer);
  window.addEventListener('pointercancel', function (ev) {
    if (ev.pointerType === 'touch') return;
    if (pointers.has(ev.pointerId)) resetPointerNav();
  });
  viewport.addEventListener('lostpointercapture', function (ev) {
    if (ev.pointerType === 'touch') return;
    // Fires after a normal release too (entry already removed then); otherwise drop the stale entry.
    if (pointers.has(ev.pointerId) && ev.buttons === 0) {
      pointers.delete(ev.pointerId);
      if (pointers.size === 0) resetPointerNav();
    }
  });
  window.addEventListener('blur', function () { if (pointers.size) resetPointerNav(); if (touchNavActive) resetTouchNav(); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (pointers.size) resetPointerNav(); if (touchNavActive) resetTouchNav(); }
  });

  function handleOverviewTap(cx, cy) {
    const wx = cam.x + ((cx - cachedVpLeft) - cachedVw * 0.5) / cam.scale;
    const wy = cam.y + ((cy - cachedVpTop) - cachedVh * 0.5) / cam.scale;
    let best = null;
    let bestD = 320;
    for (let i = 0; i < SLOTS.length; i++) {
      const d = Math.hypot(SLOTS[i].x - wx, SLOTS[i].y - wy);
      if (d < bestD) { bestD = d; best = SLOTS[i]; }
    }
    if (best) glideToSlot(best.slotNum);
  }

  // ---------------- TOUCH NAVIGATION (native touch events, ev.touches is ground truth) ----------------
  let touchNavActive = false;   // a touch sequence that began on the map
  let touchPanCaptured = false;
  let touchPinchActive = false;
  let touchStartX = 0, touchStartY = 0;
  let touchLastPinchDist = 0;
  let touchLastCenter = null;

  function resetTouchNav() {
    touchNavActive = false;
    touchPanCaptured = false;
    touchPinchActive = false;
    touchLastPinchDist = 0;
    touchLastCenter = null;
    viewport.classList.remove('is-panning');
  }

  function touchPinchMetrics(touches) {
    const a = touches[0], b = touches[1];
    return {
      dist: Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY),
      center: { x: (a.clientX + b.clientX) * 0.5, y: (a.clientY + b.clientY) * 0.5 }
    };
  }

  viewport.addEventListener('touchstart', function (ev) {
    if (!touchNavActive && isNavExcluded(ev.target)) return;
    stopCameraAnim();
    touchNavActive = true;
    const n = ev.touches.length;
    if (n >= 2) {
      touchPinchActive = true;
      touchPanCaptured = true;
      viewport.classList.add('is-panning');
      const m = touchPinchMetrics(ev.touches);
      touchLastPinchDist = m.dist;
      touchLastCenter = m.center;
    } else if (n === 1) {
      // Fresh single touch: nothing can be stale because ev.touches is the OS list.
      touchPinchActive = false;
      touchPanCaptured = false;
      touchLastPinchDist = 0;
      touchStartX = ev.touches[0].clientX;
      touchStartY = ev.touches[0].clientY;
      touchLastCenter = { x: touchStartX, y: touchStartY };
    }
  }, { passive: true });

  viewport.addEventListener('touchmove', function (ev) {
    if (!touchNavActive) return;
    if (ev.cancelable) ev.preventDefault();
    const n = ev.touches.length;
    if (n === 1) {
      // Series 15 rule: after lifting one finger of a pinch, pause panning until ALL fingers lift
      if (touchPinchActive) return;
      const t = ev.touches[0];
      if (!touchPanCaptured) {
        if (Math.hypot(t.clientX - touchStartX, t.clientY - touchStartY) < 6) return;
        touchPanCaptured = true;
        viewport.classList.add('is-panning');
      }
      if (!touchLastCenter) touchLastCenter = { x: t.clientX, y: t.clientY };
      const dx = t.clientX - touchLastCenter.x;
      const dy = t.clientY - touchLastCenter.y;
      cam.x -= dx / cam.scale;
      cam.y -= dy / cam.scale;
      touchLastCenter = { x: t.clientX, y: t.clientY };
      clampCamera();
      scheduleCameraApply();
    } else if (n >= 2) {
      touchPinchActive = true;
      const m = touchPinchMetrics(ev.touches);
      if (touchLastPinchDist > 4) {
        zoomAroundScreenPoint(m.center.x, m.center.y, cam.scale * (m.dist / touchLastPinchDist));
      }
      if (touchLastCenter) {
        cam.x -= (m.center.x - touchLastCenter.x) / cam.scale;
        cam.y -= (m.center.y - touchLastCenter.y) / cam.scale;
      }
      touchLastPinchDist = m.dist;
      touchLastCenter = m.center;
      clampCamera();
      scheduleCameraApply();
    }
  }, { passive: false });

  function endViewportTouch(ev) {
    if (!touchNavActive) return;
    const n = ev.touches ? ev.touches.length : 0;
    if (ev.type === 'touchcancel') {
      // Interrupted by iOS / WKWebView: drop everything.
      resetTouchNav();
      return;
    }
    if (n >= 2) {
      const m = touchPinchMetrics(ev.touches);
      touchLastPinchDist = m.dist;
      touchLastCenter = m.center;
      return;
    }
    if (n === 1) {
      // One finger of a pinch lifted: keep paused until all fingers lift.
      touchLastCenter = { x: ev.touches[0].clientX, y: ev.touches[0].clientY };
      touchLastPinchDist = 0;
      return;
    }
    // n === 0: all fingers lifted
    const ended = ev.changedTouches && ev.changedTouches[0];
    const wasTap = !touchPanCaptured && !touchPinchActive && ended &&
      Math.hypot(ended.clientX - touchStartX, ended.clientY - touchStartY) < 10;
    resetTouchNav();
    // Series 15: Tap a slot marker on the canvas in Tier 3 Overview to glide in
    if (wasTap && currentLodTier === 3) handleOverviewTap(ended.clientX, ended.clientY);
  }
  viewport.addEventListener('touchend', endViewportTouch);
  viewport.addEventListener('touchcancel', endViewportTouch);
  // Safety net: if the final touchend landed outside the viewport, still reset.
  window.addEventListener('touchend', function (ev) {
    if (touchNavActive && ev.touches && ev.touches.length === 0) resetTouchNav();
  }, { passive: true });
  window.addEventListener('touchcancel', function () { if (touchNavActive) resetTouchNav(); }, { passive: true });

  // iOS Safari native pinch gesture must never hijack the map viewport
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (type) {
    viewport.addEventListener(type, function (ev) { ev.preventDefault(); }, { passive: false });
  });

  viewport.addEventListener('wheel', function (ev) {
    ev.preventDefault();
    stopCameraAnim();
    const unit = ev.deltaMode === 1 ? 24 : (ev.deltaMode === 2 ? 400 : 1);
    const dx = ev.deltaX * unit;
    const dy = ev.deltaY * unit;
    if (ev.ctrlKey || ev.metaKey) {
      const factor = Math.exp(-dy * 0.005);
      zoomAroundScreenPoint(ev.clientX, ev.clientY, cam.scale * factor);
    } else {
      cam.x += dx / cam.scale;
      cam.y += dy / cam.scale;
    }
    clampCamera();
    scheduleCameraApply();
  }, { passive: false });

  function zoomAroundScreenPoint(sx, sy, newScale) {
    const lx = sx - cachedVpLeft;
    const ly = sy - cachedVpTop;
    const clamped = Math.max(getMinScale(), Math.min(MAX_SCALE, newScale));
    const wx = cam.x + (lx - cachedVw * 0.5) / cam.scale;
    const wy = cam.y + (ly - cachedVh * 0.5) / cam.scale;
    cam.scale = clamped;
    cam.x = wx - (lx - cachedVw * 0.5) / cam.scale;
    cam.y = wy - (ly - cachedVh * 0.5) / cam.scale;
  }

  // ==================== POPOVERS, JOURNAL & SETTINGS ====================
  let activePopoverRecord = null;

  function closeAllOverlays() {
    periodPopover.hidden = true;
    journalDrawer.hidden = true;
    settingsDrawer.hidden = true;
    infoPopover.hidden = true;
    modalBackdrop.hidden = true;
    periodBtn.setAttribute('aria-expanded', 'false');
    journalBtn.setAttribute('aria-expanded', 'false');
    settingsBtn.setAttribute('aria-expanded', 'false');

    // Unlock Journal HUD pill on closing first (i) popover!
    if (activePopoverRecord) {
      if (!state.journalUnlocked) {
        state.journalUnlocked = true;
        saveState();
        syncUi();
        showToast('Discovery Journal unlocked in top bar');
      }
      activePopoverRecord = null;
    }
  }

  function openInfoPopover(cardId, popoverId) {
    const slot = CARDS_BY_ID.get(cardId);
    if (!slot) return;
    const pop = (slot.card.popovers || []).find(p => p.id === popoverId) || (slot.card.popovers || [])[0];
    if (!pop) return;

    closeAllOverlays();
    activePopoverRecord = pop;

    if (!state.discoveredPopovers.includes(pop.id)) {
      state.discoveredPopovers.push(pop.id);
      saveState();
    }

    infoThread.textContent = pop.threadName ? ('Thread · ' + pop.threadName) : 'Discovery Note';
    infoTerm.textContent = pop.term || pop.label || '';
    infoBody.innerHTML = formatLordSmallCaps(pop.body || '');

    // v9-2o: render every stored quote, stacked with the same styling.
    infoPopover.querySelectorAll('.info-quote-extra, .info-quote-footnote').forEach(el => el.remove());
    const popQuotes = [];
    const storedQuotes = Array.isArray(pop.quotes) ? pop.quotes.filter(q => q && q.text) : [];
    if (pop.quote) {
      const matching = storedQuotes.find(q => q.text === pop.quote && (q.ref || '') === (pop.quoteRef || ''));
      popQuotes.push(matching || { text: pop.quote, ref: pop.quoteRef || '' });
    }
    for (const q of storedQuotes) {
      if (!popQuotes.some(x => x.text === q.text && (x.ref || '') === (q.ref || ''))) popQuotes.push(q);
    }
    let lastQuote = infoQuoteWrap;
    popQuotes.forEach((q, idx) => {
      let wrap = infoQuoteWrap, textEl = infoQuoteText, refEl = infoQuoteRef;
      if (idx > 0) {
        wrap = infoQuoteWrap.cloneNode(true);
        wrap.removeAttribute('id');
        wrap.classList.add('info-quote-extra');
        textEl = wrap.querySelector('p');
        refEl = wrap.querySelector('cite');
        textEl.removeAttribute('id');
        refEl.removeAttribute('id');
        wrap.querySelectorAll('.info-quote-footnote').forEach(el => el.remove());
        lastQuote.after(wrap);
        lastQuote = wrap;
      }
      textEl.innerHTML = formatLordSmallCaps(escapeHtml('“' + q.text + '”'));
      refEl.textContent = q.ref || '';
      if (q.footnote) {
        const note = document.createElement('small');
        note.className = 'info-quote-footnote';
        note.textContent = q.footnote;
        wrap.appendChild(note);
      }
      wrap.hidden = false;
    });
    if (!popQuotes.length) infoQuoteWrap.hidden = true;

    modalBackdrop.hidden = false;
    infoPopover.hidden = false;
    infoPopover.scrollTop = 0;
  }

  let cardZoomOpenedAt = 0;
  // v8-13: navSlotNum is set only when inspecting an unplaced card from the hand (Luke t1938u)
  const cardZoomNavBtn = $('cardZoomNavBtn');
  let cardZoomNavSlot = null;
  function openCardZoom(src, caption, navSlotNum) {
    cardZoomImg.src = src;
    cardZoomCaption.textContent = caption;
    cardZoomOpenedAt = performance.now();
    cardZoomNavSlot = (typeof navSlotNum === 'number' && state.hand.includes((CARDS_BY_SLOT.get(navSlotNum) || {}).card?.id)) ? navSlotNum : null;
    if (cardZoomNavBtn) cardZoomNavBtn.hidden = cardZoomNavSlot === null;
    cardZoomModal.hidden = false;
  }

  if (cardZoomNavBtn) {
    cardZoomNavBtn.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
    cardZoomNavBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      // Same ghost-tap guard as the modal's tap-to-close (the opening tap can land here)
      if (performance.now() - cardZoomOpenedAt < 260) return;
      const slotNum = cardZoomNavSlot;
      cardZoomModal.hidden = true;
      cardZoomNavSlot = null;
      cardZoomNavBtn.hidden = true;
      if (slotNum !== null) glideToSlot(slotNum);
    });
  }

  cardZoomModal.addEventListener('click', () => {
    if (performance.now() - cardZoomOpenedAt < 260) return;
    cardZoomModal.hidden = true;
  });
  modalBackdrop.addEventListener('click', closeAllOverlays);
  infoClose.addEventListener('click', closeAllOverlays);
  periodClose.addEventListener('click', closeAllOverlays);
  journalClose.addEventListener('click', closeAllOverlays);
  settingsClose.addEventListener('click', closeAllOverlays);

  mapBtn.addEventListener('click', () => {
    closeAllOverlays();
    if (cam.overviewMode) {
      glideToSlot(state.activeSlotNum || 2);
    } else {
      enterOverview();
    }
  });

  periodBtn.addEventListener('click', () => {
    const wasOpen = !periodPopover.hidden;
    closeAllOverlays();
    if (!wasOpen) {
      renderPeriodLists();
      periodPopover.hidden = false;
      modalBackdrop.hidden = false;
      periodBtn.setAttribute('aria-expanded', 'true');
    }
  });

  journalBtn.addEventListener('click', () => {
    const wasOpen = !journalDrawer.hidden;
    closeAllOverlays();
    if (!wasOpen) {
      renderJournal();
      journalDrawer.hidden = false;
      modalBackdrop.hidden = false;
      journalBtn.setAttribute('aria-expanded', 'true');
    }
  });

  settingsBtn.addEventListener('click', () => {
    const wasOpen = !settingsDrawer.hidden;
    closeAllOverlays();
    if (!wasOpen) {
      settingsDrawer.hidden = false;
      modalBackdrop.hidden = false;
      settingsBtn.setAttribute('aria-expanded', 'true');
    }
  });

  // Legacy 8-6 / 8-7 Dark Pocket Opacity hook (safe no-op when slider removed in Series 13)
  function applyPocketAlpha(alpha) {
    const clamped = Math.max(0.5, Math.min(0.95, alpha));
    state.pocketAlpha = clamped;
    document.documentElement.style.setProperty('--pocket-alpha', clamped.toFixed(2));
    const pct = Math.round(clamped * 100);
    if (pocketSlider) pocketSlider.value = String(pct);
    if (pocketVal) pocketVal.textContent = pct + '%';
    document.querySelectorAll('.preset-btn[data-pocket]').forEach(b => {
      b.classList.toggle('is-active', Math.abs(Number(b.dataset.pocket) - pct) <= 2);
    });
    saveState();
  }

  if (pocketSlider) pocketSlider.addEventListener('input', () => applyPocketAlpha(Number(pocketSlider.value) / 100));
  document.querySelectorAll('.preset-btn[data-pocket]').forEach(btn => {
    btn.addEventListener('click', () => applyPocketAlpha(Number(btn.dataset.pocket) / 100));
  });

  if ($('glideNextBtn')) {
    $('glideNextBtn').addEventListener('click', () => {
      closeAllOverlays();
      const ready = getReadyCards();
      const nextId = state.dockCardId || ready[0];
      if (nextId && CARDS_BY_ID.has(nextId)) glideToSlot(CARDS_BY_ID.get(nextId).slotNum);
      else showToast('All ready cards placed!');
    });
  }

  if ($('zoomHandlesBtn')) {
    $('zoomHandlesBtn').addEventListener('click', () => {
      closeAllOverlays();
      zoomToScrollHandles();
      showToast('Scroll handles revealed — pinch or tap Map to return');
    });
  }

  function syncRevealCameraToggle() {
    const mode = revealCameraMode();
    document.querySelectorAll('[data-reveal-camera]').forEach(btn => {
      const on = btn.getAttribute('data-reveal-camera') === mode;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function setRevealCameraMode(mode) {
    state.revealCamera = mode === 'still' ? 'still' : 'cinematic';
    saveState();
    syncRevealCameraToggle();
    if (state.revealCamera === 'still' && revealCam.active) cancelRevealCamera();
  }

  document.querySelectorAll('[data-reveal-camera]').forEach(btn => {
    btn.addEventListener('click', () => setRevealCameraMode(btn.getAttribute('data-reveal-camera')));
  });
  syncRevealCameraToggle();


  // ==================== SERIES 10 LIVE SETTINGS (v8-7) ====================
  function mapStyleMode() {
    return state.mapStyle === 'sepia' ? 'sepia' : 'hybrid';
  }

  function applyMapStyle(style, persist) {
    state.mapStyle = style === 'sepia' ? 'sepia' : 'hybrid';
    const sepia = state.mapStyle === 'sepia';
    world.classList.toggle('map-style-sepia', sepia);
    world.classList.toggle('map-style-hybrid', !sepia);
    scheduleMapRender();
    document.querySelectorAll('[data-map-style]').forEach(btn => {
      const on = btn.getAttribute('data-map-style') === state.mapStyle;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const note = document.getElementById('mapStyleNote');
    if (note) {
      note.textContent = sepia
        ? 'Sepia + Gold (10-2): clean monochrome antique sepia ink, covenant gold-leaf kept crisp.'
        : 'Watercolour + Gold (10-4): muted antique watercolour washes with covenant gold-leaf.';
    }
    syncMapPlates(true);
    if (persist !== false) saveState();
  }

  function effectiveShroudAlpha() {
    if (state.polarity === 'dark') {
      // Option B: deep charcoal-ink night (~84% veiled at default 62% twilight slider)
      const mapped = Math.max(0.76, Math.min(0.92, (state.twilightVeil / 100) + 0.22));
      return mapped.toFixed(2);
    }
    return (state.twilightVeil / 100).toFixed(2);
  }

  function syncAppearanceButtons() {
    document.querySelectorAll('[data-appearance]').forEach(btn => {
      const on = btn.getAttribute('data-appearance') === appearanceMode;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  // Applies the effective light/dark polarity to the map (state.polarity stays 'light' | 'dark').
  function applyPolarity(pol, persist) {
    state.polarity = pol === 'dark' ? 'dark' : 'light';
    const isDark = state.polarity === 'dark';
    document.documentElement.classList.toggle('polarity-dark', isDark);
    document.documentElement.classList.toggle('polarity-light', !isDark);
    world.classList.toggle('polarity-dark', isDark);
    world.classList.toggle('polarity-light', !isDark);

    syncShroudBlooms(lastBloomOverrides);
    scheduleMapRender();
    syncAppearanceButtons();
    const mapStyleGroup = document.getElementById('mapStyleGroup');
    if (mapStyleGroup) {
      mapStyleGroup.style.opacity = isDark ? '0.52' : '';
    }
    syncMapPlates(true);
    if (persist !== false) saveState();
  }

  // v9-1f: user picks Light | Dark | Device in Settings; always overrides and saves.
  function applyAppearance(mode, persist) {
    appearanceMode = (mode === 'light' || mode === 'dark') ? mode : 'device';
    if (persist !== false) {
      try { localStorage.setItem(APPEARANCE_KEY, appearanceMode); } catch (e) {}
    }
    applyPolarity(effectivePolarityFor(appearanceMode), persist);
  }

  document.querySelectorAll('[data-appearance]').forEach(btn => {
    btn.addEventListener('click', () => applyAppearance(btn.getAttribute('data-appearance')));
  });
  const appearanceSeg = document.querySelector('.appearance-seg');
  if (appearanceSeg) {
    appearanceSeg.addEventListener('keydown', ev => {
      const keys = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
      if (!(ev.key in keys)) return;
      const order = ['light', 'dark', 'device'];
      const next = order[(order.indexOf(appearanceMode) + keys[ev.key] + order.length) % order.length];
      ev.preventDefault();
      applyAppearance(next);
      const nb = appearanceSeg.querySelector('[data-appearance="' + next + '"]');
      if (nb) nb.focus({ preventScroll: true });
    });
  }
  function onDeviceSchemeChange() {
    if (appearanceMode === 'device') applyPolarity(effectivePolarityFor('device'), false);
  }
  if (deviceDarkQuery) {
    if (typeof deviceDarkQuery.addEventListener === 'function') deviceDarkQuery.addEventListener('change', onDeviceSchemeChange);
    else if (typeof deviceDarkQuery.addListener === 'function') deviceDarkQuery.addListener(onDeviceSchemeChange);
  }

  function applyTwilightVeil(pct, persist) {
    let v = Math.round(Number(pct));
    if (!Number.isFinite(v)) v = 62;
    v = Math.max(35, Math.min(90, v));
    state.twilightVeil = v;
    syncShroudBlooms(lastBloomOverrides);
    scheduleMapRender();
    const slider = document.getElementById('twilightVeilSlider') || document.getElementById('twilightSlider');
    const val = document.getElementById('twilightVeilVal') || document.getElementById('twilightVal');
    if (slider) { slider.value = String(v); slider.setAttribute('aria-valuetext', v + '%'); }
    if (val) val.textContent = v + '%';
    document.querySelectorAll('[data-twilight]').forEach(b => {
      b.classList.toggle('is-active', Number(b.getAttribute('data-twilight')) === v);
    });
    if (persist !== false) saveState();
  }

  document.querySelectorAll('[data-map-style]').forEach(btn => {
    btn.addEventListener('click', () => applyMapStyle(btn.getAttribute('data-map-style')));
  });
  const twilightSlider = document.getElementById('twilightVeilSlider') || document.getElementById('twilightSlider');
  if (twilightSlider) {
    twilightSlider.addEventListener('input', () => applyTwilightVeil(twilightSlider.value));
  }
  document.querySelectorAll('[data-twilight]').forEach(btn => {
    btn.addEventListener('click', () => applyTwilightVeil(btn.getAttribute('data-twilight')));
  });

  $('soundToggleBtn').addEventListener('click', () => {
    if (window.ckEpicAudio && typeof window.ckEpicAudio.toggleMuted === 'function') {
      const muted = window.ckEpicAudio.toggleMuted();
      $('soundToggleBtn').textContent = muted ? 'Sound: Muted' : 'Sound: On';
    }
  });

  $('resetBtn').addEventListener('click', () => {
    closeAllOverlays();
    previewFillAllActive = false; // explicit Reset: back to normal saved play
    const keepPol = state.polarity;
    const fresh = defaultState();
    fresh.polarity = keepPol; // appearanceMode is kept separately (its own localStorage key)
    fresh.fillAllReset = true; // persist the decision to leave fill-all mode across reloads and later saves
    try { localStorage.removeItem(STATE_KEY); } catch (e) {} // discard the previous placements before writing fresh progress
    Object.keys(state).forEach(k => { delete state[k]; });
    Object.assign(state, fresh);
    clearTimeout(fanHoldTimer);
    fanHoldActive = false;
    fanSlideFrom = null;
    closeFanInspect();
    syncHandQueue();
    saveState();
    // Remove ?all=1 so reloading the same address cannot put every card back.
    try {
      const u = new URL(window.location.href);
      const saved = hasSavedNormalProgress();
      const changed = u.searchParams.has('all') || !!previewHandNumbers || (!saved && u.searchParams.get('empty') !== '1');
      if (changed) {
        u.searchParams.delete('all');
        if (previewHandNumbers) u.searchParams.delete('hand');
        if (!saved) u.searchParams.set('empty', '1'); // storage unavailable: keep this address empty too
        window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash);
      }
    } catch (e) {}
    window.EPIC_PREVIEW_FILL_ALL = false;
    Object.keys(activeBloomFracs).forEach(k => { delete activeBloomFracs[k]; });
    Object.keys(activeMapReveals).forEach(k => {
      if (activeMapReveals[k] && activeMapReveals[k].rafId) cancelAnimationFrame(activeMapReveals[k].rafId);
      delete activeMapReveals[k];
    });
    zoneEls.forEach(z => z.classList.remove('is-placed', 'is-revealing', 'is-lab-lit', 'is-dock-target'));
    labReveals.forEach(ctrl => ctrl.reset());
    labEntryEls.forEach((_, cid) => updateLabEntryDom(cid));
    if (moreReadyPill) moreReadyPill.hidden = true;
    syncShroudBlooms();
    applyPocketAlpha(state.pocketAlpha);
    applyMapStyle(state.mapStyle, false);
    applyTwilightVeil(state.twilightVeil, false);
    syncRevealCameraToggle();
    syncUi();
    showOverviewInstant();
    openLabPanel('1-2');
    showToast('Demo reset — #2, #3, #5, #6 ready in Chronicle');
  });

  // ==================== RENDER PERIODS & JOURNAL ====================
  function renderPeriodLists() {
    periodList.innerHTML = '';
    overviewPeriods.innerHTML = '';

    PERIODS.forEach(p => {
      const pSlots = SLOTS.filter(s => s.card.period === p.num);
      const placedCount = pSlots.filter(s => state.placed.includes(s.card.id)).length;
      const pulsingSlot = pSlots.find(s => state.hand.includes(s.card.id));
      const jumpTarget = pulsingSlot || pSlots[0];

      // Period Popover row
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'period-row';
      row.innerHTML =
        '<span class="period-row-left">' +
          '<span class="period-dot" style="background:' + p.color + '"></span>' +
          '<span>' +
            '<div class="period-row-name">P' + p.num + ' · ' + escapeHtml(p.name) + '</div>' +
            '<div class="period-row-meta">' + placedCount + ' / ' + pSlots.length + ' placed · Slots #' + pSlots[0].slotNum + '–#' + pSlots[pSlots.length - 1].slotNum + '</div>' +
          '</span>' +
        '</span>' +
        (pulsingSlot ? '<span class="period-row-badge">#' + pulsingSlot.slotNum + ' Ready</span>' : '');
      row.addEventListener('click', () => {
        closeAllOverlays();
        glideToSlot(jumpTarget.slotNum);
      });
      periodList.appendChild(row);

      // Overview bottom quick-jump chip
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'ov-period-chip' + (pulsingSlot ? ' has-pulse' : '');
      chip.innerHTML = '<span class="period-dot" style="background:' + p.color + '"></span><span>P' + p.num + ' ' + escapeHtml(p.name) + '</span>';
      chip.addEventListener('click', () => glideToSlot(jumpTarget.slotNum));
      overviewPeriods.appendChild(chip);
    });
  }

  function renderJournal() {
    journalList.innerHTML = '';
    const placedSlots = state.placed
      .map(id => CARDS_BY_ID.get(id))
      .filter(Boolean)
      .sort((a, b) => a.slotNum - b.slotNum);

    const allPops = Object.values(DATA.POPOVERS || {});
    const foundPops = state.discoveredPopovers
      .map(id => allPops.find(p => p.id === id))
      .filter(Boolean);

    if (!placedSlots.length && !foundPops.length) {
      journalList.innerHTML = '<p class="setting-note">Place cards onto the scroll to record their unlocked story in your Journal, and tap any gold <strong>i</strong> badge to collect LEB study notes.</p>';
      return;
    }

    const renderedPopIds = new Set();

    if (placedSlots.length) {
      const head = document.createElement('div');
      head.className = 'journal-section-head';
      head.textContent = 'Unlocked Story Cards (' + placedSlots.length + ' / 52)';
      journalList.appendChild(head);

      placedSlots.forEach(slot => {
        const card = slot.card;
        const period = PERIOD_BY_NUM.get(card.period);
        const periodLabel = period ? ('P' + period.num + ' · ' + period.name) : ('P' + card.period);
        const cardEl = document.createElement('article');
        cardEl.className = 'journal-card';
        cardEl.dataset.cardId = card.id;
        cardEl.dataset.slot = String(slot.slotNum);

        const cardPops = (card.popovers || []).filter(p => state.discoveredPopovers.includes(p.id));
        cardPops.forEach(p => renderedPopIds.add(p.id));

        const parasHtml = (card.paragraphs || []).map(p =>
          '<p class="journal-card-prose">' + stripPopoverMarkup(p) + '</p>'
        ).join('');

        const notesHtml = cardPops.length
          ? '<div class="journal-card-notes">' + cardPops.map(pop =>
              '<div class="journal-item">' +
                '<div class="journal-item-thread">' + escapeHtml(pop.threadName || 'LEB Study Note') + '</div>' +
                '<div class="journal-item-term">' + escapeHtml(pop.term || pop.label || '') + '</div>' +
                '<div class="journal-item-body">' + formatLordSmallCaps(pop.body || '') + '</div>' +
              '</div>'
            ).join('') + '</div>'
          : '';

        cardEl.innerHTML =
          '<div class="journal-card-meta">' + escapeHtml(periodLabel) + ' — Card #' + slot.slotNum + '</div>' +
          '<h4 class="journal-card-title">' + formatLordSmallCaps(escapeHtml(card.title)) + '</h4>' +
          (card.verse ? '<div class="journal-card-verse">' + escapeHtml(card.verse) + '</div>' : '') +
          (card.opener ? '<p class="journal-card-opener">' + formatLordSmallCaps(escapeHtml(card.opener)) + '</p>' : '') +
          parasHtml +
          (card.closingBeat ? '<p class="journal-card-closing">' + formatLordSmallCaps(escapeHtml(card.closingBeat)) + '</p>' : '') +
          notesHtml;

        journalList.appendChild(cardEl);
      });
    }

    const extraPops = foundPops.filter(p => !renderedPopIds.has(p.id));
    if (extraPops.length) {
      const head = document.createElement('div');
      head.className = 'journal-section-head';
      head.textContent = 'LEB Study Notes (' + extraPops.length + ')';
      journalList.appendChild(head);

      extraPops.forEach(pop => {
        const item = document.createElement('div');
        item.className = 'journal-item';
        item.innerHTML =
          '<div class="journal-item-thread">' + escapeHtml(pop.threadName || 'Thread') + '</div>' +
          '<div class="journal-item-term">' + escapeHtml(pop.term || pop.label || '') + '</div>' +
          '<div class="journal-item-body">' + formatLordSmallCaps(pop.body || '') + '</div>';
        journalList.appendChild(item);
      });
    }
  }

  // ==================== SYNC ALL UI ====================
  let toastTimer = 0;
  function showToast(msg) {
    if (revealCam.active) {
      pendingRevealToasts.push(msg);
      return;
    }
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2800);
  }

  function syncUi() {
    progressPill.textContent = state.placed.length + ' / 52';
    journalBtn.hidden = false;
    journalCount.textContent = '(' + state.placed.length + ')';

    const readyCount = getReadyCards().length;
    if (chronicleBadge) {
      chronicleBadge.textContent = String(readyCount);
      chronicleBadge.hidden = readyCount <= 0;
    }
    if (labReadyPill) {
      labReadyPill.textContent = readyCount > 0 ? (readyCount + ' ready') : 'All placed';
    }

    SLOTS.forEach(slot => {
      const zone = zoneEls.get(slot.card.id);
      if (!zone) return;
      const isPlaced = state.placed.includes(slot.card.id);
      const isDockTarget = !isPlaced && state.dockCardId === slot.card.id;
      const isPulsing = !isPlaced && (isDockTarget || state.earned.includes(slot.card.id));
      zone.classList.toggle('is-placed', isPlaced);
      zone.classList.toggle('is-pulsing', isPulsing);
      zone.classList.toggle('is-dock-target', isDockTarget);
    });

    renderHand();
    renderPeriodLists();
    syncLabRevealActives();
  }

  // ==================== INIT (v9-1) ====================
  initCanvasWorldGeometry();
  refreshViewportSize();
  applyMapStyle(state.mapStyle, false);
  buildZones();
  buildLabPanel();
  initLivingMapLoader();
  initScrollFrameLoader();
  applyAppearance(appearanceMode, false);
  applyTwilightVeil(state.twilightVeil, false);
  syncShroudBlooms();
  applyPocketAlpha(state.pocketAlpha);
  syncUi();

  showOverviewInstant();

  attachLabReveals();

  function attachLabReveals() {
  if (window.CK_LAB_REVEAL) {
    labEntryEls.forEach((entry, cardId) => {
      if (labReveals.has(cardId)) return;
      const ctrl = window.CK_LAB_REVEAL.create(entry, {
        speed: 0.325,
        glowFloor: 0.57,
        startActive: false,
        getScale: () => 1
      });
      labReveals.set(cardId, ctrl);
      const st = getCardState(cardId);
      if (st === 'flipped_unplaced' || st === 'placed') {
        ctrl.setInstantLit();
      }
    });
    syncLabRevealActives();
  }
  }

  function focusPreviewHand(n) {
    const slot = CARDS_BY_SLOT.get(n);
    if (!slot) return;
    stopCameraAnim();
    const mobile = cachedVw <= 430;
    const scale = Math.max(getMinScale(), getPlayScale());
    const top = 72;
    const bottom = cachedVh - (mobile ? 154 : 196);
    cam.scale = scale;
    cam.x = slot.x;
    cam.y = slot.y - ((top + Math.max(top + 100, bottom)) / 2 - cachedVh / 2) / scale;
    state.activeSlotNum = n;
    clampCamera();
    applyCamera();
  }
  if (previewHandNumbers) {
    setLabPanelOpen(false);
    focusPreviewHand(previewHandNumbers[0]);
  } else if (previewFillAll) setLabPanelOpen(false); // v9-2j: show the full illuminated scroll straight away
  else setLabPanelOpen(true, getReadyCards()[0] || '1-2');
  // iPhone back/forward cache: don't restore an old filled page after a reset.
  window.addEventListener('pageshow', function (e) {
    if (e.persisted && previewFillAllActive && !previewFillAllRequested()) window.location.reload();
  });

  window.addEventListener('resize', () => {
    refreshViewportSize();
    clampCamera();
    applyCamera();
    labReveals.forEach(ctrl => {
      if (ctrl.isActive()) ctrl.measure();
    });
    syncViewportCulling(true);
    syncMapPlates(true);
    renderHand();
  });

  // Expose tiny debug/test hook for verification scripts
  window.__ckSeries8 = {
    v2Debug: function (x, y) {
      let owner = 0;
      if (V2 && popState.own && Number.isFinite(x) && Number.isFinite(y)) {
        const ix = Math.floor((x - POP_X0) / POP_STEP), iy = Math.floor((y - POP_Y0) / POP_STEP);
        if (ix >= 0 && iy >= 0 && ix < popState.w && iy < popState.h) owner = popState.own[iy * popState.w + ix];
      }
      return { enabled: V2, started: v2.started, labels: V2_LABELS, loadedTiles: v2.loadedTiles,
        loadedSprites: v2.loadedSprites, tilesDrawn: v2.tilesDrawn, spritesDrawn: v2.spritesDrawn,
        labelsDrawn: v2.labelsDrawn, errors: v2.errors.slice(), owner: owner,
        mask: V2 && Number.isFinite(x) && Number.isFinite(y) ? v2MaskAt(x, y) : 0 };
    },
    cam,
    state,
    glideToSlot,
    popHold: function (v) { popState.hold = v; scheduleMapRender(); },
    popDebug: function () { return { spreads: Object.assign({}, popSpreads), own: !!popState.own, failed: popState.failed, baseKey: popState.baseKey, reduced: prefersReducedMotion() }; },
    seamPatches: function () { return TL_SEAM_PATCHES.map(function (pt) { return { file: pt.file, p: pt.p, loaded: !!pt.img, failed: !!pt.failed }; }); },
    getUnionFrame: function (n) { return tlUnionFrame(CARDS_BY_SLOT.get(n)); },
    enterOverview,
    zoomToScrollHandles,
    placeCard,
    applyPocketAlpha,
    applyPolarity,
    applyAppearance,
    getAppearanceMode: () => appearanceMode,
    applyMapStyle,
    applyTwilightVeil,
    cancelRevealCamera,
    startRevealCamera,
    labReveals,
    syncLabRevealActives,
    syncViewportCulling,
    syncMapPlates,
    getLodTier: () => currentLodTier,
    getActiveRafCount,
    getDecodedPlateCount,
    renderMapCanvas,
    getMapToggles: () => ({ spacing: mapToggles.spacing, path: mapToggles.path, stickers: mapToggles.stickers, map: mapToggles.map, seal: mapToggles.seal, twoLayerActive: twoLayerActive(), strips: TL_STRIPS.map(function (s) { return { p: s.p, ready: tlStripReady(s), failed: s.failed, loaded: !!(s.l1 && s.l2) }; }) }),
    twoLayer: TL_STRIPS,
    setMapToggle,
    getLayoutInfo: () => ({ spacing: mapToggles.spacing, slotDx: SLOT_DX, worldW: WORLD_W, scrollRight: SCROLL_RIGHT, lightRadius: lightRadiusWorld, slots: SLOTS.map(function (s) { return { n: s.slotNum, x: s.x, y: s.y }; }), segments: threadSegments.length, pathStyle: mapToggles.path }),
    getEnvBgWorldRect: () => { const b = envWorldRect(state && state.polarity === 'dark'); return { x: b.x, y: b.y, w: b.w, h: b.h, name: b.name }; },
    getViewportSize: () => ({ vw: cachedVw, vh: cachedVh }),
    getMinScale,
    mapCanvas,
    shroudCanvas,
    openLabPanel,
    closeLabPanel,
    flipLabCard,
    putCardOnMap,
    getCardState,
    getReadyCards,
    syncHandQueue,
    frontHandId,
    livingPilot,
    livingMap,
    scrollFrame,
    isLabOpen: () => labPanelOpen,
    get labReveal2() { return labReveals.get('1-2') || null; }
  };
})();
