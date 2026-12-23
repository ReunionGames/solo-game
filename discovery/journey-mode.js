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
    'html.ck-journey .ck-jr-back{display:inline-block;margin-top:10px;padding:9px 18px;border-radius:8px;border:2px solid #c9a24a;background:#551309;color:#f4e8cb;font:inherit;font-weight:700;cursor:pointer}';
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

  /* Taps on the revealed card screen: in the first 7 cards, go straight back to the journey. */
  document.addEventListener('click', function (ev) {
    var s = document.getElementById('ulock');
    if (!s || s.hidden || !s.classList.contains('shown')) return;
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
