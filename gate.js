/* Chronicles of the Kingdom web game: login gate (Luke t615u/t617u, 30 Nov 2026).
   Loaded first in <head> on every game page except /discovery-demo/ (the free demo) and the login page itself.
   Client-side only: the files on GitHub Pages are still fetchable, but the server API already needs a login.
   Session check = GET /progress with the stored token (one refresh try). 200 = in. 401/403 = clear the token and go to the login page. Offline/5xx = stay locked with a Retry button. */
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
  st.textContent = 'html.ckg-wait body{visibility:hidden!important}#ckgate{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:#F4E8CB;color:#551309;font:19px/1.4 "EB Garamond",Georgia,serif;text-align:center;padding:16px;box-sizing:border-box;visibility:visible}#ckgate .b{max-width:380px;border:2px solid #E9D29E;outline:2px solid #551309;border-radius:14px;padding:24px 20px}#ckgate button{font:inherit;font-weight:600;background:#551309;color:#F4E8CB;border:0;border-radius:8px;min-height:46px;padding:0 28px;margin-top:12px;cursor:pointer}';
  document.documentElement.appendChild(st);
  document.documentElement.classList.add('ckg-wait');
  var t = tok();
  if (!t) { toHub(); return; }
  function save(n, old) { var v = { access: n.access_token, refresh: n.refresh_token || old.refresh, exp: Date.now() + (n.expires_in || 14400) * 1000 - 60000 }; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} return v; }
  function refresh(old) {
    return fetch(WIX + '/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: CLIENT_ID, grantType: 'refresh_token', refreshToken: old.refresh }) })
      .then(function (r) { if (!r.ok) throw new Error('refresh'); return r.json(); }).then(function (n) { return save(n, old); });
  }
  function check(cur, retried) {
    return fetch(API + '/progress', { headers: { Authorization: 'Bearer ' + cur.access } }).then(function (r) {
      if (r.status === 200) return 'ok';
      if (r.status === 401 || r.status === 403) { if (!retried && cur.refresh) return refresh(cur).then(function (n) { return check(n, true); }, function () { return 'bad'; }); return 'bad'; }
      return 'down';
    }).catch(function () { return 'down'; });
  }
  function down() {
    var d = document.createElement('div'); d.id = 'ckgate';
    d.innerHTML = '<div class="b"><b>We could not check your login.</b><br>Check your connection and try again.<br><button type="button" id="ckg-retry">Try again</button></div>';
    document.documentElement.appendChild(d); d.querySelector('#ckg-retry').onclick = function () { location.reload(); };
  }
  check(t, false).then(function (res) {
    if (res === 'ok') {
      document.documentElement.classList.remove('ckg-wait');
      setInterval(function () { if (!tok()) toHub(); }, 1500);   /* logged out from the cog: back to the login page */
    } else if (res === 'bad') {
      try { localStorage.removeItem(KEY); localStorage.removeItem(ACCESS); } catch (e) {}
      toHub();
    } else down();
  });
})();
