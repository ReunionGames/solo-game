/* Chronicles of the Kingdom — Epic Journey Milestone Hook (Build Plan v5)
   Loaded by before-or-after, falling-cards, tap-in-order, timeline-rush.
   Active ONLY when ?journey=1&milestone=<id> is present (framed or unframed). */
(function () {
  'use strict';
  var qs = new URLSearchParams(location.search);
  if (qs.get('journey') !== '1') return;
  var milestoneId = qs.get('milestone');
  if (!milestoneId) return;
  var cardId = qs.get('card') || null;
  var framed = false;
  try { framed = window.parent !== window; } catch (e) { framed = true; }

  window.__ckJourneyMilestone = {
    active: true,
    id: milestoneId,
    cardId: cardId,
    framed: framed,
    attempts: 0,
    completed: false
  };

  if (milestoneId === 'timelineRush') {
    var PROTECTED = {
      ckTimelineRushSize: 1,
      ckTimelineRushSizeTest: 1,
      ckTimelineRushMode: 1,
      ckTimelineRushClock: 1,
      ckTimelineRushDiff: 1
    };
    try {
      var origSet = Storage.prototype.setItem;
      var origRem = Storage.prototype.removeItem;
      Storage.prototype.setItem = function (k, v) {
        if (this === window.localStorage && PROTECTED[String(k)]) return;
        return origSet.apply(this, arguments);
      };
      Storage.prototype.removeItem = function (k) {
        if (this === window.localStorage && PROTECTED[String(k)]) return;
        return origRem.apply(this, arguments);
      };
    } catch (e) {}
  }

  if (framed) {
    try { window.parent.postMessage({ type: 'cotk-milestone-ready', id: milestoneId }, location.origin); } catch (e) {}
  }

  var style = document.createElement('style');
  style.textContent =
    '.ck-jm-overlay { position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center; background: rgba(14, 7, 4, 0.86); padding: 20px; }' +
    '.ck-jm-overlay[hidden] { display: none !important; }' +
    '.ck-jm-card { max-width: 360px; width: 100%; padding: 22px 20px; border-radius: 14px; background: #20110a; border: 1.5px solid rgba(218, 184, 118, 0.65); color: #f6ead4; text-align: center; font-family: "EB Garamond", Georgia, serif; box-shadow: 0 18px 44px rgba(0, 0, 0, 0.72); }' +
    '.ck-jm-title { margin: 0 0 8px; font-family: "Cinzel", Georgia, serif; font-size: 1.2rem; color: #f6dfa6; }' +
    '.ck-jm-copy { margin: 0 0 16px; font-size: 1rem; line-height: 1.45; color: rgba(244, 232, 206, 0.9); }' +
    '.ck-jm-actions { display: flex; flex-direction: column; gap: 10px; }' +
    '.ck-jm-pri { min-height: 44px; padding: 10px 18px; border-radius: 999px; border: 1.5px solid #f2d27a; background: linear-gradient(180deg, #e5b34f, #9c6618); color: #1b0d06; font-family: "Cinzel", Georgia, serif; font-weight: 700; font-size: 0.9rem; cursor: pointer; }' +
    '.ck-jm-sec { min-height: 44px; padding: 8px 16px; border-radius: 999px; border: 1px solid rgba(218, 184, 118, 0.45); background: transparent; color: #f2d27a; font-family: "EB Garamond", Georgia, serif; font-size: 0.95rem; cursor: pointer; }' +
    'html.ck-jm-active #again { display: none !important; }';
  document.head.appendChild(style);
  document.documentElement.classList.add('ck-jm-active');

  var returned = false;
  function returnToJourney(opts) {
    if (returned) return;
    returned = true;
    opts = opts || {};
    var payload = {
      kind: 'milestone',
      id: milestoneId,
      cardId: cardId,
      completed: !!opts.completed,
      escaped: !!opts.escaped,
      at: Date.now()
    };
    try { localStorage.setItem('ckEpicJourneyReturn', JSON.stringify(payload)); } catch (e) {}
    if (framed) {
      try { window.parent.postMessage({ type: 'cotk-journey-return', payload: payload }, location.origin); } catch (e) {}
    } else {
      window.location.href = '../epic-journey/';
    }
  }

  function ensureOverlay() {
    var ov = document.getElementById('ckJmOverlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'ckJmOverlay';
    ov.className = 'ck-jm-overlay';
    ov.hidden = true;
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML =
      '<div class="ck-jm-card">' +
        '<h2 class="ck-jm-title" id="ckJmTitle"></h2>' +
        '<p class="ck-jm-copy" id="ckJmCopy"></p>' +
        '<div class="ck-jm-actions" id="ckJmActions"></div>' +
      '</div>';
    document.body.appendChild(ov);
    return ov;
  }

  function showCompletionPanel(title, copy) {
    window.__ckJourneyMilestone.completed = true;
    var again = document.getElementById('again');
    if (again) again.hidden = true;
    var ov = ensureOverlay();
    ov.querySelector('#ckJmTitle').textContent = title || 'Milestone Complete';
    ov.querySelector('#ckJmCopy').textContent = copy || 'Your next card is ready on the Epic Journey.';
    var actions = ov.querySelector('#ckJmActions');
    actions.innerHTML = '';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ck-jm-pri';
    btn.id = 'ckJmBackBtn';
    btn.textContent = 'Back to the Journey';
    btn.addEventListener('click', function () { returnToJourney({ completed: true, escaped: false }); });
    actions.appendChild(btn);
    ov.hidden = false;
  }

  function showRetryOrEscapePanel(title, copy, onRetry) {
    window.__ckJourneyMilestone.attempts += 1;
    var attempt = window.__ckJourneyMilestone.attempts;
    var again = document.getElementById('again');
    if (again) again.hidden = true;
    var ov = ensureOverlay();
    ov.querySelector('#ckJmTitle').textContent = title || 'Have another go';
    ov.querySelector('#ckJmCopy').textContent = copy || 'Give it one more try — or head back to the Journey whenever you like.';
    var actions = ov.querySelector('#ckJmActions');
    actions.innerHTML = '';

    var retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'ck-jm-pri';
    retryBtn.id = 'ckJmRetryBtn';
    retryBtn.textContent = 'Have another go';
    retryBtn.addEventListener('click', function () {
      ov.hidden = true;
      if (typeof onRetry === 'function') onRetry();
    });
    actions.appendChild(retryBtn);

    if (attempt >= 2) {
      var escBtn = document.createElement('button');
      escBtn.type = 'button';
      escBtn.className = 'ck-jm-sec';
      escBtn.id = 'ckJmEscapeBtn';
      escBtn.textContent = 'Back to the Journey';
      escBtn.addEventListener('click', function () { returnToJourney({ completed: false, escaped: true }); });
      actions.appendChild(escBtn);
    }
    ov.hidden = false;
  }

  var boaAnswers = 0;
  var fcCatches = 0;

  window.ckJourneyMilestone = {
    id: milestoneId,
    cardId: cardId,
    isActive: function () { return true; },
    onBeforeAfterAnswer: function () {
      if (milestoneId !== 'beforeAfter') return false;
      boaAnswers += 1;
      if (boaAnswers >= 5) {
        showCompletionPanel('Before or After Complete', 'You placed 5 events in Before or After — your next card is ready on the Journey.');
        return true;
      }
      return false;
    },
    onPeriodCatchHit: function () {
      if (milestoneId !== 'periodCatch') return false;
      fcCatches += 1;
      if (fcCatches >= 5) {
        showCompletionPanel('Period Catch Complete', 'Five events caught — your next card is ready on the Journey.');
        return true;
      }
      return false;
    },
    onPeriodCatchLivesOut: function (onRetry) {
      if (milestoneId !== 'periodCatch') return false;
      fcCatches = 0;
      showRetryOrEscapePanel('Out of Lives', 'Catch 5 events in their matching period — or return to the Journey.', onRetry);
      return true;
    },
    onTimelineSortHand: function (wasClean, onRetry) {
      if (milestoneId !== 'timelineSort') return false;
      if (wasClean) {
        showCompletionPanel('Timeline Sort Complete', 'Clean 3-card hand — your next card is ready on the Journey.');
        return true;
      }
      showRetryOrEscapePanel('Almost There', 'Clear a clean 3-card hand to complete the round.', onRetry);
      return true;
    },
    onTimelineRushFinish: function (deckCleared) {
      if (milestoneId !== 'timelineRush') return false;
      showCompletionPanel('Timeline Rush Complete', 'Your 13-card Timeline Rush run is done — your next card is ready on the Journey.');
      return true;
    },
    returnToJourney: returnToJourney
  };
})();
