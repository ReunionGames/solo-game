/* Discovery inside the Epic Journey (Luke t1536u, t1537u, t1538u, 23 Dec 2026). PREVIEW ONLY, not on main.
   Active only when the Epic Journey opens this page as ../discovery/?journey=1 inside its frame.
   Standalone Discovery (no ?journey=1, or not framed) is untouched: nothing below runs or changes the DOM. */
(function () {
  'use strict';
  var framed = false;
  try { framed = window.parent !== window; } catch (e) { framed = true; }
  var flagged = /[?&]journey=1(?:&|$)/.test(location.search);
  if (!flagged || !framed) return;
  window.__ckJourneyMode = 1;
  document.documentElement.classList.add('ck-journey');

  var FIRST_CARDS = 7;   /* up to and including the 7th card in the collection, no Play again: tapping returns to the journey */
  var STARTERS = ['1-2', '4-3'];   /* the Epic Journey's two opening cards */
  function collectionCount() {
    var set = {};
    STARTERS.forEach(function (id) { set[id] = 1; });
    try {
      var raw = JSON.parse(localStorage.getItem('ckDiscoveryUnlocked') || 'null');
      if (raw && raw.v === 1 && Array.isArray(raw.ids)) raw.ids.forEach(function (id) { if (typeof id === 'string' && id) set[id] = 1; });
    } catch (e) {}
    return Object.keys(set).length;
  }
  function earlyJourney() { return collectionCount() <= FIRST_CARDS; }

  var css = document.createElement('style');
  css.textContent =
    'html.ck-journey #ulock.shown.ck-jr-early .ulnote{color:#FFF6E3}' +
    'html.ck-journey .ck-jr-prompt{display:inline-block;padding:8px 16px;border-radius:999px;border:1.5px solid rgba(255,236,190,.75);background:rgba(40,18,10,.45);font-size:17px;letter-spacing:.02em;animation:ckJrPulse 2.2s ease-in-out infinite}' +
    '@keyframes ckJrPulse{0%,100%{opacity:.72}50%{opacity:1}}' +
    'html.ck-journey #ckMsOv.ck-jr-early #ckMsCont,html.ck-journey #ckMsOv.ck-jr-early #ckMsPlay{display:none!important}' +
    'html.ck-journey .ck-jr-back{display:inline-block;margin-top:10px;padding:9px 18px;border-radius:8px;border:2px solid #c9a24a;background:#551309;color:#f4e8cb;font:inherit;font-weight:700;cursor:pointer}' +
    /* Luke t1553u (24 Dec 2026): journey-mode reveal spins and settles on the red description side. */
    'html.ck-journey #ulock.ck-jr-red .ulcard{animation:none!important}' +
    'html.ck-journey #ulock.ck-jr-red .ulq{animation:none!important;transition:opacity .16s linear}' +
    'html.ck-journey #ulock.ck-jr-red.ck-jr-going .ulq{opacity:0}' +
    'html.ck-journey #ulock.ck-jr-red .ulreal{animation:none!important;opacity:0!important}' +
    /* The glow layer holds a still clone of the mystery front; hide that picture (keep its gold drop-shadow glow) so it never shows through the turning card. */
    'html.ck-journey #ulock.ck-jr-red .ulglow img{opacity:0}' +
    'html.ck-journey #ulock .ck-jr-3d{position:absolute;inset:0;z-index:3;perspective:1200px;pointer-events:none}' +
    /* Solid card-shaped backing behind the turning card, so the board card underneath never shows through while it is edge-on. */
    'html.ck-journey #ulock .ck-jr-3d::before{content:"";position:absolute;inset:0;border-radius:var(--card-rx,5%)/var(--card-ry,4%);background:#2a140c}' +
    'html.ck-journey #ulock .ck-jr-turn{position:absolute;inset:0;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;will-change:transform}' +
    'html.ck-journey #ulock .ck-jr-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}' +
    'html.ck-journey #ulock .ck-jr-face img{display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 5px #8a4b00) drop-shadow(0 0 16px #F2B81C)}' +
    'html.ck-journey #ulock .ck-jr-face.ck-jr-desc{transform:rotateY(180deg)}' +
    'html.ck-journey #ulock .ck-jr-turn.ck-jr-spin{animation:ckJrSpinRed 1.7s cubic-bezier(.2,.62,.25,1) forwards}' +
    'html.ck-journey #ulock .ck-jr-turn.ck-jr-settled{transform:rotateY(900deg)}' +
    '@keyframes ckJrSpinRed{0%{transform:rotateY(0deg)}100%{transform:rotateY(900deg)}}' +
    'html.ck-journey #ulock.ck-jr-spinning .ulnote{visibility:hidden}' +
    '@media (prefers-reduced-motion:reduce){html.ck-journey #ulock .ck-jr-turn.ck-jr-spin{animation:none;transform:rotateY(900deg)}}';
  document.head.appendChild(css);

  var returned = false;
  function currentCardId() {
    var c = window.__disc && window.__disc.unlockCard;
    return c && c.id ? c.id : null;
  }
  function returnToJourney(cardId) {
    if (returned) return;
    returned = true;
    try { window.parent.postMessage({ type: 'cotk-journey-return', cardId: cardId || null }, '*'); } catch (e) {}
  }

  var setNote = function () {
    var s = document.getElementById('ulock');
    if (!s || s.hidden || !s.classList.contains('shown')) return;
    var note = s.querySelector('.ulnote');
    if (!note) return;
    if (earlyJourney()) {
      s.classList.add('ck-jr-early');
      if (!note.querySelector('.ck-jr-prompt')) note.innerHTML = '<span class="ck-jr-prompt">Tap anywhere to place it on your journey</span>';
    } else {
      s.classList.remove('ck-jr-early');
    }
  }
  var ulock = document.getElementById('ulock');
  if (ulock) {
    const noteObs = new MutationObserver(function () { setNote(); });
    const noteOpt = { attributes: true, attributeFilter: ['class', 'hidden'] };
    noteObs.observe(ulock, noteOpt);
    /* Disconnect while writing: otherwise our own class/innerHTML writes re-trigger the observer forever and freeze the page. */
    setNote = (function (fn) { return function () { noteObs.disconnect(); try { fn(); } finally { noteObs.observe(ulock, noteOpt); } }; })(setNote);
  }

  /* Luke t1553u (24 Dec 2026): when the player taps the mystery card, it spins unhurriedly (2.5 turns, 1.7s, ease-out),
     glimpsing the mystery front (cards/mystery/...), and settles on the red description side (cards/back/...) face-up,
     so the player can read the new card's description for as long as they like before tapping to return. */
  var SPIN_MS = 1700;
  var reduced = false;
  try { reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function spinning() { var s = document.getElementById('ulock'); return !!(s && s.classList.contains('ck-jr-spinning')); }
  function faceImg(src, alt) { var i = new Image(); i.alt = alt || ''; i.decoding = 'async'; if (src) i.src = src; return i; }
  function buildSpinner(s, c, settled) {
    var hold = s.querySelector('.ulcard');
    if (!hold || hold.querySelector('.ck-jr-3d')) return;
    var wrap = document.createElement('div');
    wrap.className = 'ck-jr-3d';
    wrap.setAttribute('aria-hidden', 'true');
    var turn = document.createElement('div');
    turn.className = 'ck-jr-turn ' + (settled ? 'ck-jr-settled' : 'ck-jr-spin');
    var fm = document.createElement('div'); fm.className = 'ck-jr-face ck-jr-myst';
    fm.appendChild(faceImg((c && (c.reveal || c.front)) || '', ''));
    var fd = document.createElement('div'); fd.className = 'ck-jr-face ck-jr-desc';
    fd.appendChild(faceImg((c && c.back) || '', 'Your new card, description side'));
    turn.appendChild(fm); turn.appendChild(fd); wrap.appendChild(turn); hold.appendChild(wrap);
    return turn;
  }
  function settle(s, turn) {
    if (turn) { turn.classList.remove('ck-jr-spin'); turn.classList.add('ck-jr-settled'); }
    s.classList.remove('ck-jr-spinning');
    s.classList.add('ck-jr-settled');
    s.dataset.at = performance.now();   /* the 400ms tap guard now counts from the moment it settled */
    setNote();
  }
  function startSpin(s) {
    if (s.classList.contains('ck-jr-red')) return;
    var c = window.__disc && window.__disc.unlockCard;
    s.classList.add('ck-jr-red', 'ck-jr-going');
    var turn = buildSpinner(s, c, false);
    if (!turn) { s.classList.remove('ck-jr-red', 'ck-jr-going'); return; }
    if (reduced) { settle(s, turn); return; }
    s.classList.add('ck-jr-spinning');
    var done = false;
    var finish = function () { if (done) return; done = true; settle(s, turn); };
    turn.addEventListener('animationend', finish);
    setTimeout(finish, SPIN_MS + 400);   /* failsafe if animationend is skipped */
  }
  function restoreSettled(s) {
    /* The revealed card was rebuilt without a spin (e.g. Back from the Play again step): show the red description side. */
    if (!s.classList.contains('shown') || s.querySelector('.ck-jr-3d')) return;
    var c = (window.__disc && window.__disc.unlockCard) || null;
    s.classList.add('ck-jr-red', 'ck-jr-going', 'ck-jr-settled');
    buildSpinner(s, c, true);
  }
  if (ulock) {
    new MutationObserver(function () {
      if (ulock.hidden || ulock.classList.contains('pre')) {
        /* Reset for the next reveal: Discovery's hideUnlock only clears its own pre/spin/shown classes. */
        if (ulock.classList.contains('ck-jr-red')) ulock.classList.remove('ck-jr-red', 'ck-jr-going', 'ck-jr-spinning', 'ck-jr-settled');
        return;
      }
      if (ulock.classList.contains('spin') && !ulock.classList.contains('ck-jr-red')) { startSpin(ulock); return; }
      if (ulock.classList.contains('shown')) restoreSettled(ulock);
    }).observe(ulock, { attributes: true, attributeFilter: ['class', 'hidden'], childList: true, subtree: true });
  }

  /* Taps on the revealed card screen: in the first 7 cards, go straight back to the journey. */
  document.addEventListener('click', function (ev) {
    var s = document.getElementById('ulock');
    if (!s || s.hidden || !s.classList.contains('shown')) return;
    if (s.classList.contains('ck-jr-spinning')) { ev.stopPropagation(); ev.preventDefault(); return; }   /* let the spin finish first */
    if (!earlyJourney()) return;
    if (performance.now() - (+s.dataset.at || 0) < 400) return;
    ev.stopPropagation();
    ev.preventDefault();
    returnToJourney(currentCardId());
  }, true);
  document.addEventListener('keydown', function (ev) {
    if (!(ev.key === 'Enter' || ev.key === ' ')) return;
    var s = document.getElementById('ulock');
    if (!s || s.hidden || !s.classList.contains('shown') || !earlyJourney()) return;
    if (s.classList.contains('ck-jr-spinning')) { ev.stopPropagation(); ev.preventDefault(); return; }
    ev.stopPropagation();
    ev.preventDefault();
    returnToJourney(currentCardId());
  }, true);

  /* Discovery's own "New game unlocked" celebration: in the first 7 cards, no Play again / Try it now.
     The Epic Journey shows its own new-game moment after the card is flipped on the scroll. */
  new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType !== 1 || n.id !== 'ckMsOv') return;
        if (!earlyJourney()) {
          var back = document.createElement('button');
          back.type = 'button';
          back.className = 'ck-jr-back';
          back.textContent = 'Back to journey';
          back.onclick = function (ev) { ev.stopPropagation(); returnToJourney(currentCardId()); };
          (n.querySelector('.ms-card') || n).appendChild(back);
          return;
        }
        n.classList.add('ck-jr-early');
        var hint = document.createElement('p');
        hint.className = 'ck-jr-prompt';
        hint.textContent = 'Tap anywhere to place it on your journey';
        (n.querySelector('.ms-card') || n).appendChild(hint);
        n.addEventListener('click', function (ev) {
          ev.stopPropagation();
          ev.preventDefault();
          returnToJourney(currentCardId());
        }, true);
      });
    });
  }).observe(document.body, { childList: true });

  /* Missed run panel: add a clear way back to the journey (Have another go stays). */
  var end = document.getElementById('end');
  if (end) {
    new MutationObserver(function () {
      if (end.style.display === 'none' || !end.querySelector('#again')) return;
      if (end.querySelector('.ck-jr-back')) return;
      var back = document.createElement('button');
      back.type = 'button';
      back.className = 'ck-jr-back';
      back.textContent = 'Back to journey';
      back.onclick = function (ev) { ev.stopPropagation(); returnToJourney(null); };
      (end.querySelector('#again').parentNode || end).appendChild(back);
    }).observe(end, { attributes: true, childList: true, subtree: true, attributeFilter: ['style'] });
  }
})();
