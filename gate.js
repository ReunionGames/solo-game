/* Chronicles of the Kingdom web game: login gate (Luke t615u/t617u, 30 Nov 2026).
   Loaded first in <head> on every game page except /discovery-demo/ (the free demo) and the login page itself.
   Client-side only: the files on GitHub Pages are still fetchable, but the server API already needs a login.
   Session = Wix member token in localStorage (ckAcctV1). Access token lasts 4 h; the refresh token (365 days, rotated on each use) renews it silently: on load when expired, on a 401, and in the background before expiry (Luke t618u: stay logged in until sign-out).
   4 Dec 2026 (Luke t664u/t665u): also keeps the Discovery cards on the player's ACCOUNT. On every gated page load it merges the server's cards with this browser's (nobody loses cards), then reloads once if the account had cards this browser lacked. window.ckSync.discoveryRun() saves progress at the end of a Discovery run and asks the server to record a perfect run, which is what opens Conquest.
   8 Dec 2026 (Luke t744u): the device keeps no progress any more. progress-store.js (loaded before this file) holds cards and scores in memory, filled from the server; the merge below is then a no-op on an up-to-date page.
   Only a refresh token Wix itself rejects (400/401/403) logs the user out. Offline, 429 or 5xx never clear anything: the page shows a Try again button instead. */
(function () {
  'use strict';
  window.__ckGate = 1;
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
  var API = 'https://cotk-game-api.chronicles-kingdom.workers.dev', WIX = 'https://www.wixapis.com', CLIENT_ID = '95edbd75-02d8-4d6e-b9a4-d587bf5d1298';
  var KEY = 'ckAcctV1', ACCESS = 'ckAccessV1', HUB = '/solo-game/auth-spike/';
  if (window.name === 'ckLogin' && /[#&](code|error)=/.test(location.hash)) return;   /* login popup coming back: the page's own login code handles it */
  /* 19 Dec 2026 (Luke 17:22: stays logged in at first, only drops after a few hours): one refresh at a time per page.
     gate.js and the page's own account code (Conquest) can both ask Wix to renew an expired login on the same load. Wix refresh
     tokens are single-use, so the second request with the same refresh token is refused, and that refusal could log the player out.
     Every refresh POST goes through here: they run one after another, and a request whose refresh token was already swapped for a
     newer saved login gets that saved login back without asking Wix again. Callers keep their own rules for logging out. */
  (function () {
    var f0 = window.fetch; if (!f0 || window.__ckRefreshGate) return; window.__ckRefreshGate = 1;
    var chain = Promise.resolve(), swaps = {};   /* swaps: refresh token sent -> access token saved in its place */
    function read() { try { var t = JSON.parse(localStorage.getItem(KEY)); return t && t.access ? t : null; } catch (e) { return null; } }
    function reply(t) { var left = Math.max(60, Math.round(((t.exp || (Date.now() + 14400000)) - Date.now()) / 1000) + 60); return new Response(JSON.stringify({ access_token: t.access, refresh_token: t.refresh, expires_in: left }), { status: 200, headers: { 'Content-Type': 'application/json' } }); }
    function newer(sent) { var cur = read(); if (!cur || !sent) return null; if (cur.refresh && cur.refresh !== sent) return cur; if (swaps[sent] && cur.access === swaps[sent]) return cur; return null; }
    function across(fn) { try { return (navigator.locks && navigator.locks.request) ? navigator.locks.request('ckAcctRefresh', fn) : fn(); } catch (e) { return fn(); } }
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      if (url.indexOf(WIX + '/oauth2/token') !== 0 || !init || typeof init.body !== 'string' || String(init.method || 'GET').toUpperCase() !== 'POST') return f0.apply(this, arguments);
      var b; try { b = JSON.parse(init.body); } catch (e) { return f0.apply(this, arguments); }
      if (!b || b.grantType !== 'refresh_token') return f0.apply(this, arguments);
      var sent = b.refreshToken, self = this, args = arguments;
      var job = chain.then(function () {
        return across(function () {
          var n = newer(sent); if (n) return reply(n);
          return f0.apply(self, args).then(function (r) {
            if (r.ok) return r.clone().json().then(function (j) { if (j && j.access_token) { swaps[sent] = j.access_token; try { var nv = { access: j.access_token, refresh: j.refresh_token || sent, exp: Date.now() + (j.expires_in || 14400) * 1000 - 60000 }; var pv = read(); if (pv && pv.device) nv.device = pv.device; localStorage.setItem(KEY, JSON.stringify(nv)); } catch (e) {} } return r; }, function () { return r; });   /* saved here, before the next queued refresh checks storage */
            if (r.status === 400 || r.status === 401 || r.status === 403) { var n2 = newer(sent); if (n2) return reply(n2); }   /* another tab renewed it first */
            return r;
          });
        });
      });
      chain = job.then(function () {}, function () {});
      return job;
    };
  })();
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function tok() { try { var t = JSON.parse(ls(KEY)); return t && t.access ? t : null; } catch (e) { return null; } }
  function toHub() { location.replace(HUB + '?next=' + encodeURIComponent(location.pathname + location.search)); }
  var st = document.createElement('style'); st.id = 'ckg-style';
  st.textContent = 'html.ckg-wait body{visibility:hidden!important}#ckgate{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483647;display:flex;align-items:flex-start;justify-content:center;background:#F4E8CB;color:#551309;font:19px/1.4 "EB Garamond",Georgia,serif;text-align:center;padding:clamp(24px,6vh,48px) 16px 16px;box-sizing:border-box;overflow:auto;visibility:visible}#ckgate .b{max-width:380px;border:2px solid #E9D29E;outline:2px solid #551309;border-radius:14px;padding:24px 20px}#ckgate button{font:inherit;font-weight:600;background:#551309;color:#F4E8CB;border:0;border-radius:8px;min-height:46px;padding:0 28px;margin-top:12px;cursor:pointer}';
  document.documentElement.appendChild(st);
  document.documentElement.classList.add('ckg-wait');
  function gateStart() {   /* 22 Dec 2026: if the login is being restored from the Wix page's copy, wait for it before sending the player to the login page */
  var t = tok();
  if (!t && /\/conquest\/?$/.test(location.pathname) && /[?&]demo=1\b/.test(location.search)) { document.documentElement.classList.remove('ckg-wait'); return; }   /* 19 Dec 2026 (Luke t869u/t870u): the 13-card Conquest demo is open without logging in */
  if (!t) { toHub(); return; }
  function save(n, old) { var v = { access: n.access_token, refresh: n.refresh_token || old.refresh, exp: Date.now() + (n.expires_in || 14400) * 1000 - 60000 }; if (old && old.device) v.device = old.device; else { var pv = tok(); if (pv && pv.device) v.device = pv.device; } try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} return v; }
  function clearAll() { try { localStorage.removeItem(KEY); localStorage.removeItem(ACCESS); } catch (e) {} }
  function locked(fn) { return (navigator.locks && navigator.locks.request) ? navigator.locks.request('ckRefresh', fn) : fn(); }   /* one tab at a time: the refresh token rotates on use */
  /* -> {st:'ok',tok} | {st:'dead'} (Wix rejected the refresh token) | {st:'down'} (offline, 5xx, 429: keep the session) */
  function doRefresh(old) {
    return locked(function () {
      var cur = tok();
      if (cur && cur.refresh && old.refresh && cur.refresh !== old.refresh && cur.exp > Date.now()) return { st: 'ok', tok: cur };   /* another tab already renewed it */
      if (!old.refresh) return { st: 'dead' };
      return fetch(WIX + '/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: CLIENT_ID, grantType: 'refresh_token', refreshToken: old.refresh }) })
        .then(function (r) {
          if (r.ok) return r.json().then(function (n) { return { st: 'ok', tok: save(n, old) }; }, function () { return { st: 'down' }; });
          if (r.status === 400 || r.status === 401 || r.status === 403) { var c2 = tok(); return (c2 && c2.refresh && c2.refresh !== old.refresh) ? { st: 'ok', tok: c2 } : { st: 'dead' }; }
          return { st: 'down' };
        }, function () { return { st: 'down' }; });
    });
  }
  /* ---- account-level Discovery progress (4 Dec 2026) ---- */
  var lastProg = null, curAccess = null, DK = { cards: 'ckDiscoveryUnlocked', hs: 'ckDiscoveryHighScore', best: 'ckDiscoveryBestSkill', ms: 'ckDiscoveryBestSkillTime' };
  function jget(k) { try { return JSON.parse(ls(k)); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function better(s1, t1, s2, t2) { if (s1 !== s2) return s1 > s2; if (!t1) return false; return !t2 || t1 < t2; }
  function localDisc() { var c = jget(DK.cards), ids = (c && Array.isArray(c.ids)) ? c.ids.filter(function (x) { return typeof x === 'string'; }) : []; return { cards: ids, hs: +ls(DK.hs) || 0, best: +ls(DK.best) || 0, bestMs: +ls(DK.ms) || 0 }; }
  function setAccess(a) { if (a) lset(ACCESS, JSON.stringify({ conquest: !!a.conquest, free_web_game: !!a.free_web_game, invite: !!a.invite, t: Date.now() })); }
  function api(method, path, body, retried) {
    var cur = tok(); if (!cur) return Promise.reject(new Error('no session'));
    return fetch(API + path, { method: method, headers: { Authorization: 'Bearer ' + cur.access, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }).then(function (r) {
      if ((r.status === 401 || r.status === 403) && !retried) return doRefresh(cur).then(function (x) { if (x.st !== 'ok') throw new Error('expired'); return api(method, path, body, true); });
      return r.json().then(function (j) { if (!r.ok) throw new Error(j && j.error || r.status); return j; });
    });
  }
  /* merge the account's Discovery progress into this browser, and push anything the account lacks. Returns true when this browser gained something (the page then reloads once). */
  function syncDisc(p) {
    if (!p) return false;
    curAccess = p.access || null;   /* held in memory only: the game page (Conquest) compares the server's answer with its own cached copy, so the cache must not be touched here */
    var l = localDisc(), sv = p.discovery || { cards: [], hs: 0, best: 0, bestMs: 0 }, svCards = Array.isArray(sv.cards) ? sv.cards : [];
    var union = l.cards.slice(); svCards.forEach(function (id) { if (union.indexOf(id) < 0) union.push(id); });
    var changed = false;
    if (union.length > l.cards.length) { lset(DK.cards, JSON.stringify({ v: 1, ids: union })); changed = true; }
    if (sv.best && better(sv.best, sv.bestMs, l.best, l.bestMs)) { lset(DK.best, String(sv.best)); lset(DK.ms, String(sv.bestMs || 0)); changed = true; }
    if ((sv.hs || 0) > l.hs) { lset(DK.hs, String(sv.hs)); changed = true; }
    var push = l.cards.some(function (id) { return svCards.indexOf(id) < 0; }) || l.hs > (sv.hs || 0) || (l.best && better(l.best, l.bestMs, sv.best || 0, sv.bestMs || 0));
    if (push) api('PUT', '/progress', { discovery: { cards: union, hs: Math.max(l.hs, sv.hs || 0), best: l.best, bestMs: l.bestMs } }).catch(function () {});
    return changed;
  }
  /* called by Discovery when a run ends. info = { owned: [ids], allOwned, qualifies, log: [{id,ok,dealtMs}], runMs, input }.
     Saves progress to the account; when the run was a full run with all 52 cards owned and no mistakes, asks the server to record it. Resolves { earned } or null. */
  window.ckSync = {
    access: function () { return curAccess || jget(ACCESS); },
    discoveryRun: function (info) {
      if (!tok() || !info) return Promise.resolve(null);
      var l = localDisc(), cards = l.cards.slice();
      if (info.allOwned && Array.isArray(info.owned)) info.owned.forEach(function (id) { if (cards.indexOf(id) < 0) cards.push(id); });
      return api('PUT', '/progress', { discovery: { cards: cards, hs: l.hs, best: l.best, bestMs: l.bestMs } }).then(function (p) {
        curAccess = p.access || curAccess; setAccess(p.access);
        if (!info.qualifies) return { earned: !!(p.access && p.access.conquest) };
        return api('POST', '/discovery/perfect', { log: info.log, runMs: Math.round(info.runMs || 0), input: info.input === 'touch' ? 'touch' : 'mouse' }).then(function (j) { curAccess = j.access || curAccess; setAccess(j.access); return { earned: !!j.earned, reason: j.reason || null }; });
      }).catch(function () { return null; });
    }
  };
  function check(cur, retried) {
    return fetch(API + '/progress', { headers: { Authorization: 'Bearer ' + cur.access } }).then(function (r) {
      if (r.status === 200) return r.json().then(function (j) { lastProg = j; return 'ok'; }, function () { return 'ok'; });
      if (r.status === 401 || r.status === 403) {
        if (retried) return 'down';   /* 20 Dec 2026 SPI-100: a brand-new token still refused by the game server is not Wix rejecting the login: keep the saved login, show Try again */
        return doRefresh(cur).then(function (x) { return x.st === 'ok' ? check(x.tok, true) : (x.st === 'dead' ? 'bad' : 'down'); });
      }
      return 'down';
    }).catch(function () { return 'down'; });
  }
  function down() {
    var d = document.createElement('div'); d.id = 'ckgate';
    d.innerHTML = '<div class="b"><b>We could not check your login.</b><br>Check your connection and try again. You are still logged in.<br><button type="button" id="ckg-retry">Try again</button></div>';
    document.documentElement.appendChild(d); d.querySelector('#ckg-retry').onclick = function () { location.reload(); };
  }
  /* keep the session alive: renew in the background before the access token runs out, and when the tab comes back */
  function keep() {
    var c = tok(); if (!c) { toHub(); return; }
    if (c.exp && c.exp - Date.now() < 600000) doRefresh(c).then(function (x) { if (x.st === 'dead') { /* 21 Dec 2026 Luke t1065u: never log out unless the player logs out */ } });
  }
  var soon = t.exp && Date.now() > t.exp - 120000;
  (soon ? doRefresh(t) : Promise.resolve({ st: 'ok', tok: t })).then(function (x) {
    if (x.st === 'dead') return (t.device ? check(t, false) : 'down');
    if (x.st === 'down') return (t.exp && Date.now() > t.exp) ? 'down' : check(t, false);
    return check(x.tok, false);
  }).then(function (res) {
    if (res === 'ok') {
      /* 8 Dec 2026 (Luke t744u): progress lives on the account only (progress-store.js). No valid token at load = nothing was loaded yet: fill from the server's answer and reload once. */
      try { if (window.ckStore && lastProg && window.ckStore.late(lastProg)) { if (!sessionStorage.getItem('ckStoreLate')) { sessionStorage.setItem('ckStoreLate', '1'); location.reload(); return; } } else sessionStorage.removeItem('ckStoreLate'); } catch (e) {}
      var gained = false; try { gained = syncDisc(lastProg); } catch (e) {}
      var SYNCFLAG = 'ckDiscSync', doneBefore = null; try { doneBefore = sessionStorage.getItem(SYNCFLAG); } catch (e) {}
      if (gained && !doneBefore) { try { sessionStorage.setItem(SYNCFLAG, '1'); } catch (e) {} location.reload(); return; }   /* the account had cards this browser lacked: reload once so the game starts with them */
      try { sessionStorage.removeItem(SYNCFLAG); } catch (e) {}
      document.documentElement.classList.remove('ckg-wait');
      setInterval(function () { if (!tok()) toHub(); }, 1500);   /* signed out from the cog (or another tab): back to the login page */
      setInterval(keep, 300000);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) keep(); });
    } else if (res === 'bad') { if (t.device) down(); else down(); }
    else down();
  });
  }
  var brg = window.__ckAuthBridge;
  if (brg && brg.pending) brg.ready.then(gateStart, gateStart); else gateStart();
})();
