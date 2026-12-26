/* Chronicles of the Kingdom web game: the ACCOUNT (server) is the only store of game progress (Luke t744u, 8 Dec 2026: "can we remove your device memory? so that it doesn't keep overwriting").
   Loaded first in <head> on every game page. It does four things:
   1. Deletes any old progress copies this browser holds (cards, scores, bests, game counts, per-card flags) so a stale copy can never come back.
   2. Keeps those keys in memory only for this page load (the game code still calls localStorage.getItem/setItem; for these keys they now hit memory, not the device).
   3. Fills memory from the server (one blocking request before the game scripts run) when there is a valid login. No login or no answer: starts empty, and the server's answer is applied later (ckStore.late) with one reload.
   4. Writes changes to the server only (debounced, plus on page hide). The server merges by union of cards and best of scores, so an empty or low memory can never lower the account.
   Not touched: the login token (ckAcctV1), cached access (ckAccessV1), and settings such as sound, music, difficulty and tutorial flags. */
(function () {
  'use strict';
  if (window.ckStore) return;
  /* 22 Dec 2026 (Luke t1065u / t1174u, login lost after closing Chrome on iPhone): iOS WebKit can drop the cross-origin iframe's
     localStorage (reuniongames.github.io inside www.chroniclesofthekingdom.co.uk) when the browser is closed. The Wix Custom Code
     "COTK game login keep" on the Wix page keeps a copy of ckAcctV1 in the Wix site's own first-party storage. This bridge:
     - mirrors every save of ckAcctV1 to the parent (ck-auth-set) and every removal (ck-auth-del), only to the Wix site's origins;
     - on startup, when this frame has no ckAcctV1 and is inside a frame, asks the parent (ck-auth-get) and restores the reply
       (ck-auth-val) before the login gate / login page decides whether the player is logged in (window.__ckAuthBridge.ready). */
  (function authBridge() {
    if (window.__ckAuthBridge) return;
    var B = window.__ckAuthBridge = { pending: false, ready: Promise.resolve(false), restored: false };
    var framed = false; try { framed = !!(window.parent && window.parent !== window); } catch (e) { framed = true; }
    if (!framed) return;
    var L = null; try { L = window.localStorage; void L.length; } catch (e) { return; }
    var KEY = 'ckAcctV1', WIXW = 'https://www.chroniclesofthekingdom.co.uk', WIXA = 'https://chroniclesofthekingdom.co.uk';
    var local = /^(localhost|127.0.0.1)$/.test(location.hostname);   /* local test pages only: the mock parent is same-origin */
    function refOrigin() { try { var r = document.referrer || ''; if (r.indexOf('https://') !== 0) return ''; var s = r.indexOf('/', 8); return s < 0 ? r : r.slice(0, s); } catch (e) { return ''; } }
    function targets(isGet) {
      if (local) return [location.origin];
      var ro = refOrigin();
      if (ro === WIXA) return [WIXA, WIXW];
      if (ro === WIXW) return [WIXW, WIXA];
      return isGet ? [WIXW, WIXA] : [WIXW, WIXA];   /* referrer empty or hidden: both are the Wix site itself, never '*' for the token */
    }
    function trusted(o) { return o === WIXW || o === WIXA || (local && o === location.origin); }
    function send(msg, isGet) { targets(isGet).forEach(function (t) { try { window.parent.postMessage(msg, t); } catch (e) {} }); }
    function raw() { try { return L.getItem(KEY); } catch (e) { return null; } }
    function valid(v) { if (typeof v !== 'string' || !v) return false; try { var t = JSON.parse(v); return !!(t && typeof t === 'object' && (t.access || t.device)); } catch (e) { return false; } }
    var applying = false, lastSent = null;
    function mirror(v) { if (applying || v === lastSent) return; lastSent = v; send({ type: 'ck-auth-set', value: v }); }
    function mirrorDel() { lastSent = null; send({ type: 'ck-auth-del' }); }
    try {
      var P = Storage.prototype, ps = P.setItem, pr = P.removeItem, pc = P.clear;
      P.setItem = function (k, v) { var r = ps.apply(this, arguments); try { if (this === L && String(k) === KEY) mirror(String(v)); } catch (e) {} return r; };
      P.removeItem = function (k) { var had = false; try { had = this === L && String(k) === KEY && raw() != null; } catch (e) {} var r = pr.apply(this, arguments); try { if (had) mirrorDel(); } catch (e) {} return r; };
      P.clear = function () { var had = false; try { had = this === L && raw() != null; } catch (e) {} var r = pc.apply(this, arguments); try { if (had) mirrorDel(); } catch (e) {} return r; };
    } catch (e) {}
    var cur = raw();
    if (valid(cur)) { mirror(cur); return; }   /* already logged in here: make sure the Wix copy is up to date */
    B.pending = true;
    var reqId = 'b' + Math.random().toString(36).slice(2) + Date.now().toString(36), done = false, res;
    B.ready = new Promise(function (r) { res = r; });
    function finish() { if (done) return; done = true; B.pending = false; window.removeEventListener('message', onMsg); res(B.restored); }
    function onMsg(e) {
      if (!trusted(e.origin) || e.source !== window.parent) return;
      var d = e.data; if (!d || typeof d !== 'object' || d.type !== 'ck-auth-val' || d.reqId !== reqId) return;
      if (valid(d.value) && !valid(raw())) { applying = true; try { L.setItem(KEY, d.value); B.restored = true; lastSent = d.value; } catch (x) {} applying = false; }
      finish();
    }
    window.addEventListener('message', onMsg);
    send({ type: 'ck-auth-get', reqId: reqId }, true);
    setTimeout(finish, 420);
  })();
  /* 22 Dec 2026 (Luke t1320u): Conquest ?demo=1 access removed for now */
  var API = 'https://cotk-game-api.chronicles-kingdom.workers.dev', TOKKEY = 'ckAcctV1';
  var RX = /^ck(Discovery|Conquest)(Unlocked|HighScore|BestSkill|BestSkillTime|BestPoints|Games|RowBests|Struggle|TimingLog|Seen|EnduranceUnlocked)$/;
  var SYNCED = /^ck(Discovery|Conquest)(Unlocked|HighScore|BestSkill|BestSkillTime|Games)$/;   /* Games = play count, kept on the account since 14 Dec 2026 (Luke pt832u) */
  var ls = null; try { ls = window.localStorage; void ls.length; } catch (e) { return; }
  /* 21 Dec 2026 (Luke t1065u): permanent device login. ckAcctV1.device = a token from the game server that never expires until Log out.
     Every call to the game API carries the device token instead of the 4-hour Wix token, so an expired Wix login can never log the player out.
     An older saved login without a device token is upgraded silently (renewing the Wix token first only if needed). Only Log out revokes it. */
  (function deviceLogin() {
    if (window.__ckDevice) return; window.__ckDevice = 1;
    var L = null; try { L = window.localStorage; void L.length; } catch (e) { return; }
    var WIX = 'https://www.wixapis.com', CLIENT_ID = '95edbd75-02d8-4d6e-b9a4-d587bf5d1298';
    var f0 = window.fetch ? window.fetch.bind(window) : null; if (!f0) return;
    function rd() { try { var t = JSON.parse(L.getItem('ckAcctV1')); return t && typeof t === 'object' ? t : null; } catch (e) { return null; } }
    function wr(t) { try { L.setItem('ckAcctV1', JSON.stringify(t)); } catch (e) {} }
    function urlOf(u) { try { return typeof u === 'string' ? u : (u && u.url) || ''; } catch (e) { return ''; } }
    function swap(init) {
      var t = rd(); if (!t || !t.device || !init || !init.headers) return init;
      try {
        var h = init.headers, has = false;
        if (typeof Headers !== 'undefined' && h instanceof Headers) has = h.has('Authorization'); else { for (var k in h) if (k.toLowerCase() === 'authorization') has = true; }
        if (!has) return init;
        var n = {}; if (typeof Headers !== 'undefined' && h instanceof Headers) h.forEach(function (v, k) { n[k] = v; }); else for (var k2 in h) n[k2] = h[k2];
        for (var k3 in n) if (k3.toLowerCase() === 'authorization') n[k3] = 'Bearer ' + t.device;
        var o = {}; for (var k4 in init) o[k4] = init[k4]; o.headers = n; return o;
      } catch (e) { return init; }
    }
    var upgrading = null;
    function issue(bearer) {
      return f0(API + '/auth/device', { method: 'POST', headers: { Authorization: 'Bearer ' + bearer } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j || !j.deviceToken) return false;
        var cur = rd(); if (!cur || !cur.access) return false;   /* logged out meanwhile */
        cur.device = j.deviceToken; wr(cur); return true;
      }).catch(function () { return false; });
    }
    function renewWix(t) {
      if (!t.refresh) return Promise.resolve(null);
      return f0(WIX + '/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: CLIENT_ID, grantType: 'refresh_token', refreshToken: t.refresh }) }).then(function (r) { return r.ok ? r.json() : null; }).then(function (n) {
        if (!n || !n.access_token) return null;
        var cur = rd(); if (!cur) return null;
        cur.access = n.access_token; cur.refresh = n.refresh_token || cur.refresh; cur.exp = Date.now() + (n.expires_in || 14400) * 1000 - 60000; wr(cur); return cur.access;
      }).catch(function () { return null; });
    }
    function upgrade() {
      if (upgrading) return upgrading;
      var t = rd(); if (!t || !t.access || t.device) return Promise.resolve(false);
      var start = (t.exp && Date.now() > t.exp - 60000) ? renewWix(t) : Promise.resolve(t.access);
      upgrading = start.then(function (a) {
        if (a) return issue(a);
        return t.exp && Date.now() > t.exp - 60000 ? false : null;
      }).then(function (ok) {
        if (ok === false && !(t.exp && Date.now() > t.exp - 60000)) return renewWix(rd() || t).then(function (a2) { return a2 ? issue(a2) : false; });
        return ok;
      }).catch(function () { return false; }).then(function (x) { upgrading = null; return x; });
      return upgrading;
    }
    function revoke() {
      var t = rd(); if (!t || !t.device) return Promise.resolve();
      try { return f0(API + '/auth/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + t.device }, keepalive: true }).catch(function () {}); } catch (e) { return Promise.resolve(); }
    }
    window.fetch = function (u, init) {
      var url = urlOf(u);
      if (url.indexOf(API) !== 0) return f0.apply(null, arguments);
      var a = Array.prototype.slice.call(arguments);
      if (init) a[1] = swap(init);
      return f0.apply(null, a).then(function (r) {
        try {
          var t = rd();
          if (t && t.access && !t.device && url.indexOf(API + '/auth/') !== 0) upgrade();
          if (r.status === 401 && t && t.device && url.indexOf(API + '/auth/logout') !== 0) {
            r.clone().json().then(function (j) { if (j && j.error === 'revoked') { try { L.removeItem('ckAcctV1'); L.removeItem('ckAccessV1'); } catch (e) {} try { var ckHub = (/^\/solo-game(\/|$)/.test(location.pathname) ? '/solo-game' : '') + '/auth-spike/'; if (location.pathname.indexOf(ckHub) !== 0) location.replace(ckHub + '?next=' + encodeURIComponent(location.pathname + location.search)); } catch (e) {} } }).catch(function () {});
          }
        } catch (e) {}
        return r;
      });
    };
    try {
      var X = XMLHttpRequest.prototype, srh = X.setRequestHeader, opn = X.open;
      X.open = function (m, u) { this.__ckUrl = String(u || ''); return opn.apply(this, arguments); };
      var snd = X.send; X.send = function () { var self = this; try { if ((self.__ckUrl || '').indexOf(API) === 0) self.addEventListener('load', function () { try { var t = rd(); if (self.status === 401 && t && t.device && /"revoked"/.test(self.responseText || '')) { L.removeItem('ckAcctV1'); L.removeItem('ckAccessV1'); var ckHub = (/^\/solo-game(\/|$)/.test(location.pathname) ? '/solo-game' : '') + '/auth-spike/'; if (location.pathname.indexOf(ckHub) !== 0) location.replace(ckHub + '?next=' + encodeURIComponent(location.pathname + location.search)); } } catch (e) {} }); } catch (e) {} return snd.apply(this, arguments); };
      X.setRequestHeader = function (k, v) { var t = rd(); if (t && t.device && String(k).toLowerCase() === 'authorization' && (this.__ckUrl || '').indexOf(API) === 0) v = 'Bearer ' + t.device; return srh.call(this, k, v); };
    } catch (e) {}
    window.ckDevice = { upgrade: upgrade, revoke: revoke, token: function () { var t = rd(); return t && t.device || null; } };
    setTimeout(upgrade, 0);
  })();
  var P = Storage.prototype, g0 = P.getItem, s0 = P.setItem, r0 = P.removeItem, k0 = P.key;
  var mem = {}, seeded = false, acc = null, dirty = false, pushT = 0, lastPut = '';
  /* 1. delete old device copies */
  try { var old = []; for (var i = 0; i < ls.length; i++) { var k = k0.call(ls, i); if (k && RX.test(k)) old.push(k); } old.forEach(function (k) { r0.call(ls, k); }); } catch (e) {}
  /* 2. memory-only keys */
  P.getItem = function (k) { if (this === ls && RX.test(String(k))) return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; return g0.apply(this, arguments); };
  P.setItem = function (k, v) {
    if (this === ls && RX.test(String(k))) { v = String(v); if (SYNCED.test(k) && mem[k] !== v) { dirty = true; schedule(); } mem[k] = v; return; }
    return s0.apply(this, arguments);
  };
  P.removeItem = function (k) { if (this === ls && RX.test(String(k))) { delete mem[k]; return; } return r0.apply(this, arguments); };
  function get(k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; }
  function ids(g) { try { var c = JSON.parse(get('ck' + g + 'Unlocked')); return (c && Array.isArray(c.ids)) ? c.ids.filter(function (x) { return typeof x === 'string'; }) : []; } catch (e) { return []; } }
  function num(k) { return +get(k) || 0; }
  function tok() { try { var t = JSON.parse(g0.call(ls, TOKKEY)); return t && t.access ? t : null; } catch (e) { return null; } }
  /* put the server's answer into memory (no push, never touches the device) */
  function fill(p) {
    if (!p) return;
    var d = p.discovery || {}, c = p.conquest || {};
    function one(g, o, hs) {
      if (Array.isArray(o.cards) && o.cards.length) mem['ck' + g + 'Unlocked'] = JSON.stringify({ v: 1, ids: o.cards });
      if (hs && o.hs) mem['ck' + g + 'HighScore'] = String(o.hs);
      if (o.best) { mem['ck' + g + 'BestSkill'] = String(o.best); mem['ck' + g + 'BestSkillTime'] = String(o.bestMs || 0); }
      if (o.games) mem['ck' + g + 'Games'] = String(o.games);
    }
    one('Discovery', d, true); one('Conquest', c, false);
    if (p.access) acc = { conquest: !!p.access.conquest, free_web_game: !!p.access.free_web_game, invite: !!p.access.invite };
    lastPut = body();
    syncNick(p);
  }
  /* 5. username (Luke pt787u, 13 Dec 2026: one username on every device). The account nickname (players.nickname, PUT /nickname, returned by GET /progress, shown on the leaderboard) is the one username.
     On load: the account has a nickname -> it wins and is copied to this device's ckPlayerName. The account has none but this device has a saved ckPlayerName -> that name is pushed up (only if it fits the nickname rules).
     An explicit Save on the Game Dashboard calls ckStore.saveName(name), which overwrites the account nickname; other devices pick it up on their next load. */
  var NICK_RE = /^[A-Za-z0-9][A-Za-z0-9 _.'-]{1,14}[A-Za-z0-9]$/;
  var acctNick = null;
  function cleanLocal(v) { return (typeof v === 'string' ? v : '').replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); }
  function localName() { try { return cleanLocal(g0.call(ls, 'ckPlayerName')); } catch (e) { return ''; } }
  function setLocalName(v) { try { if (v) s0.call(ls, 'ckPlayerName', v); } catch (e) {} }
  function tell() { try { setTimeout(function () { window.dispatchEvent(new CustomEvent('ck-username', { detail: { name: acctNick || localName() } })); }, 0); } catch (e) {} }
  function putNick(name) {
    var t = tok(); if (!t) return Promise.resolve({ ok: false, reason: 'signedout' });
    return window.fetch(API + '/nickname', { method: 'PUT', headers: { Authorization: 'Bearer ' + t.access, 'Content-Type': 'application/json' }, body: JSON.stringify({ nickname: name }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.ok && j && j.nickname) { acctNick = j.nickname; setLocalName(j.nickname); return { ok: true, nickname: j.nickname }; }
        return { ok: false, reason: r.status === 401 ? 'signedout' : (r.status >= 500 || r.status === 429 ? 'network' : 'rejected'), status: r.status, message: (j && j.message) || '' };
      }); }).catch(function () { return { ok: false, reason: 'network' }; });
  }
  function syncNick(p) {
    if (!p || !Object.prototype.hasOwnProperty.call(p, 'nickname')) return;
    var n = typeof p.nickname === 'string' ? p.nickname.trim() : '';
    if (n) { acctNick = n; if (localName() !== n) setLocalName(n); tell(); return; }
    acctNick = null;
    var l = localName();
    if (l && NICK_RE.test(l)) putNick(l).then(function (r) { if (r.ok) tell(); });
  }
  /* 3. blocking load from the server, before the game scripts run */
  (function seed() {
    var t = tok(); if (!t || (!t.device && t.exp && Date.now() > t.exp) || navigator.onLine === false) return;
    try {
      var x = new XMLHttpRequest(); x.open('GET', API + '/progress?cs=2', false); x.setRequestHeader('Authorization', 'Bearer ' + t.access); x.send(null);
      if (x.status === 200) { fill(JSON.parse(x.responseText)); seeded = true; }
    } catch (e) {}
  })();
  /* 4. writes go to the server only */
  function body() { return JSON.stringify({ discovery: { cards: ids('Discovery'), hs: num('ckDiscoveryHighScore'), best: num('ckDiscoveryBestSkill'), bestMs: num('ckDiscoveryBestSkillTime'), games: num('ckDiscoveryGames') }, conquest: { cards: ids('Conquest'), best: num('ckConquestBestSkill'), bestMs: num('ckConquestBestSkillTime'), games: num('ckConquestGames') } }); }
  function schedule() { clearTimeout(pushT); pushT = setTimeout(function () { flush(false); }, 700); }
  function flush(keep) {
    clearTimeout(pushT); if (window.ckConquestDemo) return; var t = tok(); if (!dirty || !t) return;   /* 19 Dec 2026: a Conquest demo run never writes to the account */ var b = body(); if (b === lastPut) { dirty = false; return; }
    dirty = false; lastPut = b;
    try { window.fetch(API + '/progress', { method: 'PUT', headers: { Authorization: 'Bearer ' + t.access, 'Content-Type': 'application/json' }, body: b, keepalive: !!keep }).catch(function () {}); } catch (e) {}
  }
  var f0 = window.fetch;
  if (f0) window.fetch = function (u, o) {   /* tell the server this is a new client: it ignores progress pushes from old cached pages */
    var a = Array.prototype.slice.call(arguments);   /* 14 Dec 2026 (Luke pt832u): pass the rewritten URL on. In strict mode changing u does not change arguments, so since 8 Dec every save went out without cs=2 and the server ignored it */
    try { var url = typeof u === 'string' ? u : ''; if (url.indexOf(API + '/progress') === 0 && url.indexOf('cs=') < 0 && o && String(o.method || '').toUpperCase() === 'PUT') a[0] = url + (url.indexOf('?') < 0 ? '?' : '&') + 'cs=2'; } catch (e) {}
    return f0.apply(this, a);
  };
  window.addEventListener('pagehide', function () { flush(true); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) flush(true); });
  window.ckStore = {
    /* the server's answer arrived after the page started (no valid token at load): fill memory; true = the page should reload once */
    late: function (p) { if (seeded) return false; seeded = true; fill(p); return true; },
    /* username sync (Luke pt787u). nickname(): the account nickname seen on this load (null = none or not known). */
    nickname: function () { return acctNick; },
    /* explicit Save: writes the account nickname. -> {ok:true,nickname} | {ok:false,reason:'signedout'|'empty'|'invalid'|'rejected'|'network',message} */
    saveName: function (name) {
      var n = cleanLocal(name);
      if (!tok()) return Promise.resolve({ ok: false, reason: 'signedout' });
      if (!n) return Promise.resolve({ ok: false, reason: 'empty' });
      if (!NICK_RE.test(n)) return Promise.resolve({ ok: false, reason: 'invalid', message: "Use 3-16 letters, numbers, spaces, . _ ' or -" });
      return putNick(n);
    },
    seeded: function () { return seeded; },
    /* 8 Dec 2026 (Luke t746u): Conquest access as the account says it, read from the server on this load (null = not known yet). Not cached on the device. */
    access: function () { return acc ? { conquest: acc.conquest, free_web_game: acc.free_web_game, invite: acc.invite } : null; },
    conquest: function () { return !!(acc && acc.conquest); }
  };

  /* 6. 20 Dec 2026 (Luke t990u: "Everything should be Saved to account"). The rest of the player's game data is kept on the account too, as one small JSON blob (server merges it, see cotk-game-api state_json):
     Conquest best streak per length, Conquest bests and times per length, best points, row bests, seen cards, struggle/hard cards, and the sound/music/display settings and Discovery difficulty.
     localStorage stays the instant local copy. Signed in: on load the account copy is merged in BEFORE the game scripts read anything (bests: higher wins; seen: union; settings: newest change wins),
     and every later change is pushed to the account (debounced ~1 s, and when the page is hidden). Signed out: nothing changes, the device keeps its own copy.
     Never synced: the login token, cached access, build-reset markers, tutorial flags, timing logs, device/probe codes, demo-only copies and the pending demo card.
     Test sessions (?test=1) and the Conquest demo (?demo=1) never write this data to the account. */
  (function stateSync() {
    var MEMX = ['ckDiscoveryBestPoints', 'ckConquestBestPoints', 'ckDiscoveryRowBests', 'ckConquestRowBests', 'ckDiscoverySeen', 'ckConquestSeen', 'ckDiscoveryStruggle', 'ckConquestStruggle'];
    var DEVX = ['ckConquestModeBestStreaks', 'ckConquestModeBests', 'ckConquestModeBestTimes',
      'ckEnduranceMute', 'ckConquestMuteAll', 'ckDiscoveryMuteAll', 'ckConquestVolume', 'ckDiscoveryVolume', 'ckConquestMusic', 'ckDiscoveryMusic', 'ckConquestMusicVol', 'ckDiscoveryMusicVol', 'ckConquestStreakPops', 'ckDiscoveryStreakPops', 'ckConquestLongFlips', 'ckDiscoveryLongFlips', 'ckConquestPointPops', 'ckDiscoveryPointPops',
      'ckConqOneTapV1', 'ckConqSbStyle', 'ckDiscSbStyle', 'ckDiscoveryDifficulty', 'ckDiscoveryStartSaul',
      'ckPortalLbWelcome', 'ckEpicJourneyState'];   /* 23 Dec 2026 (Luke t1329u): Game Dashboard leaderboard welcome state, saved to the account (newest change wins); needs the worker STATE_KEYS update */
    /* 20 Dec 2026: Before or After high score, best streak and games played, saved to the account (higher wins). localStorage stays the local cache. */
    var BOAX = ['ckBeforeAfterHighScore', 'ckBeforeAfterBestStreak', 'ckBeforeAfterGames'];
    /* 20 Dec 2026: Tap in Order high score, best streak and games played, saved to the account (higher wins). */
    var TIOX = ['ckTapInOrderHighScore', 'ckTapInOrderBestStreak', 'ckTapInOrderGames'];
    /* 20 Dec 2026: Falling Cards high score, best streak, games played and unlocked difficulty (1..3), saved to the account (higher wins). */
    /* 22 Dec 2026 (Luke t1102u): Falling Cards levels {maxLevel 1..4, perfectFast}; merged so the higher maxLevel wins and perfectFast stays true once earned. ckFallingCardsUnlocked carries the same maxLevel (1..4). */
    var FCX = ['ckFallingCardsHighScore', 'ckFallingCardsBestStreak', 'ckFallingCardsGames', 'ckFallingCardsUnlocked', 'ckFallingCardsProgress'];
    /* 21 Dec 2026 (Luke t1060u): Timeline Rush high score, best streak, games played (higher wins) and Time Trial best times for Easy and Hard in ms (lower wins), saved to the account. */
    var TRX = ['ckTimelineRushHighScore', 'ckTimelineRushBestStreak', 'ckTimelineRushGames', 'ckTimelineRushTTBestEasy', 'ckTimelineRushTTBestHard', 'ckTimelineRushTTBestBySize', 'ckBeforeAfterBestStreakByMode', 'ckTapInOrderBestStreakByMode', 'ckFallingCardsBestStreakByMode', 'ckTimelineRushBestStreakByMode', 'ckFallingCardsHard', 'ckPeriodBlitzHighScore', 'ckPeriodBlitzBestStreak', 'ckPeriodBlitzGames', 'ckBoaTimedUnlocked', 'ckTioCleanFreeHands', 'ckTioTimedUnlocked', 'ckTrFreeClears', 'ckTrTimedUnlocked', 'ckTrTimedClears', 'ckTrTimeTrialUnlocked'];   /* 22 Dec 2026 (Luke pt1101u): Period Blitz high score, best streak and games played, saved to the account (higher wins) */ /* 21 Dec 2026 (Luke t1063u): best streak per difficulty and mode, each entry higher wins */
    var ALLX = MEMX.concat(DEVX, BOAX, TIOX, FCX, TRX), isMem = {}; MEMX.forEach(function (k) { isMem[k] = 1; });
    var OBJMAX = { ckConquestModeBestStreaks: 1, ckConquestModeBests: 1, ckDiscoveryRowBests: 1, ckConquestRowBests: 1, ckBeforeAfterBestStreakByMode: 1, ckTapInOrderBestStreakByMode: 1, ckFallingCardsBestStreakByMode: 1, ckTimelineRushBestStreakByMode: 1 };
    var NUMMAX = { ckDiscoveryBestPoints: 1, ckConquestBestPoints: 1, ckBeforeAfterHighScore: 1, ckBeforeAfterBestStreak: 1, ckBeforeAfterGames: 1, ckTapInOrderHighScore: 1, ckTapInOrderBestStreak: 1, ckTapInOrderGames: 1, ckFallingCardsHighScore: 1, ckFallingCardsBestStreak: 1, ckFallingCardsGames: 1, ckFallingCardsUnlocked: 1, ckTimelineRushHighScore: 1, ckTimelineRushBestStreak: 1, ckTimelineRushGames: 1, ckPeriodBlitzHighScore: 1, ckPeriodBlitzBestStreak: 1, ckPeriodBlitzGames: 1 }, NUMMIN = { ckTimelineRushTTBestEasy: 1, ckTimelineRushTTBestHard: 1 }, SEEN = { ckDiscoverySeen: 1, ckConquestSeen: 1 }, STRUG = { ckDiscoveryStruggle: 1, ckConquestStruggle: 1 };
    var TKEY = 'ckAcctStateT';
    var noWrite = !!window.ckConquestDemo || /[?&]test=1\b/.test(location.search);
    function raw(k) { try { return g0.call(ls, k); } catch (e) { return null; } }
    function cur(k) { if (isMem[k]) return get(k); return raw(k); }
    function put(k, v) { if (isMem[k]) { mem[k] = v; return; } try { s0.call(ls, k, v); } catch (e) {} }
    function times() { try { return JSON.parse(raw(TKEY) || '{}') || {}; } catch (e) { return {}; } }
    function setTime(k, t) { try { var o = times(); o[k] = t; s0.call(ls, TKEY, JSON.stringify(o)); } catch (e) {} }
    var pj = function (v) { try { var o = JSON.parse(v); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } };
    var pn = function (v) { var n = +v; return isFinite(n) && n > 0 ? n : 0; };
    function merge(k, lv, lt, a) {   /* a = account {v,t}; returns the merged string, or null to keep local */
      if (!a || typeof a.v !== 'string') return null;
      if (lv == null) return a.v;
      if (NUMMAX[k]) return String(Math.max(pn(lv), pn(a.v)));
      if (NUMMIN[k]) { var p1 = pn(lv), p2 = pn(a.v); return String(p1 && p2 ? Math.min(p1, p2) : (p1 || p2)); }
      if (OBJMAX[k]) { var x = pj(lv) || {}, y = pj(a.v) || {}, o = {}; Object.keys(x).concat(Object.keys(y)).forEach(function (f) { o[f] = Math.max(pn(x[f]), pn(y[f])); }); return JSON.stringify(o); }
      if (SEEN[k]) { var sx = pj(lv) || {}, sy = pj(a.v) || {}, ids = []; (Array.isArray(sx.ids) ? sx.ids : []).concat(Array.isArray(sy.ids) ? sy.ids : []).forEach(function (i) { if (ids.indexOf(i) < 0) ids.push(i); }); return JSON.stringify({ v: 1, ids: ids }); }
      if (STRUG[k]) { var gx = pj(lv) || {}, gy = pj(a.v) || {}, m = {}; Object.keys(gy).forEach(function (f) { m[f] = gy[f]; }); Object.keys(gx).forEach(function (f) { var p = gx[f] || {}, q = m[f] || {}; var e = {}; for (var z in q) e[z] = q[z]; for (var w in p) e[w] = p[w]; e.miss = Math.max(pn(p.miss), pn(q.miss)); if (p.flagged || q.flagged) e.flagged = true; m[f] = e; }); return JSON.stringify(m); }
      if (HARDK[k]) return JSON.stringify(mergeHard(pj(lv), pj(a.v)));   /* 21 Dec 2026 (Luke t1079u): Falling Cards hard cards, per card the newest change wins, so a cleared card stays cleared */
      if (k === 'ckTimelineRushTTBestBySize') return JSON.stringify(mergeTTSize(pj(lv), pj(a.v)));   /* 23 Dec 2026: Time Trial best per Easy/Hard and size {easy_13: ms, ...}; per entry the lower time wins */
      if (k === 'ckEpicJourneyState') { return JSON.stringify(mergeJourney(pj(lv), pj(a.v))); }
      if (k === 'ckFallingCardsProgress') { var fx = pj(lv) || {}, fy = pj(a.v) || {}, ml = Math.max(1, pn(fx.maxLevel), pn(fy.maxLevel), (fx.perfectFast === true || fy.perfectFast === true) ? 4 : 1); return JSON.stringify({ maxLevel: Math.min(4, ml), perfectFast: ml >= 4 }); }
      return (a.t || 0) > (lt || 0) || !(lt > 0) ? a.v : null;   /* settings, mode times: newest change wins; a local value never changed on this device yields to the account */
    }
    var HARDK = { ckFallingCardsHard: 1 };
    function mergeTTSize(x, y) {   /* 23 Dec 2026: lower positive time wins per easy_13..hard_52; _migrated stays once set; if the two copies come from different account-reset generations (_resetAt), only the newer generation's copy is kept, so a device that missed a reset cannot bring old bests back */
      x = x || {}; y = y || {}; var rx = +x._resetAt || 0, ry = +y._resetAt || 0;
      if (rx !== ry) { var w = ry > rx ? y : x, c = {}; for (var g in w) c[g] = w[g]; return c; }
      var o = {}; ['easy_13', 'easy_26', 'easy_52', 'hard_13', 'hard_26', 'hard_52'].forEach(function (f) { var p1 = pn(x[f]), p2 = pn(y[f]), v = p1 && p2 ? Math.min(p1, p2) : (p1 || p2); if (v) o[f] = v; });
      if (x._migrated || y._migrated) o._migrated = 1;
      if (x._resetAt != null || y._resetAt != null) o._resetAt = Math.max(rx, ry);
      return o; }

    function uniqArr(a, b) {
      var out = [], seen = {};
      (Array.isArray(a) ? a : []).concat(Array.isArray(b) ? b : []).forEach(function (v) {
        var s = String(v);
        if (!seen[s]) { seen[s] = 1; out.push(v); }
      });
      return out;
    }
    function sanitizeJourney(o) {
      o = (o && typeof o === 'object') ? o : {};
      var placed = Array.isArray(o.placedIds) ? o.placedIds.slice() : (Array.isArray(o.revealedIds) ? o.revealedIds.slice() : []);
      var pm = (o.pendingMilestone && typeof o.pendingMilestone === 'object' && o.pendingMilestone.id) ? {
        id: String(o.pendingMilestone.id),
        cardId: o.pendingMilestone.cardId ? String(o.pendingMilestone.cardId) : null,
        completed: !!o.pendingMilestone.completed
      } : null;
      return {
        v: 3,
        replayEpoch: Math.max(0, Math.floor(+o.replayEpoch || 0)),
        placedIds: uniqArr(placed, []),
        lastPlacedId: o.lastPlacedId ? String(o.lastPlacedId) : null,
        journalIds: uniqArr(o.journalIds, []),
        journalShown: !!o.journalShown,
        journalTutSeen: !!o.journalTutSeen,
        termHandDismissed: !!o.termHandDismissed,
        discIntroSeen: !!o.discIntroSeen,
        celebratedMilestones: uniqArr(o.celebratedMilestones, []),
        celebratedSeals: uniqArr(o.celebratedSeals, []),
        seenConstellations: uniqArr(o.seenConstellations, []),
        pendingMilestone: pm
      };
    }
    function mergeJourney(local, remote) {
      var l = typeof local === 'string' ? pj(local) : local;
      var r = typeof remote === 'string' ? pj(remote) : remote;
      if (!l && !r) return sanitizeJourney({});
      if (!l) return sanitizeJourney(r);
      if (!r) return sanitizeJourney(l);
      var sl = sanitizeJourney(l), sr = sanitizeJourney(r);
      if (sr.replayEpoch > sl.replayEpoch) return sr;
      if (sl.replayEpoch > sr.replayEpoch) return sl;
      var celM = uniqArr(sl.celebratedMilestones, sr.celebratedMilestones);
      var pm = sl.pendingMilestone || sr.pendingMilestone || null;
      if (pm && celM.indexOf(pm.id) >= 0) pm = null;
      return {
        v: 3,
        replayEpoch: sl.replayEpoch,
        placedIds: uniqArr(sl.placedIds, sr.placedIds),
        lastPlacedId: sl.lastPlacedId || sr.lastPlacedId || null,
        journalIds: uniqArr(sl.journalIds, sr.journalIds),
        journalShown: !!(sl.journalShown || sr.journalShown),
        journalTutSeen: !!(sl.journalTutSeen || sr.journalTutSeen),
        termHandDismissed: !!(sl.termHandDismissed || sr.termHandDismissed),
        discIntroSeen: !!(sl.discIntroSeen || sr.discIntroSeen),
        celebratedMilestones: celM,
        celebratedSeals: uniqArr(sl.celebratedSeals, sr.celebratedSeals),
        seenConstellations: uniqArr(sl.seenConstellations, sr.seenConstellations),
        pendingMilestone: pm
      };
    }

    function mergeHard(x, y) { x = x || {}; y = y || {}; var o = {}, f; function e(v) { return Array.isArray(v) ? [v[0] ? 1 : 0, +v[1] || 0] : [v ? 1 : 0, 0]; } for (f in y) if (f.length < 40) o[f] = e(y[f]); for (f in x) { if (f.length >= 40) continue; var p = e(x[f]); if (!o[f] || p[1] >= o[f][1]) o[f] = p; } return o; }
    var pulled = false, sDirty = false, sT = 0, applying = false, pushed = '';
    /* 22 Dec 2026 (Luke t1279u-t1282u: clean start as a new player, without clearing the phone's browser data).
       Server-driven reset: when the account's state_json carries _resetAt (epoch ms, set on the server when the account was wiped) that is newer than
       this browser's ckResetAt, every cached game stat / score / streak / unlock key this browser holds is deleted BEFORE the account copy is merged in,
       and ckResetAt is set to that _resetAt so it happens once per device (each device clears itself the next time it loads).
       Kept: the login (ckAcctV1, ckAccessV1), the username (ckPlayerName) and the sound/music/display/difficulty settings.
       The page never writes _resetAt; the server keeps it across later saves. */
    var RKEY = 'ckResetAt';
    var KEEPSET = { ckEnduranceMute: 1, ckConquestMuteAll: 1, ckDiscoveryMuteAll: 1, ckConquestVolume: 1, ckDiscoveryVolume: 1, ckConquestMusic: 1, ckDiscoveryMusic: 1, ckConquestMusicVol: 1, ckDiscoveryMusicVol: 1, ckConquestStreakPops: 1, ckDiscoveryStreakPops: 1, ckConquestLongFlips: 1, ckDiscoveryLongFlips: 1, ckConquestPointPops: 1, ckDiscoveryPointPops: 1, ckConqOneTapV1: 1, ckConqSbStyle: 1, ckDiscSbStyle: 1, ckDiscoveryDifficulty: 1, ckDiscoveryStartSaul: 1 };
    function serverReset(st) {
      try {
        if (!st || typeof st !== 'object') return false;
        var r = Number(st._resetAt); if (!(r > 0)) return false;
        var lr = Number(g0.call(ls, RKEY) || 0) || 0; if (!(r > lr)) return false;
        clearTimeout(sT); clearTimeout(pushT);   /* drop any upload already scheduled */
        var PRESERVE = { ckAcctV1: 1, ckAccessV1: 1, ckPlayerName: 1, ckResetAt: 1, ckAcctStateT: 1, ckEpicJourneyMuted: 1 };
        var WIPE_RX = /^ck.*(Tut|Intro|Onboard|Guide|Welcome|Hint|Tour|Step0|_fc_seen|PendingMs|PreviewReset|JourneyReturn|Unlocked|HighScore|BestSkill|BestPoints|Games|RowBests|Struggle|TimingLog|Seen|Streak|Cleared|Progress|Hard|TimeTrial|Timed|FreeClears|CleanFree)/i;
        var del = ALLX.filter(function (k) { return !KEEPSET[k] && !PRESERVE[k]; });
        try {
          for (var i = 0; i < ls.length; i++) {
            var k = k0.call(ls, i);
            if (!k || KEEPSET[k] || PRESERVE[k]) continue;
            if ((RX.test(k) || WIPE_RX.test(k)) && del.indexOf(k) < 0) del.push(k);
          }
        } catch (e) {}
        /* device copies only: the memory-only Discovery/Conquest keys were already filled from THIS server answer (fresh) just before, so memory is left alone */
      del.forEach(function (k) { try { r0.call(ls, k); } catch (e) {} });
        try { var tm = times(), nt = {}; Object.keys(tm).forEach(function (k) { if (KEEPSET[k]) nt[k] = tm[k]; }); s0.call(ls, TKEY, JSON.stringify(nt)); } catch (e) {}
        s0.call(ls, RKEY, String(r));
        return true;
      } catch (e) { return false; }
    }
    function applyAccount(st) {
      if (!st || typeof st !== 'object') return;
      serverReset(st);
      var tm = times(); applying = true;
      ALLX.forEach(function (k) { var a = st[k]; if (!a) return; var mv = merge(k, cur(k), tm[k], a); if (mv != null && mv !== cur(k)) put(k, mv); if (a.t) setTime(k, Math.max(tm[k] || 0, a.t)); });
      applying = false;
    }
    function snapshot() { var tm = times(), o = {}, n = 0; ALLX.forEach(function (k) { var v = cur(k); if (v == null) return; o[k] = { v: String(v), t: tm[k] || 0 }; n++; }); return n ? o : null; }
    function pushState(keep) {
      clearTimeout(sT); if (noWrite || !pulled || !sDirty) return; var t = tok(); if (!t) return;
      var st = snapshot(); sDirty = false; if (!st) return; var js = JSON.stringify(st); if (js === pushed) return; pushed = js;
      try { window.fetch(API + '/progress?cs=2', { method: 'PUT', headers: { Authorization: 'Bearer ' + t.access, 'Content-Type': 'application/json' }, body: JSON.stringify({ state: st }), keepalive: !!keep }).catch(function () { sDirty = true; }); } catch (e) {}
    }
    function changed(k) { if (applying || noWrite) return; setTime(k, Date.now()); if (!tok()) return; sDirty = true; clearTimeout(sT); sT = setTimeout(function () { pushState(false); }, 1000); }
    /* watch writes to these keys (the game code keeps using localStorage as before) */
    var ps = P.setItem, pr = P.removeItem;
    P.setItem = function (k, v) { var r = ps.apply(this, arguments); try { if (this === ls && ALLX.indexOf(String(k)) >= 0) changed(String(k)); } catch (e) {} return r; };
    P.removeItem = function (k) { return pr.apply(this, arguments); };
    window.addEventListener('pagehide', function () { pushState(true); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) pushState(true); });
    /* initial pull: the blocking GET already done above put the account progress in memory; do one more blocking GET only if signed in, so settings are right before the game reads them */
    function initial() {
      var t = tok(); if (!t || (!t.device && t.exp && Date.now() > t.exp) || navigator.onLine === false) return;
      try { var x = new XMLHttpRequest(); x.open('GET', API + '/progress?cs=2', false); x.setRequestHeader('Authorization', 'Bearer ' + t.access); x.send(null);
        if (x.status === 200) { var p = JSON.parse(x.responseText); applyAccount(p.state); pulled = true; if (!noWrite) { sDirty = true; setTimeout(function () { pushState(false); }, 1500); } } } catch (e) {}
    }
    initial();
    var late0 = window.ckStore.late;
    window.ckStore.late = function (p) { var r = late0(p); try { if (p && !pulled) { applyAccount(p.state); pulled = true; } } catch (e) {} return r; };
    window.ckStore.stateReady = function () { return pulled; };
    window.ckStore.mergeJourney = mergeJourney;
  })();
})();
