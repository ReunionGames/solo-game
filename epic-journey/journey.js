/* ==========================================================================
   Chronicles of the Kingdom — Standalone Epic Journey (journey.js)
   Implements the settled Workshop 3-6 + Luke t1415u design.
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.CK_EPIC_JOURNEY_DATA;
  if (!DATA) return;

  const UNLOCK_KEY = 'ckDiscoveryUnlocked';
  const JOURNEY_KEY = 'ckEpicJourneyState';
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

  const CARD_BY_ID = new Map(DATA.CARDS.map(c => [c.id, c]));
  const TERM_BY_ID = new Map((DATA.DISCOVERY_TERMS || []).map(t => [t.id, t]));
  const DEMO_ORDER = Array.isArray(DATA.DEMO_REVEAL_ORDER) && DATA.DEMO_REVEAL_ORDER.length
    ? DATA.DEMO_REVEAL_ORDER
    : DATA.LANDMARK_ORDER;
  const TIP_X = 0.125;
  const TIP_Y = 0.867;
  const $ = sel => document.querySelector(sel);

  // Representative ancient lettering (Luke t1422u): Hebrew for OT (Periods 1-5), Greek for NT (Periods 6-7)
  const HEBREW_CHARS = 'אבגדהוזחטיכלמנסעפצקרשת';
  const GREEK_CHARS = 'αβγδεζηθικλμνξοπρστυφχψω';
  // Unlit preview lines are representative lettering masked from that period's own heading and intro (SPI-178),
  // never real verses borrowed from elsewhere.
  function ancientPreview(period) {
    const heading = ROMAN[period.num] + '. ' + period.name;
    const lead = period.introLead ? ' · ' + period.introLead : '';
    // Representative lettering only: drop Latin punctuation so no English marks sit among the ancient letters
    return toAncientMask(heading + lead, period.num).replace(/[.,;:!?'"()]/g, '');
  }

  function toAncientMask(text, periodNum) {
    const pool = periodNum <= 5 ? HEBREW_CHARS : GREEK_CHARS;
    let out = '';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (/[A-Za-z0-9]/.test(ch)) out += pool[(i * 7 + ch.charCodeAt(0)) % pool.length];
      else out += ch;
    }
    return out;
  }

  function morphAncientToEnglish(el, targetText, periodNum, durationMs) {
    if (!el) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = targetText;
      return;
    }
    const pool = periodNum <= 5 ? HEBREW_CHARS : GREEK_CHARS;
    el.classList.add('morphing-ancient');
    el.textContent = toAncientMask(targetText, periodNum);
    const start = performance.now();
    const len = targetText.length;
    function step(now) {
      const p = Math.min(1, (now - start) / durationMs);
      const resolved = Math.floor(p * len);
      let out = targetText.slice(0, resolved);
      for (let i = resolved; i < len; i++) {
        const ch = targetText[i];
        if (/[A-Za-z0-9]/.test(ch)) out += pool[(i * 5 + Math.floor(now / 90)) % pool.length];
        else out += ch;
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(step);
      else { el.textContent = targetText; el.classList.remove('morphing-ancient'); }
    }
    requestAnimationFrame(step);
  }

  // ---- Collection & Journey State ----
  function loadOwnedIds() {
    try {
      const raw = JSON.parse(localStorage.getItem(UNLOCK_KEY) || 'null');
      if (raw && raw.v === 1 && Array.isArray(raw.ids)) {
        return raw.ids.filter(id => CARD_BY_ID.has(id));
      }
    } catch (_) {}
    return [];
  }

  function saveOwnedIds(ids) {
    const uniq = Array.from(new Set(ids.filter(id => CARD_BY_ID.has(id))));
    try {
      localStorage.setItem(UNLOCK_KEY, JSON.stringify({ v: 1, ids: uniq }));
    } catch (_) {}
    return uniq;
  }

  function loadJourneyState(owned) {
    let st = null;
    try {
      const raw = JSON.parse(localStorage.getItem(JOURNEY_KEY) || 'null');
      if (raw && raw.v === 1) st = raw;
    } catch (_) {}
    if (!st) {
      // Returning player who already owns cards: show them already face up, skip two-card opening
      st = {
        v: 1,
        revealedIds: owned.slice(),
        discIntroSeen: owned.length >= 2,
        firstPlaySeen: {},
        savedTerms: [],
        journalShown: false,
        journalTutDone: false,
        termHandDone: false,
      };
      saveJourneyState(st);
    } else {
      st.revealedIds = (st.revealedIds || []).filter(id => CARD_BY_ID.has(id));
      st.firstPlaySeen = st.firstPlaySeen || {};
      st.savedTerms = Array.isArray(st.savedTerms) ? st.savedTerms.filter(id => TERM_BY_ID.has(id)) : [];
      st.journalShown = Boolean(st.journalShown && st.savedTerms.length > 0);
      st.journalTutDone = Boolean(st.journalTutDone);
      st.termHandDone = Boolean(st.termHandDone || st.savedTerms.length > 0);
    }
    return st;
  }

  function saveJourneyState(st) {
    try {
      localStorage.setItem(JOURNEY_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  let ownedIds = loadOwnedIds();
  let journeyState = loadJourneyState(ownedIds);

  let pendingEarnedCard = null;
  let pendingGameMilestone = null;
  let iframeObserver = null;
  let iframePollTimer = null;

  // ---- Audio (Own ancient scroll atmosphere + gentle SFX) ----
  let audioCtx = null;
  let musicOn = false;
  let musicTimer = null;
  let droneGain = null;
  let droneOscs = [];

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  const LYRE_NOTES = [293.66, 329.63, 349.23, 440.0, 493.88, 523.25, 587.33];

  function pluckLyre(freq, vol) {
    const ctx = ensureAudio();
    if (!ctx || !musicOn) return;
    try {
      const now = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now);
      o.stop(now + 2.3);
    } catch (_) {}
  }

  function startAmbientMusic() {
    if (musicOn) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    musicOn = true;
    $('#audioBtn').textContent = '♫';
    $('#audioBtn').setAttribute('aria-pressed', 'true');
    try {
      const now = ctx.currentTime;
      droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.0001, now);
      droneGain.gain.linearRampToValueAtTime(0.025, now + 1.4);
      droneGain.connect(ctx.destination);
      droneOscs = [146.83, 220.0].map(f => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now);
        o.connect(droneGain);
        o.start(now);
        return o;
      });
    } catch (_) {}
    let step = 0;
    const pattern = [0, 3, 2, 4, 1, 3, 5, 3];
    musicTimer = setInterval(() => {
      if (!musicOn) return;
      const n = LYRE_NOTES[pattern[step % pattern.length]];
      step++;
      pluckLyre(n, 0.032);
    }, 2400);
  }

  function stopAmbientMusic() {
    musicOn = false;
    $('#audioBtn').textContent = '♪';
    $('#audioBtn').setAttribute('aria-pressed', 'false');
    clearInterval(musicTimer);
    musicTimer = null;
    if (droneGain && audioCtx) {
      try {
        droneGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.4);
      } catch (_) {}
    }
    setTimeout(() => {
      droneOscs.forEach(o => { try { o.stop(); } catch (_) {} });
      droneOscs = [];
    }, 450);
  }

  function playSfx(kind) {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      if (kind === 'flip' || kind === 'lamp') {
        const freqs = kind === 'lamp' ? [293.66, 440.0, 587.33] : [392.0, 523.25];
        freqs.forEach((f, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(f, now + i * 0.07);
          g.gain.setValueAtTime(0.0001, now + i * 0.07);
          g.gain.linearRampToValueAtTime(0.08, now + i * 0.07 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.85);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(now + i * 0.07);
          o.stop(now + i * 0.07 + 0.9);
        });
      } else if (kind === 'padlock') {
        const o0 = ctx.createOscillator();
        const g0 = ctx.createGain();
        o0.type = 'triangle';
        o0.frequency.setValueAtTime(320, now);
        o0.frequency.exponentialRampToValueAtTime(130, now + 0.07);
        g0.gain.setValueAtTime(0.14, now);
        g0.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        o0.connect(g0);
        g0.connect(ctx.destination);
        o0.start(now);
        o0.stop(now + 0.1);
        [493.88, 622.25, 739.99, 987.77].forEach((f, i) => {
          const at = now + 0.1 + i * 0.075;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(f, at);
          g.gain.setValueAtTime(0.0001, at);
          g.gain.linearRampToValueAtTime(0.09, at + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, at + 0.65);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(at);
          o.stop(at + 0.7);
        });
      } else if (kind === 'miss') {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(190, now);
        o.frequency.exponentialRampToValueAtTime(125, now + 0.18);
        g.gain.setValueAtTime(0.09, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(now);
        o.stop(now + 0.24);
      }
    } catch (_) {}
  }

  $('#audioBtn').addEventListener('click', () => {
    if (musicOn) stopAmbientMusic();
    else startAmbientMusic();
  });

  // ---- Unlock Order Helpers ----
  function nextUnlockCard() {
    const ownedSet = new Set(ownedIds);
    for (const id of DATA.LANDMARK_ORDER) {
      if (!ownedSet.has(id)) return CARD_BY_ID.get(id);
    }
    for (const c of DATA.CARDS) {
      if (!ownedSet.has(c.id)) return c;
    }
    return null;
  }

  function gameMilestoneForCount(prevCount, newCount) {
    return DATA.GAME_MILESTONES.find(m => prevCount < m.cards && newCount >= m.cards) || null;
  }

  // A card unlocked in Discovery but not yet flipped on the scroll: face-down in its place, inviting a tap (Luke t1537u)
  function buildWaitingEntry(card, period, focus) {
    const entry = document.createElement('div');
    entry.className = 'entry waiting' + (focus ? ' focus-waiting' : '');
    entry.id = 'card-entry-' + card.id;
    entry.dataset.waiting = card.id;

    const flipWrap = document.createElement('div');
    flipWrap.className = 'card-flip-wrap face-down waiting-card';
    flipWrap.setAttribute('role', 'button');
    flipWrap.setAttribute('tabindex', '0');
    flipWrap.setAttribute('aria-label', 'Tap to flip your new card');
    flipWrap.innerHTML =
      '<div class="card-flipper">' +
        '<div class="card-face front-face"><img src="' + card.front + '" alt=""></div>' +
        '<div class="card-face back-face"><img src="' + card.back + '" alt="Your new card, face down"></div>' +
      '</div>';
    const flip = () => flipWaitingCard(card.id);
    flipWrap.addEventListener('click', flip);
    flipWrap.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
    });
    entry.appendChild(flipWrap);

    const body = document.createElement('div');
    body.className = 'entry-body';
    const hint = document.createElement('p');
    hint.className = 'waiting-hint';
    hint.textContent = 'Tap to flip your new card';
    body.appendChild(hint);
    const ancient = document.createElement('p');
    ancient.className = 'ancient-unlit waiting-ancient ' + (period.num <= 5 ? 'hebrew' : 'greek');
    ancient.setAttribute('aria-hidden', 'true');
    ancient.textContent = toAncientMask(card.title + ' ' + card.unpack, period.num).replace(/[.,;:!?'"()]/g, '');
    body.appendChild(ancient);
    entry.appendChild(body);
    return entry;
  }

  function scrollToEntry(cardId) {
    const el = document.getElementById('card-entry-' + cardId);
    if (!el) return;
    const shell = document.getElementById('scrollShell');
    const topbar = document.querySelector('.topbar');
    const clear = (topbar ? topbar.getBoundingClientRect().bottom : 51) + 14;
    const stretch = el.closest('.stretch') || el;
    // If the period heading is lit, bring the heading in; for a waiting card, centre the card itself in view.
    const anchor = el.classList.contains('waiting') ? el : stretch;
    let target = anchor.getBoundingClientRect().top - shell.getBoundingClientRect().top + shell.scrollTop - clear;
    if (el.classList.contains('waiting')) {
      target -= Math.max(0, (shell.clientHeight - clear - el.getBoundingClientRect().height) / 3);
    }
    shell.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
  }

  function waitingIds() {
    const revealedSet = new Set(journeyState.revealedIds);
    return ownedIds.filter(id => !revealedSet.has(id));
  }

  function showWaitingCard(cardId) {
    focusWaitingId = cardId || (waitingIds()[0] || null);
    renderScroll(null);
    if (focusWaitingId) scrollToEntry(focusWaitingId);
  }

  function flipWaitingCard(cardId) {
    if (!waitingIds().includes(cardId)) return;
    focusWaitingId = null;
    revealCardOnScroll(cardId);
    // Milestone game unlocked by this card: show the journey's new-game moment once the flip and light have played.
    setTimeout(() => {
      if (discOpen || scrollBusy) return;
      // Wait until every waiting card has been flipped before the new-game moment.
      if (waitingIds().length) return;
      const ms = milestoneQueue.shift();
      if (ms) {
        scrollBusy = true;
        openGameTransition(ms, CARD_BY_ID.get(cardId));
      }
    }, 2400);
  }

  // ---- Render the Dark Ancient Scroll ----
  let focusWaitingId = null;

  function renderScroll(justLitCardId) {
    const revealedSet = new Set(journeyState.revealedIds);
    const ownedSet = new Set(ownedIds);

    $('#collectionPill').textContent = ownedIds.length + ' / 52 cards';

    const wrap = $('#stretches');
    wrap.innerHTML = '';

    for (const period of DATA.PERIODS) {
      const periodCards = DATA.CARDS.filter(c => c.period === period.num);
      const revealedInPeriod = periodCards.filter(c => revealedSet.has(c.id));
      // Owned cards not yet flipped on the scroll wait face-down in their own place (Luke t1537u)
      const shownInPeriod = periodCards.filter(c => revealedSet.has(c.id) || ownedSet.has(c.id));
      const isLit = revealedInPeriod.length > 0;

      const sec = document.createElement('section');
      sec.className = 'stretch' + (isLit ? ' lit' : '');
      sec.dataset.period = String(period.num);
      if (justLitCardId && revealedInPeriod.some(c => c.id === justLitCardId)) {
        sec.classList.add('just-lit');
      }

      const node = document.createElement('div');
      node.className = 'stretch-node';
      node.setAttribute('aria-hidden', 'true');
      sec.appendChild(node);

      const head = document.createElement('div');
      head.className = 'stretch-head';
      const title = document.createElement('h2');
      title.className = 'stretch-title';
      const headingText = ROMAN[period.num] + '. ' + period.name;
      const justLitHere = isLit && sec.classList.contains('just-lit');
      if (!isLit || justLitHere) {
        // Unlit headings are written in ancient lettering (Hebrew OT, Greek NT) and morph to English when lit (Luke t1422u)
        title.classList.add('ancient-heading', period.num <= 5 ? 'hebrew' : 'greek');
        title.textContent = toAncientMask(headingText, period.num);
        title.setAttribute('aria-label', headingText);
      } else {
        title.textContent = headingText;
      }
      head.appendChild(title);

      if (isLit) {
        const cnt = document.createElement('span');
        cnt.className = 'stretch-count';
        cnt.textContent = revealedInPeriod.length + ' of ' + periodCards.length + ' events';
        head.appendChild(cnt);
      }
      sec.appendChild(head);

      const showGodsPlanTeaser = period.num === 1 && !ownedSet.has('1-1') && !revealedSet.has('1-1');

      if (!shownInPeriod.length && !showGodsPlanTeaser) {
        const ancient = document.createElement('p');
        ancient.className = 'ancient-unlit ' + (period.num <= 5 ? 'hebrew' : 'greek');
        ancient.setAttribute('aria-hidden', 'true');
        ancient.textContent = ancientPreview(period);
        sec.appendChild(ancient);
      } else {
        if (!isLit) {
          const ancient = document.createElement('p');
          ancient.className = 'ancient-unlit ' + (period.num <= 5 ? 'hebrew' : 'greek');
          ancient.setAttribute('aria-hidden', 'true');
          ancient.textContent = ancientPreview(period);
          sec.appendChild(ancient);
        }
        const list = document.createElement('div');
        list.className = 'stretch-cards';

        // Locked God's Plan (1-1) placeholder slot above Card 1 (1-2) — vanishes automatically once 1-1 is unlocked
        if (showGodsPlanTeaser) {
          const slot = document.createElement('div');
          slot.className = 'locked-slot';
          slot.id = 'locked-slot-1-1';
          slot.setAttribute('aria-label', "Locked slot: God's Plan");
          slot.innerHTML =
            '<div class="locked-slot-card" aria-hidden="true">' +
              '<span class="locked-slot-sigil">&#10022;</span>' +
              '<span class="locked-slot-num">1-1</span>' +
            '</div>' +
            '<div class="locked-slot-body">' +
              '<p class="locked-slot-kicker">Locked Event &middot; Before Creation</p>' +
              '<p class="locked-slot-teaser">' + esc(DATA.GODS_PLAN_TEASER || "What could possibly have come before Yahweh created everything?") + '</p>' +
            '</div>';
          list.appendChild(slot);
        }

        for (const card of shownInPeriod) {
          if (!revealedSet.has(card.id)) {
            list.appendChild(buildWaitingEntry(card, period, card.id === focusWaitingId));
            continue;
          }
          const isNew = card.id === justLitCardId;
          const entry = document.createElement('div');
          entry.className = 'entry' + (isNew ? ' featured' : '');
          entry.id = 'card-entry-' + card.id;
          entry.dataset.cardId = card.id;

          const flipWrap = document.createElement('div');
          flipWrap.className = 'card-flip-wrap' + (isNew ? ' face-down' : '');
          flipWrap.setAttribute('role', 'button');
          flipWrap.setAttribute('tabindex', '0');
          flipWrap.setAttribute('aria-label', 'Enlarge ' + card.title);
          flipWrap.innerHTML =
            '<div class="card-flipper">' +
              '<div class="card-face front-face"><img src="' + card.front + '" alt="' + esc(card.title) + '"></div>' +
              '<div class="card-face back-face"><img src="' + card.back + '" alt="' + esc(card.title) + ' card back"></div>' +
            '</div>';
          flipWrap.addEventListener('click', () => openZoom(card.front, card.title));
          flipWrap.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openZoom(card.front, card.title);
            }
          });
          entry.appendChild(flipWrap);

          const body = document.createElement('div');
          body.className = 'entry-body';
          const refText = card.bibleRef || card.verse;
          if (card.opener && card.p1) {
            let html =
              '<p class="entry-verse">' + esc(period.name + ' · ' + refText) + '</p>' +
              '<h3 class="entry-title">' + esc(card.title) + '</h3>' +
              '<p class="entry-opener">' + formatRichText(card.opener) + '</p>' +
              '<p class="entry-p">' + formatNarrativeParagraph(card.p1) + '</p>';
            if (card.p2) {
              html += '<p class="entry-p">' + formatNarrativeParagraph(card.p2) + '</p>';
            }
            if (card.closingBeat) {
              html +=
                '<hr class="entry-closing-rule" aria-hidden="true">' +
                '<p class="entry-closing">' + formatRichText(card.closingBeat) + '</p>';
            }
            body.innerHTML = html;
          } else {
            body.innerHTML =
              '<p class="entry-verse">' + esc(refText) + '</p>' +
              '<h3 class="entry-title">' + esc(card.title) + '</h3>' +
              '<p class="entry-unpack">' + esc(card.unpack) + '</p>';
          }
          entry.appendChild(body);
          list.appendChild(entry);

          if (isNew) {
            const titleEl = body.querySelector('.entry-title');
            if (titleEl) titleEl.textContent = toAncientMask(card.title, period.num);
            requestAnimationFrame(() => {
              setTimeout(() => {
                flipWrap.classList.remove('face-down');
                playSfx('lamp');
                morphAncientToEnglish(title, headingText, period.num, 900);
                const dropAncient = () => title.classList.remove('ancient-heading', 'hebrew', 'greek');
                if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) dropAncient();
                else setTimeout(dropAncient, 950);
                morphAncientToEnglish(titleEl, card.title, period.num, 700);
                scheduleTermHand();
              }, 140);
            });
          }
        }
        sec.appendChild(list);
      }
      wrap.appendChild(sec);
    }

    updateContinueDock(ownedSet, revealedSet);
    updatePreviewBar();
    renderJournalButton(false);
    scheduleTermHand();
  }

  function updateContinueDock(ownedSet, revealedSet) {
    const btn = $('#continueBtn');
    const hint = $('#dockHint');

    if (!revealedSet.has('1-2') && ownedIds.length < 2) {
      btn.textContent = 'Continue';
      hint.textContent = 'Light the first key event on the scroll';
      return;
    }
    if (!revealedSet.has('4-3') && ownedIds.length < 2) {
      btn.textContent = 'Continue';
      hint.textContent = 'Light the second key event on the scroll';
      return;
    }
    const unrevealed = ownedIds.find(id => !revealedSet.has(id));
    if (unrevealed) {
      btn.textContent = 'Find Your New Card';
      hint.textContent = 'Tap your face-down card on the scroll to flip it';
      return;
    }
    if (ownedIds.length >= 52) {
      btn.textContent = 'All 52 Events Lit';
      hint.textContent = 'Every card in your collection is illuminated on the scroll';
      return;
    }
    btn.textContent = 'Continue Journey';
    hint.textContent = 'Play Discovery to unlock the next card into your collection';
  }

  function revealCardOnScroll(cardId) {
    if (!ownedIds.includes(cardId)) {
      ownedIds = saveOwnedIds(ownedIds.concat([cardId]));
    }
    if (!journeyState.revealedIds.includes(cardId)) {
      journeyState.revealedIds.push(cardId);
      saveJourneyState(journeyState);
    }
    renderScroll(cardId);
    const el = document.getElementById('card-entry-' + cardId);
    if (el) {
      // Bring the newly lit period's heading in just under the top bar, so the heading is never
      // cut off on a phone now that the Continue dock takes its own space at the foot.
      const shell = document.getElementById('scrollShell');
      const stretch = el.closest('.stretch') || el;
      const topbar = document.querySelector('.topbar');
      const clear = (topbar ? topbar.getBoundingClientRect().bottom : 51) + 14;
      const target = stretch.getBoundingClientRect().top - shell.getBoundingClientRect().top + shell.scrollTop - clear;
      shell.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
    }
  }

  // ---- Continue Button Flow ----
  $('#continueBtn').addEventListener('click', () => {
    if (!musicOn) startAmbientMusic();
    const revealedSet = new Set(journeyState.revealedIds);

    if (!revealedSet.has('1-2') && ownedIds.length < 2) {
      revealCardOnScroll('1-2');
      return;
    }
    if (!revealedSet.has('4-3') && ownedIds.length < 2) {
      revealCardOnScroll('4-3');
      return;
    }
    const unrevealed = ownedIds.find(id => !revealedSet.has(id));
    if (unrevealed) {
      showWaitingCard(unrevealed);
      return;
    }
    if (ownedIds.length >= 52) return;

    if (!journeyState.discIntroSeen) {
      $('#discIntroOv').hidden = false;
    } else {
      openExistingDiscovery();
    }
  });

  $('#startDiscBtn').addEventListener('click', () => {
    journeyState.discIntroSeen = true;
    saveJourneyState(journeyState);
    $('#discIntroOv').hidden = true;
    openExistingDiscovery();
  });

  // ---- Existing Discovery game (Luke t1536u, 23 Dec 2026) ----
  // The custom Discovery mini-game built inside the journey was scrapped. Whenever the scroll goes to
  // Discovery gameplay it opens the existing Discovery game (../discovery/) unchanged, in a full-screen
  // host with a slim "Back to scroll" bar, the same way the milestone games open. Cards unlocked there are
  // saved by Discovery itself in ckDiscoveryUnlocked; the scroll picks them up when the player returns.
  const DISCOVERY_URL = '../discovery/?journey=1';
  let discOpen = false;
  let scrollBusy = false;          // a journey overlay (new game transition, first play, padlock) is showing
  let syncQueued = false;
  let pendingFocusId = null;
  let milestoneQueue = [];

  // Discovery's own one-time migrations treat a device with saved unlocked cards but no saved difficulty as an
  // old "Normal" player and add the other 11 promo cards. The journey saves its two starter cards itself, so
  // before Discovery opens for the first time, mark the device the way Discovery marks a new Easy player.
  function prepareDiscoveryDevice() {
    try {
      if (localStorage.getItem('ckDiscoveryDifficulty') === null) localStorage.setItem('ckDiscoveryDifficulty', 'easy');
      if (localStorage.getItem('ckDiscoveryStartSaul') === null) localStorage.setItem('ckDiscoveryStartSaul', '1');
    } catch (_) {}
  }

  function openExistingDiscovery() {
    if (musicOn) stopAmbientMusic();
    prepareDiscoveryDevice();
    discOpen = true;
    $('#discIframe').src = DISCOVERY_URL;
    $('#discHost').hidden = false;
  }

  function closeExistingDiscovery(focusId) {
    if (!discOpen) return;
    discOpen = false;
    $('#discHost').hidden = true;
    $('#discIframe').src = 'about:blank';
    syncFromDiscovery(true, focusId || null);
  }

  $('#discBackScroll').addEventListener('click', closeExistingDiscovery);

  // Collection count the way Discovery and the Game Portal count it: saved unlocked cards plus the two starters.
  function collectionCount(ids) {
    const set = new Set(ids);
    set.add('1-2');
    set.add('4-1');
    return set.size;
  }

  // Newly unlocked cards are NOT revealed automatically (Luke t1537u): they sit face-down in their place on the
  // scroll until the player taps them. Milestone game unlocks wait until the new card has been flipped.
  function syncFromDiscovery(fromClose, focusId) {
    const stored = loadOwnedIds();
    const before = ownedIds.slice();
    const beforeSet = new Set(before);
    const added = stored.filter(id => !beforeSet.has(id));
    const revealedSet = new Set(journeyState.revealedIds);
    const waitingBefore = before.filter(id => !revealedSet.has(id));
    // Focus / visibility / storage syncs with nothing new must not rebuild the scroll: a rebuild between
    // pointerdown and pointerup on the face-down card swallows the tap (the click never fires).
    if (!added.length && !fromClose) return;

    const prevCount = collectionCount(before);
    ownedIds = Array.from(new Set(before.concat(stored)));
    const newCount = collectionCount(ownedIds);
    const crossed = DATA.GAME_MILESTONES.filter(m => prevCount < m.cards && newCount >= m.cards);
    milestoneQueue = milestoneQueue.concat(crossed.filter(m => !milestoneQueue.includes(m)));

    if (discOpen || scrollBusy) {
      syncQueued = true;
      if (focusId) pendingFocusId = focusId;
      return;
    }
    syncQueued = false;
    const waiting = waitingIds();
    if (waiting.length) {
      const focus = (focusId && waiting.includes(focusId)) ? focusId : (pendingFocusId && waiting.includes(pendingFocusId) ? pendingFocusId : (added.length ? added[added.length - 1] : waiting[0]));
      pendingFocusId = null;
      showWaitingCard(focus);
      return;
    }
    pendingFocusId = null;
    if (fromClose || added.length) renderScroll(null);
    if (milestoneQueue.length) {
      const ms = milestoneQueue.shift();
      scrollBusy = true;
      openGameTransition(ms, ownedIds.length ? CARD_BY_ID.get(ownedIds[ownedIds.length - 1]) : null);
    }
  }

  function resumeAfterOverlay() {
    scrollBusy = false;
    if (syncQueued) { syncQueued = false; syncFromDiscovery(true); return; }
    if (!waitingIds().length && milestoneQueue.length) {
      const ms = milestoneQueue.shift();
      scrollBusy = true;
      openGameTransition(ms, ownedIds.length ? CARD_BY_ID.get(ownedIds[ownedIds.length - 1]) : null);
    }
  }

  window.addEventListener('message', e => {
    if (e.origin !== location.origin) return;
    const iframe = $('#discIframe');
    if (!iframe || e.source !== iframe.contentWindow) return;
    const d = e.data;
    if (!d || d.type !== 'cotk-journey-return') return;
    closeExistingDiscovery(typeof d.cardId === 'string' ? d.cardId : null);
  });

  window.addEventListener('storage', e => {
    if (e.key === UNLOCK_KEY || e.key === null) syncFromDiscovery(false);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncFromDiscovery(false);
  });
  window.addEventListener('pageshow', () => syncFromDiscovery(false));
  window.addEventListener('focus', () => { if (!discOpen) syncFromDiscovery(false); });

  // ---- Transition into Newly Unlocked Game ----
  function openGameTransition(gameMs, card) {
    pendingGameMilestone = gameMs;
    if (card) pendingEarnedCard = card;
    const ov = $('#gameTransOv');
    ov.style.backgroundImage = 'url("' + gameMs.bg + '")';
    $('#gameTransTitle').textContent = gameMs.title;
    $('#gameTransCopy').textContent = 'Welcome to ' + gameMs.settingName + '. Play one short Free Play now — your newly unlocked card is already in the deck.';
    if (card) {
      $('#transEdgeImg').src = card.reveal;
      $('#transEdgeCard').hidden = false;
    } else {
      $('#transEdgeCard').hidden = true;
    }
    ov.hidden = false;
  }

  $('#gameTransGoBtn').addEventListener('click', () => {
    $('#gameTransOv').hidden = true;
    if (pendingGameMilestone) launchNewGameFirstPlay(pendingGameMilestone);
  });

  // ---- Embedded Real Game First-Play Host ----
  function cleanupGameHost() {
    if (iframeObserver) {
      try { iframeObserver.disconnect(); } catch (_) {}
      iframeObserver = null;
    }
    clearInterval(iframePollTimer);
    iframePollTimer = null;
    $('#gameIframe').src = 'about:blank';
    $('#gameHost').hidden = true;
  }

  function launchNewGameFirstPlay(gameMs) {
    pendingGameMilestone = gameMs;
    if (musicOn) stopAmbientMusic();

    $('#gameHostLabel').innerHTML = '<span class="game-host-name">' + esc(gameMs.title) + '</span> <span class="game-host-mode">· First Play (Free Play)</span>';
    $('#finishFirstPlayBtn').hidden = false;
    $('#gameHost').hidden = false;

    const hasBuiltInTut = gameMs.id === 'beforeAfter' || gameMs.id === 'timelineSort';
    const showHowTo = !hasBuiltInTut && !journeyState.firstPlaySeen[gameMs.id];
    if (showHowTo) {
      $('#gameHowToText').textContent = gameMs.howTo;
      $('#gameHowToPill').hidden = false;
      journeyState.firstPlaySeen[gameMs.id] = true;
      saveJourneyState(journeyState);
    } else {
      $('#gameHowToPill').hidden = true;
    }

    const iframe = $('#gameIframe');
    iframe.onload = () => {
      try {
        const doc = iframe.contentDocument;
        if (!doc) return;

        // Embedded first play only: give the Before or After how-to more room inside its painted frame
        // so the two diagrams read larger on a phone (Lydia, 23 Dec 2026). The game's own files are unchanged.
        if (gameMs.id === 'beforeAfter' && !doc.getElementById('ejTutRoom')) {
          const st = doc.createElement('style');
          st.id = 'ejTutRoom';
          st.textContent =
            '#tutOv{padding:4px}' +
            '@media (max-width:699px),(orientation:portrait){' +
            '.tutpanel{gap:6px;padding:clamp(40px,11.5cqw,46px) clamp(24px,7cqw,30px) clamp(40px,11.5cqw,46px)}' +
            '.tutwin{gap:6px}' +
            '.tutlab{flex:0 0 62px;font-size:clamp(11px,3.2vw,14px)}' +
            '.tboard{width:min(58vw,240px)}' +
            '#tutHead{font-size:clamp(14px,4vw,19px)}' +
            '#tutGo{margin-bottom:0;min-height:44px}' +
            '}' +
            '@media (max-width:359px),(max-height:500px){' +
            '.tboard{width:min(52vw,200px)}' +
            '#tutHead{font-size:13.5px;padding-top:2px}' +
            '.tutlab{flex-basis:56px}' +
            '}';
          (doc.head || doc.documentElement).appendChild(st);
        }

        const autoStart = () => {
          const modeOv = doc.getElementById('modeOv');
          if (modeOv && !modeOv.hidden) {
            const freeBtn = doc.getElementById('togFree') || doc.getElementById('pickFree');
            if (freeBtn) freeBtn.click();
            const easyBtn = doc.getElementById('pickEasy');
            if (easyBtn) {
              easyBtn.click();
              return true;
            }
          }
          const modePick = doc.getElementById('modePick');
          if (modePick && !modePick.hidden) {
            const b13 = modePick.querySelector('button[data-n="13"], button');
            if (b13) { b13.click(); return true; }
          }
          return false;
        };

        autoStart();
        setTimeout(autoStart, 220);

        const checkEnded = () => {
          const endEl = doc.getElementById('end');
          if (!endEl) return false;
          const style = iframe.contentWindow.getComputedStyle(endEl);
          const visible = !endEl.hidden && style.display !== 'none' && style.visibility !== 'hidden';
          if (visible) {
            endEl.hidden = true;
            endEl.style.display = 'none';
            cleanupGameHost();
            openPadlockUnlock(gameMs);
            return true;
          }
          return false;
        };

        iframeObserver = new MutationObserver(() => checkEnded());
        iframeObserver.observe(doc.body, { attributes: true, subtree: true, attributeFilter: ['hidden', 'style', 'class'] });
        iframePollTimer = setInterval(checkEnded, 350);
      } catch (_) {}
    };

    iframe.src = gameMs.url;
  }

  $('#gameHowToClose').addEventListener('click', () => {
    $('#gameHowToPill').hidden = true;
  });

  $('#finishFirstPlayBtn').addEventListener('click', () => {
    const ms = pendingGameMilestone;
    cleanupGameHost();
    if (ms) openPadlockUnlock(ms);
    else { pendingGameMilestone = null; renderScroll(null); resumeAfterOverlay(); }
  });

  $('#stopFirstPlayBtn').addEventListener('click', () => {
    const ms = pendingGameMilestone;
    cleanupGameHost();
    pendingGameMilestone = null;
    renderScroll(null);
    resumeAfterOverlay();
  });

  // ---- Shaking Brass Padlock Unlock Animation ----
  function openPadlockUnlock(gameMs) {
    pendingGameMilestone = gameMs;
    const ov = $('#padlockOv');
    const stage = $('#padlockStage');
    ov.style.backgroundImage = 'url("' + gameMs.bg + '")';
    stage.classList.remove('shaking', 'unlocked');

    const emb = $('#padlockEmblem');
    if (gameMs.emblem) {
      emb.src = gameMs.emblem;
      emb.alt = gameMs.title + ' emblem';
      emb.hidden = false;
    } else {
      emb.hidden = true;
    }

    $('#padlockTitle').textContent = gameMs.title;
    $('#padlockCopy').textContent = gameMs.title + ' is now available anytime from the Game Portal.';
    ov.hidden = false;

    setTimeout(() => stage.classList.add('shaking'), 160);
    setTimeout(() => {
      stage.classList.remove('shaking');
      stage.classList.add('unlocked');
      playSfx('padlock');
    }, 820);
  }

  $('#padlockContinueBtn').addEventListener('click', () => {
    const ms = pendingGameMilestone;
    pendingGameMilestone = null;
    $('#padlockOv').hidden = true;

    renderScroll(null);
    resumeAfterOverlay();
  });

  // ---- Card Zoom ----
  function openZoom(src, alt) {
    $('#zoomImg').src = src;
    $('#zoomImg').alt = alt || '';
    $('#zoomOv').hidden = false;
  }
  $('#zoomOv').addEventListener('click', () => { $('#zoomOv').hidden = true; });

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }


  // ==========================================================================
  // v1 14-Card Narrative Formatting, Static-on-Scroll Popovers, Layered Journal,
  // One-Time Journal Tutorial, Looping Term Hand & Preview Controls
  // ==========================================================================

  function formatRichText(str) {
    let s = esc(str || '');
    // Genuine CSS small-caps wherever the locked text has "the Lᴏʀᴅ"
    s = s.replace(/the Lᴏʀᴅ/g, 'the <span class="small-caps">Lord</span>');
    // Inline italics such as *Adonai* / *Kyrios* in popover copy
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return s;
  }

  function formatNarrativeParagraph(str) {
    const saved = new Set(journeyState.savedTerms || []);
    const parts = String(str || '').split(/(\[\[[^\]]+\]\])/g);
    return parts.map(part => {
      const m = part.match(/^\[\[([^|\]]+)\|([^\]]+)\]\]$/);
      if (!m) return formatRichText(part);
      const termId = m[1];
      const label = m[2];
      const isSaved = saved.has(termId);
      return (
        '<button type="button" class="disc-term' + (isSaved ? ' is-saved' : '') + '" data-term="' + esc(termId) + '" aria-expanded="false">' +
          formatRichText(label) +
          '<span class="disc-ico" aria-hidden="true">i</span>' +
        '</button>'
      );
    }).join('');
  }

  // ---- Static-on-scroll Discovery Popover ----
  const discPopover = $('#discPopover');
  const discPopThread = $('#discPopThread');
  const discPopTitle = $('#discPopTitle');
  const discPopBody = $('#discPopBody');
  const discPopClose = $('#discPopClose');
  let activeTermBtn = null;
  let activeTermId = null;

  function renderQuotesHTML(quotes, cls) {
    return (quotes || []).map(q =>
      '<p class="' + cls + '"><em>' + formatRichText(q.text) + '</em> &mdash; <span class="' + cls + '-ref">' + esc(q.ref) + '</span></p>'
    ).join('');
  }

  function placePopover(btn) {
    if (!btn || !discPopover || discPopover.hidden) return;
    const sheet = $('#scrollSheet');
    if (!sheet) return;
    const sr = sheet.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    const pw = discPopover.offsetWidth || Math.min(360, sr.width - 24);
    const left = Math.max(12, Math.min(sr.width - pw - 12, (br.left - sr.left) + (br.width / 2) - (pw / 2)));
    const top = (br.bottom - sr.top) + 10;
    discPopover.style.left = Math.round(left) + 'px';
    discPopover.style.top = Math.round(top) + 'px';
  }

  function saveTerm(termId) {
    if (!TERM_BY_ID.has(termId)) return false;
    if (!Array.isArray(journeyState.savedTerms)) journeyState.savedTerms = [];
    let added = false;
    if (!journeyState.savedTerms.includes(termId)) {
      journeyState.savedTerms.push(termId);
      added = true;
    }
    journeyState.termHandDone = true;
    saveJourneyState(journeyState);
    stopTermHand();
    document.querySelectorAll('.disc-term[data-term="' + termId + '"]').forEach(b => b.classList.add('is-saved'));
    renderJournalButton(false);
    if (!$('#journalDrawer').hidden) renderJournalDrawer();
    return added;
  }

  function openPopover(termId, btn) {
    const term = TERM_BY_ID.get(termId);
    if (!term) return;
    if (activeTermBtn && activeTermBtn !== btn) {
      activeTermBtn.setAttribute('aria-expanded', 'false');
    }
    if (activeTermId === termId && !discPopover.hidden) {
      closePopover();
      return;
    }
    activeTermId = termId;
    activeTermBtn = btn;
    btn.setAttribute('aria-expanded', 'true');

    const threadLabel = term.layer && term.totalLayers
      ? term.threadName + ' · Layer ' + term.layer + ' of ' + term.totalLayers
      : 'Standalone Discovery';
    discPopThread.textContent = threadLabel;
    discPopTitle.textContent = term.label;
    discPopBody.innerHTML =
      '<p class="disc-pop-text">' + formatRichText(term.body) + '</p>' +
      renderQuotesHTML(term.quotes, 'disc-pop-quote').replace(/disc-pop-quote-ref/g, 'disc-pop-ref');

    saveTerm(termId);
    discPopover.hidden = false;
    placePopover(btn);
  }

  function closePopover() {
    if (!discPopover || discPopover.hidden) return;
    discPopover.hidden = true;
    if (activeTermBtn) {
      activeTermBtn.setAttribute('aria-expanded', 'false');
      activeTermBtn = null;
    }
    activeTermId = null;

    // Luke v7 rule: Journal button stays hidden until the player closes their VERY FIRST ⓘ popover,
    // then appears with pulse/glint and triggers the one-time static-on-scroll Journal tutorial!
    if (!journeyState.journalShown && journeyState.savedTerms && journeyState.savedTerms.length > 0) {
      journeyState.journalShown = true;
      saveJourneyState(journeyState);
      renderJournalButton(true);
      if (!journeyState.journalTutDone) {
        showJournalTut();
      }
    }
  }

  if (discPopClose) {
    discPopClose.addEventListener('click', e => {
      e.stopPropagation();
      closePopover();
    });
  }

  $('#stretches').addEventListener('click', e => {
    const btn = e.target.closest('.disc-term');
    if (!btn) return;
    e.stopPropagation();
    openPopover(btn.dataset.term, btn);
  });

  document.addEventListener('click', e => {
    if (!discPopover.hidden && !discPopover.contains(e.target) && !e.target.closest('.disc-term')) {
      closePopover();
    }
    const drawer = $('#journalDrawer');
    const jBtn = $('#journalBtn');
    if (drawer && !drawer.hidden && !drawer.contains(e.target) && !jBtn.contains(e.target)) {
      closeJournalDrawer();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closePopover();
      closeJournalDrawer();
    }
  });

  // ---- Layered Discovery Journal Drawer ----
  const journalBtn = $('#journalBtn');
  const journalCount = $('#journalCount');
  const journalDrawer = $('#journalDrawer');
  const journalList = $('#journalList');
  const journalClose = $('#journalClose');

  function renderJournalButton(animateUnlock) {
    if (!journalBtn) return;
    const count = (journeyState.savedTerms || []).length;
    const shouldShow = Boolean(journeyState.journalShown && count > 0);
    journalBtn.hidden = !shouldShow;
    journalCount.textContent = '(' + count + ')';
    journalBtn.classList.toggle('has-items', count > 0);
    if (animateUnlock && shouldShow) {
      journalBtn.classList.remove('unlock-pulse', 'glint');
      void journalBtn.offsetWidth;
      journalBtn.classList.add('unlock-pulse', 'glint');
    }
  }

  function renderJournalDrawer() {
    if (!journalList) return;
    const savedSet = new Set(journeyState.savedTerms || []);
    if (!savedSet.size) {
      journalList.innerHTML = '<p class="journal-empty">Tap any <strong>ⓘ</strong> term inside a revealed card to save it here.</p>';
      return;
    }

    const threads = DATA.JOURNAL_THREADS || [];
    const blocks = [];

    for (const thread of threads) {
      const items = (DATA.DISCOVERY_TERMS || [])
        .filter(t => t.threadId === thread.id && savedSet.has(t.id))
        .sort((a, b) => (a.layer || a.revealNum) - (b.layer || b.revealNum));
      if (!items.length) continue;

      const progress = thread.totalLayers
        ? items.length + ' of ' + thread.totalLayers + ' layers'
        : items.length + (items.length === 1 ? ' note' : ' notes');

      const layersHtml = items.map(t => {
        const badge = t.layer && t.totalLayers
          ? 'Layer ' + t.layer + ' of ' + t.totalLayers
          : 'Reveal #' + t.revealNum;
        return (
          '<div class="journal-layer" data-term="' + esc(t.id) + '">' +
            '<div class="journal-layer-head">' +
              '<span class="journal-layer-term">' + formatRichText(t.label) + '</span>' +
              '<span class="journal-layer-badge">' + esc(badge) + '</span>' +
            '</div>' +
            '<p class="journal-layer-body">' + formatRichText(t.body) + '</p>' +
            renderQuotesHTML(t.quotes, 'journal-layer-quote').replace(/journal-layer-quote-ref/g, 'journal-layer-ref') +
          '</div>'
        );
      }).join('');

      blocks.push(
        '<section class="journal-thread" data-thread="' + esc(thread.id) + '">' +
          '<div class="journal-thread-head">' +
            '<h3 class="journal-thread-name">' + esc(thread.name) + '</h3>' +
            '<span class="journal-thread-progress">' + esc(progress) + '</span>' +
          '</div>' +
          '<div class="journal-layers">' + layersHtml + '</div>' +
        '</section>'
      );
    }

    journalList.innerHTML = blocks.join('');
  }

  function openJournalDrawer() {
    if (!journalDrawer) return;
    closePopover();
    dismissJournalTut();
    renderJournalDrawer();
    journalDrawer.hidden = false;
    journalBtn.setAttribute('aria-expanded', 'true');
  }

  function closeJournalDrawer() {
    if (!journalDrawer || journalDrawer.hidden) return;
    journalDrawer.hidden = true;
    journalBtn.setAttribute('aria-expanded', 'false');
  }

  if (journalBtn) {
    journalBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (journalDrawer.hidden) openJournalDrawer();
      else closeJournalDrawer();
    });
  }
  if (journalClose) {
    journalClose.addEventListener('click', e => {
      e.stopPropagation();
      closeJournalDrawer();
    });
  }

  // ---- One-Time Journal Tutorial (static-on-scroll inside .topbar-wrap) ----
  const journalTut = $('#journalTut');
  const journalTutHand = $('#journalTutHand');
  const journalTutBubble = $('#journalTutBubble');
  const journalTutOk = $('#journalTutOk');
  let jtTimers = [];
  let jtLooping = false;

  function placeJournalTut() {
    if (!journalTut || journalTut.hidden || !journalBtn || journalBtn.hidden) return;
    const wrap = $('#topbarWrap');
    const wr = wrap.getBoundingClientRect();
    const br = journalBtn.getBoundingClientRect();
    const cx = (br.left - wr.left) + br.width / 2;
    const cy = (br.top - wr.top) + br.height / 2;
    const hw = journalTutHand.offsetWidth || 58;
    const hh = journalTutHand.offsetHeight || 58;
    journalTutHand.style.left = (cx - TIP_X * hw).toFixed(1) + 'px';
    journalTutHand.style.top = (cy - TIP_Y * hh).toFixed(1) + 'px';

    const bw = journalTutBubble.offsetWidth || 268;
    const left = Math.max(12, Math.min(wr.width - bw - 12, cx - bw / 2));
    const top = (br.bottom - wr.top) + 14;
    journalTutBubble.style.left = Math.round(left) + 'px';
    journalTutBubble.style.top = Math.round(top) + 'px';
  }

  function jtLater(fn, ms) { jtTimers.push(setTimeout(fn, ms)); }
  function jtCycle() {
    if (!jtLooping) return;
    journalTutHand.classList.remove('leaving');
    journalTutHand.style.visibility = 'visible';
    placeJournalTut();
    jtLater(() => {
      journalTutHand.classList.add('leaving');
      jtLater(() => {
        journalTutHand.style.visibility = 'hidden';
        journalTutHand.classList.remove('leaving');
        jtLater(jtCycle, 1200);
      }, 260);
    }, 2000);
  }

  function showJournalTut() {
    if (!journalTut) return;
    journalTut.hidden = false;
    const tb = document.querySelector('.topbar');
    if (tb) tb.classList.add('jt-room');
    placeJournalTut();
    setTimeout(placeJournalTut, 320);
    if (!jtLooping) { jtLooping = true; jtCycle(); }
    const wrap = $('#topbarWrap');
    if (wrap) {
      const wr = wrap.getBoundingClientRect();
      if (wr.top < 0 || wr.bottom > window.innerHeight) {
        wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function hideJournalTut() {
    jtTimers.forEach(clearTimeout);
    jtTimers = [];
    jtLooping = false;
    if (journalTut) journalTut.hidden = true;
    const tb = document.querySelector('.topbar');
    if (tb) tb.classList.remove('jt-room');
    if (journalTutHand) {
      journalTutHand.classList.remove('leaving');
      journalTutHand.style.visibility = 'visible';
    }
  }

  function dismissJournalTut() {
    if (!journalTut || journalTut.hidden) return;
    journeyState.journalTutDone = true;
    saveJourneyState(journeyState);
    hideJournalTut();
  }

  if (journalTutOk) {
    journalTutOk.addEventListener('click', e => {
      e.stopPropagation();
      dismissJournalTut();
    });
  }

  // ---- Looping Pointing Hand on First Unclicked ⓘ Badge ----
  const termTutHand = $('#termTutHand');
  let thTimers = [];
  let thLooping = false;

  function placeTermHand() {
    if (!termTutHand || termTutHand.hidden) return;
    const target = document.querySelector('.disc-term:not(.is-saved) .disc-ico');
    const sheet = $('#scrollSheet');
    if (!target || !sheet) { stopTermHand(); return; }
    const sr = sheet.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    const cx = (tr.left - sr.left) + tr.width / 2;
    const cy = (tr.top - sr.top) + tr.height / 2;
    const hw = termTutHand.offsetWidth || 56;
    const hh = termTutHand.offsetHeight || 56;
    termTutHand.style.left = (cx - TIP_X * hw).toFixed(1) + 'px';
    termTutHand.style.top = (cy - TIP_Y * hh).toFixed(1) + 'px';
  }

  function thCycle() {
    if (!thLooping) return;
    termTutHand.classList.remove('leaving');
    termTutHand.style.visibility = 'visible';
    placeTermHand();
    thTimers.push(setTimeout(() => {
      termTutHand.classList.add('leaving');
      thTimers.push(setTimeout(() => {
        termTutHand.style.visibility = 'hidden';
        termTutHand.classList.remove('leaving');
        thTimers.push(setTimeout(thCycle, 1200));
      }, 260));
    }, 2000));
  }

  function stopTermHand() {
    thTimers.forEach(clearTimeout);
    thTimers = [];
    thLooping = false;
    if (termTutHand) {
      termTutHand.hidden = true;
      termTutHand.classList.remove('leaving');
      termTutHand.style.visibility = 'visible';
    }
  }

  function scheduleTermHand() {
    if (journeyState.termHandDone) { stopTermHand(); return; }
    const target = document.querySelector('.disc-term:not(.is-saved) .disc-ico');
    if (!target) { stopTermHand(); return; }
    termTutHand.hidden = false;
    if (!thLooping) {
      thLooping = true;
      requestAnimationFrame(thCycle);
    } else {
      requestAnimationFrame(placeTermHand);
    }
  }

  window.addEventListener('resize', () => {
    if (activeTermBtn && !discPopover.hidden) placePopover(activeTermBtn);
    if (!journalTut.hidden) placeJournalTut();
    if (!termTutHand.hidden) placeTermHand();
  });

  // ---- Unobtrusive Preview Controls Bar (14-Card Exact Demo Order) ----
  const previewToggle = $('#previewToggle');
  const previewPanel = $('#previewPanel');
  const previewSummary = $('#previewSummary');
  const previewNextBtn = $('#previewNextBtn');
  const previewAllBtn = $('#previewAllBtn');
  const previewResetBtn = $('#previewResetBtn');

  function demoRevealedCount() {
    const rev = new Set(journeyState.revealedIds);
    return DEMO_ORDER.filter(id => rev.has(id)).length;
  }

  function nextDemoCardId() {
    const rev = new Set(journeyState.revealedIds);
    return DEMO_ORDER.find(id => !rev.has(id)) || null;
  }

  function updatePreviewBar() {
    if (!previewSummary || !previewNextBtn) return;
    const count = demoRevealedCount();
    previewSummary.textContent = 'Preview · ' + count + ' / ' + DEMO_ORDER.length;
    const nextId = nextDemoCardId();
    if (nextId) {
      const card = CARD_BY_ID.get(nextId);
      const num = DEMO_ORDER.indexOf(nextId) + 1;
      previewNextBtn.disabled = false;
      previewNextBtn.textContent = 'Reveal #' + num + ' · ' + (card ? card.id : nextId);
    } else {
      previewNextBtn.disabled = true;
      previewNextBtn.textContent = 'All 14 revealed';
    }
  }

  function revealNextDemoCard() {
    const nextId = nextDemoCardId();
    if (!nextId) return null;
    closePopover();
    closeJournalDrawer();
    revealCardOnScroll(nextId);
    return nextId;
  }

  function unlockAllDemoCards() {
    closePopover();
    closeJournalDrawer();
    for (const id of DEMO_ORDER) {
      if (!ownedIds.includes(id)) ownedIds.push(id);
      if (!journeyState.revealedIds.includes(id)) journeyState.revealedIds.push(id);
    }
    ownedIds = saveOwnedIds(ownedIds);
    journeyState.discIntroSeen = true;
    saveJourneyState(journeyState);
    renderScroll(null);
  }

  function resetDemo() {
    closePopover();
    closeJournalDrawer();
    hideJournalTut();
    stopTermHand();
    ownedIds = [];
    saveOwnedIds([]);
    journeyState = {
      v: 1,
      revealedIds: [],
      discIntroSeen: false,
      firstPlaySeen: {},
      savedTerms: [],
      journalShown: false,
      journalTutDone: false,
      termHandDone: false,
    };
    saveJourneyState(journeyState);
    renderScroll(null);
  }

  if (previewToggle && previewPanel) {
    previewToggle.addEventListener('click', () => {
      const open = previewPanel.hidden;
      previewPanel.hidden = !open;
      previewToggle.setAttribute('aria-expanded', String(open));
    });
  }
  if (previewNextBtn) previewNextBtn.addEventListener('click', revealNextDemoCard);
  if (previewAllBtn) previewAllBtn.addEventListener('click', unlockAllDemoCards);
  if (previewResetBtn) previewResetBtn.addEventListener('click', resetDemo);

  window.__epicJourney = {
    getState: () => ({ ownedIds: ownedIds.slice(), journeyState: journeyState, pendingEarnedCard: pendingEarnedCard, pendingGameMilestone: pendingGameMilestone }),
    openExistingDiscovery: openExistingDiscovery,
    closeExistingDiscovery: closeExistingDiscovery,
    syncFromDiscovery: syncFromDiscovery,
    openGameTransition: openGameTransition,
    launchNewGameFirstPlay: launchNewGameFirstPlay,
    openPadlockUnlock: openPadlockUnlock,
    revealCardOnScroll: revealCardOnScroll,
    revealNextDemoCard: revealNextDemoCard,
    unlockAllDemoCards: unlockAllDemoCards,
    resetDemo: resetDemo,
    openPopover: openPopover,
    closePopover: closePopover,
    openJournalDrawer: openJournalDrawer,
    closeJournalDrawer: closeJournalDrawer,
  };

  // Intro line under the opening explanation: representative Hebrew lettering of the page title (not a real verse)
  const introHeb = $('#scrollIntro .intro-hebrew');
  if (introHeb) introHeb.textContent = toAncientMask('Chronicles of the Kingdom · The Epic Journey · Seven Periods', 1);

  renderScroll(null);
  // Cards unlocked in Discovery while the scroll was closed or reloaded: light them on arrival.
  syncFromDiscovery(false);
})();
