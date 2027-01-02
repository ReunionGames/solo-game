/* Discovery inside the Epic Journey (Build Plan v5).
   Active when ?journey=1 is present (framed or unframed).
   "Play again" is ALWAYS hidden in journey mode; labels say "Back to the Journey";
   postMessage uses location.origin; writes ckEpicJourneyReturn for idempotent fallback. */
(function () {
  'use strict';
  var flagged = /[?&]journey=1(?:&|$)/.test(location.search);
  if (!flagged) return;
  var framed = false;
  try { framed = window.parent !== window; } catch (e) { framed = true; }
  window.__ckJourneyMode = 1;
  document.documentElement.classList.add('ck-journey');

  var css = document.createElement('style');
  css.textContent =
    'html.ck-journey #again, html.ck-journey #pastep, html.ck-journey #ckMsCont, html.ck-journey #ckMsPlay, html.ck-journey .play-again-btn { display: none !important; }' +
    'html.ck-journey #ulock.shown .ulnote { color: #FFF6E3; }' +
    'html.ck-journey .ck-jr-prompt { display: inline-block; padding: 10px 20px; border-radius: 999px; border: 1.5px solid #f2d27a; background: linear-gradient(180deg, #e5b34f, #9c6618); color: #1b0d06; font-weight: 700; font-size: 16px; cursor: pointer; }' +
    'html.ck-journey .ck-jr-back { display: inline-block; margin-top: 10px; min-height: 44px; padding: 10px 20px; border-radius: 999px; border: 1.5px solid #f2d27a; background: linear-gradient(180deg, #e5b34f, #9c6618); color: #1b0d06; font: inherit; font-weight: 700; cursor: pointer; }';
  document.head.appendChild(css);

  var returned = false;
  var ctaNotified = false;

  function notifyCtaShown() {
    if (ctaNotified || !framed) return;
    ctaNotified = true;
    try { window.parent.postMessage({ type: 'cotk-journey-cta-shown' }, location.origin); } catch (e) {}
  }

  function returnToJourney(cardId) {
    if (returned) return;
    returned = true;
    var payload = {
      kind: 'discovery',
      id: 'discovery',
      cardId: cardId || (window.__disc && window.__disc.unlockCard && window.__disc.unlockCard.id) || null,
      completed: true,
      escaped: false,
      at: Date.now()
    };
    try { localStorage.setItem('ckEpicJourneyReturn', JSON.stringify(payload)); } catch (e) {}
    if (framed) {
      try { window.parent.postMessage({ type: 'cotk-journey-return', payload: payload, cardId: payload.cardId }, location.origin); } catch (e) {}
    } else {
      window.location.href = '../epic-journey/';
    }
  }

  function ensureReturnUi() {
    var again = document.getElementById('again');
    if (again) again.hidden = true;

    var ulock = document.getElementById('ulock');
    if (ulock && !ulock.hidden && ulock.classList.contains('shown')) {
      var note = ulock.querySelector('.ulnote');
      if (note && !note.querySelector('.ck-jr-prompt')) {
        note.innerHTML = '<button type="button" class="ck-jr-prompt" id="ckJrReturnBtn">Back to the Journey</button>';
        var btn = note.querySelector('#ckJrReturnBtn');
        if (btn) btn.addEventListener('click', function (e) { e.stopPropagation(); returnToJourney(); });
        notifyCtaShown();
      }
    }

    var endPanel = document.getElementById('end');
    if (endPanel && !endPanel.hidden && !endPanel.querySelector('.ck-jr-back')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ck-jr-back';
      b.textContent = 'Back to the Journey';
      b.addEventListener('click', function () { returnToJourney(); });
      endPanel.appendChild(b);
      notifyCtaShown();
    }
  }

  window.addEventListener('DOMContentLoaded', function () {
    ensureReturnUi();
    var obs = new MutationObserver(function () { ensureReturnUi(); });
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  });

  window.ckDiscoveryJourney = {
    returnToJourney: returnToJourney,
    notifyCtaShown: notifyCtaShown
  };
})();
