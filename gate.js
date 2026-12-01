/* Chronicles of the Kingdom web game: login gate (Luke t615u/t617u, 30 Nov 2026).
   Loaded first in <head> on every game page except /discovery-demo/ (the free demo) and the login page itself.
   Client-side only: the files on GitHub Pages are still fetchable, but the server API already needs a login.
   Session = Wix member token in localStorage (ckAcctV1). Access token lasts 4 h; the refresh token (365 days, rotated on each use) renews it silently: on load when expired, on a 401, and in the background before expiry (Luke t618u: stay logged in until sign-out).
   Only a refresh token Wix itself rejects (400/401/403) logs the user out. Offline, 429 or 5xx never clear anything: the page shows a Try again button instead. */
(function () {
  'use strict';
  window.__ckGate = 1;
  var API = 'https://cotk-game-api.chronicles-kingdom.workers.dev', WIX = 'https://www.wixapis.com', CLIENT_ID = '95edbd75-02d8-4d6e-b9a4-d587bf5d1298';
  var KEY = 'ckAcctV1', ACCESS = 'ckAccessV1', HUB = '/solo-game/auth-spike/';
  if (window.name === 'ckLogin' && /[#&](code|error)=/.test(location.hash)) return;   /* login popup coming back: the page's own login code handles it */
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function tok() { try { var t = JSON.parse(ls(KEY)); return t && t.access ? t : null; } catch (e) { return null; } }
  function toHub() { location.replace(HUB + '?next=' + encodeURIComponent(location.pathname + location.search)); }
  var st = document.createElement('style'); st.id = 'ckg-style';
  st.textContent = 'html.ckg-wait body{visibility:hidden!important}#ckgate{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483647;display:flex;align-items:flex-start;justify-content:center;background:#F4E8CB;color:#551309;font:19px/1.4 "EB Garamond",Georgia,serif;text-align:center;padding:clamp(24px,6vh,48px) 16px 16px;box-sizing:border-box;overflow:auto;visibility:visible}#ckgate .b{max-width:380px;border:2px solid #E9D29E;outline:2px solid #551309;border-radius:14px;padding:24px 20px}#ckgate button{font:inherit;font-weight:600;background:#551309;color:#F4E8CB;border:0;border-radius:8px;min-height:46px;padding:0 28px;margin-top:12px;cursor:pointer}';
  document.documentElement.appendChild(st);
  document.documentElement.classList.add('ckg-wait');
  var t = tok();
  if (!t) { toHub(); return; }
  function save(n, old) { var v = { access: n.access_token, refresh: n.refresh_token || old.refresh, exp: Date.now() + (n.expires_in || 14400) * 1000 - 60000 }; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} return v; }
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
  function check(cur, retried) {
    return fetch(API + '/progress', { headers: { Authorization: 'Bearer ' + cur.access } }).then(function (r) {
      if (r.status === 200) return 'ok';
      if (r.status === 401 || r.status === 403) {
        if (retried) return 'bad';   /* a brand-new token was still refused */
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
    if (c.exp && c.exp - Date.now() < 600000) doRefresh(c).then(function (x) { if (x.st === 'dead') { clearAll(); toHub(); } });
  }
  var soon = t.exp && Date.now() > t.exp - 120000;
  (soon ? doRefresh(t) : Promise.resolve({ st: 'ok', tok: t })).then(function (x) {
    if (x.st === 'dead') return 'bad';
    if (x.st === 'down') return (t.exp && Date.now() > t.exp) ? 'down' : check(t, false);
    return check(x.tok, false);
  }).then(function (res) {
    if (res === 'ok') {
      document.documentElement.classList.remove('ckg-wait');
      setInterval(function () { if (!tok()) toHub(); }, 1500);   /* signed out from the cog (or another tab): back to the login page */
      setInterval(keep, 300000);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) keep(); });
    } else if (res === 'bad') { clearAll(); toHub(); }
    else down();
  });
})();
