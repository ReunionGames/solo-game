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
  if (/\/conquest\/?$/.test(location.pathname) && /[?&]demo=1\b/.test(location.search)) window.ckConquestDemo = 1;   /* 19 Dec 2026 (Luke t869u/t870u): 13-card Conquest demo, never writes progress to the account */
  var API = 'https://cotk-game-api.chronicles-kingdom.workers.dev', TOKKEY = 'ckAcctV1';
  var RX = /^ck(Discovery|Conquest)(Unlocked|HighScore|BestSkill|BestSkillTime|BestPoints|Games|RowBests|Struggle|TimingLog|Seen|EnduranceUnlocked)$/;
  var SYNCED = /^ck(Discovery|Conquest)(Unlocked|HighScore|BestSkill|BestSkillTime|Games)$/;   /* Games = play count, kept on the account since 14 Dec 2026 (Luke pt832u) */
  var ls = null; try { ls = window.localStorage; void ls.length; } catch (e) { return; }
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
    var t = tok(); if (!t || (t.exp && Date.now() > t.exp) || navigator.onLine === false) return;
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
})();
